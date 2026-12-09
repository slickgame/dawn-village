import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  chartedAttackCover, chartedBlocksAt, chartedCoverObject, chartedLineOfSight, chartedPosition, chartedTile,
  chartedTileKey,
} from '../src/chartedBattlefield.js';
import { chartedTargetCode } from '../src/chartedCombat.js';
import {
  getAvailableActions, getChartedMovePreview, getCurrentActor, playerAct, playerMoveOnChart,
} from '../src/combat.js';
import { makeEarthWallPractice } from '../src/earthWallPractice.js';
import { rngFromSeed } from '../src/generator.js';

const site = { row: 7, col: 4 }; // E8
const west = { row: 7, col: 3 }; // D8
const east = { row: 7, col: 5 }; // F8
const coverId = `cover:${chartedTileKey(site)}`;
const durabilityStart = () => makeEarthWallPractice({ scenario: 'durability' }).battle;
const hpAtSite = battle => chartedCoverObject(battle, site)?.hp ?? 0;
const blockedSight = battle => !chartedLineOfSight(battle, west, east);

function withSeed(seed, verify) {
  const originalRandom = Math.random;
  Math.random = rngFromSeed(seed);
  try { verify(); } finally { Math.random = originalRandom; }
}

function act(battle, name, actionId, target = getCurrentActor(battle)?.id) {
  assert.equal(getCurrentActor(battle)?.name, name);
  const next = playerAct(battle, actionId, target);
  assert.notEqual(next, battle, `${name} can commit ${actionId}`);
  return next;
}

function strikeWall(battle, name, actionId) {
  const actor = getCurrentActor(battle);
  const action = getAvailableActions(actor, battle).find(item => item.id === actionId);
  assert.ok(action && !action.disabled, `${name} can use ${actionId}`);
  assert.equal(chartedAttackCover(battle, actor, action, coverId)?.id, coverId);
  return act(battle, name, actionId, coverId);
}

test('ordinary player attacks bring Earth Wall from 40 HP to partial damage to zero, reopening the actual tile', () => {
  for (const seed of ['earth-wall-durability', 'reed-islet-earth-choke', 'earth-wall-test']) {
    withSeed(seed, () => {
      const start = durabilityStart();
      assert.equal(chartedTile(start, site), 'open');
      assert.equal(blockedSight(start), false);
      const whole = act(start, 'Rin', 'earth-wall', chartedTargetCode(site));
      assert.equal(hpAtSite(whole), 40);
      assert.equal(chartedBlocksAt(whole, site), true);
      assert.equal(blockedSight(whole), true);
      assert.equal(getChartedMovePreview(whole, getCurrentActor(whole).id, site).legal, false);

      const aikoTurn = act(whole, 'Suiren Shin', 'guard');
      const chipped = strikeWall(aikoTurn, 'Aiko Yori', 'straight-punch');
      const remaining = hpAtSite(chipped);
      assert.ok(remaining > 0 && remaining < 40, `${seed} leaves a tangible, partly damaged wall`);
      assert.equal(chartedBlocksAt(chipped, site), true);
      assert.equal(blockedSight(chipped), true);
      assert.ok(chipped.log.some(line => line.includes(`Aiko Yori uses Straight Punch on Earth Wall at E8`) && line.includes(`${remaining}/40 HP remains.`)));

      const rinTurn = act(chipped, 'Aya Mizori', 'guard');
      assert.equal(hpAtSite(rinTurn), remaining, 'An ordinary intervening turn does not chip or heal the wall');
      const broken = strikeWall(rinTurn, 'Rin', 'kunai-throw');
      assert.ok(broken.log.some(line => line.includes(`Rin uses Kunai Throw on Earth Wall at E8`) && line.endsWith('Cover destroyed.')));
      assert.equal(chartedCoverObject(broken, site), null);
      assert.equal(Object.hasOwn(broken.chartedBattlefield.coverHp, chartedTileKey(site)), false);
      assert.equal(chartedTile(broken, site), 'open');
      assert.equal(chartedBlocksAt(broken, site), false);
      assert.equal(blockedSight(broken), false);

      const otherTiles = battle => Object.fromEntries(Object.entries(battle.chartedBattlefield.tiles)
        .filter(([key]) => key !== chartedTileKey(site)));
      assert.deepEqual(otherTiles(broken), otherTiles(start), 'Other covers, water and bridge stay unchanged');
      const active = getCurrentActor(broken);
      const legal = getChartedMovePreview(broken, active.id, site);
      assert.equal(legal.legal, true, legal.reason);
      const move = playerMoveOnChart(broken, site);
      assert.equal(move.ok, true, move.reason);
      assert.deepEqual(chartedPosition(move.state, active.id), site);

      const reset = durabilityStart();
      assert.equal(chartedCoverObject(reset, site), null);
      assert.equal(getCurrentActor(reset).name, 'Rin');
    });
  }
});

test('a damaged Earth Wall persists unchanged through more than two caster activations without further strikes', () => {
  withSeed('earth-wall-durability', () => {
    let battle = act(durabilityStart(), 'Rin', 'earth-wall', chartedTargetCode(site));
    battle = act(battle, 'Suiren Shin', 'guard');
    battle = strikeWall(battle, 'Aiko Yori', 'straight-punch');
    const partial = hpAtSite(battle);
    const rin = battle.combatants.find(member => member.name === 'Rin');
    const rinTurns = state => Number(state.gauge.turns?.[rin.id] || 0);
    const before = rinTurns(battle);
    const clock = battle.gauge.clock;
    for (let input = 0; input < 35 && rinTurns(battle) < before + 3; input++) {
      const actor = getCurrentActor(battle);
      assert.equal(actor?.side, 'ally');
      battle = act(battle, actor.name, 'guard');
      assert.equal(hpAtSite(battle), partial);
    }
    assert.ok(rinTurns(battle) >= before + 3);
    assert.ok(battle.gauge.clock > clock);
    assert.ok(partial > 0 && partial < 40);
    assert.equal(chartedBlocksAt(battle, site), true);
    assert.equal(blockedSight(battle), true);
  });
});
