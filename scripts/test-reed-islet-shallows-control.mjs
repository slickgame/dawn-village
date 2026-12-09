import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyChartedDisplacement, chartedPosition, chartedTile, chartedTileKey, refreshChartedSurvey } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { meterSpeed } from '../src/combatConditions.js';
import { getChartedMovePreview, getCurrentActor, playerAct, playerMoveOnChart } from '../src/combat.js';
import { makeReedShallowsPractice } from '../src/reedIsletPreview.js';
import { projectedTimeline } from '../src/stableTimeline.js';

const rinId = 'player-jonin';
const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const h5 = point('H5');
const h7 = point('H7');
const h8 = point('H8');
const rin = state => state.combatants.find(unit => unit.id === rinId);
const turns = state => Number(state.gauge.turns?.[rinId] || 0);
const rail = state => projectedTimeline(state, null, 4).map(entry => entry.actor.id);

test('steady sample rolls only on committed step and crosses H7 without delaying or consuming its main action', () => {
  const { battle } = makeReedShallowsPractice('steady');
  const before = structuredClone(battle);
  const draft = createChartedMoveDraft(battle, h5);
  const check = { tile: h7, control: 80, successChance: 86, delay: 10 };
  assert.deepEqual(draft.shallowsCheck, check);
  assert.deepEqual(getChartedMovePreview(battle, rinId, h5).shallowsCheck, check);
  previewChartedMoveDraft(battle, draft);
  assert.equal(resolveChartedMoveDraft(battle, draft).ok, false);
  assert.deepEqual(battle, before, 'Preview, inspection and unconfirmed routes must not consume a roll');

  const move = resolveChartedMoveDraft(battle, { ...draft, confirmed: true });
  assert.equal(move.ok, true);
  assert.equal(move.ready, true);
  assert.equal(move.stopped, null);
  assert.deepEqual(move.shallowsCheck, { ...check, rolled: 16, passed: true, landing: h5 });
  assert.deepEqual(move.state.chartedBattlefield.shallowsControlLast, { actorId: rinId, ...move.shallowsCheck });
  assert.equal(move.state.chartedBattlefield.shallowsControlRolls, 1);
  assert.deepEqual(chartedPosition(move.state, rinId), h5);
  assert.deepEqual(move.state.gauge, battle.gauge);
  assert.equal(getCurrentActor(move.state).id, rinId);
  assert.equal(rin(move.state).hp, rin(battle).hp);
  assert.equal(rin(move.state).pendingFormationRecovery, 15);
  assert.equal(turns(move.state), turns(battle));
});

test('a failed H7 check stops the move, reschedules this exact unspent action on the live rail and causes no HP loss', () => {
  const { battle } = makeReedShallowsPractice('fall');
  const teammate = battle.order[1];
  assert.equal(rail(battle)[0], rinId);
  const draft = createChartedMoveDraft(battle, h5);
  const move = resolveChartedMoveDraft(battle, { ...draft, confirmed: true });
  const stopped = move.state;
  const actor = rin(stopped);
  const tick = battle.gauge.readyAt[rinId] + 10 / meterSpeed(rin(battle));
  assert.equal(move.ok, true);
  assert.equal(move.ready, false, 'The command originally aimed beyond H7 cannot auto-commit');
  assert.equal(move.stopped, 'shallows-control');
  assert.deepEqual(move.path, [h7]);
  assert.deepEqual(move.shallowsCheck, { tile: h7, control: 80, successChance: 86, delay: 10,
    rolled: 97, passed: false, landing: h7 });
  assert.deepEqual(chartedPosition(stopped, rinId), h7);
  assert.equal(stopped.chartedBattlefield.shallowsControlRolls, 1);
  assert.equal(actor.hp, rin(battle).hp);
  assert.equal(actor.chakra, rin(battle).chakra);
  assert.equal(actor.pendingFormationRecovery, 5, 'Only the tile physically crossed contributes normal recovery');
  assert.equal(actor.conditionTurn, rin(battle).conditionTurn);
  assert.equal(turns(stopped), turns(battle));
  assert.equal(stopped.gauge.clock, battle.gauge.clock);
  assert.equal(stopped.gauge.readyAt[rinId], tick);
  assert.deepEqual(rail(stopped).slice(0, 2), [teammate, rinId]);
  assert.equal(getCurrentActor(stopped).id, teammate);
  assert.equal(actor.shallowsActionDelay.amount, 10);
  assert.ok(stopped.log.some(line => line.includes('Rin slips at H7') && line.includes('delayed +10')));

  const back = playerAct(stopped, 'guard', teammate);
  assert.equal(getCurrentActor(back).id, rinId);
  assert.equal(turns(back), 0);
  assert.equal(rin(back).conditionTurn, actor.conditionTurn);
  assert.equal(getChartedMovePreview(back, rinId, h5).legal, false, 'A resumed action grants no additional movement');
  const used = playerAct(back, 'guard', rinId);
  assert.equal(turns(used), 1);
  assert.equal(rin(used).shallowsActionDelay, undefined);
  assert.ok(used.log.some(line => line.startsWith('Rin uses Guard')));
});

test('two wet cells on the same committed path roll once, with higher Control handling the same roll better', () => {
  const { battle } = makeReedShallowsPractice();
  const random = Math.random;
  let calls = 0;
  Math.random = () => { calls++; return .69; };
  try {
    for (const control of [80, 30]) {
      calls = 0;
      const state = { ...battle, combatants: battle.combatants.map(unit => unit.id === rinId
        ? { ...unit, stats: { ...unit.stats, Control: control } } : unit),
      chartedBattlefield: { ...battle.chartedBattlefield,
        tiles: { ...battle.chartedBattlefield.tiles, [chartedTileKey(point('H6'))]: 'water' } } };
      assert.equal(chartedTile(state, point('H6')), 'water');
      const result = playerMoveOnChart(state, h5);
      assert.equal(calls, 1);
      assert.equal(result.state.chartedBattlefield.shallowsControlRolls, 1);
      assert.equal(result.shallowsCheck.rolled, 70);
      assert.deepEqual(result.shallowsCheck.tile, h7);
      assert.equal(result.shallowsCheck.successChance, control === 80 ? 86 : 51);
      assert.equal(result.shallowsCheck.passed, control === 80);
      assert.deepEqual(result.to, control === 80 ? h5 : h7);
    }
  } finally { Math.random = random; }
});

test('dry movement, rough current, forced movement and stock Reed do not roll; an occupied shallow cannot be a slip landing', () => {
  const { battle } = makeReedShallowsPractice('fall');
  const dry = playerMoveOnChart(battle, point('H9'));
  const rough = playerMoveOnChart(battle, point('G7'));
  assert.equal(dry.ok, true);
  assert.equal(rough.ok, false);
  for (const moved of [dry, rough]) {
    assert.equal(moved.shallowsCheck, undefined);
    assert.equal(moved.state.chartedBattlefield.shallowsControlRolls, undefined);
  }

  const stock = { ...battle, chartedBattlefield: { ...battle.chartedBattlefield, shallowsControlPrototype: undefined } };
  const off = playerMoveOnChart(stock, h5);
  assert.deepEqual(off.to, h5);
  assert.equal(off.shallowsCheck, undefined);
  assert.deepEqual(off.state.gauge, stock.gauge);

  const teammate = battle.order[1];
  const occupied = refreshChartedSurvey({ ...battle, chartedBattlefield: { ...battle.chartedBattlefield,
    positions: { ...battle.chartedBattlefield.positions, [teammate]: h7 } } });
  const slip = playerMoveOnChart(occupied, h5);
  assert.equal(slip.stopped, 'shallows-control');
  assert.deepEqual(slip.shallowsCheck.tile, h7);
  assert.deepEqual(slip.shallowsCheck.landing, h8);
  assert.deepEqual(chartedPosition(slip.state, teammate), h7);
  assert.deepEqual(chartedPosition(slip.state, rinId), h8);

  const foe = battle.combatants.find(unit => unit.side === 'enemy');
  const forcedBase = refreshChartedSurvey({ ...battle, chartedBattlefield: { ...battle.chartedBattlefield,
    positions: { ...battle.chartedBattlefield.positions, [foe.id]: point('H9') } } });
  const pushed = applyChartedDisplacement(forcedBase, foe.id, rinId, { direction: 'push', steps: 1 });
  assert.deepEqual(chartedPosition(pushed.battle, rinId), h7);
  assert.equal(pushed.battle.chartedBattlefield.shallowsControlRolls, undefined);
});
