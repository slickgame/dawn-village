import { consciousSensor, detectedFor, sensoryVisibleTo } from './sensory.js';
import { breakHidden } from './stealth.js';
import { rngFromSeed } from './generator.js';
import { illusionStat } from './illusionStats.js';
import { LANTERN_RUN_BATTLEFIELD_ID, lanternEscortObjects } from './lanternEscort.js';
export { LANTERN_RUN_BATTLEFIELD_ID } from './lanternEscort.js';

export const HOSHINO_BATTLEFIELD_ID = 'hoshino-crossing';
export const DOJO_BATTLEFIELD_ID = 'sparring-dojo';
export const REED_ISLET_BATTLEFIELD_ID = 'reed-islet';
export const REED_ISLET_CAMPAIGN_RULES = 'footbridge-v1';
export const CHARTED_BATTLEFIELD_VERSION = 1;
export const CHARTED_MOVE_RANGE = 3;
export const CHARTED_SIGHT_RANGE = 4;
export const CHARTED_SENSE_RANGE = 5;
export const SHALLOWS_ACTION_DELAY = 10;
export const REED_BRIDGE_MANTLET_TERRAIN = 'bridge-mantlet';
export const REED_BRIDGE_MANTLET_TILES = Object.freeze([
  Object.freeze({ row: 4, col: 1 }), // B5, west of the bridge
  Object.freeze({ row: 5, col: 3 }), // D6, east of the bridge
]);

export const CHARTED_TERRAIN = Object.freeze({
  open: { label: 'Clear' },
  cover: { label: 'Low rock cover', sprite: 'rock', cover: true, blocks: true, maxHp: 80 },
  rock: { label: 'Low rock cover', sprite: 'rock', cover: true, blocks: true, maxHp: 80 },
  tree: { label: 'Tree', sprite: 'tree', blocks: true, opaque: true, maxHp: 60 },
  wall: { label: 'Barrier', sprite: 'barrier', blocks: true, opaque: true, maxHp: 100 },
  'earth-wall': { label: 'Earth Wall', sprite: 'barrier', cover: true, blocks: true, opaque: true, maxHp: 40 },
  [REED_BRIDGE_MANTLET_TERRAIN]: { label: 'Timber mantlet', sprite: 'bridge-mantlet', cover: true, blocks: true,
    maxHp: 50, destroyedTerrain: 'deep-water' },
  snare: { label: 'Wire snare', sprite: 'snare', stops: true, damage: 12 },
  fire: { label: 'Ground fire', sprite: 'fire', stops: true, damage: 10 },
  water: { label: 'Shallow water', sprite: 'water' },
  'deep-water': { label: 'Deep channel', blocks: true },
  bridge: { label: 'Dry footbridge' },
  'raised-ground': { label: 'Dry gravel islet' },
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

const LANTERN_RUN = {
  id: LANTERN_RUN_BATTLEFIELD_ID,
  rows: 12,
  cols: 4,
  enemyRows: 5,
  squadStartRow: 9,
  initialNorthRow: 4,
  tiles: { '5,3': 'rock', '6,0': 'tree', '7,0': 'rock', '7,1': 'wall' },
  spawns: {
    ally: [{ row: 9, col: 2 }, { row: 9, col: 3 }, { row: 10, col: 2 }, { row: 10, col: 3 }],
    enemy: [{ row: 4, col: 2 }, { row: 4, col: 1 }, { row: 4, col: 3 }]
  }
};

const LANTERN_RUN_EXTENDED = {
  ...LANTERN_RUN,
  rows: 16,
  tiles: { ...LANTERN_RUN.tiles, '10,3': 'rock', '11,1': 'rock' },
  spawns: { ...LANTERN_RUN.spawns,
    ally: [{ row: 9, col: 2 }, { row: 9, col: 3 }, { row: 12, col: 3 }, { row: 11, col: 3 }] }
};

// North to south, columns A–H. Confirmed Reed Islet preview concept B.
const reedIsletRows = [
  '..#.....',
  '.....#..',
  '........',
  '~~=~~~~w',
  '~~=~~~#i',
  '~~=~~~ii',
  '~~=~~~~w',
  '.#......',
  '......#.',
  '........'
];
const reedIsletTerrain = { '#': 'cover', '~': 'deep-water', '=': 'bridge', i: 'raised-ground', w: 'water' };
const REED_ISLET = {
  id: REED_ISLET_BATTLEFIELD_ID,
  rows: reedIsletRows.length,
  cols: reedIsletRows[0].length,
  enemyRows: 3,
  squadStartRow: 8,
  fullSurvey: true,
  tiles: Object.fromEntries(reedIsletRows.flatMap((line, row) => [...line].flatMap((symbol, col) =>
    reedIsletTerrain[symbol] ? [[`${row},${col}`, reedIsletTerrain[symbol]]] : []))),
  // G5 is a rock over the channel; breaking it does not create dry ground.
  coverUnderlay: { '4,6': 'deep-water' },
  spawns: {
    ally: [{ row: 8, col: 2 }, { row: 8, col: 3 }, { row: 8, col: 4 }, { row: 9, col: 3 }],
    // The authored contact's enemy order is Reed Lookout, Toll Enforcer.
    enemy: [{ row: 5, col: 6 }, { row: 2, col: 2 }]
  }
};

const presets = new Map([[HOSHINO.id, HOSHINO], [DOJO.id, DOJO], [LANTERN_RUN.id, LANTERN_RUN], [REED_ISLET.id, REED_ISLET]]);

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

// All charted rays sample the same tiles in traversal order.
export function* chartedLineTiles(battle, from, to) {
  if (!chartedOnBoard(battle, from) || !chartedOnBoard(battle, to)) return;
  const steps = Math.max(Math.abs(to.row - from.row), Math.abs(to.col - from.col));
  for (let step = 1; step <= steps; step++) {
    yield {
      row: Math.round(from.row + (to.row - from.row) * step / steps),
      col: Math.round(from.col + (to.col - from.col) * step / steps)
    };
  }
}

// Passing exactly between two solid corners is blocked. A lone touched corner
// leaves a clear ray.
function firstLineBlocker(battle, from, to, blocksPoint, includeEnd) {
  let previous = from;
  for (const point of chartedLineTiles(battle, from, to)) {
    if (point.row !== previous.row && point.col !== previous.col) {
      const rowCorner = { row: point.row, col: previous.col };
      const colCorner = { row: previous.row, col: point.col };
      if (blocksPoint(rowCorner) && blocksPoint(colCorner)) return rowCorner;
    }
    if ((includeEnd || !sameTile(point, to)) && blocksPoint(point)) return point;
    previous = point;
  }
  return null;
}

export function chartedSightBlocker(battle, from, to, known = null) {
  return firstLineBlocker(battle, from, to, point =>
    (!known || known.has(chartedTileKey(point))) && CHARTED_TERRAIN[chartedTile(battle, point)]?.opaque, false);
}

export function chartedLineOfSight(battle, from, to) {
  return chartedOnBoard(battle, from) && chartedOnBoard(battle, to) && !chartedSightBlocker(battle, from, to);
}

export function chartedCoverObject(battle, point) {
  const tile = chartedTile(battle, point);
  const maxHp = CHARTED_TERRAIN[tile]?.maxHp;
  if (!maxHp) return null;
  const key = chartedTileKey(point);
  const hp = battle.chartedBattlefield.coverHp?.[key] ?? maxHp;
  const kind = tile === 'cover' ? 'rock' : tile;
  const name = kind === 'rock' ? 'Rock' : kind === 'wall' && battle.chartedBattlefield.id === DOJO_BATTLEFIELD_ID
    ? 'Pillar' : CHARTED_TERRAIN[kind].label;
  return { id: 'cover:' + key, point, kind, name, hp, maxHp };
}

export function chartedCoverPoint(id) {
  const match = typeof id === 'string' && /^cover:(\d+),(\d+)$/.exec(id);
  return match ? { row: Number(match[1]), col: Number(match[2]) } : null;
}

const intangibleAttack = action => action?.category === 'Genjutsu' || action?.formula === 'genjutsu' ||
  action?.canonicalGenjutsu || action?.intangible || action?.tags?.includes('Intangible');
export const chartedPiercingAttack = action => action?.piercing || action?.bypassCover || action?.id === 'piercing-chakra-slash' ||
  action?.tags?.some(tag => tag === 'Piercing' || tag === 'Pierce' || tag === 'Bypass Cover');

export function chartedActionNeedsSight(action) {
  if (action?.chartedIgnoreSight || chartedPiercingAttack(action)) return false;
  return !intangibleAttack(action) || action.tags?.includes('Visual') === true;
}

export function chartedCanStrikeCover(action) {
  return action?.targetType === 'enemy' && !action.area && !action.chartedArea && !action.bandTargets &&
    !intangibleAttack(action) && (Number(action.basePower) > 0 || Number(action.powerPerHit) > 0);
}

export function chartedShotBlocker(battle, from, to, known = null) {
  return firstLineBlocker(battle, from, to, point => (!known || known.has(chartedTileKey(point))) &&
    Boolean(CHARTED_TERRAIN[chartedTile(battle, point)]?.maxHp), true);
}

export function chartedAttackCover(battle, actor, action, targetId, { knownOnly = true } = {}) {
  if (!isChartedBattlefield(battle) || !actor || !chartedCanStrikeCover(action)) return null;
  const from = chartedPosition(battle, actor.id);
  const explicit = chartedCoverPoint(targetId);
  const to = explicit || chartedPosition(battle, targetId);
  if (!to || chartedDistance(from, to) > chartedActionRange(action)) return null;
  const known = knownOnly ? chartedSurveyedTiles(battle, actor.side) : null;
  if (explicit) {
    if (known && (actor.side === 'ally' && to.row < battle.chartedBattlefield.chartedNorthRow || !known.has(chartedTileKey(to)))) return null;
    if (!chartedCoverObject(battle, to)) return null;
  } else {
    const target = actorById(battle, targetId);
    if (!target || target.side === actor.side || target.hp <= 0 || target.targetable === false ||
        knownOnly && !chartedVisible(battle, actor.side, target)) return null;
  }
  if (chartedPiercingAttack(action)) return explicit ? chartedCoverObject(battle, to) : null;
  const point = chartedShotBlocker(battle, from, to, known);
  return point ? chartedCoverObject(battle, point) : null;
}

// Older charts allowed fighters to stand on low rocks. Preserve their saved
// positions and clear only the overlapping legacy props on first load.
export function restoreChartedCover(battle) {
  if (!isChartedBattlefield(battle) || battle.chartedBattlefield.coverHp) return battle;
  const grid = battle.chartedBattlefield;
  const tiles = { ...grid.tiles };
  for (const point of Object.values(grid.positions || {})) {
    if (!chartedOnBoard(battle, point)) continue;
    const key = chartedTileKey(point);
    if (tiles[key] === 'rock' || tiles[key] === 'cover') delete tiles[key];
  }
  return { ...battle, chartedBattlefield: { ...grid, tiles, coverHp: {} } };
}

export function damageChartedCover(battle, point, amount) {
  const cover = chartedCoverObject(battle, point);
  if (!cover || !Number.isFinite(amount) || Math.round(amount) <= 0) return battle;
  const key = chartedTileKey(point);
  const grid = battle.chartedBattlefield;
  const hp = Math.max(0, cover.hp - Math.round(amount));
  const coverHp = { ...grid.coverHp, [key]: hp };
  if (hp) return { ...battle, chartedBattlefield: { ...grid, coverHp } };
  delete coverHp[key];
  const tiles = { ...grid.tiles };
  const underlay = CHARTED_TERRAIN[cover.kind]?.destroyedTerrain || grid.coverUnderlay?.[key];
  if (underlay) tiles[key] = underlay;
  else delete tiles[key];
  const wallContacts = grid.earthWallLastSeen ? { ...grid.earthWallLastSeen } : null;
  if (wallContacts) delete wallContacts[key];
  return refreshChartedSurvey({ ...battle, chartedBattlefield: { ...grid, tiles, coverHp,
    ...(wallContacts ? { earthWallLastSeen: wallContacts } : {}) } });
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

/** Install the mantlets once, without changing unversioned Reed layouts. */
export function withReedBridgeMantlets(battle) {
  const grid = chart(battle);
  if (!isChartedBattlefield(battle) || grid.id !== REED_ISLET_BATTLEFIELD_ID || grid.reedBridgeMantlets ||
      REED_BRIDGE_MANTLET_TILES.some(point => chartedTile(battle, point) !== 'deep-water')) return battle;
  const tiles = { ...grid.tiles };
  const coverUnderlay = { ...grid.coverUnderlay };
  const coverHp = { ...grid.coverHp };
  for (const point of REED_BRIDGE_MANTLET_TILES) {
    const key = chartedTileKey(point);
    coverUnderlay[key] = tiles[key];
    tiles[key] = REED_BRIDGE_MANTLET_TERRAIN;
    delete coverHp[key];
  }
  return refreshChartedSurvey({ ...battle, chartedBattlefield: { ...grid, tiles, coverUnderlay, coverHp,
    reedBridgeMantlets: true } });
}

export function createChartedBattlefield(combatants, mapId = HOSHINO_BATTLEFIELD_ID, {
  moveRange, tiles: authoredTiles, rearMist = false, objects: authoredObjects = {}, openingKeys = {}, lanternLayout
} = {}) {
  const preset = mapId === LANTERN_RUN_BATTLEFIELD_ID && lanternLayout === 'extended' ? LANTERN_RUN_EXTENDED : presets.get(mapId);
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
  const objects = Object.fromEntries(Object.entries(authoredObjects).filter(([key]) => {
    const [row, col] = key.split(',').map(Number);
    return onGrid(layout, {row, col}) && !blocks(tiles[key]) && !stops(tiles[key]);
  }));
  const spawnable = point => {
    const key = chartedTileKey(point);
    return !blocks(tiles[key]) && !stops(tiles[key]) && !objects[key]?.blocks;
  };
  const positions = {};
  for (const side of otherSides) {
    const actors = combatants.filter(actor => actor.side === side);
    const start = side === 'ally' ? layout.squadStartRow : 0;
    const end = side === 'ally' ? layout.rows : layout.enemyRows;
    const points = spawns[side].filter(spawnable);
    for (let row = start; row < end; row++) {
      for (let col = 0; col < layout.cols; col++) {
        const point = { row, col };
        if (spawnable(point) && !points.some(p => sameTile(p, point))) {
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
    ...layout, tiles, coverHp: {}, ...(Object.keys(objects).length ? {objects, openingKeys:{...openingKeys}} : {}), version: CHARTED_BATTLEFIELD_VERSION, positions,
    surveyed: { ally: [...knownTiles], enemy: [...knownTiles] }, chartedNorthRow: initialNorthRow, spentMoves: {},
    ...(openingMoveRange === undefined ? {} : { moveRange: openingMoveRange }),
    ...(mistEnabled ? { rearMist: true } : {})
  };
  return refreshChartedSurvey({ combatants, chartedBattlefield: grid }).chartedBattlefield;
}

function movementContext(battle, actor, knownOnly) {
  const known = knownOnly ? chartedSurveyedTiles(battle, actor.side) : null;
  const tile = point => !known || known.has(chartedTileKey(point)) ? chartedTile(battle, point) : 'open';
  const occupied = new Set();
  const transitBlocked = new Set();
  for (const unit of living(battle)) {
    if (unit.id === actor.id || (knownOnly && !chartedVisible(battle, actor.side, unit))) continue;
    const point = chartedPosition(battle, unit.id);
    if (!point) continue;
    const key = chartedTileKey(point);
    occupied.add(key);
    if (unit.side !== actor.side) transitBlocked.add(key);
  }
  const fieldObjects = chart(battle).lanternEscort
    ? { ...chart(battle).objects, ...lanternEscortObjects(battle) } : chart(battle).objects;
  for (const [key, object] of Object.entries(fieldObjects || {})) {
    if (object.blocks && (!known || known.has(key))) {
      occupied.add(key);
      transitBlocked.add(key);
    }
  }
  return { tile, occupied, transitBlocked };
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

/** Grid movement adds recovery points per tile traveled, charged when the mover's turn ends. */
export const chartedMoveRecovery = path => path.length * 5;

export function chartedMoves(battle, actorId, { knownOnly = true, stepLimit } = {}) {
  const mover = actorById(battle, actorId);
  const from = chartedPosition(battle, actorId);
  const moves = new Map();
  if (!unspentMove(battle, mover, from)) return moves;
  const range = chartedMoveRange(battle);
  const maxSteps = Number.isInteger(stepLimit) ? Math.min(range, stepLimit) : range;
  const { tile, occupied, transitBlocked } = movementContext(battle, mover, knownOnly);
  const visited = new Set([chartedTileKey(from)]);
  const pending = [{ point: from, path: [] }];
  for (const { point, path } of pending) {
    if (path.length >= maxSteps) continue;
    for (const next of chartedNeighbors(battle, point)) {
      const key = chartedTileKey(next);
      const feature = tile(next);
      const landingBlocked = occupied.has(key);
      // Allies are intermediate steps only. A hazard that forces a stop
      // cannot be crossed if its landing tile is already occupied.
      if (visited.has(key) || transitBlocked.has(key) || blocks(feature) || (landingBlocked && stops(feature))) continue;
      visited.add(key);
      const steps = [...path, next];
      const snare = stops(feature) ? next : null;
      if (!landingBlocked) moves.set(key, makePlan(from, steps, snare, snare ? feature : null));
      if (!snare) pending.push({ point: next, path: steps });
    }
  }
  return moves;
}

export function chartedMovePlan(battle, actorId, to, options) {
  const from = chartedPosition(battle, actorId);
  if (!chartedOnBoard(battle, to)) return failedPlan(from, 'That tile is outside the battlefield.');
  const plan = chartedMoves(battle, actorId, options).get(chartedTileKey(to))
    || failedPlan(from, 'That tile is unavailable for this move.');
  if (!plan.legal || chart(battle).shallowsControlPrototype !== true) return plan;
  const actor = actorById(battle, actorId);
  const view = movementContext(battle, actor, options?.knownOnly !== false);
  const firstShallow = plan.path.find(point => view.tile(point) === 'water');
  return firstShallow ? { ...plan, shallowsCheck: shallowsOdds(actor, firstShallow) } : plan;
}

function shallowsOdds(actor, tile) {
  const control = illusionStat(actor, 'Control');
  const successChance = Math.round(Math.max(25, Math.min(95, 30 + .7 * control)));
  return { tile, control, successChance, delay: SHALLOWS_ACTION_DELAY };
}

/** Rank surveyed approach routes without moving the actor or uncovering new tiles. */
export function chartedKnownApproachPath(battle, actor, goals, { maxSteps, openWall, dryOnly = true }) {
  const from = chartedPosition(battle, actor.id);
  if (!from || !goals.length) return null;
  const goalKeys = new Set(goals.map(chartedTileKey));
  const known = chartedSurveyedTiles(battle, actor.side);
  const { tile, occupied, transitBlocked } = movementContext(battle, actor, true);
  const openAt = openWall && chartedTileKey(openWall);
  const visited = new Set([chartedTileKey(from)]);
  const queue = [{ point: from, path: [] }];
  for (const { point, path } of queue) {
    const key = chartedTileKey(point);
    if (goalKeys.has(key) && !occupied.has(key)) return path;
    if (path.length >= maxSteps) continue;
    for (const next of chartedNeighbors(battle, point)) {
      const nextKey = chartedTileKey(next);
      if (visited.has(nextKey) || !known.has(nextKey) || transitBlocked.has(nextKey)) continue;
      const feature = nextKey === openAt && tile(next) === 'earth-wall'
        ? battle.chartedBattlefield.coverUnderlay?.[nextKey] || 'open' : tile(next);
      if (blocks(feature) || stops(feature) || dryOnly && feature === 'water') continue;
      visited.add(nextKey);
      queue.push({ point: next, path: [...path, next] });
    }
  }
  return null;
}
function followPath(battle, actor, from, steps) {
  const grid = chart(battle);
  const { tile, occupied, transitBlocked } = movementContext(battle, actor, false);
  const path = [];
  let lastFreeLanding = 0;
  let shallowsCheck = null;
  // If the actual move discovers an obstruction past an allied transit
  // step, stop at the last legal landing, never on a teammate.
  const complete = plan => shallowsCheck ? { ...plan, shallowsCheck: { ...shallowsCheck, landing: plan.to } } : plan;
  const obstructed = () => complete(makePlan(from, path.slice(0, lastFreeLanding), null, 'obstruction'));
  for (const step of steps) {
    if (!chartedOnBoard(battle, step)) return obstructed();
    const key = chartedTileKey(step);
    const feature = tile(step);
    const landingBlocked = occupied.has(key);
    if (blocks(feature) || transitBlocked.has(key) || (landingBlocked && stops(feature))) return obstructed();
    path.push(step);
    if (!landingBlocked) lastFreeLanding = path.length;
    if (!shallowsCheck && grid.shallowsControlPrototype === true && feature === 'water') {
      const odds = shallowsOdds(actor, step);
      const count = Number(grid.shallowsControlRolls || 0);
      const random = typeof grid.shallowsControlSeed === 'string'
        ? rngFromSeed(`${grid.shallowsControlSeed}:${count}`) : Math.random;
      const rolled = Math.floor(random() * 100) + 1;
      shallowsCheck = { ...odds, rolled, passed: rolled <= odds.successChance };
      if (!shallowsCheck.passed) return complete(makePlan(from, path.slice(0, lastFreeLanding), null, 'shallows-control'));
    }
    if (stops(feature)) return complete(makePlan(from, path, step, feature));
  }
  return lastFreeLanding === path.length ? complete(makePlan(from, path)) : obstructed();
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
      spentMoves: spendMove ? { ...grid.spentMoves, [actor.id]: actorTurn(actor) } : grid.spentMoves,
      ...(plan.shallowsCheck ? { shallowsControlRolls: Number(grid.shallowsControlRolls || 0) + 1 } : {})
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
    const kind = blocks(feature) ? (feature === 'tree' ? 'tree' : feature === 'rock' || feature === 'cover' ? 'rock' : 'barrier') : view.occupied.has(chartedTileKey(point)) ? 'occupied' : null;
    if (kind) return { ...makePlan(from, path, null, 'obstruction'), blocker: { kind, point } };
    path.push(point);
    if (stops(feature)) return makePlan(from, path, point, feature);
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
  const coverPoint = chartedCoverPoint(target?.id);
  const to = coverPoint || chartedPosition(battle, target?.id);
  const distance = chartedDistance(from, to);
  const range = chartedActionRange(action);
  const requiresSight = chartedActionNeedsSight(action);
  const plan = { legal: true, reason: null, range, requiresSight, from, to, distance };
  if (action?.targetType !== 'enemy' || !target) return plan;
  const failure = reason => ({ ...plan, legal: false, reason });
  if (actor?.side === target.side || !alive(target) || !from || !to || target.targetable === false) {
    return failure('Invalid target.');
  }
  if (distance > range) return failure(`Target is outside the ${range}-tile range.`);
  if (coverPoint) {
    const cover = chartedAttackCover(battle, actor, action, target.id);
    return cover ? { ...plan, cover } : failure('Choose a surveyed obstacle and a damaging technique.');
  }
  if (!action.area && !chartedVisible(battle, actor?.side, target)) {
    return failure(isHidden(target) ? 'Target is Hidden and not Detected by your squad.' : 'Target is not currently in your squad’s sight.');
  }
  const cover = chartedAttackCover(battle, actor, action, target.id);
  if (cover) return { ...plan, cover };
  if (requiresSight && !chartedLineOfSight(battle, from, to)) {
    const blocker = chartedSightBlocker(battle, from, to, chartedSurveyedTiles(battle, actor.side));
    return { ...failure('A barrier blocks this line of sight.'), blocker };
  }
  return plan;
}
