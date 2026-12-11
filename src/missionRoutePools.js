import { D_ROUTE_WEIGHTS, weightedKey } from './dRankBalance.js';
import { ROUTE_MIDPOINT } from './missionRouteTopology.js';

export const FIRST_RECOVERY_STAGE = 3;

const travelActivities = ['rest', 'training', 'supplies', 'encounter'];

// Each pair gives the outbound and return weights in travelActivities order.
// These pick what the route offers, never the result of visiting a stop.
// Deliberate exclusions (0) express an assignment restriction, not bad luck.
const travelWeights = {
  field:              [[10,  6, 10, 10], [13,  5, 10,  8]],
  'reed-survey':      [[10, 10,  8, 11], [17,  6, 10,  8]],
  'ferry-escort':     [[15,  7, 10,  7], [16,  5,  9,  7]],
  // Reach the stranded courier before making a dedicated supply detour.
  'lantern-run':      [[13,  8,  0,  8], [18,  4, 10,  6]],
  'roadblock-escape': [[12,  9,  0, 10], [17,  4,  9,  7]],
  escort:             [[14,  0, 11,  8], [18,  4, 10,  6]],
  delivery:           [[12,  0, 12,  6], [14,  5, 10,  8]],
  rescue:             [[17,  0, 14,  8], [19,  4, 13,  7]],
  patrol:             [[10,  8,  9, 18], [13,  7,  9, 13]],
  investigation:      [[ 9,  9,  8, 19], [13,  7,  9, 14]],
  suppression:        [[12,  8, 13, 16], [17,  5, 12, 11]],
  supply:             [[11,  7, 20, 13], [16,  4, 16,  9]],
  // Once camp ends, a route ration would arrive too late to use.
  relay:              [[14,  9, 17,  7], [17,  8,  0,  9]],
};

// These are the real field activity handlers originally used on Cat/Herb.
// Weight them by the assignment, without changing their outcomes or costs.
const commonFieldStops = {hands:12, teach:12, element:11, relationship:12, spar:9, control:6, aid:5, throwing:5};
const fieldStopThemes = {
  'reed-survey': {element:14, control:10, teach:13},
  'ferry-escort': {control:11, relationship:15, aid:9, spar:6},
  'lantern-run': {teach:14, relationship:15, aid:10, spar:7},
  'roadblock-escape': {teach:14, relationship:13, aid:10, spar:8},
  escort: {relationship:16, aid:10, spar:5, throwing:3},
  delivery: {hands:14, relationship:15, spar:5, throwing:3},
  rescue: {aid:12, teach:13, spar:6, throwing:4},
  patrol: {throwing:8, spar:13, hands:13},
  investigation: {control:9, hands:15, throwing:4},
  suppression: {spar:14, throwing:10, aid:8},
  supply: {aid:10, teach:13},
  relay: {control:10, element:14, teach:15, spar:6},
};

export function travelRoutePoolFamily(mission) {
  if (mission?.relay || mission?.engine === 'relay-v15') return 'relay';
  if (mission?.supply || mission?.engine === 'supply-v24') return 'supply';
  return Object.hasOwn(travelWeights, mission?.archetype) ? mission.archetype : 'field';
}

export function travelRouteActivityWeights(mission, stage) {
  const family = travelRoutePoolFamily(mission);
  const weights = travelWeights[family][Number(stage > ROUTE_MIDPOINT)];
  return {
    ...Object.fromEntries(travelActivities.flatMap((id, index) => {
      if (weights[index] <= 0 || (id === 'rest' && stage < FIRST_RECOVERY_STAGE)) return [];
      return [[id,weights[index]]];
    })),
    ...commonFieldStops, ...fieldStopThemes[family],
  };
}

// Without knowing who will be conscious or equipped after the previous
// encounter, only these actions can be treated as guaranteed entrances.
export const isGuaranteedTravelStop = kind => ['rest','supplies','encounter'].includes(kind);

export function travelRouteNodeKind(mission, node, row) {
  const savedKind = mission.travelItinerary.receipts?.[node.id]?.kind;
  if (savedKind || node.kind !== 'direct') return savedKind || node.kind;
  // Obsolete filler on an older chart is interpreted in place. Keep the
  // originally rolled node and links, including single-exit branches.
  const siblings = row ?? mission.travelItinerary.nodes.filter(entry => entry.stage === node.stage);
  const usable = Object.keys(travelRouteActivityWeights(mission, node.stage)).filter(isGuaranteedTravelStop);
  return usable.find(kind => !siblings.some(other => other.kind === kind)) || usable[0] || 'encounter';
}

export function rollTravelRouteActivities(weights, rng, minimumGuaranteed = 1) {
  const stops = rollMissionRouteActivities(weights, rng);
  const guaranteed = Object.fromEntries(Object.entries(weights).filter(([kind]) => isGuaranteedTravelStop(kind)));
  const required = Math.min(minimumGuaranteed, Object.keys(guaranteed).length);
  while (stops.filter(isGuaranteedTravelStop).length < required) {
    const otherLanes = stops.flatMap((kind,lane) => isGuaranteedTravelStop(kind) ? [] : [lane]);
    for (const kind of stops) delete guaranteed[kind];
    const lane = otherLanes[Math.floor(rng() * otherLanes.length)];
    stops[lane] = rollMissionRouteActivities(guaranteed, rng, 1)[0];
  }
  // Restore a real field scene even if the ordinary activity roll filled
  // every lane with roadside stops or the lightweight scouting drill.
  const authored = Object.fromEntries(Object.entries(weights).filter(([kind]) =>
    !isGuaranteedTravelStop(kind) && kind !== 'training'));
  if (Object.keys(authored).length && !stops.some(kind => Object.hasOwn(authored, kind))) {
    const spare = stops.flatMap((kind,lane) => kind === 'training' ? [lane] : []);
    const lanes = spare.length ? spare : stops.map((_,lane) => lane);
    const lane = lanes[Math.floor(rng() * lanes.length)];
    stops[lane] = rollMissionRouteActivities(authored, rng, 1)[0];
  }
  return stops;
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
