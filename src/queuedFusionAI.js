import { getActionPreview, getAvailableActions } from './combatBaseCore.js';
import { activeElementalTerrain } from './elementalTerrain.js';
import { resolveElementalPacket } from './elementalPacket.js';
import { FORMATION_BANDS, formationBandOf, formationPlanForAction } from './formation.js';
import { sealE } from './sealing.js';
import { hasBasicSense, sensoryVisibleTo } from './sensory.js';
import { projectedTimeline } from './stableTimeline.js';
import { activeQueuedFusion, previewQueuedFusion, previewQueuedFusionCompletion } from './queuedFusions.js';

const SHRAPNEL = 'CJ-003';
const VEIL = 'CJ-005';
const FUSION_COMPONENTS = {
  [SHRAPNEL]: ['kunai-fan', 'cutting-gale'],
  [VEIL]: ['flame-arc', 'water-wall'],
};
const healthRatio = actor => actor.hp / Math.max(1, actor.maxHp || actor.hp);
const cautious = actor => ['Cautious', 'Protective'].includes(actor.coreTrait);
const actorById = (state, id) => state.combatants.find(actor => actor.id === id);
const inBand = (actor, band) => formationBandOf(actor) === band;
const hasMove = (actor, id) => actor.actions?.some(action => action.id === id);

function canPair(actor, partner, recipeId) {
  const [first, second] = FUSION_COMPONENTS[recipeId];
  return (hasMove(actor, first) && hasMove(partner, second)) ||
    (hasMove(actor, second) && hasMove(partner, first));
}

function interveningActors(state, actor) {
  const order = projectedTimeline(state, null, state.combatants.length + 3)
    .filter(entry => entry.type === 'actor').map(entry => entry.actor);
  if (order[0]?.id !== actor.id) return [];
  const nextTurn = order.findIndex((member, index) => index > 0 && member.id === actor.id);
  return order.slice(1, nextTurn < 0 ? undefined : nextTurn);
}

function partnerOpportunity(state, actor, partner, window, recipeId) {
  const partnerAt = window.findIndex(member => member.id === partner.id);
  if (partnerAt < 0) return null;
  const enemies = window.slice(0, partnerAt).filter(member => member.side !== actor.side && sensoryVisibleTo(actor, member));
  if (enemies.length >= 3 || enemies.length && [actor, partner].some(member => healthRatio(member) < (cautious(member) ? .6 : .45))) return null;
  if (recipeId === SHRAPNEL && enemies.length && [actor, partner].some(member => cautious(member) && healthRatio(member) < .8)) return null;
  return { threats: enemies.length, completionTime: Number(state.gauge?.readyAt?.[partner.id] ?? state.gauge?.clock ?? 0) };
}

function ordinaryAttackValue(state, actor, opponents) {
  const moves = getAvailableActions(actor, state).filter(action => !action.disabled && action.targetType === 'enemy' && action.basePower > 0);
  let best = 0;
  for (const action of moves) {
    for (const target of opponents) {
      if (action.bandTargets && action.committedTargetIds?.length && !action.committedTargetIds.includes(target.id)) continue;
      if (!formationPlanForAction(state, actor, action, target).legal) continue;
      const preview = getActionPreview(state, actor.id, action.id, target.id);
      if (!preview) continue;
      const damage = (preview.minDamage + preview.maxDamage) / 2;
      const value = (Math.min(target.hp, damage) + (damage >= target.hp ? 8 : 0)) * preview.hitChance / 100;
      best = Math.max(best, value);
    }
  }
  return best;
}

function fusionBudget(plan) {
  return Math.max(0, Number(plan.math?.unmitigatedBudget ?? plan.math?.budget ?? 0));
}

function successProbability(plan) {
  return Math.max(0, Math.min(1, Number(plan.math?.successChance ?? plan.math?.chance ?? 0) / 100));
}

function shrapnelUtility(state, plan, targets, alternative, riskWeight = 1) {
  const alliesAtRisk = plan.allyRiskIds?.some(id => id !== plan.primerId && id !== plan.partnerId);
  if (targets.length < 2 || alliesAtRisk) return null;
  const kunaiId = plan.kunaiUserId ?? (plan.primerComponent === 'kunai-fan' ? plan.primerId : plan.partnerId);
  const kunai = actorById(state, kunaiId);
  const cost = Number(plan.kunaiCost || 3);
  const scarcity = Number(kunai?.supplies?.Kunai || 0) < cost * 2;
  const budget = fusionBudget(plan) / targets.length;
  const action = { id: 'shrapnel-cyclone', basePower: 34, formula: 'weapon', area: true, targetType: 'enemy', tags: ['Ranged', 'AoE'] };
  // Detached preview so a shared wall becomes weaker across the selected packets.
  const draft = { ...state, combatants: structuredClone(targets), bandWalls: structuredClone(state.bandWalls || {}) };
  let score = 0;
  let affected = 0;
  let likelyFinishes = 0;
  for (const target of draft.combatants) {
    const hit = resolveElementalPacket(draft, target, action, budget, [], { applyHP: false });
    if (hit.damage <= 0) continue;
    affected++;
    if (hit.damage >= target.hp) likelyFinishes++;
    const pressure = hit.damage < target.hp && !target.conditions?.['defense-down']?.remaining ? 8 : 0;
    const accuracy = Math.max(5, Math.min(95, (plan.math?.accuracy ?? 75) + .15 * ((plan.math?.averageExecution ?? 50) - sealE(target.stats?.Agility)))) / 100;
    score += (hit.damage + pressure + (hit.damage >= target.hp ? 12 : 0)) * accuracy;
  }
  if (affected < 2 || scarcity && likelyFinishes === 0 && affected < 3) return null;

  const chance = successProbability(plan);
  const expected = (score * chance + alternative * .65 * (1 - chance)) * riskWeight;
  // Save a band's worth of kunai when two normal actions offer a clearer result.
  const gain = expected - alternative - (scarcity ? 4 : 1);
  return gain > 0 ? gain : null;
}

function visualPressure(state, team, targets, band) {
  let total = 0;
  for (const actor of team) {
    if (hasBasicSense(actor) || Number(actor.sensoryProficiency || 0) >= 50) continue;
    const visualMoves = getAvailableActions(actor, state).filter(action => !action.disabled && action.targetType === 'enemy' &&
      action.basePower > 0 && !action.area && !action.bandTargets && action.tags?.includes('Ranged'));
    if (!visualMoves.length) continue;
    // Close fighters in the same band can keep sight through steam. Pressure is
    // counted only where a fighter or its target actually meets the veil.
    const canObscure = targets.some(target => (inBand(actor, band) || inBand(target, band)) &&
      Math.abs(FORMATION_BANDS.indexOf(formationBandOf(actor)) - FORMATION_BANDS.indexOf(formationBandOf(target))) >= 1);
    if (canObscure) total += Math.max(...visualMoves.map(action => Number(action.basePower))) / 3;
  }
  return total;
}

function veilUtility(state, plan, team, opponents, targets, riskWeight = 1) {
  if (!targets.length) return null;
  const friendlyVisual = visualPressure(state, team, opponents, plan.band);
  const hostileVisual = visualPressure(state, opponents, team, plan.band);
  if (friendlyVisual > hostileVisual) return null;

  const retreat = team.some(member => (member.intent === 'retreat' || member.aiStrategy === 'extraction' ||
    healthRatio(member) < .45) && inBand(member, plan.band));
  const protection = (hostileVisual - friendlyVisual) * 1.2 + (retreat ? 12 : 0);
  if (protection <= 0) return null;
  const pressure = targets.reduce((sum, target) => sum + Math.min(target.hp, 8) +
    (target.conditions?.['accuracy-down']?.remaining ? 0 : 4), 0);
  const probability = successProbability(plan);
  const payoff = (protection * (.45 + .55 * probability) + pressure * .5 * probability) * riskWeight;
  const gain = payoff - (plan.primerCost + plan.partnerCost) * .15 - 5;
  return gain > 0 ? gain : null;
}

function pickTargets(actor, partner, opponents, band) {
  const durability = actor => actor.hp + (actor.guarding ? 8 : 0) + (actor.substitutionPrepared || actor.cloneDecoy ? 16 : 0);
  return opponents.filter(target => inBand(target, band) && sensoryVisibleTo(partner, target) && sensoryVisibleTo(actor, target))
    .sort((a, b) => durability(a) - durability(b) || String(a.id).localeCompare(String(b.id))).slice(0, 3);
}

function validFieldOptions(state, actor, band, completionTime) {
  return [undefined, ...activeElementalTerrain(state).filter(field => field.kind === 'slick' && field.band === band &&
    field.ownerSide === actor.side && field.expiresAt > completionTime).map(field => field.id)];
}

function completionIntent(state, actor, active, team, opponents) {
  if (active.primerId === actor.id) return { command: 'cancel' };
  // Once the second component is already casting, the live timeline resolves it.
  if (actor.casting || active.status !== 'primed') return null;
  const preview = previewQueuedFusionCompletion(state, actor.id);
  if (!preview.ok || preview.collapsed) return { command: 'cancel' };
  const record = preview.record || active;
  const primer = actorById(state, record.primerId);
  if (!primer) return { command: 'cancel' };
  const survivingIds = preview.targetIds || record.targetIds;
  const targets = opponents.filter(target => survivingIds.includes(target.id) && inBand(target, record.band));
  if (!targets.length) return { command: 'cancel' };
  if (record.recipeId === SHRAPNEL) {
    // The first action is already spent. Complete against remaining worthwhile
    // targets, provided allies did not move into the attack band.
    const alliesAtRisk = state.combatants.some(member => member.side === actor.side && member.hp > 0 &&
      member.id !== record.primerId && member.id !== record.partnerId && inBand(member, record.band));
    if (alliesAtRisk) return { command: 'cancel' };
    const budget = fusionBudget(record) / record.targetIds.length;
    return targets.length >= 2 || targets[0].hp <= budget ? { command: 'complete' } : { command: 'cancel' };
  }
  return veilUtility(state, record, team, opponents, targets) !== null ? { command: 'complete' } : { command: 'cancel' };
}

/** Pick an enemy plan using only visible state. Commit, costs and RNG stay in the queue. */
export function chooseQueuedFusionIntent(state, actor) {
  if (!state || !actor || actor.side !== 'enemy' || actor.hp <= 0 || actor.casting || state.winner) return null;
  const team = state.combatants.filter(member => member.hp > 0 && member.side === actor.side && !member.noIndependentTurn);
  const opponents = state.combatants.filter(member => member.hp > 0 && member.side !== actor.side && sensoryVisibleTo(actor, member));
  const active = activeQueuedFusion(state, actor.id);
  if (active) return completionIntent(state, actor, active, team, opponents);
  if (!opponents.length || !Object.values(FUSION_COMPONENTS).flat().some(id => hasMove(actor, id))) return null;
  const window = interveningActors(state, actor);
  const alternatives = new Map();
  const alternative = member => {
    if (!alternatives.has(member.id)) alternatives.set(member.id, ordinaryAttackValue(state, member, opponents));
    return alternatives.get(member.id);
  };

  let best = null;
  for (const partner of team.filter(member => member.id !== actor.id)) {
    for (const recipeId of [SHRAPNEL, VEIL]) {
      if (!canPair(actor, partner, recipeId)) continue;
      const timing = partnerOpportunity(state, actor, partner, window, recipeId);
      if (!timing) continue;
      const riskWeight = 1 - .12 * timing.threats;
      for (const band of FORMATION_BANDS) {
        const targets = pickTargets(actor, partner, opponents, band);
        if (targets.length < (recipeId === SHRAPNEL ? 2 : 1)) continue;
        const fields = recipeId === VEIL ? validFieldOptions(state, actor, band, timing.completionTime) : [undefined];
        for (const fieldId of fields) {
          const choice = { recipeId, partnerId: partner.id, band, targetIds: targets.map(target => target.id) };
          if (fieldId !== undefined) choice.fieldId = fieldId;
          const plan = previewQueuedFusion(state, actor.id, choice);
          if (!plan.ok) continue;
          const gain = recipeId === SHRAPNEL
            ? shrapnelUtility(state, plan, targets, alternative(actor) + alternative(partner), riskWeight)
            : veilUtility(state, plan, team, opponents, targets, riskWeight);
          if (gain !== null && (!best || gain > best.gain)) best = { gain, choice };
        }
      }
    }
  }
  return best && { command: 'prime', choice: best.choice };
}
