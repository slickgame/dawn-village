import { divertToClone } from './academyDefenses.js';
import { createBandWall } from './bandWalls.js';
import { resolveReducedFusionAttack } from './combatBaseCore.js';
import { applyCondition, damageFactor } from './combatConditions.js';
import { resolveElementalPacket } from './elementalPacket.js';
import { formationBandOf } from './formation.js';
import { sealE, suppressedOutput } from './sealing.js';
import { lockedTechnique } from './sealingCapstones.js';
import { breakHidden } from './stealth.js';
import { createSteam, steamClock, steamPrecisionPenalty } from './steamZones.js';

export { activeSteamZones, exposeSteamZones, steamAccuracyPenalty, steamObscures, steamPrecisionPenalty } from './steamZones.js';

const REDUCED_RELEASE = .65;
const ALLY_SHRAPNEL_WEIGHT = .25;
const PARTIAL_STEAM_MARGIN = -15;
const SHRAPNEL_PACKET = {
  id: 'shrapnel-cyclone', label: 'Shrapnel Cyclone', basePower: 34,
  area: true, targetType: 'enemy', formula: 'weapon', tags: ['Ranged', 'AoE'],
};
const actorById = (state, id) => state.combatants?.find(actor => actor.id === id);
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

function markHit(target, source) {
  Object.assign(target, breakHidden(target));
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

function offensiveOutput(actor, component) {
  const scale = component.formula === 'weapon' ? 1 : suppressedOutput(actor);
  return damageFactor(actor, component) * scale * (actor.weakened > 0 ? .7 : 1);
}

function randomSample(roll) {
  const sample = roll();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw Error('Invalid queued fusion effect roll.');
  return sample;
}

function shrapnelLane(state, record, primer, partner) {
  const committed = record.committedTargetIds || record.targetIds;
  const affectedAllies = state.combatants.filter(actor => actor.hp > 0 && actor.side === primer.side &&
    actor.id !== primer.id && actor.id !== partner.id && formationBandOf(actor) === record.band);
  const outgoing = (offensiveOutput(primer, record.components.primer) + offensiveOutput(partner, record.components.partner)) / 2;
  const share = record.math.budget * outgoing / Math.max(1, committed.length + affectedAllies.length * ALLY_SHRAPNEL_WEIGHT);
  return { affectedAllies, share };
}

function resolveShrapnel(state, record, primer, partner, { affectedAllies, share }, roll) {
  const execution = record.math.averageExecution ?? (sealE(primer.stats?.Perception) + sealE(partner.stats?.Perception)) / 2;
  const logs = [];
  const strike = (target, weight, friendly) => {
    if (!target || target.hp <= 0 || formationBandOf(target) !== record.band ||
      (target.side === primer.side) !== friendly) return null;
    Object.assign(target, divertToClone(target, SHRAPNEL_PACKET).target);
    const precision = Math.max(steamPrecisionPenalty(state, primer), steamPrecisionPenalty(state, partner));
    const chance = clamp(record.math.accuracy + .15 * (execution - sealE(target.stats?.Agility)) - precision, 5, 95);
    if (randomSample(roll) * 100 >= chance) return { id: target.id, outcome: 'miss', damage: 0 };
    const budget = share * weight * (.88 + .24 * randomSample(roll));
    const result = resolveElementalPacket(state, target, SHRAPNEL_PACKET, budget, logs);
    if (result.damage > 0) {
      markHit(target, primer);
      if (!friendly && target.hp > 0 && !target.controlImmune) {
        Object.assign(target, applyCondition(target, 'defense-down', 'physical', {
          power: .15, turns: 1, sourceAction: SHRAPNEL_PACKET.id,
        }));
      }
    }
    logs.push(`${target.name || target.id} takes ${result.damage} HP from Shrapnel Cyclone${friendly ? ' (ally exposure)' : ''}.`);
    return { id: target.id, outcome: result.substituted ? 'substituted' : 'hit', damage: result.damage };
  };

  const targets = record.targetIds.map(id => strike(actorById(state, id), 1, false)).filter(Boolean);
  const allies = affectedAllies.map(actor => strike(actor, ALLY_SHRAPNEL_WEIGHT, true)).filter(Boolean);
  appendLog(state, logs);
  return { targets, allies };
}

function releaseReduced(state, fighter, component, record, roll, packetBudgetLimit) {
  if (fighter?.hp <= 0 || !fighter?.actions?.some(action => action.id === component.id) || lockedTechnique(fighter, component)) return null;
  if (component.id === 'water-wall') {
    state.bandWalls ||= {};
    const timed = state.gauge ? {...state, gauge: {...state.gauge, clock: record.executionClock ?? steamClock(state)}} : state;
    const wall = createBandWall(state.bandWalls, fighter, {
      ...component, wallIntegrity: component.wallIntegrity * REDUCED_RELEASE, committedWallBand: record.band,
    }, timed);
    appendLog(state, [`${fighter.name || fighter.id} falls back to Water Wall in ${wall.band} (${wall.integrity} integrity).`]);
    return { componentId: component.id, targets: [] };
  }
  const hp = new Map(state.combatants.map(actor => [actor.id, actor.hp]));
  const next = resolveReducedFusionAttack(state, fighter.id, component, record.band,
    record.targetIds, REDUCED_RELEASE, () => randomSample(roll), packetBudgetLimit);
  if (next === state) return null;
  Object.assign(state, next);
  const targets = next.combatants.flatMap(actor => (hp.get(actor.id) || 0) > actor.hp
    ? [{ id: actor.id, damage: hp.get(actor.id) - actor.hp }] : []);
  return { componentId: component.id, targets };
}

function reducedComponents(state, record, roll, { dominantOnly = false, packetBudgetLimit = null } = {}) {
  const choices = record.releasedRoles.map(role => ({
    fighterId: role === 'primer' ? record.primerId : record.partnerId,
    component: record.components[role],
  }));
  if (dominantOnly) {
    // With both held moves intact, release the higher-output component. If its
    // geometry is no longer legal, the surviving component can still resolve.
    const output = ({ fighterId }) => {
      const actor = actorById(state, fighterId);
      return (1 + sealE(actor?.stats?.Control) / 100) * (1 + .004 * sealE(actor?.disciplines?.Ninjutsu));
    };
    choices.sort((a, b) => output(b) - output(a));
  }
  const fallback = [];
  for (const { fighterId, component } of choices) {
    const settled = releaseReduced(state, actorById(state, fighterId), component, record, roll, packetBudgetLimit);
    if (settled) fallback.push(settled);
    if (settled && dominantOnly) break;
  }
  return { targets: fallback.flatMap(row => row.targets), allies: [], fallback };
}

// The queue owns cloning, payments, and idempotent receipts. This adapter
// mutates that owned draft and performs no payment of its own.
export function applyQueuedFusion(state, record, outcome, roll) {
  if (!['CJ-003', 'CJ-005'].includes(record.recipeId) || typeof roll !== 'function') throw Error('Invalid queued fusion effect.');
  if (!record.releasedRoles?.length) return { targets: [], allies: [] };

  const primer = actorById(state, record.primerId), partner = actorById(state, record.partnerId);
  if (!primer || !partner || primer.side !== partner.side) throw Error('Invalid queued fusion participants.');
  if (!['succeeded', 'failed'].includes(outcome.status)) return { targets: [], allies: [] };
  if (record.recipeId === 'CJ-003') {
    const lane = shrapnelLane(state, record, primer, partner);
    if (outcome.status === 'succeeded') return resolveShrapnel(state, record, primer, partner, lane, roll);

    // Split the reduced share before either component acts. Misses and lost targets waste their shares.
    const packetBudgetLimit = lane.share * REDUCED_RELEASE / record.releasedRoles.length;
    return reducedComponents(state, record, roll, { packetBudgetLimit });
  }
  if (outcome.status === 'succeeded') return createSteam(state, record, partner, false);
  if (record.releasedRoles.length === 2 && outcome.reason === 'synchronization' && outcome.margin > PARTIAL_STEAM_MARGIN) {
    return createSteam(state, record, partner, true);
  }
  return reducedComponents(state, record, roll, { dominantOnly: true });
}
