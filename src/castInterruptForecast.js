import {
  chartedActionNeedsSight, chartedActionRange, chartedArea, chartedCanStrikeCover, chartedDistance,
  chartedLineTiles, chartedPiercingAttack, chartedPosition, chartedShotBlocker, chartedSightBlocker,
  chartedSurveyedTiles, chartedTargetPlan, chartedTileKey, chartedTileLabel, chartedTilesInSight, chartedVisible,
  isChartedBattlefield
} from './chartedBattlefield.js';
import { castReadInterruptChance, castReadReport } from './advancedSensory.js';
import { lightningPrecision } from './canonicalLightning.js';
import { chartedAreaFootprint } from './chartedCombat.js';
import { getActionPreview, getAvailableActions, getChartedActionPreview, getCurrentActor } from './combat.js';
import { statusId } from './combatConditions.js';
import { chartedKnownTechniqueTiles, surveyedSightMap } from './draftTechniqueReach.js';
import { castProfileForAction, castRiderInterruptChance, interruptionChanceForCast } from './handSignTimeline.js';
import { hidden } from './stealth.js';

const rowOrder = ['ready', 'late', 'blocked', 'range', 'unavailable'];

function pressureKind(action) {
  if (action.id === 'shattered-focus' || action.effect === 'water-prison') return 'contest';
  if (action.id === 'sensory-static' || statusId(action.debuff?.label) === 'off-balance') return 'disruption';
  if (action.basePower > 0 || action.powerPerHit > 0) return 'damage';
  return null;
}

function canResolveFirst(battle, actor, caster, delay, remaining) {
  if (delay === 0) return true;
  // This turn ticks the enemy's wind-up, while a new wind-up counts down
  // from the following turn. Simultaneous releases follow combatant order.
  const untilEnemyDue = remaining - 1;
  if (delay !== untilEnemyDue) return delay < untilEnemyDue;
  return battle.combatants.find(unit => unit.id === actor.id || unit.id === caster.id)?.id === actor.id;
}

function readPublicRoute(battle, terrain, action, surveyed, origin, target, aim, footprint = []) {
  const destination = aim ?? target;
  const range = chartedActionRange(action);
  const rayStop = chartedCanStrikeCover(action) && !chartedPiercingAttack(action) ? chartedShotBlocker
    : action.chartedArea || chartedActionNeedsSight(action) ? chartedSightBlocker : null;
  const maskedStop = rayStop?.(terrain, origin, destination);
  const stop = maskedStop && chartedDistance(origin, maskedStop) <= range ? maskedStop : null;
  // Require the blocker on both rays. A surveyed corner paired with an unknown
  // corner, or a known obstacle beyond fog, isn't a confirmed obstruction.
  const seenStop = stop && rayStop(battle, origin, destination, surveyed);
  const blocker = seenStop && chartedTileKey(seenStop) === chartedTileKey(stop) ? seenStop : null;
  const limit = blocker ? chartedDistance(origin, blocker) : range;
  let gap = Boolean(stop && !blocker);
  const path = new Set();
  for (const tile of [origin, ...chartedLineTiles(battle, origin, destination)]) {
    const steps = chartedDistance(origin, tile);
    if (steps > limit || stop && !blocker && steps >= chartedDistance(origin, stop)) break;
    const key = chartedTileKey(tile);
    if (!surveyed.has(key)) {
      gap = true;
      break;
    }
    path.add(key);
  }
  if (blocker) path.add(chartedTileKey(blocker));
  return {
    kind: aim ? 'area' : 'direct', origin:{...origin}, target:{...target}, path,
    footprint:new Set(footprint.map(chartedTileKey)),
    ...(aim ? {aim:{...aim}} : {}),
    ...(blocker ? {blocker:{...blocker}} : {}),
    ...(gap ? {gap:true} : {})
  };
}

function directAttempt(battle, actor, caster, action, surveyed, terrain, origin, point) {
  const distance = chartedDistance(origin, point);
  const range = chartedActionRange(action);
  const route = readPublicRoute(battle, terrain, action, surveyed, origin, point);
  if (distance > range) return {status:'range', reason:`${distance} tiles away · ${range}-tile reach`, route};

  const plan = chartedTargetPlan(battle, actor, action, caster);
  if (plan.cover && route.blocker) {
    return {status:'blocked', reason:`${plan.cover.name} intercepts at ${chartedTileLabel(route.blocker)}`, route};
  }
  const publicReach = chartedKnownTechniqueTiles(battle, actor, action, surveyed);
  if (!publicReach?.tiles.has(chartedTileKey(point)) || plan.cover) {
    return {status:'blocked', reason:!route.gap && (route.blocker || publicReach?.blockedTiles.has(chartedTileKey(point)))
      ? 'Line blocked' : 'Line to the caster cannot be confirmed', route};
  }
  if (!plan.legal) return {status:'unavailable', reason:'Cannot target the caster', route};
  const packet = getActionPreview(battle, actor.id, action.id, caster.id);
  if (packet?.target?.id !== caster.id || packet.cover) {
    return {status:'unavailable', reason:'Cannot deliver the attempt to the caster', route};
  }
  return {packet, route};
}

function areaAttempt(battle, actor, caster, action, surveyed, terrain, origin, point) {
  const range = chartedActionRange(action);
  const centers = chartedArea(battle, point, action.chartedRadius)
    .filter(center => center.row >= battle.chartedBattlefield.chartedNorthRow && chartedDistance(origin, center) <= range)
    .sort((a, b) => chartedDistance(point, a) - chartedDistance(point, b) || chartedDistance(origin, a) - chartedDistance(origin, b));
  if (!centers.length) return {status:'range', reason:'Caster is beyond the area’s reach'};

  const publicReach = chartedKnownTechniqueTiles(battle, actor, action, surveyed);
  const targetKey = chartedTileKey(point);
  let hasPublicAim = false;
  for (const aim of centers) {
    if (!publicReach?.tiles.has(chartedTileKey(aim))) continue;
    const footprint = chartedAreaFootprint(terrain, action, aim, surveyed)
      .filter(tile => tile.row >= battle.chartedBattlefield.chartedNorthRow);
    if (!footprint.some(tile => chartedTileKey(tile) === targetKey)) continue;
    hasPublicAim = true;
    const plan = getChartedActionPreview(battle, actor.id, action.id, aim, {forecast:true});
    const packet = plan.legal && plan.targets?.find(target => target.id === caster.id);
    if (packet) return {packet, aim, route:readPublicRoute(battle, terrain, action, surveyed, origin, point, aim, footprint)};
  }
  return hasPublicAim ? {status:'unavailable', reason:'Area cannot select the caster'}
    : {status:'blocked', reason:'No surveyed aim can reach the caster'};
}

function readInterruptChance(actor, caster, action, packet, basis) {
  const hit = Number.isFinite(packet.hitChance) ? packet.hitChance : null;
  if (hit != null && hit <= 0) return {status:'unavailable', reason:'No chance to connect'};
  if (basis === 'contest') return {hitChance:null, minChance:hit, maxChance:hit};
  if (basis === 'disruption' && (action.id === 'sensory-static' || action.basePower <= 0)) {
    if (action.id !== 'sensory-static' && packet.debuffChance === 0) {
      return {status:'unavailable', reason:'No chance to disrupt footing'};
    }
    return {hitChance:hit, reason:'A successful disruption can interrupt'};
  }
  if (!(packet.maxDamage > 0)) {
    if (basis === 'disruption' && packet.debuffChance > 0) {
      return {hitChance:hit, reason:'A successful disruption can interrupt'};
    }
    return {status:'unavailable', reason:'No estimated HP damage'};
  }
  const chance = damage => {
    if (damage >= caster.hp) return 100;
    const base = Number.isFinite(action.riderInterruptPower)
      ? castRiderInterruptChance(caster, lightningPrecision(actor), action.riderInterruptPower)
      : interruptionChanceForCast(caster, caster.casting, damage);
    return castReadInterruptChance(base, actor, caster);
  };
  const multiple = (action.hitCount || packet.action?.hitCount || 0) > 1 || !!action.randomAttempts;
  return {
    basis:'damage', hitChance:hit, minChance:chance(multiple ? 1 : Math.max(1, packet.minDamage || 0)),
    maxChance:chance(packet.maxDamage)
  };
}

/** Compare the active ninja’s known moves against a live, identified enemy wind-up. */
export function getCastInterruptForecast(battle, caster, {techniqueId} = {}) {
  if (!isChartedBattlefield(battle) || battle.winner || !caster || caster.side !== 'enemy' ||
      caster.hp <= 0 || hidden(caster)) return null;
  const report = castReadReport(battle, 'ally', caster);
  const point = chartedPosition(battle, caster.id);
  if (!report?.name || !point || point.row < battle.chartedBattlefield.chartedNorthRow ||
      !chartedVisible(battle, 'ally', caster) || !chartedTilesInSight(battle, 'ally').has(chartedTileKey(point))) return null;

  const actor = getCurrentActor(battle);
  if (!actor || actor.side !== 'ally' || actor.casting || actor.actionLocked || actor.incapacitated) return null;
  const origin = chartedPosition(battle, actor.id);
  if (!origin) return null;
  const surveyed = chartedSurveyedTiles(battle, actor.side);
  const terrain = surveyedSightMap(battle, surveyed);
  const projected = battle.chartedMovePreview?.actorId === actor.id;
  const rows = getAvailableActions(actor, battle).flatMap(action => {
    if (techniqueId != null && action.id !== techniqueId) return [];
    if (action.menu !== 'Fight' || action.targetType !== 'enemy' && !action.chartedArea) return [];
    const basis = pressureKind(action);
    if (!basis) return [];
    const delaySteps = castProfileForAction(actor, action).delaySteps;
    const row = {id:action.id, name:action.label, basis, delaySteps, hitChance:null, minChance:null, maxChance:null};
    if (action.disabled) return [{...row, status:'unavailable', reason:action.disabledReason}];
    const attempt = action.chartedArea
      ? areaAttempt(battle, actor, caster, action, surveyed, terrain, origin, point)
      : directAttempt(battle, actor, caster, action, surveyed, terrain, origin, point);
    if (!attempt.packet) return [{...row, ...attempt}];
    const comparison = {...row, aim:attempt.aim, route:attempt.route};
    if (!canResolveFirst(battle, actor, caster, delaySteps, Number(report.remainingSteps))) {
      return [{...comparison, status:'late', reason:'Enemy cast releases first'}];
    }
    return [{...comparison, status:'ready', ...readInterruptChance(actor, caster, action, attempt.packet, basis)}];
  });
  rows.sort((a, b) => rowOrder.indexOf(a.status) - rowOrder.indexOf(b.status) || (b.maxChance ?? -1) - (a.maxChance ?? -1));
  return {actorName:actor.name, projected, rows};
}
