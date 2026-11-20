import { getActionPreview, getAvailableActions, thunderCurrentOutput } from './combatBaseCore.js';
import { hasCondition } from './combatConditions.js';
import { knownMineOnPath } from './cinderMines.js';
import { resolveElementalPacket } from './elementalPacket.js';
import { activeElementalTerrain } from './elementalTerrain.js';
import { FORMATION_BANDS, formationBandOf, formationMode, formationMovementBlocked, formationPlanForAction } from './formation.js';
import { castProjectionForAction } from './handSignTimeline.js';
import { sealE, sealingAnchorReady } from './sealing.js';
import { sensoryVisibleTo } from './sensory.js';
import { FOLLOWUP_RECIPES, previewTerrainFollowup } from './terrainFollowups.js';
import { windPath, windPullChance } from './windMovement.js';

const BAND_DIRECTIONS = ['Front', 'Back'];
const bandIndex = actor => FORMATION_BANDS.indexOf(formationBandOf(actor));
const grounded = actor => !actor.airborne && actor.grounded !== false;
const conscious = actor => actor.hp > 0;
const healthRatio = actor => actor.hp / Math.max(1, actor.maxHp || actor.hp);
const cautious = actor => ['Protective', 'Cautious'].includes(actor.coreTrait);

function damageValue(target, damage) {
  const applied = Math.min(target.hp, damage);
  return applied + (applied >= target.hp ? 8 : 0);
}

function ordinaryAttackValue(state, actor, action, target) {
  const formation = formationPlanForAction(state, actor, action, target);
  if (!formation.legal) return 0;
  const preview = getActionPreview(state, actor.id, action.id, target.id);
  if (!preview) return 0;
  const damage = (preview.minDamage + preview.maxDamage) / 2;
  return damageValue(preview.target, damage) * preview.hitChance / 100 / (1 + .1 * formation.bandsMoved);
}

function bestSeparateAttack(state, actor, actions, opponents) {
  let best = 0;
  for (const action of actions) {
    if (action.targetType !== 'enemy' || action.basePower <= 0) continue;
    const values = opponents.map(target => ordinaryAttackValue(state, actor, action, target));
    const value = Math.max(...values, 0);
    best = Math.max(best, value / (1 + .15 * (castProjectionForAction(state, actor, action)?.delaySteps || 0)));
  }
  return best;
}

function usableCast(state, actor, action, field) {
  const cast = castProjectionForAction(state, actor, action);
  if (!cast?.delaySteps) return true;
  // Projected order can wrap, so compare only scheduled turns before the first repeat.
  const sequence = cast.entries.filter(entry => entry.type === 'actor').slice(0, cast.delaySteps + 1);
  const visited = new Set();
  for (const entry of sequence) {
    if (visited.has(entry.actor.id)) break;
    visited.add(entry.actor.id);
    if (state.gauge?.readyAt?.[entry.actor.id] >= field.expiresAt) return false;
  }
  const threats = cast.enemiesBefore.filter(enemy => sensoryVisibleTo(actor, enemy));
  return !(threats.length && healthRatio(actor) < (cautious(actor) ? .55 : .32));
}

function* orderedChains(candidates, insideIds, chain = [], inside = 0) {
  if (inside >= 2) yield chain;
  if (chain.length === 4) return;
  for (const target of candidates) {
    if (chain.includes(target)) continue;
    const previous = chain.at(-1);
    if (previous && Math.abs(bandIndex(previous) - bandIndex(target)) > 1) continue;
    yield* orderedChains(candidates, insideIds, [...chain, target], inside + Number(insideIds.has(target.id)));
  }
}

function packetDraft(state) {
  return {
    ...state,
    bandWalls: structuredClone(state.bandWalls || {}),
    combatants: state.combatants.map(combatant => ({...combatant, conditions:{...combatant.conditions}}))
  };
}

function previewPacket(draft, target, action, raw) {
  const victim = draft.combatants.find(combatant => combatant.id === target.id);
  return resolveElementalPacket(draft, victim, action, raw, [], {applyHP:false});
}

function thunderUtility(state, actor, field, opponents, alternative) {
  const inside = opponents.filter(target => formationBandOf(target) === field.band && grounded(target));
  if (inside.length < 2) return null;
  const request = {recipeId:'CJ-002', actorId:actor.id, fieldId:field.id, targetIds:inside.slice(0, 2).map(target => target.id)};
  const preview = previewTerrainFollowup(state, request);
  if (!preview.ok || !usableCast(state, actor, preview.component, field)) return null;

  const { power, retention } = FOLLOWUP_RECIPES['CJ-002'];
  const action = {...preview.component, basePower:power};
  const enemyOutput = thunderCurrentOutput(actor, action, preview.math.coordination);
  const friendlyAction = {...action, area:true, tags:['Ninjutsu', 'Lightning Release', 'AoE']};
  const alliedDraft = packetDraft(state);
  let alliedLoss = 0;
  for (const id of preview.allyRiskIds) {
    const ally = state.combatants.find(combatant => combatant.id === id);
    const risk = previewPacket(alliedDraft, ally, friendlyAction, preview.math.budget * .2 * 1.12).damage;
    if (risk >= ally.hp || (cautious(actor) && risk > 0)) return null;
    alliedLoss += risk * (healthRatio(ally) < .4 ? 2.5 : 1.7);
  }

  const insideIds = new Set(inside.map(target => target.id));
  const ranked = opponents.map(target => {
    const hit = previewPacket(packetDraft(state), target, action, enemyOutput);
    return {target, value:damageValue(target, hit.damage) * (target.cloneDecoy ? .5 : 1)};
  }).sort((a, b) => b.value - a.value || String(a.target.id).localeCompare(String(b.target.id)));
  // Keep at most four candidates per band, which is the maximum committed chain length.
  const candidates = FORMATION_BANDS.flatMap(band => ranked
    .filter(({target}) => formationBandOf(target) === band)
    .slice(0, 4).map(({target}) => target));
  const ordinary = new Map(opponents.map(target => [
    target.id, ordinaryAttackValue(state, actor, preview.component, target)
  ]));
  const effects = new Map(candidates.map(target => [target.id, retention.map(scale =>
    previewPacket(packetDraft(state), target, action, enemyOutput * scale))]));

  const probability = preview.math.chance / 100;
  const delay = castProjectionForAction(state, actor, preview.component)?.delaySteps || 0;
  const recovery = 1 + .15 * delay;
  let best = null;
  for (const chain of orderedChains(candidates, insideIds)) {
    let enhancement = 0;
    let ordinaryDamage = 0;
    let ordinaryRetention = 1;
    let connected = 1;
    for (const [index, target] of chain.entries()) {
      const hit = effects.get(target.id)[index];
      const accuracy = Math.max(.05, Math.min(.95, (.8 + .0015 * (preview.math.execution - sealE(target.stats?.Agility)))));
      connected *= accuracy * (target.cloneDecoy ? .5 : 1);
      if (hit.substituted) break;
      const controlValue = target.controlImmune || hasCondition(target, 'slow') ? 0 : 8;
      enhancement += connected * (damageValue(target, hit.damage) + (hit.damage > 0 && hit.damage < target.hp ? controlValue : 0));
      if (index >= 3) continue;
      if (index > 0) {
        const bothWet = hasCondition(chain[index - 1], 'wet') && hasCondition(target, 'wet');
        ordinaryRetention *= bothWet ? .85 : .75;
      }
      ordinaryDamage += (ordinary.get(target.id) || 0) * ordinaryRetention * connected / accuracy;
    }
    const expected = probability * enhancement + (1 - probability) * ordinaryDamage - alliedLoss;
    const gain = expected / recovery - Math.max(alternative, ordinaryDamage / recovery);
    if (gain > 2 && (!best || gain > best.gain)) {
      best = {gain, request:{...request, targetIds:chain.map(target => target.id)}};
    }
  }
  return best && previewTerrainFollowup(state, best.request).ok ? best : null;
}

function movementValue(state, target, direction, friendly) {
  if (target.forcedMovementImmune || target.forcedFormationMovementBlocked || target.anchored || hasCondition(target, 'anchored') || sealingAnchorReady(target) || formationMovementBlocked(target, {forced:true})) return 0;
  const destination = FORMATION_BANDS[bandIndex(target) + (direction === 'Front' ? -1 : 1)];
  if (!destination || !windPath(state, target, destination)) return 0;
  if (friendly && knownMineOnPath(state, target, destination)) return Infinity;

  const currentBand = formationBandOf(target);
  const hazard = (state.formationBoundaryHazards || []).filter(entry =>
    entry.active !== false && (!entry.side || entry.side === target.side) &&
    ((entry.from === currentBand && entry.to === destination) || (entry.to === currentBand && entry.from === destination))
  ).reduce((sum, entry) => sum + Math.max(0, Number(entry.damage || 0)), 0);
  if (friendly && hazard >= target.hp) return Infinity;

  const melee = target.actions?.some(action => ['contact', 'reach'].includes(formationMode(action)));
  const tacticalValue = direction === 'Back' ? (melee ? 10 : 3) : (melee ? 2 : 5);
  return Math.min(target.hp, hazard) + tacticalValue * (friendly && healthRatio(target) < .4 ? 1.5 : 1);
}

function mudslideUtility(state, actor, field, opponents, alternative) {
  const targets = opponents.filter(target => formationBandOf(target) === field.band && grounded(target));
  if (!targets.length) return null;
  let best = null;
  for (const direction of BAND_DIRECTIONS) {
    const request = {recipeId:'CJ-004', actorId:actor.id, fieldId:field.id, targetIds:targets.map(target => target.id), direction};
    const plan = previewTerrainFollowup(state, request);
    if (!plan.ok || !usableCast(state, actor, plan.component, field)) continue;
    let extraControl = 0, ordinary = 0;
    for (const target of targets) {
      const shift = target.controlImmune ? 0 : movementValue(state, target, direction, false);
      const contest = windPullChance(actor, target, 60) / 100;
      ordinary += Math.min(target.hp, plan.math.budget * .7) + contest * shift;
      if (shift > 0) extraControl += contest * (shift * .6 + (hasCondition(target, 'slow') ? 3 : 10));
    }
    const friendlyCost = plan.allyRiskIds.reduce((sum, id) => {
      const ally = state.combatants.find(combatant => combatant.id === id);
      return sum + movementValue(state, ally, direction, true) * (cautious(actor) ? 1.5 : 1);
    }, 0);
    if (extraControl <= friendlyCost) continue;
    const probability = plan.math.chance / 100;
    const delay = castProjectionForAction(state, actor, plan.component)?.delaySteps || 0;
    const recovery = 1 + .15 * delay;
    const expected = (ordinary + probability * (extraControl - friendlyCost)) / recovery;
    const gain = expected - Math.max(ordinary / recovery, alternative);
    if (gain > 2 && (!best || gain > best.gain)) best = {gain, request};
  }
  return best;
}

// Working AI policy. Reads the same terrain, resources and learned partner
// requirements as player previews. Returns one command or leaves the ordinary
// enemy turn alone. It never rolls, spends resources or edits saved state.
export function chooseTerrainFollowup(state, actor) {
  if (!state || !actor || actor.side !== 'enemy' || !conscious(actor) || state.winner || !actor.actions?.some(action => ['chain-arc', 'ground-shift'].includes(action.id))) return null;
  const fields = activeElementalTerrain(state).filter(field => field.kind === 'slick' && field.ownerSide === actor.side && field.ownerId !== actor.id);
  if (!fields.length) return null;

  const actions = getAvailableActions(actor, state).filter(action => !action.disabled);
  const hasThunder = actions.some(action => action.id === 'chain-arc');
  const hasMudslide = actions.some(action => action.id === 'ground-shift');
  if (!hasThunder && !hasMudslide) return null;
  const opponents = state.combatants.filter(target => conscious(target) && target.side !== actor.side && sensoryVisibleTo(actor, target));
  if (!opponents.length) return null;
  const alternative = bestSeparateAttack(state, actor, actions, opponents);

  let best = null;
  for (const field of fields) {
    const thunder = hasThunder ? thunderUtility(state, actor, field, opponents, alternative) : null;
    const mudslide = hasMudslide ? mudslideUtility(state, actor, field, opponents, alternative) : null;
    for (const candidate of [thunder, mudslide]) {
      if (candidate && (!best || candidate.gain > best.gain)) best = candidate;
    }
  }
  return best?.request || null;
}
