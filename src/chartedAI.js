import {
  chartedAttackCover, chartedCoverObject, chartedCoverPoint, chartedDistance, chartedKnownApproachPath, chartedMoveRange, chartedMoves,
  chartedNeighbors, chartedPosition, chartedSurveyedTiles, chartedTargetPlan, chartedTile, chartedTileKey,
  chartedVisible, isChartedBattlefield,
} from './chartedBattlefield.js';

const isAttack = action => !action.disabled && action.targetType === 'enemy' && !action.chartedArea &&
  (action.basePower > 0 || action.powerPerHit > 0);
export const isChartedEarthWallResponse = battle => isChartedBattlefield(battle) &&
  battle.chartedBattlefield.earthWallResponsePrototype === true;

export function directChartedAttack(battle, actor, action, target) {
  if (!action || !target || !isAttack(action)) return false;
  const plan = chartedTargetPlan(battle, actor, action, target);
  return plan.legal && !plan.cover;
}

export function chartedClearPressure(battle, actor, actions, contacts) {
  for (const action of actions) {
    const target = contacts.find(unit => directChartedAttack(battle, actor, action, unit));
    if (target) return { action, targetId: target.id };
  }
  return null;
}

export function chartedBreachAttack(battle, actor, actions, wallId) {
  if (chartedDistance(chartedPosition(battle, actor.id), chartedCoverPoint(wallId)) !== 1) return null;
  // Prefer a no-windup strike over a reserved cast. All prices, cooldowns,
  // valid ranges and intervening cover still come from the engine.
  const action = actions.filter(candidate => isAttack(candidate) &&
    chartedAttackCover(battle, actor, candidate, wallId)?.id === wallId)
    .sort((a, b) => Number(a.handSigns || 0) - Number(b.handSigns || 0) ||
      Number(a.cost || 0) - Number(b.cost || 0))[0];
  return action ? { action, targetId: wallId } : null;
}

function legalFirstMove(battle, actor, path, known, dry) {
  const moves = chartedMoves(battle, actor.id);
  for (const point of path.slice(0, chartedMoveRange(battle)).reverse()) {
    const plan = moves.get(chartedTileKey(point));
    if (plan && !plan.hazard && plan.path.every(step => known.has(chartedTileKey(step)) &&
      (!dry || chartedTile(battle, step) !== 'water'))) return plan.to;
  }
  return null;
}

export function chartedEarthWallResponse(battle, actor, actions, opponents, ordinaryDestination = null) {
  if (!isChartedEarthWallResponse(battle) || actor?.side !== 'enemy') return null;
  const grid = battle.chartedBattlefield;
  const from = chartedPosition(battle, actor.id);
  if (!from) return null;
  const known = chartedSurveyedTiles(battle, actor.side);
  const contacts = opponents.filter(unit => chartedVisible(battle, actor.side, unit));
  const maxSteps = 2 * chartedMoveRange(battle);
  const affected = [];
  for (const [key, terrain] of Object.entries(grid.tiles)) {
    if (terrain !== 'earth-wall' || !known.has(key)) continue;
    const [row, col] = key.split(',').map(Number);
    const wall = { row, col };
    const cover = chartedCoverObject(battle, wall);
    if (!cover) continue;
    const remembered = grid.earthWallLastSeen?.[key];
    const contactGoals = contacts.map(unit => chartedPosition(battle, unit.id));
    const goals = (contactGoals.length ? contactGoals : remembered ? [remembered] : [])
      .flatMap(point => chartedNeighbors(battle, point));
    const goalSets = [goals];
    // A trapped unit can clear its only known exit even if a distant, unreachable
    // contact appears elsewhere on the battlefield.
    if (chartedDistance(from, wall) === 1) {
      const otherExits = chartedNeighbors(battle, from).filter(point => chartedDistance(point, wall) !== 0);
      if (!chartedKnownApproachPath(battle, actor, otherExits, { maxSteps: 1, dryOnly: false })) {
        goalSets.push(chartedNeighbors(battle, wall).filter(point => chartedDistance(point, from) !== 0));
      }
    }
    // Without a sighted or remembered contact, only investigate a nearby
    // wall interrupting the existing southward sweep, never hidden enemies.
    if (!goals.length && from.row < row && row <= 7 && Math.abs(from.col - col) <= 1 && row + 1 < grid.rows) {
      goals.push({ row: row + 1, col });
    }
    for (const destinations of goalSets) {
      const openPath = chartedKnownApproachPath(battle, actor, destinations, { maxSteps, openWall: wall, dryOnly: false });
      if (!openPath?.some(point => chartedTileKey(point) === key)) continue;
      const currentPath = chartedKnownApproachPath(battle, actor, destinations, { maxSteps, dryOnly: false });
      if (currentPath && currentPath.length <= openPath.length) continue;
      const dryRoute = chartedKnownApproachPath(battle, actor, destinations, { maxSteps });
      affected.push({ cover, openPath, dryRoute });
      break;
    }
  }
  if (!affected.length) return null;
  const pressure = chartedClearPressure(battle, actor, actions, contacts);
  if (pressure) return { kind: 'pressure', intent: pressure };
  if (ordinaryDestination) {
    const ordinary = chartedMoves(battle, actor.id).get(chartedTileKey(ordinaryDestination));
    if (ordinary && !ordinary.hazard && ordinary.path.every(step => known.has(chartedTileKey(step)))) {
      const projected = { ...battle, chartedBattlefield: { ...grid,
        positions: { ...grid.positions, [actor.id]: ordinaryDestination } } };
      if (chartedClearPressure(projected, actor, actions, contacts)) return { kind: 'pressure', destination: ordinaryDestination };
    }
  }
  const detours = affected.filter(entry => entry.dryRoute?.length)
    .sort((a, b) => a.dryRoute.length - b.dryRoute.length);
  for (const { dryRoute } of detours) {
    const destination = legalFirstMove(battle, actor, dryRoute, known, true);
    if (destination) return { kind: 'detour', destination };
  }
  for (const { cover, openPath } of affected.sort((a, b) => a.openPath.length - b.openPath.length)) {
    const intent = chartedBreachAttack(battle, actor, actions, cover.id);
    if (intent) return { kind: 'breach', wallId: cover.id, intent };
    const beforeWall = openPath.slice(0, openPath.findIndex(point => chartedTileKey(point) === chartedTileKey(cover.point)));
    const destination = legalFirstMove(battle, actor, beforeWall, known, false);
    if (destination) return { kind: 'breach', wallId: cover.id, destination };
  }
  return null;
}
