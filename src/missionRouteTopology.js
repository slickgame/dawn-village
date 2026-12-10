import { rngFromSeed } from './generator.js';

export const ROUTE_STAGES = 12;
export const ROUTE_MIDPOINT = 6;
export const ACTIVITY_ROUTE_STAGES = Object.freeze(
  Array.from({ length: ROUTE_STAGES }, (_, index) => index + 1)
    .filter(stage => stage !== ROUTE_MIDPOINT && stage !== ROUTE_STAGES)
);

// Destinations for sources in left, middle, right order. These adjacent,
// noncrossing layouts give each source an exit and each target an entrance.
// Each layout has both a one-way stop and a fork. Some force a lane change.
const ROW_LINKS = [
  [[0, 1], [1],    [2]],
  [[0],    [0, 1], [2]],
  [[0, 1], [2],    [2]],
  [[0],    [1, 2], [2]],
  [[0, 1], [1, 2], [2]],
  [[0],    [0, 1, 2], [2]],
  [[0],    [0],    [1, 2]],
  [[0],    [1],    [1, 2]],
  [[0, 1], [1],    [1, 2]],
  [[0],    [0, 1], [1, 2]],
];

/**
 * Generate a three-lane route with fixed checkpoints at stages 6 and 12.
 * A seed varies the links; no seed returns the original full adjacent grid.
 * Optional `noSoloTargets` marks stops whose availability depends on squad
 * condition. They stay in the graph but can never be the only usable way on.
 * Callers persist each chart at mission deployment and do not rebuild it.
 */
export function createMissionRouteTopology(seed, { noSoloTargets } = {}) {
  const rng = seed == null ? null : rngFromSeed(`${seed}:route-links-v1`);
  const rows = Array.from({ length: ROUTE_STAGES }, (_, index) => {
    const stage = index + 1;
    const count = stage === ROUTE_MIDPOINT || stage === ROUTE_STAGES ? 1 : 3;
    return Array.from({ length: count }, (__, lane) => ({ id: `${stage}:${lane}`, stage, lane, next: [] }));
  });
  let prior = null;
  for (let index = 0; index < rows.length - 1; index++) {
    const row = rows[index];
    const nextRow = rows[index + 1];
    if (rng && row.length === 3 && nextRow.length === 3) {
      const eligible = ROW_LINKS.filter(pattern => pattern.every(lanes =>
        lanes.some(lane => !noSoloTargets?.has(nextRow[lane].id))));
      if (!eligible.length) throw new RangeError(`No usable route links into stage ${index + 2}.`);
      const fresh = eligible.filter(pattern => pattern !== prior);
      const choices = fresh.length ? fresh : eligible;
      prior = choices[Math.floor(rng() * choices.length)];
      row.forEach((node, lane) => { node.next = prior[lane].map(target => nextRow[target].id); });
    } else {
      prior = null;
      for (const node of row) {
        node.next = nextRow.filter(target => row.length === 1 || nextRow.length === 1 ||
          Math.abs(node.lane - target.lane) <= 1).map(target => target.id);
      }
    }
  }
  return rows.flat();
}

/**
 * Place travel activities from the destination back toward the start.
 * Once the next row is known, there are two checks: each lane has a usable
 * exit even without a trainee, and Keep Moving goes somewhere no other
 * lane reaches without depending on training or another Keep Moving.
 */
export function createMissionTravelTopology(seed, stageActivities) {
  const rng = rngFromSeed(`${seed}:travel-links-v2`);
  const nodes = createMissionRouteTopology();
  const rows = Array.from({ length: ROUTE_STAGES }, (_, i) => nodes.filter(node => node.stage === i + 1));
  let prior = null;

  for (let index = rows.length - 1; index >= 0; index--) {
    const row = rows[index];
    if (row.length === 1) {
      row[0].kind = row[0].stage === ROUTE_MIDPOINT ? 'midpoint' : 'finale';
      prior = null;
      continue;
    }

    const nextRow = rows[index + 1];
    const kinds = [...stageActivities.get(row[0].stage)];
    const directIndex = kinds.indexOf('direct');
    if (nextRow.length === 1) {
      if (directIndex !== -1) throw new RangeError('Keep Moving needs more than one onward stop.');
      prior = null;
    } else {
      const usable = target => nextRow[target].kind !== 'training';
      const eligible = ROW_LINKS.flatMap(pattern => {
        if (!pattern.every(links => links.some(usable))) return [];
        if (directIndex === -1) return [{ pattern, directLanes: [] }];
        const directLanes = pattern.flatMap((links, lane) => links.some(target =>
          usable(target) && nextRow[target].kind !== 'direct' &&
          pattern.every((otherLinks, otherLane) => lane === otherLane || !otherLinks.includes(target))
        ) ? [lane] : []);
        return directLanes.length ? [{ pattern, directLanes }] : [];
      });
      if (!eligible.length) throw new RangeError(`No usable travel links into stage ${nextRow[0].stage}.`);
      const fresh = eligible.filter(({pattern}) => pattern !== prior);
      const choices = fresh.length ? fresh : eligible;
      const { pattern, directLanes } = choices[Math.floor(rng() * choices.length)];
      if (directIndex !== -1) {
        const lane = directLanes[Math.floor(rng() * directLanes.length)];
        [kinds[lane], kinds[directIndex]] = [kinds[directIndex], kinds[lane]];
      }
      row.forEach((node, lane) => { node.next = pattern[lane].map(target => nextRow[target].id); });
      prior = pattern;
    }
    row.forEach((node, lane) => { node.kind = kinds[lane]; });
  }
  return nodes;
}
