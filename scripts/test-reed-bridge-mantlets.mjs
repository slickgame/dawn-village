import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HOSHINO_BATTLEFIELD_ID, REED_BRIDGE_MANTLET_TERRAIN, REED_BRIDGE_MANTLET_TILES, chartedAttackCover,
  chartedBlocksAt, chartedCoverObject, chartedLineOfSight, chartedMovePlan, chartedPosition, chartedShotBlocker,
  chartedTile, chartedTileKey, chartedTileLabel, chartedVisible, createChartedBattlefield, damageChartedCover,
  refreshChartedSurvey, resolveChartedMove, withReedBridgeMantlets,
} from '../src/chartedBattlefield.js';
import { chartedTerrainMaterial } from '../src/chartedTerrainMaterials.js';
import { getActionPreview, getAvailableActions, getCurrentActor, playerAct } from '../src/combat.js';
import { makeReedShallowsPractice } from './reed-practice-test-utils.mjs';

const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const c6 = point('C6');
const d6 = point('D6');
const g6 = point('G6');
const rinId = 'player-jonin';
const lookout = battle => battle.combatants.find(actor => actor.name === 'Reed Lookout');
const leader = battle => battle.combatants.find(actor => actor.id === rinId);
const coverId = `cover:${chartedTileKey(d6)}`;

function opening(tile = c6) {
  const { battle } = makeReedShallowsPractice('fall');
  const grid = battle.chartedBattlefield;
  return refreshChartedSurvey({ ...battle, chartedBattlefield: { ...grid,
    positions: { ...grid.positions, [rinId]: tile } } });
}

function withRoll(run) {
  const random = Math.random;
  Math.random = () => .2;
  try { run(); } finally { Math.random = random; }
}

test('the opt-in only adds 50 HP timber at B5/D6, with a clear native dry route and unchanged shallows', () => {
  const stock = opening(point('C7'));
  const before = structuredClone(stock);
  const mantlets = withReedBridgeMantlets(stock);
  assert.deepEqual(stock, before, 'practice installation never mutates the unmodified Reed layout');
  const entries = Object.entries(mantlets.chartedBattlefield.tiles);
  assert.deepEqual(entries.filter(([key, value]) => stock.chartedBattlefield.tiles[key] !== value).map(([key]) => key), ['4,1', '5,3']);
  assert.deepEqual(REED_BRIDGE_MANTLET_TILES.map(chartedTileLabel), ['B5', 'D6']);
  assert.deepEqual(stock.chartedBattlefield.positions, mantlets.chartedBattlefield.positions);
  for (const tile of REED_BRIDGE_MANTLET_TILES) {
    const key = chartedTileKey(tile);
    assert.equal(chartedTile(stock, tile), 'deep-water');
    assert.deepEqual(chartedCoverObject(mantlets, tile), {
      id: `cover:${key}`, point: tile, kind: REED_BRIDGE_MANTLET_TERRAIN, name: 'Timber mantlet', hp: 50, maxHp: 50,
    });
    assert.equal(chartedTerrainMaterial(mantlets, tile), 'timber');
    assert.equal(mantlets.chartedBattlefield.coverUnderlay[key], 'deep-water');
    assert.equal(chartedBlocksAt(mantlets, tile), true);
  }

  const bridge = resolveChartedMove(mantlets, rinId, point('C4'));
  assert.equal(bridge.ok, true);
  assert.deepEqual(bridge.path.map(chartedTileLabel), ['C6', 'C5', 'C4']);
  assert.ok(bridge.path.every(tile => chartedTile(mantlets, tile) === 'bridge'));
  assert.equal(bridge.shallowsCheck, undefined);
  assert.equal(chartedMovePlan(mantlets, rinId, d6).legal, false);
  const wet = withReedBridgeMantlets(opening(point('H8')));
  const slipping = resolveChartedMove(wet, rinId, point('H5'));
  assert.deepEqual(chartedPosition(slipping.battle, rinId), point('H7'));
  assert.equal(slipping.shallowsCheck.passed, false);
  assert.equal(slipping.shallowsCheck.delay, 10);

  const otherMap = { ...stock, chartedBattlefield: createChartedBattlefield(stock.combatants, HOSHINO_BATTLEFIELD_ID) };
  assert.equal(withReedBridgeMantlets(otherMap), otherMap);
  assert.equal(withReedBridgeMantlets(mantlets), mantlets);
});

test('the mantlets screen only intersecting attack lines without making the targets invisible', () => {
  const battle = withReedBridgeMantlets(opening());
  for (const [from, to, blocker] of [
    ['G6', 'C6', 'D6'], ['C6', 'G6', 'D6'], ['A3', 'C6', 'B5'],
    ['G6', 'C5', null], ['G6', 'C7', null], ['C3', 'C8', null],
  ]) {
    assert.equal(chartedLineOfSight(battle, point(from), point(to)), true, `${from}→${to} has a clear line of sight`);
    const masked = chartedShotBlocker(battle, point(from), point(to));
    assert.equal(masked ? chartedTileLabel(masked) : null, blocker, `${from}→${to} firing line`);
  }
  const attacker = getCurrentActor(battle);
  const foe = lookout(battle);
  assert.deepEqual(chartedPosition(battle, foe.id), g6);
  assert.equal(chartedVisible(battle, 'ally', foe), true);
  assert.equal(chartedVisible(battle, 'enemy', attacker), true);
  const kunai = getAvailableActions(attacker, battle).find(action => action.id === 'kunai-throw');
  assert.equal(chartedAttackCover(battle, attacker, kunai, foe.id).id, coverId);
  assert.equal(chartedAttackCover(battle, attacker, { ...kunai, piercing: true }, foe.id), null);
  assert.equal(chartedAttackCover(battle, attacker, { ...kunai, intangible: true }, foe.id), null);
  assert.equal(chartedAttackCover(battle, attacker, { ...kunai, chartedArea: true }, foe.id), null);
});

test('normal allied and AI shots are intercepted in both directions, and the breaking hit cannot pass through', () => {
  withRoll(() => {
    for (const enabled of [false, true]) {
      const bare = opening();
      let battle = enabled ? withReedBridgeMantlets(bare) : bare;
      const preview = getActionPreview(battle, rinId, 'kunai-throw', lookout(battle).id, { forecast: true });
      assert.equal(preview?.cover?.id, enabled ? coverId : undefined);
      const oldHp = { ally: leader(battle).hp, enemy: lookout(battle).hp };
      battle = playerAct(battle, 'kunai-throw', lookout(battle).id);
      if (enabled) {
        assert.equal(lookout(battle).hp, oldHp.enemy);
        assert.equal(chartedCoverObject(battle, d6).hp, 14);
        assert.match(battle.log.at(-1), /Rin uses Kunai Throw on Timber mantlet at D6 for 36 damage/);
      } else {
        assert.equal(lookout(battle).hp, oldHp.enemy - 36);
      }

      for (let steps = 0; steps < 6 && !battle.gauge.turns?.[lookout(battle).id]; steps++) {
        const actor = getCurrentActor(battle);
        assert.equal(actor?.side, 'ally');
        battle = playerAct(battle, 'guard', actor.id);
      }
      assert.equal(battle.gauge.turns[lookout(battle).id], 1);
      assert.equal(leader(battle).hp, oldHp.ally - (enabled ? 0 : 29));
      assert.equal(chartedCoverObject(battle, d6), null);
      assert.equal(chartedTile(battle, d6), 'deep-water');
      assert.equal(chartedBlocksAt(battle, d6), true);
      if (enabled) {
        assert.ok(battle.log.some(line => line.includes('Reed Lookout uses Kunai Throw on Timber mantlet at D6 for 14 damage. Cover destroyed.')));
        assert.equal(chartedShotBlocker(battle, c6, g6), null);
        assert.equal(withReedBridgeMantlets(battle), battle, 'The same encounter does not repair destroyed cover');
      }
    }
  });
});

test('direct melee can target the adjacent mantlet, but zero HP cannot create a movement tile', () => {
  withRoll(() => {
    const start = withReedBridgeMantlets(opening());
    const forecast = getActionPreview(start, rinId, 'straight-punch', coverId);
    assert.equal(forecast?.cover?.id, coverId);
    const chipped = playerAct(start, 'straight-punch', coverId);
    assert.equal(chartedCoverObject(chipped, d6).hp, 16);
    assert.ok(chipped.log.some(line => line.includes('Rin uses Straight Punch on Timber mantlet at D6')));

    // The terrain definition also enforces the deep water underlay if a
    // saved fixture omitted the per-tile underlay entry.
    const damaged = { ...chipped, chartedBattlefield: { ...chipped.chartedBattlefield, coverUnderlay: {} } };
    const broken = damageChartedCover(damaged, d6, 16);
    assert.equal(chartedCoverObject(broken, d6), null);
    assert.equal(chartedTile(broken, d6), 'deep-water');
    assert.equal(chartedTerrainMaterial(broken, d6), 'water');
    assert.equal(chartedMovePlan(broken, rinId, d6).legal, false);
    assert.equal(chartedCoverObject(broken, point('B5')).hp, 50);
  });
});
