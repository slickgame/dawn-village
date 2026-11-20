import { wallAction } from './bandWalls.js';
import { frontmostBandEligible } from './bandTargets.js';
import { getAvailableActions } from './combatBaseCore.js';
import { hasCondition, startCooldown } from './combatConditions.js';
import { projectileCostForAction, spendProjectileSupply } from './fieldInventory.js';
import { FORMATION_BANDS, formationBandOf, formationPlanForAction } from './formation.js';
import { applyQueuedFusion } from './queuedFusionEffects.js';
import { describeQueuedFusionEnd } from './queuedFusionOutcome.js';
import { QUEUED_FUSION_RECIPES } from './queuedFusionRecipes.js';
import { sealE, sealingActionCost } from './sealing.js';
import { lockedTechnique } from './sealingCapstones.js';
import { sensoryVisibleTo } from './sensory.js';
import { liveTerrainFollowupFields, terrainFollowupClock, followupKnowledgeKey, followupPairKey } from './terrainFollowups.js';

export { QUEUED_FUSION_RECIPES };

const SAMPLE_COUNT = 512;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const bounded = n => Number.isFinite(n) && n >= 0 && n <= 100;
const actorById = (state, id) => state.combatants?.find(actor => actor.id === id);
const currentId = state => state.order?.[state.turnIndex];
const actorTurn = actor => Number(actor.conditionTurn || 0);
const tokenFor = actor => JSON.stringify([actor.id, actorTurn(actor)]);
const active = state => (state?.queuedFusions || []).filter(record => record.status === 'primed');
const ready = actor => actor?.hp > 0 && !actor.casting && !actor.incapacitated && !actor.actionLocked &&
  !['sleep', 'freeze', 'stun', 'paralysis'].some(id => hasCondition(actor, id));
const error = reason => ({ ok: false, reason });
const involves = (r, id) => r.primerId === id || r.partnerId === id;

export function activeQueuedFusion(state, actorId) {
  return active(state).find(record => involves(record, actorId)) || null;
}

function reservedElsewhere(state, id) {
  return !!activeQueuedFusion(state, id) ||
    (state.firestormReservations || []).some(record => record.status === 'primed' && involves(record, id));
}

function actionFor(actor, id) {
  return actor.actions?.find(action => action.id === id && action.combatUsable !== false);
}

function findWaterField(state, band, side, fieldId) {
  if (!fieldId) return null;
  return liveTerrainFollowupFields(state).find(field => field.id === fieldId && field.band === band &&
    field.ownerSide === side && actorById(state, field.ownerId)?.elementalFields?.includes(field));
}

function waterContext(state, field) {
  return field ? { ...state, environment: { ...state.environment, waterSource: true } } : state;
}

function usableAction(context, actor, action, { alreadyPaid = false } = {}) {
  const prepared = wallAction(action, context);
  if (lockedTechnique(actor, prepared)) return false;
  // The primer's cost and cooldown were committed on their own turn.
  const checked = alreadyPaid ? { ...prepared, reservedExecution: true, cost: 0 } : prepared;
  const row = getAvailableActions({ ...actor, actions: [checked] }, context).find(move => move.id === action.id);
  return !!row && !row.disabled;
}

function legalTargets(state, primer, partner, components, band, ids) {
  return ids.filter(id => {
    const target = actorById(state, id);
    return target?.hp > 0 && target.side !== primer.side && formationBandOf(target) === band &&
      sensoryVisibleTo(primer, target) && sensoryVisibleTo(partner, target) &&
      [[primer, components.primer], [partner, components.partner]].every(([actor, action]) => {
        const plan = formationPlanForAction(state, actor, action, target);
        return plan.legal && !plan.bandsMoved && frontmostBandEligible(state, action, target);
      });
  });
}

function profile(actor, action) {
  const precision = sealE(actor.stats?.Perception);
  if (action.id === 'kunai-fan') {
    const score = sealE(actor.weaponFamiliarities?.Kunai ?? actor.sourceStudent?.hidden?.toolFamiliarity?.Kunai ?? actor.tool);
    const agility = sealE(actor.stats?.Agility);
    return { execution: .45 * score + .35 * agility + .2 * precision, output: (1 + (agility + precision) / 200) * (1 + .004 * score) };
  }
  const control = sealE(actor.stats?.Control), ninjutsu = sealE(actor.disciplines?.Ninjutsu);
  return { execution: .5 * control + .2 * precision + .3 * ninjutsu, output: (1 + control / 100) * (1 + .004 * ninjutsu) };
}

export function previewQueuedFusion(state, actorId, choice) {
  const { recipeId, partnerId, band, targetIds, fieldId, primerComponent } = choice || {};
  const recipe = QUEUED_FUSION_RECIPES[recipeId];
  const primer = actorById(state, actorId), partner = actorById(state, partnerId);
  if (!recipe || state.winner || !ready(primer) || !ready(partner) || primer.id === partner.id ||
      primer.side !== partner.side || primer.noIndependentTurn || partner.noIndependentTurn) return error('Two ready teammates are required.');
  if (reservedElsewhere(state, primer.id) || reservedElsewhere(state, partner.id)) return error('A participant is already committed to a combination.');
  const assignments = recipe.components.map((id, index) => ({
    primer: actionFor(primer, id), partner: actionFor(partner, recipe.components[1 - index])
  })).filter(pair => pair.primer && pair.partner && (!primerComponent || pair.primer.id === primerComponent));
  if (!assignments.length) return error('Both teammates must know the required component moves.');

  const knowledge = state.comboKnowledge?.[followupKnowledgeKey(recipeId, primer.id, partner.id)];
  const chemistry = state.pairChemistry?.[followupPairKey(primer.id, partner.id)];
  if (knowledge?.learned !== true || !bounded(knowledge.drill) || knowledge.drill < recipe.minimumDrill ||
      !bounded(chemistry) || chemistry < recipe.minimumChemistry) return error('Learn this pair recipe and meet its Chemistry and Drill requirements.');

  if (!FORMATION_BANDS.includes(band) || !Array.isArray(targetIds) || !targetIds.length || targetIds.length > recipe.maxTargets ||
      new Set(targetIds).size !== targetIds.length) return error('Select up to three distinct enemies in one formation band.');
  const field = recipeId === 'CJ-005' ? findWaterField(state, band, primer.side, fieldId) : null;
  if (fieldId && !field) return error('The selected Slick Ground is no longer available in this lane.');
  const context = waterContext(state, field);
  const pair = assignments.find(candidate => usableAction(context, primer, candidate.primer) && usableAction(context, partner, candidate.partner));
  if (!pair) return error('Both component moves must be ready, with their required Chakra, equipment and ammunition.');
  const components = { primer: wallAction(pair.primer, context), partner: wallAction(pair.partner, context) };
  if (legalTargets(state, primer, partner, components, band, targetIds).length !== targetIds.length) {
    return error('Both component moves must overlap the same reachable lane.');
  }

  const primerCost = sealingActionCost(primer, components.primer);
  const partnerCost = sealingActionCost(partner, components.partner);
  const kunaiCost = (projectileCostForAction(components.primer).Kunai || 0) + (projectileCostForAction(components.partner).Kunai || 0);
  const first = profile(primer, components.primer), second = profile(partner, components.partner);
  const averageExecution = (first.execution + second.execution) / 2;
  const averageOutput = (first.output + second.output) / 2;
  const drill = knowledge.drill, coordination = clamp(.8 + .0025 * chemistry + .0015 * drill, .85, 1.2);
  const successChance = clamp(recipe.baseAccuracy + .6 * averageExecution + .25 * chemistry + .15 * drill - recipe.difficulty, 10, 95);
  return {
    ok: true, recipeId, primerId: primer.id, partnerId, band, fieldId: field?.id || null, fieldOwnerId: field?.ownerId || null,
    targetIds: [...targetIds], primerCost, partnerCost, kunaiCost, chemistry, drill, components,
    primerComponent: components.primer.id, partnerComponent: components.partner.id,
    allyRiskIds: state.combatants.filter(a => a.hp > 0 && a.side === primer.side && formationBandOf(a) === band &&
      (recipeId !== 'CJ-003' || (a.id !== primer.id && a.id !== partner.id))).map(a => a.id),
    math: { successChance, coordination, averageExecution, budget: recipe.basePower * averageOutput * coordination, accuracy: recipe.baseAccuracy }
  };
}

export function previewQueuedFusionCompletion(state, actorId) {
  const record = activeQueuedFusion(state, actorId);
  if (!record || record.partnerId !== actorId) return error('Only the committed partner can complete the combination.');
  const primer = actorById(state, record.primerId), partner = actorById(state, record.partnerId);
  if (state.winner || !ready(primer) || !ready(partner) || primer.side !== partner.side) return error('A participant can no longer complete the combination.');
  const first = actionFor(primer, record.primerComponent), second = actionFor(partner, record.partnerComponent);
  if (!first || !second) return error('A required component is no longer known.');
  const field = findWaterField(state, record.band, primer.side, record.fieldId);
  const sameField = field && field.ownerId === record.fieldOwnerId;
  const collapsedWater = !!record.fieldId && !sameField;
  const context = waterContext(state, sameField ? field : null);
  // A lost water source can still release the reduced Fire component. Never
  // debit an unquoted dry Water Wall surcharge to settle after a reload.
  const canReleaseWater = !collapsedWater;
  const preparedPartner = wallAction(second, context);
  const preparedPrimer = wallAction(first, context);
  const legalPrimer = first.id === 'water-wall' && !canReleaseWater ||
    usableAction(context, primer, preparedPrimer, { alreadyPaid: true });
  const legalPartner = second.id === 'water-wall' && !canReleaseWater || usableAction(context, partner, preparedPartner);
  const actualPartnerCost = sealingActionCost(partner, preparedPartner);
  if (!legalPrimer || !legalPartner || (canReleaseWater || second.id !== 'water-wall') && actualPartnerCost !== record.partnerCost) {
    return error('A component is unavailable or its reserved cost changed.');
  }
  const targetIds = legalTargets(state, primer, partner, record.components, record.band, record.targetIds);
  if (collapsedWater && !targetIds.length) return error('The selected Slick Ground is gone and no committed target is in reach. Cancel the fusion to keep this turn.');
  return { ok: true, collapsed: collapsedWater || !targetIds.length, collapsedWater, targetIds, record };
}

function applySettlement(state, record, { status, reason, margin, targetIds, releasedRoles }) {
  const resolved = { ...record, committedTargetIds: record.targetIds, targetIds, releasedRoles, executionClock: terrainFollowupClock(state) };
  let index = 1;
  const roll = () => {
    if (index >= SAMPLE_COUNT / 2) throw Error('Queued combination exhausted its saved effect rolls.');
    return record.randomTape[index++];
  };
  const outcome = { status, reason, margin };
  const effects = releasedRoles.length ? applyQueuedFusion(state, resolved, outcome, roll) : {};
  record.status = status;
  const receipt = {
    id: record.id, recipeId: record.recipeId, status, reason, margin, releasedRoles, effects
  };
  state.queuedFusionReceipts = { ...state.queuedFusionReceipts, [record.id]: receipt };
  const ended = describeQueuedFusionEnd(record, receipt);
  const label = QUEUED_FUSION_RECIPES[record.recipeId].label;
  const line = ended ? `${ended.title}. ${ended.detail}` : `${label} resolves.`;
  state.log = [...(state.log || []), line].slice(-18);
}

export function actQueuedFusion(state, actorId, command, choice, { allowEnemy = false, random = Math.random } = {}) {
  const actor = actorById(state, actorId);
  const reject = () => ({ state, spentAction: false });
  if (!actor || state.winner || currentId(state) !== actorId || (actor.side !== 'ally' && !allowEnemy)) return reject();
  const current = activeQueuedFusion(state, actorId);
  if (command === 'cancel' && current) return { state: cancelQueuedFusion(state, current.id, 'cancelled', 'cancelled-by-participant'), spentAction: false };
  if (!ready(actor) || state.comboActionReceipts?.[tokenFor(actor)]) return reject();
  if (command === 'prime') {
    const preview = previewQueuedFusion(state, actorId, choice);
    if (!preview.ok) return reject();
    const randomTape = Array.from({ length: SAMPLE_COUNT }, () => random());
    if (randomTape.some(n => !Number.isFinite(n) || n < 0 || n >= 1)) return reject();
    const next = structuredClone(state), primer = actorById(next, actorId);
    primer.chakra -= preview.primerCost;
    Object.assign(primer, startCooldown(primer, preview.components.primer));
    const revision = Number(next.queuedFusionRevision || 0) + 1, id = `${preview.recipeId}:${revision}`;
    next.queuedFusionRevision = revision;
    next.queuedFusions = [...(next.queuedFusions || []), { ...structuredClone(preview), id, status: 'primed', armedAt: actorTurn(actor), randomTape }];
    next.comboActionReceipts = { ...next.comboActionReceipts, [tokenFor(actor)]: true };
    next.log = [...(next.log || []), `${actor.name} primes ${QUEUED_FUSION_RECIPES[preview.recipeId].label}.`].slice(-18);
    return { state: next, spentAction: true };
  }

  if (command !== 'complete') return reject();
  const preview = previewQueuedFusionCompletion(state, actorId);
  if (!preview.ok) return reject();
  const next = structuredClone(state);
  const record = next.queuedFusions.find(row => row.id === preview.record.id);
  const primer = actorById(next, record.primerId), partner = actorById(next, record.partnerId);
  const releasedRoles = ['primer', 'partner'].filter(role => {
    const id = record.components[role].id;
    return !(preview.collapsedWater && id === 'water-wall') && !(id === 'kunai-fan' && !preview.targetIds.length);
  });
  if (releasedRoles.includes('partner')) {
    partner.chakra -= record.partnerCost;
    Object.assign(partner, startCooldown(partner, record.components.partner));
  }
  for (const [role, fighter] of [['primer', primer], ['partner', partner]]) {
    if (releasedRoles.includes(role) && projectileCostForAction(record.components[role]).Kunai) {
      fighter.supplies = spendProjectileSupply(fighter.supplies, record.components[role]);
    }
  }
  next.comboActionReceipts = { ...next.comboActionReceipts, [tokenFor(actor)]: true };
  const margin = record.math.successChance - record.randomTape[0] * 100;
  const success = !preview.collapsed && margin > 0;
  const reason = preview.collapsedWater ? 'water-source-lost' : preview.collapsed ? 'overlap-lost' : 'synchronization';
  applySettlement(next, record, {
    status: success ? 'succeeded' : 'failed',
    reason, margin, targetIds: preview.targetIds, releasedRoles
  });
  return { state: next, spentAction: true };
}

export function cancelQueuedFusion(state, id, status = 'cancelled', reason = 'incompatible-action') {
  if (!active(state).some(record => record.id === id)) return state;
  const next = structuredClone(state);
  const record = next.queuedFusions.find(row => row.id === id);
  applySettlement(next, record, { status, reason, margin: null, targetIds: [], releasedRoles: [] });
  return next;
}

export function abandonQueuedFusion(state, actorId) {
  const record = activeQueuedFusion(state, actorId);
  return record ? cancelQueuedFusion(state, record.id) : state;
}

export function reconcileQueuedFusions(before, after) {
  let next = after;
  for (const id of active(after).map(record => record.id)) {
    const record = next.queuedFusions.find(row => row.id === id);
    const participants = [actorById(next, record.primerId), actorById(next, record.partnerId)];
    const [primer, partner] = participants;
    if (next.winner || !ready(primer) || !ready(partner) || primer.side !== partner.side) {
      next = cancelQueuedFusion(next, id, 'interrupted', 'participant-unavailable');
      continue;
    }
    if (currentId(next) === primer.id && actorTurn(primer) > record.armedAt) {
      next = cancelQueuedFusion(next, id, 'cancelled', 'primer-next-turn');
      continue;
    }
    if (!actionFor(primer, record.primerComponent) || !actionFor(partner, record.partnerComponent) ||
        lockedTechnique(primer, record.components.primer) || lockedTechnique(partner, record.components.partner)) {
      next = cancelQueuedFusion(next, id, 'interrupted', 'component-unavailable');
      continue;
    }

    for (const actor of participants) {
      const old = actorById(before, actor.id);
      if (!old || actor.hp >= old.hp &&
          Number(actor.interruptSource?.revision || 0) === Number(old.interruptSource?.revision || 0)) continue;
      next = structuredClone(next);
      const pending = next.queuedFusions.find(row => row.id === id);
      const checks = Number(pending.interruptChecks || 0);
      pending.interruptChecks = checks + 1;
      const damage = Math.max(0, old.hp - actor.hp);
      const chance = Math.min(.85, .25 + damage / Math.max(1, actor.maxHp));
      if ((pending.randomTape[SAMPLE_COUNT - 1 - checks] ?? 0) < chance) {
        next = cancelQueuedFusion(next, id, 'interrupted', 'hostile-impact');
        break;
      }
    }
  }
  return next;
}
