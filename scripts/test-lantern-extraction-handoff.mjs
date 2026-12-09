import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, playerAct, playerMoveOnChart } from '../src/combat.js';
import { loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { chartedCoverObject, chartedPosition, chartedTile, chartedTileLabel } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { chartedObjectAt, interactChartedObject } from '../src/chartedObjects.js';
import { extractionHandoff, extractionLane, makeExtractionHandoffPractice, makeExtractionLanePractice } from '../src/extractionLanePractice.js';
import { rngFromSeed } from '../src/generator.js';
import { getLanternEscort, lanternEscortObjectives, LANTERN_COURIER_ID, LANTERN_EXIT_ID, LANTERN_EXTRACTED } from '../src/lanternEscort.js';

const leader = 'player-jonin';
const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const foes = battle => battle.combatants.filter(unit => unit.side === 'enemy').map(({ id, hp }) => [id, hp]);
const health = (battle, id) => battle.combatants.find(unit => unit.id === id)?.hp;

function recover({ seed = 'roadblock-exit-handoff-2', checkpoint = false } = {}) {
  const originalRandom = Math.random;
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Math.random = rngFromSeed(seed);
  if (checkpoint) {
    const slots = new Map();
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
      getItem: key => slots.get(key) ?? null,
      setItem: (key, value) => slots.set(key, value),
      removeItem: key => slots.delete(key),
    } });
  }
  try {
    const { run, battle: start } = makeExtractionHandoffPractice();
    const { drop, recover } = extractionHandoff;
    const rescuer = start.combatants.find(unit => unit.side === 'ally' &&
      chartedTileLabel(chartedPosition(start, unit.id)) === chartedTileLabel(recover));
    const support = start.combatants.find(unit => unit.side === 'ally' &&
      chartedTileLabel(chartedPosition(start, unit.id)) === 'C9');
    const openingFoes = foes(start);
    assert.ok(rescuer && support && rescuer !== support);

    const draft = createChartedMoveDraft(start, drop);
    assert.ok(draft);
    const projected = previewChartedMoveDraft(start, { ...draft, confirmed: true });
    assert.equal(projected.chartedMovePreview?.actorId, leader);
    assert.equal(health(start, leader), extractionHandoff.carrierHp);
    assert.equal(getLanternEscort(start).status, 'carried');
    assert.equal(resolveChartedMoveDraft(start, draft).ok, false);
    assert.equal(interactChartedObject(projected, leader, drop, LANTERN_COURIER_ID).ok, false);

    const result = resolveChartedMoveDraft(start, { ...draft, confirmed: true });
    assert.ok(result.ok);
    assert.equal(result.ready, false, 'The knockout prevents the selected main action');
    assert.equal(result.stopped, 'snare');
    let dropped = result.state;
    assert.equal(health(dropped, leader), 0);
    assert.equal(dropped.winner, null);
    assert.deepEqual(chartedPosition(dropped, leader), drop);
    assert.equal(getLanternEscort(dropped).status, 'dropped');
    assert.equal(getLanternEscort(dropped).carrierId, null);
    assert.deepEqual(getLanternEscort(dropped).courierAt, drop);
    assert.equal(chartedObjectAt(dropped, drop)?.actionLabel, 'Recover courier');
    assert.equal(lanternEscortObjectives(dropped)[0].label, 'Recover the courier');
    assert.equal(dropped.log.filter(line => line.includes('drops the courier')).length, 1);
    assert.equal(getCurrentActor(dropped)?.id, rescuer.id);
    if (checkpoint) {
      assert.ok(saveCombatCheckpoint(run, { battle: dropped }, 'handoff-test'));
      dropped = loadCombatCheckpoint(run, 'handoff-test').battle;
      assert.equal(getLanternEscort(dropped).status, 'dropped');
      assert.deepEqual(getLanternEscort(dropped).courierAt, drop);
    }
    assert.equal(interactChartedObject(dropped, leader, drop, LANTERN_COURIER_ID).ok, false);
    const previousTurns = dropped.gauge.turns[rescuer.id] ?? 0;
    const picked = interactChartedObject(dropped, rescuer.id, drop, LANTERN_COURIER_ID);
    assert.ok(picked.ok, picked.reason);
    assert.equal(picked.turnSpent, true);
    assert.equal(picked.state.gauge.turns[rescuer.id], previousTurns + 1);
    assert.equal(picked.state.winner, null);
    assert.equal(getLanternEscort(picked.state).status, 'carried');
    assert.equal(getLanternEscort(picked.state).carrierId, rescuer.id);
    assert.deepEqual(getLanternEscort(picked.state).courierAt, recover);
    assert.equal(chartedObjectAt(picked.state, drop), null);
    assert.equal(interactChartedObject(picked.state, rescuer.id, drop, LANTERN_COURIER_ID).ok, false);
    assert.equal((picked.state.chartedBattlefield.fieldReceipts || []).length, 0);
    assert.equal(chartedCoverObject(picked.state, extractionLane.breach)?.hp, extractionLane.breachHp);
    let resumed = picked.state;
    if (checkpoint) {
      assert.ok(saveCombatCheckpoint(run, { battle: resumed }, 'handoff-test'));
      resumed = loadCombatCheckpoint(run, 'handoff-test').battle;
      assert.equal(health(resumed, leader), 0);
      assert.equal(getLanternEscort(resumed).carrierId, rescuer.id);
      assert.deepEqual(getLanternEscort(resumed).courierAt, recover);
    }
    return { battle: resumed, openingFoes, rescuer: rescuer.id, support: support.id };
  } finally {
    Math.random = originalRandom;
    if (checkpoint && originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
    else if (checkpoint) delete globalThis.localStorage;
  }
}

test('opening handoff uses a native knockout, and drop and single recovery survive a checkpoint', () => {
  const regular = makeExtractionLanePractice().battle;
  assert.equal(chartedTile(regular, extractionHandoff.drop), 'open');
  assert.equal(getLanternEscort(regular).status, 'carried');
  assert.equal(regular.chartedBattlefield.positions[leader].col, 2);
  assert.ok(health(regular, leader) > extractionHandoff.carrierHp);
  recover({ checkpoint: true });
});

function exitBy(lane) {
  const originalRandom = Math.random;
  Math.random = rngFromSeed('roadblock-exit-handoff-2');
  try {
    const opening = recover();
    let battle = opening.battle;
    const { rescuer, support } = opening;
    const stops = lane === 'center' ? ['C13', 'B15'] : ['A11', 'A14', 'B15'];
    const movements = [];
    let breachAttempts = 0;
    for (let index = 0; index < 36 && !battle.winner; index++) {
      battle = advanceEnemies(battle);
      const actor = getCurrentActor(battle);
      assert.equal(actor?.side, 'ally');
      const cover = chartedCoverObject(battle, extractionLane.breach);
      if (actor.id === rescuer && !(lane === 'center' && cover)) {
        const destination = stops[movements.length];
        const moved = playerMoveOnChart(battle, point(destination));
        assert.ok(moved.ok, moved.reason);
        battle = moved.state;
        movements.push(moved.path.map(chartedTileLabel));
        assert.deepEqual(getLanternEscort(battle).courierAt, point(destination));
        if (destination === 'B15') {
          const extracted = interactChartedObject(battle, rescuer, extractionLane.exit, LANTERN_EXIT_ID);
          assert.ok(extracted.ok, extracted.reason);
          assert.equal(extracted.turnSpent, false);
          battle = extracted.state;
          break;
        }
      } else if (lane === 'center' && actor.id === support && cover) {
        const choices = getAvailableActions(actor, battle).filter(action => !action.disabled &&
          getActionPreview(battle, support, action.id, cover.id)?.cover?.id === cover.id);
        const shot = choices.find(action => action.id === 'projected-strike') ?? choices[0];
        assert.ok(shot, 'The supporting shinobi can target the cracked rock');
        battle = playerAct(battle, shot.id, cover.id);
        breachAttempts++;
        continue;
      }
      battle = playerAct(battle, 'guard', actor.id);
    }
    assert.equal(battle.winner, 'ally');
    assert.equal(battle.outcomeReason, LANTERN_EXTRACTED);
    assert.equal(health(battle, leader), 0);
    assert.equal(getLanternEscort(battle).extractedBy, rescuer);
    assert.deepEqual(foes(battle).filter(([, hp]) => hp > 0).map(([id]) => id), opening.openingFoes.map(([id]) => id),
      'Extraction does not require defeating either enemy');
    const receipts = battle.chartedBattlefield.fieldReceipts.filter(row => row.kind === 'courier-extraction');
    assert.equal(receipts.length, 1);
    assert.equal(receipts[0].actorId, rescuer);
    return { movements, path: movements.flat(), breachAttempts };
  } finally { Math.random = originalRandom; }
}

test('the recovered courier can take the breached center with the original carrier still down', () => {
  const center = exitBy('center');
  assert.deepEqual([center.movements.length, center.path.length], [2, 6]);
  assert.ok(center.breachAttempts > 0);
  assert.ok(center.path.includes('C12'));
});

test('the same recovered courier can take the west detour without a breach', () => {
  const west = exitBy('west');
  assert.deepEqual([west.movements.length, west.path.length, west.breachAttempts], [3, 8, 0]);
  assert.ok(west.path.includes('A12'));
  assert.ok(!west.path.includes('C12'));
});
