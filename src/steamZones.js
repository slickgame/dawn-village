import { isAreaAttack } from './academyDefenses.js';
import { meterSpeed } from './combatConditions.js';
import { resolveElementalPacket } from './elementalPacket.js';
import { applyTierBurn } from './firestormZone.js';
import { formationBandOf } from './formation.js';
import { consciousSensor, detectedFor, hasBasicSense, sensoryRange } from './sensory.js';

const SHAPES = {
  full: { turns: 2, precision: 25, concealment: 15, burn: true },
  partial: { turns: 1, precision: 15, concealment: 10, burn: false },
};
const STEAM_PACKET = {
  id: 'scalding-veil', label: 'Scalding Veil', basePower: 8,
  area: true, zone: true, environmental: true, damageOverTime: true,
  targetType: 'enemy', formula: 'ninjutsu', inescapable: true, tags: ['AoE'],
};

const turn = actor => Number(actor?.conditionTurn || 0);
const actorById = (state, id) => state.combatants?.find(actor => actor.id === id);

export function steamClock(state) {
  if (Number.isFinite(state.terrainObservationClock)) return state.terrainObservationClock;
  const currentId = state.order?.[state.turnIndex];
  return Math.max(state.gauge?.clock || 0, state.gauge?.readyAt?.[currentId] || 0);
}

export function activeSteamZones(state, clock = steamClock(state)) {
  return (state.steamZones || []).filter(zone => {
    if (Number.isFinite(zone.expiresAt) && state.gauge) return clock < zone.expiresAt;
    return turn(actorById(state, zone.ownerId)) < zone.expiresAfterTurn;
  });
}

function insideZone(zone, actor) {
  return actor && formationBandOf(actor) === zone.band && (!zone.partial || zone.ownerSide !== actor.side);
}

function aimedAtEnemy(observer, target, action) {
  return observer && target && observer.side !== target.side && action?.targetType === 'enemy' &&
    !action.automatic && !action.autoHit && !action.tags?.includes('Automatic');
}

function hasSensorRead(state, observer, target, action) {
  if (action.effect?.startsWith('sensory-') && consciousSensor(observer) && sensoryRange(observer, target)) return true;
  return detectedFor(observer, target) && state.combatants.some(sensor =>
    sensor.side === observer.side && consciousSensor(sensor) && hasBasicSense(sensor) && sensoryRange(sensor, target));
}

// This implements cover as aim interference. It does not grant Hidden or
// erase the silhouette from either team's target list.
export function steamObscures(state, observer, target, action) {
  return steamCoverPenalty(state, observer, target, action) > 0;
}

function steamCoverPenalty(state, observer, target, action) {
  if (!state.steamZones?.length || !aimedAtEnemy(observer, target, action) ||
    formationBandOf(observer) === formationBandOf(target) || isAreaAttack(action) ||
    action.ignoresSmoke || action.tags?.includes('Auditory') || hasSensorRead(state, observer, target, action)) return 0;
  return activeSteamZones(state).reduce((penalty, zone) => insideZone(zone, observer) || insideZone(zone, target)
    ? Math.max(penalty, zone.concealment || 0) : penalty, 0);
}

export function steamPrecisionPenalty(state, actor) {
  return activeSteamZones(state).reduce((penalty, zone) => insideZone(zone, actor) && zone.ownerSide !== actor.side
    ? Math.max(penalty, zone.precision || 0) : penalty, 0);
}

export function steamAccuracyPenalty(state, observer, target, action) {
  if (!state.steamZones?.length || !aimedAtEnemy(observer, target, action)) return 0;
  return Math.max(steamCoverPenalty(state, observer, target, action), steamPrecisionPenalty(state, observer));
}

function markSteamHit(target, source) {
  target.pose = target.hp <= 0 ? 'ko' : 'hitLight';
  target.interruptSource = {
    actorId: source.id,
    side: source.side,
    revision: Number(target.interruptSource?.revision || 0) + 1,
  };
}

function appendLog(state, lines) {
  if (lines.length) state.log = [...(state.log || []), ...lines].slice(-18);
}

// Every covered enemy takes at most one exposure per own turn, including
// creation and movement entry. Burn is attempted on the first positive HP
// exposure only, after defenses, using the normal Wet and Burn immunity rules.
export function exposeSteamZones(state, actor, _random = Math.random, clock = steamClock(state), logSink = null) {
  return exposeSteamCover(state, actor, activeSteamZones(state, clock), logSink);
}

function exposeSteamCover(state, actor, zones, logSink = null) {
  if (!actor || actor.hp <= 0) return [];
  const rows = [];
  const logs = [];
  for (const zone of zones) {
    if (!zone.burn || !insideZone(zone, actor) || zone.ownerSide === actor.side ||
      actor.steamExposure?.[zone.id] === turn(actor) || actor.hp <= 0) continue;
    actor.steamExposure = { ...actor.steamExposure, [zone.id]: turn(actor) };
    const { damage } = resolveElementalPacket(state, actor, STEAM_PACKET, zone.budget, logs);
    let burn = false;
    if (damage > 0) {
      markSteamHit(actor, { id: zone.ownerId, side: zone.ownerSide });
      if (!actor.steamFirstScald?.[zone.id]) {
        actor.steamFirstScald = { ...actor.steamFirstScald, [zone.id]: true };
        burn = applyTierBurn(actor, 1);
      }
    }
    rows.push({ id: actor.id, zoneId: zone.id, damage, burn });
    logs.push(`${actor.name || actor.id} takes ${damage} HP scald from Scalding Veil.`);
  }
  if (logSink) logSink.push(...logs);
  else appendLog(state, logs);
  return rows;
}

export function createSteam(state, record, owner, partial) {
  const shape = partial ? SHAPES.partial : SHAPES.full;
  const clock = record.executionClock ?? steamClock(state);
  const zone = {
    ...shape, id: record.id, band: record.band, partial, ownerId: owner.id, ownerSide: owner.side,
    expiresAt: clock + shape.turns * 100 / meterSpeed(owner), expiresAfterTurn: turn(owner) + shape.turns + 1,
    budget: partial ? 0 : record.math.budget,
  };
  state.steamZones = [...activeSteamZones(state, clock), zone];
  const targets = state.combatants.flatMap(actor => exposeSteamCover(state, actor, [zone]));
  appendLog(state, [`${partial ? 'Partial steam' : 'Scalding Veil'} covers the ${record.band} band for ${shape.turns} nominal turn${shape.turns === 1 ? '' : 's'}.`]);
  return { zoneId: zone.id, targets, allies: [], partial };
}

