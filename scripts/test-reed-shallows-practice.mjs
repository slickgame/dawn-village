import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  chartedBlocksAt, chartedMovePlan, chartedNeighbors, chartedPosition, chartedTile, chartedTileKey, chartedTileLabel
} from '../src/chartedBattlefield.js';
import { getCurrentActor, restartCombat } from '../src/combat.js';
import { meterSpeed } from '../src/combatConditions.js';
import { makeReedIsletPractice, makeReedShallowsPractice, reedShallowsSample } from '../src/reedIsletPreview.js';

const rin = 'player-jonin';
const point = tile => ({ row: Number(tile.slice(1)) - 1, col: tile.charCodeAt(0) - 65 });

function route(battle, start, finish, dry) {
  const occupied = new Set(Object.entries(battle.chartedBattlefield.positions)
    .filter(([id]) => id !== rin).map(([, at]) => chartedTileKey(at)));
  const visited = new Set([chartedTileKey(start)]);
  const queue = [[start, []]];
  for (const [at, steps] of queue) {
    if (chartedTileKey(at) === chartedTileKey(finish)) return steps;
    for (const next of chartedNeighbors(battle, at)) {
      const key = chartedTileKey(next);
      if (visited.has(key) || occupied.has(key) || chartedBlocksAt(battle, next) ||
        (dry && chartedTile(battle, next) === 'water')) continue;
      visited.add(key);
      queue.push([next, [...steps, next]]);
    }
  }
}

test('the east-bank shallows are a genuine shortcut on the unchanged Reed map', () => {
  const stock = restartCombat(makeReedIsletPractice());
  const { battle } = makeReedShallowsPractice();
  assert.equal(stock.chartedBattlefield.shallowsControlPrototype, undefined);
  assert.equal(battle.chartedBattlefield.shallowsControlPrototype, true);
  assert.deepEqual(battle.chartedBattlefield.tiles, stock.chartedBattlefield.tiles);
  for (const actor of battle.combatants) {
    assert.deepEqual(actor.stats, stock.combatants.find(unit => unit.id === actor.id).stats);
  }

  const full = route(battle, point('H8'), point('H3'), false);
  const dry = route(battle, point('H8'), point('H3'), true);
  assert.equal(full.length, 5);
  assert.equal(dry.length, 15);
  assert.deepEqual(full.filter(tile => chartedTile(battle, tile) === 'water').map(chartedTileLabel), ['H7', 'H4']);
  assert.equal(dry.some(tile => chartedTile(battle, tile) === 'bridge'), true);
  assert.deepEqual(chartedMovePlan(battle, rin, point('H5')).path.map(chartedTileLabel), ['H7', 'H6', 'H5']);
  assert.deepEqual(chartedMovePlan(battle, rin, point('E8')).path.map(chartedTileLabel), ['G8', 'F8', 'E8']);
  assert.equal(chartedMovePlan(battle, rin, point('G7')).legal, false);
});

test('replays keep identical stats and a real near-ready teammate on the gauge', () => {
  assert.equal(reedShallowsSample('unexpected'), 'random');
  const { battle: normal } = makeReedShallowsPractice('random');
  const { battle: steady } = makeReedShallowsPractice('steady');
  const { battle: fall } = makeReedShallowsPractice('fall');
  assert.equal(normal.chartedBattlefield.shallowsControlSeed, undefined);
  assert.equal(steady.chartedBattlefield.shallowsControlSeed, 'reed-shallows-3');
  assert.equal(fall.chartedBattlefield.shallowsControlSeed, 'reed-shallows-fall');
  assert.deepEqual(steady.gauge, fall.gauge);
  assert.deepEqual(steady.combatants, fall.combatants);
  const first = getCurrentActor(steady);
  assert.equal(first.id, rin);
  assert.equal(chartedTileLabel(chartedPosition(steady, first.id)), 'H8');
  const next = steady.combatants.find(actor => actor.id === steady.order[1]);
  assert.equal(next.side, 'ally');
  const gap = steady.gauge.readyAt[next.id] - steady.gauge.readyAt[first.id];
  assert.ok(gap > 0 && gap < 10 / meterSpeed(first));
});
