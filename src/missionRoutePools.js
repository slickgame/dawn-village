import { D_ROUTE_WEIGHTS, weightedKey } from './dRankBalance.js';
import { ROUTE_MIDPOINT, ROUTE_STAGES } from './missionRouteTopology.js';

export const FIRST_RECOVERY_STAGE = 3;

const travelActivities = ['rest', 'training', 'supplies', 'encounter', 'direct'];

// Each pair gives the outbound and return weights in travelActivities order.
// These pick what the route offers, never the result of visiting a stop.
// Deliberate exclusions (0) express an assignment restriction, not bad luck.
const travelWeights = {
  field:              [[10, 10, 10, 10,  7], [13,  8, 10,  8, 10]],
  'reed-survey':      [[10, 20,  8, 11,  6], [17, 11, 10,  8, 11]],
  'ferry-escort':     [[15, 13, 10,  7,  9], [16,  8,  9,  7, 16]],
  // Reach the stranded courier before making a dedicated supply detour.
  'lantern-run':      [[13, 15,  0,  8,  9], [18,  7, 10,  6, 17]],
  'roadblock-escape': [[12, 16,  0, 10,  9], [17,  7,  9,  7, 17]],
  // The crew carrying people or urgent cargo skips dedicated practice on the way out.
  escort:             [[14,  0, 11,  8, 11], [18,  7, 10,  6, 17]],
  delivery:           [[12,  0, 12,  6, 20], [14,  9, 10,  8, 15]],
  rescue:             [[17,  0, 14,  8, 12], [19,  6, 13,  7, 15]],
  patrol:             [[10, 15,  9, 18,  6], [13, 12,  9, 13,  9]],
  investigation:      [[ 9, 18,  8, 19,  6], [13, 12,  9, 14,  9]],
  suppression:        [[12, 17, 13, 16,  6], [17,  9, 12, 11,  9]],
  supply:             [[11, 13, 20, 13,  6], [16,  8, 16,  9, 11]],
  // Once camp ends, a route ration would arrive too late to use. Keep
  // transit in the pool so every return row still rolls 3 of 4 legal kinds.
  relay:              [[14, 18, 17,  7,  8], [17, 15,  0,  9, 14]],
};

export function travelRoutePoolFamily(mission) {
  if (mission?.relay || mission?.engine === 'relay-v15') return 'relay';
  if (mission?.supply || mission?.engine === 'supply-v24') return 'supply';
  return Object.hasOwn(travelWeights, mission?.archetype) ? mission.archetype : 'field';
}

export function travelRouteActivityWeights(mission, stage) {
  const weights = travelWeights[travelRoutePoolFamily(mission)][Number(stage > ROUTE_MIDPOINT)];
  const beforeCheckpoint = stage === ROUTE_MIDPOINT - 1 || stage === ROUTE_STAGES - 1;
  return Object.fromEntries(travelActivities.flatMap((id, index) => {
    if (weights[index] <= 0 || (id === 'rest' && stage < FIRST_RECOVERY_STAGE) ||
      (id === 'direct' && beforeCheckpoint)) return [];
    return [[id,weights[index]]];
  }));
}

const normalNativeStops = ['hands', 'element', 'rest', 'supplies', 'spar', 'teach', 'relationship'];
const packedTreasureStops = ['key', 'chest'];
const fundamentalStops = ['throwing', 'control', 'aid'];

// Local market work favors supplies and teammate interactions.
// The stream/harvest trip instead favors nature practice, recovery, and aid.
// The other legal stops (especially packed treasure) retain base weights.
const nativeOverrides = {
  cat: [
    { supplies: 15, relationship: 14, teach: 10, element: 9, rest: 10 },
    { rest: 16, relationship: 13, hands: 10, element: 9 },
  ],
  herb: [
    { element: 16, rest: 14, supplies: 11, control: 13, aid: 7, spar: 6 },
    { rest: 18, element: 15, supplies: 11, control: 13, aid: 8, spar: 6 },
  ],
};

export function nativeRouteActivityWeights(kind, stage, { treasure = false, fundamentals = false } = {}) {
  const herb = kind === 'herb';
  const overrides = nativeOverrides[herb ? 'herb' : 'cat'][Number(stage > ROUTE_MIDPOINT)];
  const available = [
    ...normalNativeStops,
    ...(treasure ? packedTreasureStops : []),
    ...(fundamentals ? fundamentalStops : []),
  ].filter(id => id !== 'rest' || stage >= FIRST_RECOVERY_STAGE);
  return Object.fromEntries(available.map(id => [
    herb && id === 'supplies' ? 'herbSupplies' : id, overrides[id] ?? D_ROUTE_WEIGHTS[id],
  ]));
}

/** Roll distinct activity kinds for one row with the caller's seeded RNG. */
export function rollMissionRouteActivities(weights, rng, count = 3) {
  const remaining = Object.fromEntries(Object.entries(weights).filter(([, weight]) => Number.isFinite(weight) && weight > 0));
  if (!Number.isInteger(count) || count < 0 || count > Object.keys(remaining).length) {
    throw new RangeError('Cannot roll more distinct route stops than the mission pool supports.');
  }
  const stops = Array.from({ length: count }, () => {
    const activity = weightedKey(remaining, rng());
    delete remaining[activity];
    return activity;
  });
  // Weights choose what shows up, not which lane gets the common stop.
  for (let index = stops.length - 1; index > 0; index--) {
    const target = Math.floor(rng() * (index + 1));
    [stops[index], stops[target]] = [stops[target], stops[index]];
  }
  return stops;
}
