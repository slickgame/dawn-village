import { consciousSensor, detectedFor, sensoryVisibleTo } from './sensory.js';
import { breakHidden } from './stealth.js';

export const HOSHINO_BATTLEFIELD_ID = 'hoshino-crossing';
export const DOJO_BATTLEFIELD_ID = 'sparring-dojo';
export const CHARTED_BATTLEFIELD_VERSION = 1;
export const CHARTED_MOVE_RANGE = 3;
export const CHARTED_SIGHT_RANGE = 4;
export const CHARTED_SENSE_RANGE = 5;

export const CHARTED_TERRAIN = Object.freeze({
  open: { label: 'Clear' },
  cover: { label: 'Low rock cover', sprite: 'rock', cover: true },
  rock: { label: 'Low rock cover', sprite: 'rock', cover: true },
  tree: { label: 'Tree', sprite: 'tree', blocks: true },
  wall: { label: 'Barrier', sprite: 'barrier', blocks: true },
  snare: { label: 'Wire snare', sprite: 'snare', stops: true },
  water: { label: 'Shallow water', sprite: 'water' },
  mist: { label: 'Rear mist', sprite: 'mist' }
});
const blocks = kind => CHARTED_TERRAIN[kind]?.blocks === true;
const stops = kind => CHARTED_TERRAIN[kind]?.stops === true;
export const chartedBlocksAt = (battle, point) => blocks(chartedTile(battle, point));
export const chartedCoverAt = (battle, point) => CHARTED_TERRAIN[chartedTile(battle, point)]?.cover === true;

const HOSHINO = {
  id: HOSHINO_BATTLEFIELD_ID,
  rows: 12,
  cols: 4,
  enemyRows: 4,
  squadStartRow: 8,
  initialNorthRow: 3,
  tiles: {
    '2,0': 'cover',
    '3,3': 'cover',
    '4,0': 'wall',
    '5,2': 'wall',
    '5,3': 'snare',
    '6,0': 'cover',
    '7,1': 'cover',
    '7,3': 'cover'
  },
  spawns: {
    ally: [{ row: 8, col: 1 }, { row: 8, col: 2 }, { row: 9, col: 0 }, { row: 9, col: 3 }],
    enemy: [{ row: 3, col: 1 }, { row: 3, col: 2 }]
  }
};

const DOJO = {
  id: DOJO_BATTLEFIELD_ID,
  rows: 6,
  cols: 4,
  moveRange: 2,
  enemyRows: 2,
  squadStartRow: 3,
  fullSurvey: true,
  tiles: { '2,2': 'wall' },
  spawns: {
    ally: [{ row: 3, col: 1 }, { row: 2, col: 1 }],
    enemy: [{ row: 0, col: 1 }, { row: 0, col: 3 }]
  }
};

const presets = new Map([[HOSHINO.id, HOSHINO], [DOJO.id, DOJO]]);

const otherSides = ['ally', 'enemy'];
const chart = battle => battle?.chartedBattlefield;
export const isChartedBattlefield = battle => chart(battle)?.version === CHARTED_BATTLEFIELD_VERSION;
export const chartedMoveRange = battle => chart(battle)?.moveRange === 2 ? 2 : CHARTED_MOVE_RANGE;
export const chartedTileKey = ({ row, col }) => `${row},${col}`;
export const chartedTileLabel = ({ row, col }) => `${String.fromCharCode(65 + col)}${row + 1}`;
export const chartedDistance = (a, b) => a && b ? Math.abs(a.row - b.row) + Math.abs(a.col - b.col) : Infinity;
const sameTile = (a, b) => chartedDistance(a, b) === 0;
const onGrid = (grid, point) => Boolean(grid && point && Number.isInteger(point.row) && Number.isInteger(point.col)
  && point.row >= 0 && point.row < grid.rows && point.col >= 0 && point.col < grid.cols);
const actorById = (battle, id) => battle?.combatants?.find(actor => actor.id === id);
const sameSide = (battle, side) => (battle?.combatants || []).filter(actor => actor.side === side);
const alive = actor => actor?.hp > 0;
const actorTurn = actor => Number(actor.conditionTurn || 0);
const living = battle => (battle?.combatants || []).filter(alive);
const isHidden = actor => actor.hidden === true || Number(actor.conditions?.hidden?.remaining || 0) > 0;
const activeCondition = (actor, id) => Number(actor?.conditions?.[id]?.remaining || 0) > 0;
const immobilized = (actor, forced = false) => actor.formationMovementBlocked
  || (!forced && ['sealing-bind', 'water-prison-channel'].some(id => activeCondition(actor, id)))
  || ['bind', 'restrained', 'immobilized', 'water-prison'].some(id =>
    activeCondition(actor, id) && (!forced || !actor.conditions[id].voluntaryOnly));

export function chartedPosition(battle, id) {
  const positions = chart(battle)?.positions;
  return positions && Object.hasOwn(positions, id) ? positions[id] : null;
}
export function chartedTile(battle, point) {
  return onGrid(chart(battle), point) ? chart(battle).tiles[chartedTileKey(point)] || 'open' : null;
}
export function chartedOnBoard(battle, point) {
  return onGrid(chart(battle), point);
}
export function chartedNeighbors(battle, { row, col }) {
  return [{ row: row - 1, col }, { row, col: col - 1 }, { row, col: col + 1 }, { row: row + 1, col }]
    .filter(point => chartedOnBoard(battle, point));
}
export function chartedArea(battle, center, radius = 1) {
  if (!chartedOnBoard(battle, center)) return [];
  const cells = [];
  for (let row = Math.max(0, center.row - radius); row <= Math.min(chart(battle).rows - 1, center.row + radius); row++) {
    for (let col = Math.max(0, center.col - radius); col <= Math.min(chart(battle).cols - 1, center.col + radius); col++) {
      const point = { row, col };
      if (chartedDistance(center, point) <= radius) cells.push(point);
    }
  }
  return cells;
}

export function chartedLineOfSight(battle, from, to) {
  if (!chartedOnBoard(battle, from) || !chartedOnBoard(battle, to)) return false;
  // Sample each crossed row or column. Two walls that meet at a corner also block sight.
  const steps = Math.max(Math.abs(to.row - from.row), Math.abs(to.col - from.col));
  let previous = from;
  for (let step = 1; step <= steps; step++) {
    const point = {
      row: Math.round(from.row + (to.row - from.row) * step / steps),
      col: Math.round(from.col + (to.col - from.col) * step / steps)
    };
    if (point.row !== previous.row && point.col !== previous.col
      && chartedBlocksAt(battle, { row: point.row, col: previous.col })
      && chartedBlocksAt(battle, { row: previous.row, col: point.col })) return false;
    if (step < steps && chartedBlocksAt(battle, point)) return false;
    previous = point;
  }
  return true;
}

export function chartedTilesInSight(battle, side) {
  if (side === 'ally' && battle?.chartedMovePreview) return new Set(battle.chartedMovePreview.sight);
  const visible = new Set();
  for (const observer of sameSide(battle, side).filter(consciousSensor)) {
    const from = chartedPosition(battle, observer.id);
    for (const point of chartedArea(battle, from, CHARTED_SIGHT_RANGE)) {
      if (chartedLineOfSight(battle, from, point)) visible.add(chartedTileKey(point));
    }
  }
  return visible;
}
export function chartedSurveyedTiles(battle, side) {
  return new Set([...(chart(battle)?.surveyed?.[side] || []), ...chartedTilesInSight(battle, side)]);
}

export function chartedVisible(battle, side, target) {
  if (!target || !alive(target) || !chartedPosition(battle, target.id)) return false;
  if (target.side === side) return true;
  if (side === 'ally' && battle.chartedMovePreview) return battle.chartedMovePreview.contacts.has(target.id);
  const observers = sameSide(battle, side).filter(consciousSensor);
  if (!observers.length || !sensoryVisibleTo({ side }, target)) return false;
  if (detectedFor({ side }, target)) return true;
  const to = chartedPosition(battle, target.id);
  return observers.some(observer => {
    const from = chartedPosition(battle, observer.id);
    return chartedDistance(from, to) <= CHARTED_SIGHT_RANGE && chartedLineOfSight(battle, from, to);
  });
}

export function refreshChartedSurvey(battle) {
  if (!isChartedBattlefield(battle)) return battle;
  const grid = chart(battle);
  const surveyed = Object.fromEntries(otherSides.map(side => [side, [...chartedSurveyedTiles(battle, side)]]));
  const northRows = sameSide(battle, 'ally').filter(consciousSensor).flatMap(actor => {
    const point = chartedPosition(battle, actor.id);
    return point ? [Math.max(0, point.row - CHARTED_SENSE_RANGE)] : [];
  });
  const chartedNorthRow = Math.min(grid.chartedNorthRow, ...northRows);
  return { ...battle, chartedBattlefield: { ...grid, surveyed, chartedNorthRow } };
}

export function createChartedBattlefield(combatants, mapId = HOSHINO_BATTLEFIELD_ID, {
  moveRange, tiles: authoredTiles, rearMist = false
} = {}) {
  const preset = presets.get(mapId);
  if (!preset) return null;
  const { spawns, fullSurvey, initialNorthRow = 0, moveRange: defaultMoveRange, ...layout } = preset;
  const openingMoveRange = moveRange === 2 || moveRange === CHARTED_MOVE_RANGE ? moveRange : defaultMoveRange;
  const mistEnabled = rearMist === true && mapId === HOSHINO_BATTLEFIELD_ID;
  const tiles = { ...layout.tiles };
  for (const [key, kind] of Object.entries(authoredTiles || {})) {
    if (!/^\d+,\d+$/.test(key) || !Object.hasOwn(CHARTED_TERRAIN, kind) || kind === 'mist') continue;
    const [row, col] = key.split(',').map(Number);
    if (onGrid(layout, { row, col })) tiles[key] = kind;
  }
  if (mistEnabled) for (const key of ['10,0', '10,3']) {
    if (!tiles[key] || tiles[key] === 'open') tiles[key] = 'mist';
  }
  const positions = {};
  for (const side of otherSides) {
    const actors = combatants.filter(actor => actor.side === side);
    const start = side === 'ally' ? layout.squadStartRow : 0;
    const end = side === 'ally' ? layout.rows : layout.enemyRows;
    const points = spawns[side].filter(point => !blocks(tiles[chartedTileKey(point)]) && !stops(tiles[chartedTileKey(point)]));
    for (let row = start; row < end; row++) {
      for (let col = 0; col < layout.cols; col++) {
        const point = { row, col };
        const kind = tiles[chartedTileKey(point)];
        if (!blocks(kind) && !stops(kind) && !points.some(p => sameTile(p, point))) {
          points.push(point);
        }
      }
    }
    actors.forEach((actor, index) => {
      if (points[index]) positions[actor.id] = { ...points[index] };
    });
  }
  const knownTiles = [];
  if (fullSurvey) {
    for (let row = 0; row < layout.rows; row++) {
      for (let col = 0; col < layout.cols; col++) knownTiles.push(chartedTileKey({ row, col }));
    }
  }
  const grid = {
    ...layout, tiles, version: CHARTED_BATTLEFIELD_VERSION, positions,
    surveyed: { ally: [...knownTiles], enemy: [...knownTiles] }, chartedNorthRow: initialNorthRow, spentMoves: {},
    ...(openingMoveRange === undefined ? {} : { moveRange: openingMoveRange }),
    ...(mistEnabled ? { rearMist: true } : {})
  };
  return refreshChartedSurvey({ combatants, chartedBattlefield: grid }).chartedBattlefield;
}

function movementContext(battle, actor, knownOnly) {
  const known = knownOnly ? chartedSurveyedTiles(battle, actor.side) : null;
  const tile = point => !known || known.has(chartedTileKey(point)) ? chartedTile(battle, point) : 'open';
  const occupied = new Set(living(battle)
    .filter(unit => unit.id !== actor.id && (!knownOnly || chartedVisible(battle, actor.side, unit)))
    .map(unit => chartedPosition(battle, unit.id)).filter(Boolean).map(chartedTileKey));
  return { tile, occupied };
}
function unspentMove(battle, actor, from) {
  return isChartedBattlefield(battle) && consciousSensor(actor) && from && !immobilized(actor)
    && chart(battle).spentMoves[actor.id] !== actorTurn(actor);
}
function failedPlan(from, reason) {
  return { legal: false, reason, from, to: from, path: [], hazard: null, stopped: null };
}
function makePlan(from, path, hazard = null, stopped = null) {
  return { legal: true, reason: null, from, to: path.at(-1) || from, path, hazard, stopped };
}

export function chartedMoves(battle, actorId, { knownOnly = true, stepLimit } = {}) {
  const mover = actorById(battle, actorId);
  const from = chartedPosition(battle, actorId);
  const moves = new Map();
  if (!unspentMove(battle, mover, from)) return moves;
  const range = chartedMoveRange(battle);
  const maxSteps = Number.isInteger(stepLimit) ? Math.min(range, stepLimit) : range;
  const { tile, occupied } = movementContext(battle, mover, knownOnly);
  const visited = new Set([chartedTileKey(from)]);
  const pending = [{ point: from, path: [] }];
  for (const { point, path } of pending) {
    if (path.length >= maxSteps) continue;
    for (const next of chartedNeighbors(battle, point)) {
      const key = chartedTileKey(next);
      const feature = tile(next);
      if (visited.has(key) || occupied.has(key) || blocks(feature)) continue;
      visited.add(key);
      const steps = [...path, next];
      const snare = stops(feature) ? next : null;
      moves.set(key, makePlan(from, steps, snare, snare ? 'snare' : null));
      if (!snare) pending.push({ point: next, path: steps });
    }
  }
  return moves;
}

export function chartedMovePlan(battle, actorId, to, options) {
  const from = chartedPosition(battle, actorId);
  if (!chartedOnBoard(battle, to)) return failedPlan(from, 'That tile is outside the battlefield.');
  return chartedMoves(battle, actorId, options).get(chartedTileKey(to))
    || failedPlan(from, 'That tile is unavailable for this move.');
}
function followPath(battle, actor, from, steps) {
  const { tile, occupied } = movementContext(battle, actor, false);
  const path = [];
  for (const step of steps) {
    if (!chartedOnBoard(battle, step) || blocks(tile(step)) || occupied.has(chartedTileKey(step))) {
      return makePlan(from, path, null, 'obstruction');
    }
    path.push(step);
    if (stops(tile(step))) return makePlan(from, path, step, 'snare');
  }
  return makePlan(from, path);
}
function updateLocation(battle, actor, plan, spendMove) {
  const grid = chart(battle);
  const leavesMist = actor.terrainMistHidden && plan.path.some(point => chartedTile(battle, point) !== 'mist');
  return refreshChartedSurvey({
    ...battle,
    ...(leavesMist ? { combatants: battle.combatants.map(unit => unit.id === actor.id
      ? { ...breakHidden(unit), terrainMistHidden: false } : unit) } : {}),
    chartedBattlefield: {
      ...grid,
      positions: { ...grid.positions, [actor.id]: plan.to },
      spentMoves: spendMove ? { ...grid.spentMoves, [actor.id]: actorTurn(actor) } : grid.spentMoves
    }
  });
}
export function resolveChartedMove(battle, actorId, to, options = {}) {
  const plan = chartedMovePlan(battle, actorId, to, options);
  if (!plan.legal) return { ...plan, ok: false, battle };
  const actor = actorById(battle, actorId);
  const result = followPath(battle, actor, plan.from, plan.path);
  return { ...result, ok: true, battle: updateLocation(battle, actor, result, true) };
}

export function chartedDisplacementPlan(battle, sourceId, targetId, { direction = 'push', steps = 1, knownOnly = true } = {}) {
  const source = actorById(battle, sourceId);
  const target = actorById(battle, targetId);
  const origin = chartedPosition(battle, sourceId);
  const from = chartedPosition(battle, targetId);
  if (!alive(source) || !alive(target) || !origin || !from || sameTile(origin, from)
    || !Number.isInteger(steps) || steps < 1 || !['push', 'pull'].includes(direction)) {
    return failedPlan(from, 'Invalid displacement.');
  }
  if (target.forcedMovementImmune || target.forcedFormationMovementBlocked || target.anchored
    || activeCondition(target, 'anchored') || immobilized(target, true)) {
    return { ...makePlan(from, [], null, 'obstruction'), blocker: { kind: 'braced', point: from } };
  }
  const sign = direction === 'pull' ? -1 : 1;
  const path = [];
  const view = movementContext(battle, source, knownOnly);
  let current = from;
  for (let count = 0; count < steps; count++) {
    if (direction === 'pull' && chartedDistance(current, origin) === 1) {
      if (path.length) break;
      return { ...makePlan(from, path, null, 'obstruction'), blocker: { kind: 'adjacent', point: null } };
    }
    const guide = direction === 'pull' ? current : from;
    const rowDelta = guide.row - origin.row;
    const colDelta = guide.col - origin.col;
    const rowStep = Math.abs(rowDelta) >= Math.abs(colDelta) ? sign * Math.sign(rowDelta) : 0;
    const colStep = rowStep === 0 ? sign * Math.sign(colDelta) : 0;
    const point = { row: current.row + rowStep, col: current.col + colStep };
    if (!chartedOnBoard(battle, point)) {
      return { ...makePlan(from, path, null, 'obstruction'), blocker: { kind: 'edge', point: null } };
    }
    const feature = view.tile(point);
    const kind = blocks(feature) ? (feature === 'tree' ? 'tree' : 'barrier') : view.occupied.has(chartedTileKey(point)) ? 'occupied' : null;
    if (kind) return { ...makePlan(from, path, null, 'obstruction'), blocker: { kind, point } };
    path.push(point);
    if (stops(feature)) return makePlan(from, path, point, 'snare');
    current = point;
  }
  return makePlan(from, path);
}
export function applyChartedDisplacement(battle, sourceId, targetId, options = {}) {
  const result = chartedDisplacementPlan(battle, sourceId, targetId, { ...options, knownOnly: false });
  if (!result.legal) return { ...result, ok: false, battle };
  return { ...result, ok: true, battle: updateLocation(battle, actorById(battle, targetId), result, false) };
}

export function chartedActionRange(action) {
  if (Number.isFinite(action?.chartedRange)) return Math.max(0, action.chartedRange);
  const tags = action?.tags || [];
  if (tags.includes('Ranged')) return 5;
  if (tags.includes('Reach')) return 2;
  if (tags.includes('Contact') || tags.includes('Melee')
    || action?.formula === 'taijutsu' || action?.formula === 'weapon') return 1;
  return 4;
}
export function chartedTargetPlan(battle, actor, action, target) {
  const from = chartedPosition(battle, actor?.id);
  const to = chartedPosition(battle, target?.id);
  const distance = chartedDistance(from, to);
  const range = chartedActionRange(action);
  const requiresSight = !action?.chartedIgnoreSight;
  const plan = { legal: true, reason: null, range, requiresSight, from, to, distance };
  if (action?.targetType !== 'enemy' || !target) return plan;
  const failure = reason => ({ ...plan, legal: false, reason });
  if (actor?.side === target.side || !alive(target) || !from || !to || target.targetable === false) {
    return failure('Invalid target.');
  }
  if (distance > range) return failure(`Target is outside the ${range}-tile range.`);
  if (!action.area && !chartedVisible(battle, actor?.side, target)) {
    return failure(isHidden(target) ? 'Target is Hidden and not Detected by your squad.' : 'Target is not currently in your squad’s sight.');
  }
  if (requiresSight && !chartedLineOfSight(battle, from, to)) return failure('A barrier blocks this line of sight.');
  return plan;
}
