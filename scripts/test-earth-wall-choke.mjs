import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  chartedBlocksAt, chartedCoverObject, chartedPosition, chartedTile, chartedTileLabel,
} from '../src/chartedBattlefield.js';
import { chartedTargetCode } from '../src/chartedCombat.js';
import { getChartedActionPreview, getCurrentActor, playerAct } from '../src/combat.js';
import { makeEarthWallPractice } from '../src/earthWallPractice.js';
import { rngFromSeed } from '../src/generator.js';

const mouth = { row: 7, col: 2 }; // C8, dry soil at the south bridge mouth
const timber = { row: 6, col: 2 }; // C7, the last tile of the bridge
const enforcerName = 'Toll Enforcer';
const rinId = 'player-jonin';
const horizon = 4; // Measured in completed enemy activations, not player inputs.
const units = (battle, id) => battle.combatants.find(unit => unit.id === id);
const label = (battle, id) => chartedTileLabel(chartedPosition(battle, id));
const turns = (battle, id) => Number(battle.gauge.turns?.[id] || 0);

function observe(start, enforcerId, seed, openingAction) {
  const originalRandom = Math.random;
  Math.random = rngFromSeed(seed);
  try {
    let battle = structuredClone(start);
    const activations = [];
    const windPressure = new Set();
    for (let input = 0; input < 60 && activations.length < horizon; input++) {
      const actor = getCurrentActor(battle);
      assert.equal(actor?.side, 'ally', 'Drive unchanged AI by committing normal player actions');
      const action = input === 0 ? openingAction : 'guard';
      const target = action === 'earth-wall' ? chartedTargetCode(mouth) : actor.id;
      const previous = battle;
      battle = playerAct(previous, action, target);
      assert.notEqual(battle, previous, `${actor.name}'s ${action} should be accepted`);
      for (const line of battle.log) {
        if (line.startsWith(`${enforcerName} uses Wind Cutter on `)) windPressure.add(line);
      }
      if (turns(battle, enforcerId) === turns(previous, enforcerId)) continue;
      assert.equal(turns(battle, enforcerId), turns(previous, enforcerId) + 1, 'No enemy activations skipped');
      activations.push({
        tile: label(battle, enforcerId),
        hp: units(battle, enforcerId).hp,
        casting: units(battle, enforcerId).casting?.actionId,
        wallHp: chartedCoverObject(battle, mouth)?.hp ?? null,
        wallBlocksMovement: chartedBlocksAt(battle, mouth),
      });
    }
    assert.equal(activations.length, horizon, `Observe ${horizon} live enemy activations`);
    return { activations, windPressure: [...windPressure], rinTurns: turns(battle, rinId) };
  } finally {
    Math.random = originalRandom;
  }
}

test('Earth Wall choke uses the unchanged Reed map with one authored enemy checkpoint', () => {
  const normal = makeEarthWallPractice().battle;
  const { battle } = makeEarthWallPractice({ scenario: 'choke-point' });
  const enforcer = battle.combatants.find(unit => unit.name === enforcerName);
  assert.ok(enforcer);
  assert.equal(label(normal, enforcer.id), 'C3');
  assert.equal(label(battle, enforcer.id), 'C5');
  assert.deepEqual(battle.chartedBattlefield.tiles, normal.chartedBattlefield.tiles);
  for (const unit of battle.combatants.filter(unit => unit.id !== enforcer.id)) {
    assert.deepEqual(chartedPosition(battle, unit.id), chartedPosition(normal, unit.id), unit.name);
  }
  assert.equal(getCurrentActor(battle)?.id, rinId);
  assert.equal(label(battle, rinId), 'F8');
  assert.equal(chartedTile(battle, timber), 'bridge');
  assert.equal(chartedTile(battle, mouth), 'open');
  assert.equal(chartedBlocksAt(battle, mouth), false);
  const placement = getChartedActionPreview(battle, rinId, 'earth-wall', mouth);
  assert.equal(placement.legal, true, placement.reason);
  assert.equal(placement.material, 'soil');
});

test('C8 wall delays the enemy crossing for four live activations but does not shut down ranged pressure', () => {
  const { battle } = makeEarthWallPractice({ scenario: 'choke-point' });
  const enforcerId = battle.combatants.find(unit => unit.name === enforcerName).id;
  for (const seed of ['earth-wall-choke', 'reed-islet-earth-choke', 'earth-wall-test']) {
    const baseline = observe(battle, enforcerId, seed, 'guard');
    const withWall = observe(battle, enforcerId, seed, 'earth-wall');
    assert.equal(baseline.activations[0].tile, 'C8', `Unwalled Enforcer reaches the south mouth immediately (${seed})`);
    assert.ok(baseline.activations.every(step => step.wallHp === null));
    assert.deepEqual(withWall.activations.map(step => step.tile), ['C7', 'C7', 'C7', 'C7'], seed);
    assert.ok(withWall.activations.every(step => step.hp > 0 && step.wallHp === 40 && step.wallBlocksMovement), seed);
    assert.ok(withWall.rinTurns > 2, 'Choke persists past two caster actions with the current break-only wall');

    // Current AI still chooses legal actor-targeted attacks from the rim of the bridge.
    // This measures crossing delay, not a total stall or immunity to enemy techniques.
    assert.equal(baseline.activations[0].casting, 'wind-cutter', seed);
    assert.equal(withWall.activations[0].casting, 'wind-cutter', seed);
    assert.ok(withWall.windPressure.some(line => /for \d+ damage/.test(line)), withWall.windPressure.join('\n'));
  }
});
