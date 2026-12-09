import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CHARTED_MOVE_RANGE, CHARTED_TERRAIN, HOSHINO_BATTLEFIELD_ID, REED_ISLET_BATTLEFIELD_ID,
  chartedBlocksAt, chartedCoverObject, chartedMovePlan, chartedMoveRange, chartedNeighbors, chartedPosition,
  chartedTile, chartedTileKey, chartedTileLabel, chartedVisible, createChartedBattlefield, damageChartedCover,
  resolveChartedMove
} from '../src/chartedBattlefield.js';

const labels = ['S1', 'S2', 'S3', 'S4', 'RL', 'TE'];
const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const fixture = (id = REED_ISLET_BATTLEFIELD_ID) => {
  const combatants = labels.map((id, index) => ({ id, name: id, side: index < 4 ? 'ally' : 'enemy', hp: 50 }));
  return { combatants, chartedBattlefield: createChartedBattlefield(combatants, id) };
};
const symbols = { open: '.', cover: '#', bridge: '=', water: 'w', 'deep-water': '~', 'raised-ground': 'i' };
const approved = [
  '..#.....', '.....#..', '........', '~~=~~~~w', '~~=~~~#i',
  '~~=~~~ii', '~~=~~~~w', '.#......', '......#.', '........'
];

// Geometry only, matching the concept's path measurements. Actors are tested
// separately so occupied starts don't turn a terrain path into a false failure.
function route(battle, start, end, forbid = new Set()) {
  const queue = [[point(start), [start]]];
  const visited = new Set([chartedTileKey(point(start))]);
  for (const [p, path] of queue) {
    if (chartedTileLabel(p) === end) return path;
    for (const q of chartedNeighbors(battle, p)) {
      const key = chartedTileKey(q);
      if (visited.has(key) || chartedBlocksAt(battle, q) || forbid.has(chartedTile(battle, q))) continue;
      visited.add(key);
      queue.push([q, [...path, chartedTileLabel(q)]]);
    }
  }
  return null;
}

test('the opt-in Reed Islet preset uses the exact approved 8×10 grid and six authored spawns', () => {
  const battle = fixture();
  const grid = battle.chartedBattlefield;
  assert.deepEqual([grid.cols, grid.rows], [8, 10]);
  const actual = Array.from({ length: grid.rows }, (_, row) => Array.from({ length: grid.cols }, (_, col) =>
    symbols[chartedTile(battle, { row, col })]).join(''));
  assert.deepEqual(actual, approved);
  assert.deepEqual(labels.map(id => chartedTileLabel(chartedPosition(battle, id))), ['C9', 'D9', 'E9', 'D10', 'G6', 'C3']);
  assert.equal(grid.surveyed.ally.length, 80);
  assert.equal(grid.chartedNorthRow, 0);
  assert.equal(chartedVisible(battle, 'ally', battle.combatants.at(-1)), false, 'surveying terrain does not reveal distant units');
  assert.equal(chartedMoveRange(battle), CHARTED_MOVE_RANGE);
  const priorMap = fixture(HOSHINO_BATTLEFIELD_ID);
  assert.equal(priorMap.chartedBattlefield.rows, 12);
  assert.equal(priorMap.chartedBattlefield.coverUnderlay, undefined);
  assert.ok(!Object.values(priorMap.chartedBattlefield.tiles).includes('deep-water'));
});

test('Reed Islet has a 7-step dry bridge and an independent 15-step route through both shallows', () => {
  const battle = fixture();
  const dry = route(battle, 'D9', 'C3', new Set(['water']));
  assert.equal(dry.length - 1, 7);
  assert.deepEqual(dry.filter(label => chartedTile(battle, point(label)) === 'bridge'), ['C7', 'C6', 'C5', 'C4']);
  const flank = route(battle, 'D9', 'C3', new Set(['bridge']));
  assert.equal(flank.length - 1, 15);
  assert.deepEqual(flank.filter(label => chartedTile(battle, point(label)) === 'water'), ['H7', 'H4']);
  assert.deepEqual(flank.filter(label => chartedTile(battle, point(label)) === 'raised-ground'), ['H6', 'H5']);
  assert.equal(route(battle, 'D9', 'C3', new Set(['bridge', 'water'])), null);
});

test('real movement permits dry planks and shallows but not deep channel or rock cover', () => {
  const battle = fixture();
  assert.equal(chartedTile(battle, point('C7')), 'bridge');
  const deck = resolveChartedMove(battle, 'S1', point('C7'));
  assert.equal(deck.ok, true);
  assert.equal(deck.hazard, null);
  assert.deepEqual(chartedPosition(deck.battle, 'S1'), point('C7'));
  assert.equal(chartedMovePlan(battle, 'S1', point('B7')).legal, false);
  assert.equal(chartedMovePlan(battle, 'S1', point('B8')).legal, false);
  const grid = battle.chartedBattlefield;
  const onEastBank = { ...battle, chartedBattlefield: { ...grid, positions: { ...grid.positions, S1: point('H8') } } };
  const islet = resolveChartedMove(onEastBank, 'S1', point('H5'));
  assert.equal(islet.ok, true);
  assert.deepEqual(islet.path.map(chartedTileLabel), ['H7', 'H6', 'H5']);
  assert.equal(islet.hazard, null, 'shallow water is passable, not a stop hazard');
  assert.equal(CHARTED_TERRAIN['deep-water'].opaque, undefined, 'water blocks movement, not sight');
});

test('rock cover is destructible, restoring the original underlying terrain', () => {
  const battle = fixture();
  const wetRock = point('G5');
  assert.equal(chartedCoverObject(battle, wetRock).maxHp, 80);
  const chipped = damageChartedCover(battle, wetRock, 30);
  assert.equal(chartedCoverObject(chipped, wetRock).hp, 50);
  const broken = damageChartedCover(chipped, wetRock, 50);
  assert.equal(chartedCoverObject(broken, wetRock), null);
  assert.equal(chartedTile(broken, wetRock), 'deep-water');
  assert.equal(chartedBlocksAt(broken, wetRock), true);
  const dryRock = point('B8');
  const cleared = damageChartedCover(battle, dryRock, 80);
  assert.equal(chartedTile(cleared, dryRock), 'open');
  assert.equal(chartedBlocksAt(cleared, dryRock), false);
});
