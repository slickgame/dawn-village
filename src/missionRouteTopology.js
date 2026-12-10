export const ROUTE_STAGES = 12;
export const ROUTE_MIDPOINT = 6;
export const ACTIVITY_ROUTE_STAGES = Object.freeze(
  Array.from({ length: ROUTE_STAGES }, (_, index) => index + 1)
    .filter(stage => stage !== ROUTE_MIDPOINT && stage !== ROUTE_STAGES)
);

/**
 * The original three-lane mission chart. Required beats converge at row 6
 * and row 12. Outside those beats, a route can move one lane left or right.
 * Activities are supplied by the mission engine, not by this topology.
 */
export function createMissionRouteTopology() {
  const nodes = [];
  for (let stage = 1; stage <= ROUTE_STAGES; stage++) {
    const count = stage === ROUTE_MIDPOINT || stage === ROUTE_STAGES ? 1 : 3;
    for (let lane = 0; lane < count; lane++) nodes.push({ id: `${stage}:${lane}`, stage, lane, next: [] });
  }
  for (const node of nodes) {
    node.next = nodes.filter(target => target.stage === node.stage + 1 &&
      (target.stage === ROUTE_MIDPOINT || target.stage === ROUTE_STAGES ||
        node.stage === ROUTE_MIDPOINT || Math.abs(node.lane - target.lane) <= 1))
      .map(target => target.id);
  }
  return nodes;
}
