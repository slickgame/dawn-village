import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chartedEarthWallResponse } from '../src/chartedAI.js';
import {
  chartedCoverObject, chartedMovePlan, chartedPosition, chartedTile, chartedTileKey, chartedTileLabel, chartedVisible,
} from '../src/chartedBattlefield.js';
import { chartedTargetCode } from '../src/chartedCombat.js';
import { getAvailableActions, getCurrentActor, playerAct } from '../src/combat.js';
import { makeEarthWallPractice } from '../src/earthWallPractice.js';
import { rngFromSeed } from '../src/generator.js';

const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const unit = (state, name) => state.combatants.find(actor => actor.name === name);
const position = (state, id) => chartedTileLabel(chartedPosition(state, id));
const ownTurns = (state, id) => Number(state.gauge.turns?.[id] || 0);
const away = state => state.combatants.filter(actor => actor.side === 'ally');

function exercise({ setup, wall, enemy, responsePolicy, limit, seed = 'earth-wall-ai', cast = true }) {
  const random = Math.random;
  Math.random = rngFromSeed(seed);
  try {
    const { battle: start } = makeEarthWallPractice({ scenario: 'enemy-response', setup, responsePolicy });
    const id = unit(start, enemy).id;
    const site = point(wall);
    const rin = getCurrentActor(start);
    assert.equal(rin.name, 'Rin');
    assert.equal(chartedEarthWallResponse(start, unit(start, enemy), getAvailableActions(unit(start, enemy), start), away(start)), null,
      'Existing rocks and timber do not activate the response');
    let battle = playerAct(start, cast ? 'earth-wall' : 'guard', cast ? chartedTargetCode(site) : rin.id);
    assert.notEqual(start, battle);
    const placed = battle;
    if (cast) assert.equal(chartedCoverObject(placed, site)?.hp, 40);
    const activations = [];
    const trace = new Set(battle.log);
    for (let input = 0; input < 65 && activations.length < limit; input++) {
      const actor = getCurrentActor(battle);
      assert.equal(actor?.side, 'ally');
      const previous = battle;
      battle = playerAct(previous, 'guard', actor.id);
      assert.notEqual(previous, battle);
      for (const line of battle.log) trace.add(line);
      if (ownTurns(battle, id) === ownTurns(previous, id)) continue;
      assert.equal(ownTurns(battle, id), ownTurns(previous, id) + 1, 'Observe each normal enemy activation');
      activations.push({ state: battle, hp: chartedCoverObject(battle, site)?.hp ?? 0, tile: position(battle, id) });
    }
    assert.equal(activations.length, limit);
    return { start, placed, activations, trace: Array.from(trace), id, site };
  } finally {
    Math.random = random;
  }
}

test('trapped Reed Lookout spends normal turns punching through H6, then escapes through the reopened stone', () => {
  const setup = { setup: 'breach', wall: 'H6', enemy: 'Reed Lookout', limit: 3 };
  const active = exercise(setup);
  const stock = exercise({ ...setup, responsePolicy: 'stock' });
  const noWall = exercise({ ...setup, cast: false, limit: 1 });
  assert.equal(stock.placed.chartedBattlefield.earthWallResponsePrototype, undefined);
  assert.deepEqual(stock.activations.map(step => [step.tile, step.hp]), [['G6', 40], ['G6', 40], ['G6', 40]]);
  assert.equal(noWall.activations[0].tile, 'H8');
  assert.equal(active.placed.chartedBattlefield.earthWallLastSeen, undefined, 'No hidden caster position is recorded');
  assert.ok(away(active.placed).every(actor => !chartedVisible(active.placed, 'enemy', actor)));

  const [chip, breakTurn, escape] = active.activations;
  assert.equal(chip.tile, 'G6');
  assert.ok(chip.hp > 0 && chip.hp < 40);
  assert.equal(breakTurn.tile, 'G6', 'Breaking is the action, not free passage during that action');
  assert.equal(chartedCoverObject(breakTurn.state, active.site), null);
  assert.equal(chartedTile(breakTurn.state, active.site), 'raised-ground');
  assert.equal(escape.tile, noWall.activations[0].tile);
  assert.ok(active.trace.some(line => line.includes('Reed Lookout uses Straight Punch on Earth Wall at H6') && line.includes(`${chip.hp}/40 HP remains`)));
  assert.ok(active.trace.some(line => line.includes('Reed Lookout uses Straight Punch on Earth Wall at H6') && line.endsWith('Cover destroyed.')));
  assert.ok(stock.trace.every(line => !line.includes('on Earth Wall at H6')));
});

test('Toll Enforcer takes the short dry detour around E8 and attacks normally with the wall still at full HP', () => {
  const setup = { setup: 'detour', wall: 'E8', enemy: 'Toll Enforcer', limit: 1 };
  const active = exercise(setup);
  const stock = exercise({ ...setup, responsePolicy: 'stock' });
  assert.equal(position(active.start, active.id), 'F8');
  assert.deepEqual(active.placed.chartedBattlefield.earthWallLastSeen[chartedTileKey(active.site)], point('D8'));
  const detour = chartedMovePlan(active.placed, active.id, point('D9'));
  assert.equal(detour.legal, true);
  assert.deepEqual(detour.path.map(chartedTileLabel), ['F9', 'E9', 'D9']);
  assert.deepEqual(active.activations.map(step => [step.tile, step.hp]), [['D9', 40]]);
  assert.deepEqual(stock.activations.map(step => [step.tile, step.hp]), [['F8', 40]]);
  assert.ok(active.trace.includes('Toll Enforcer goes around the Earth Wall.'));
  assert.ok(active.trace.some(line => /Toll Enforcer uses (Driving Strike|Straight Punch) on /.test(line)));
  assert.ok(active.trace.every(line => !line.includes('on Earth Wall at E8')));
});

test('a normal approach to a clear enemy target takes priority over damaging the C8 wall', () => {
  const setup = { setup: 'pressure', wall: 'C8', enemy: 'Toll Enforcer', limit: 3 };
  const active = exercise(setup);
  const stock = exercise({ ...setup, responsePolicy: 'stock' });
  assert.equal(position(active.start, active.id), 'C5');
  for (const result of [active, stock]) {
    assert.deepEqual(result.activations.map(step => [step.tile, step.hp]), [['C7', 40], ['C7', 40], ['C7', 40]]);
    const first = unit(result.activations[0].state, 'Toll Enforcer');
    assert.equal(first.casting?.actionId, 'wind-cutter');
    assert.equal(first.casting?.reservedChakra, 10);
    assert.equal(first.chakra, unit(result.start, 'Toll Enforcer').chakra - 10);
    assert.ok(away(result.start).some(actor => actor.id === first.casting.targetId), 'The cast targets an actual visible ally');
    assert.ok(result.trace.some(line => /Toll Enforcer uses Wind Cutter on /.test(line)));
    assert.ok(result.trace.every(line => !line.includes('on Earth Wall at C8')));
  }
  assert.deepEqual(active.trace, stock.trace, 'Preserving ordinary ranged pressure does not change the stock resolution');
});
