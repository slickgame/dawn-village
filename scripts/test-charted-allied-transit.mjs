import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DOJO_BATTLEFIELD_ID, REED_ISLET_BATTLEFIELD_ID, applyChartedDisplacement, chartedDisplacementPlan,
  chartedMovePlan, chartedMoves, chartedPosition, chartedSurveyedTiles, chartedTileKey, chartedVisible,
  createChartedBattlefield, resolveChartedMove,
} from '../src/chartedBattlefield.js';
import { chartedApproach } from '../src/chartedCombat.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { restartCombat } from '../src/combat.js';
import { makeReedIsletPractice } from './reed-practice-test-utils.mjs';

const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const path = (...labels) => labels.map(point);
const unit = (id, side, extra = {}) => ({ id, name: id, side, hp: 50, conditionTurn: 0, ...extra });

function fixture(combatants, placement, options = {}, map = REED_ISLET_BATTLEFIELD_ID) {
  const chart = createChartedBattlefield(combatants, map, options);
  return { combatants, chartedBattlefield: { ...chart, positions: Object.fromEntries(Object.entries(placement)
    .map(([id, label]) => [id, point(label)])) } };
}

test('Reed C9→F9 drafts and commits through D9/E9 without landing on a squadmate', () => {
  const run = makeReedIsletPractice();
  const battle = restartCombat(run);
  const id = 'player-jonin';
  const initial = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value),
  } });
  try {
    const mates = battle.combatants.filter(unit => unit.side === 'ally' && unit.id !== id);
    assert.deepEqual(mates.map(unit => chartedPosition(battle, unit.id)), path('D9', 'E9', 'D10'));
    for (const tile of ['D9', 'E9']) {
      assert.equal(chartedMoves(battle, id).has(chartedTileKey(point(tile))), false);
      assert.equal(createChartedMoveDraft(battle, point(tile)), null);
    }
    const draft = createChartedMoveDraft(battle, point('F9'));
    assert.deepEqual(draft?.path, path('D9', 'E9', 'F9'));
    const pending = previewChartedMoveDraft(battle, draft);
    assert.deepEqual(chartedPosition(pending, id), point('F9'));
    assert.deepEqual(chartedPosition(battle, id), point('C9'));
    assert.equal(saveCombatCheckpoint(run, { battle: pending }, 'transit-test'), false);

    const moved = resolveChartedMoveDraft(battle, { ...draft, confirmed: true });
    assert.equal(moved.ok && moved.ready, true);
    assert.deepEqual(moved.path, path('D9', 'E9', 'F9'));
    assert.deepEqual(chartedPosition(moved.state, id), point('F9'));
    assert.deepEqual(mates.map(unit => chartedPosition(moved.state, unit.id)), path('D9', 'E9', 'D10'));
    assert.equal(moved.state.combatants.find(unit => unit.id === id).pendingFormationRecovery, 15);
    assert.equal(chartedMoves(moved.state, id).size, 0, 'Transit spends the one normal move');
    assert.ok(saveCombatCheckpoint(run, { battle: moved.state }, 'transit-test'));
    const restored = loadCombatCheckpoint(run, 'transit-test').battle;
    assert.deepEqual(chartedPosition(restored, id), point('F9'));
    assert.deepEqual(mates.map(unit => chartedPosition(restored, unit.id)), path('D9', 'E9', 'D10'));
    assert.equal(restored.combatants.find(unit => unit.id === id).pendingFormationRecovery, 15);
  } finally {
    if (initial) Object.defineProperty(globalThis, 'localStorage', initial);
    else delete globalThis.localStorage;
  }
});

test('the Dojo narrow passage permits same-side transit for both teams and gives enemy AI the same legal move', () => {
  const actors = [unit('student', 'ally'), unit('friend', 'ally'), unit('rival', 'enemy'), unit('partner', 'enemy')];
  const battle = fixture(actors, { student: 'B5', friend: 'B4', rival: 'D2', partner: 'D3' },
    { tiles: { '1,2': 'wall' } }, DOJO_BATTLEFIELD_ID);
  const student = resolveChartedMove(battle, 'student', point('B3'));
  assert.equal(student.ok, true);
  assert.deepEqual(student.path, path('B4', 'B3'));
  assert.equal(chartedMovePlan(battle, 'rival', point('D3')).legal, false);
  const destination = chartedApproach(battle, actors[2]);
  assert.deepEqual(destination, point('D4'));
  const rival = resolveChartedMove(battle, 'rival', destination);
  assert.equal(rival.ok, true);
  assert.deepEqual(rival.path, path('D3', 'D4'));
  assert.deepEqual(chartedPosition(rival.battle, 'partner'), point('D3'));
});

test('opponents, blocking objects and cover continue blocking a voluntary route', () => {
  const lead = unit('lead', 'ally');
  const guard = unit('guard', 'enemy');
  const enemy = fixture([lead, guard], { lead: 'C9', guard: 'C7' });
  assert.equal(chartedVisible(enemy, 'ally', guard), true);
  const civilian = fixture([lead], { lead: 'C9' }, { objects: {
    '6,2': { id: 'waiting-civilian', kind: 'civilian', blocks: true },
  } });
  const rocks = fixture([lead], { lead: 'C9' }, { tiles: { '6,2': 'rock' } });
  for (const battle of [enemy, civilian, rocks]) {
    assert.equal(chartedMovePlan(battle, lead.id, point('C7')).legal, false);
    assert.equal(chartedMovePlan(battle, lead.id, point('C6')).legal, false);
    assert.deepEqual(chartedPosition(battle, lead.id), point('C9'));
  }
});

test('an occupied stop-on-entry tile blocks transit whether the hazard is known or hidden from the draft', () => {
  const actors = [unit('lead', 'ally'), unit('friend', 'ally')];
  const known = fixture(actors, { lead: 'C9', friend: 'C7' }, { tiles: { '6,2': 'snare' } });
  const wire = chartedTileKey(point('C7'));
  assert.equal(chartedSurveyedTiles(known, 'ally').has(wire), true);
  assert.equal(chartedMovePlan(known, 'lead', point('C6')).legal, false);

  // Pin a stale public terrain view to exercise the commit-time guard. The
  // frozen sight omits only the snare while same-side occupancy remains known.
  const shown = [...chartedSurveyedTiles(known, 'ally')].filter(key => key !== wire);
  const stale = { ...known, chartedMovePreview: { sight: shown, contacts: new Set() },
    chartedBattlefield: { ...known.chartedBattlefield, surveyed: { ...known.chartedBattlefield.surveyed, ally: shown } } };
  assert.equal(chartedSurveyedTiles(stale, 'ally').has(wire), false);
  assert.deepEqual(chartedMovePlan(stale, 'lead', point('C6')).path, path('C8', 'C7', 'C6'));
  const result = resolveChartedMove(stale, 'lead', point('C6'));
  assert.equal(result.ok, true);
  assert.equal(result.stopped, 'obstruction');
  assert.equal(result.hazard, null);
  assert.deepEqual(result.path, path('C8'));
  assert.deepEqual(chartedPosition(result.battle, 'friend'), point('C7'));
});

test('a hidden blocker after an allied intermediate stops the move at the last empty tile, or at origin', () => {
  const actors = [unit('lead', 'ally'), unit('friend', 'ally'), unit('scout', 'enemy', { hidden: true })];
  for (const [friend, scout, goal, traversed, landing] of [
    ['C7', 'C6', 'C6', path('C8'), 'C8'],
    ['C8', 'C7', 'C7', [], 'C9'],
  ]) {
    const battle = fixture(actors, { lead: 'C9', friend, scout });
    assert.equal(chartedVisible(battle, 'ally', actors[2]), false);
    assert.equal(chartedMovePlan(battle, 'lead', point(goal)).legal, true, 'Preview does not leak hidden opposition');
    const result = resolveChartedMove(battle, 'lead', point(goal));
    assert.equal(result.ok, true);
    assert.equal(result.stopped, 'obstruction');
    assert.deepEqual(result.path, traversed);
    assert.deepEqual(chartedPosition(result.battle, 'lead'), point(landing));
    assert.deepEqual(chartedPosition(result.battle, 'friend'), point(friend));
  }
});

test('push and pull still stop at occupied cells on either side', () => {
  const actors = [unit('caster', 'ally'), unit('friend', 'ally'), unit('target', 'enemy'), unit('partner', 'enemy')];
  const battle = fixture(actors, { caster: 'C9', friend: 'D9', target: 'E9', partner: 'F9' });
  for (const [direction, blocker] of [['push','F9'], ['pull','D9']]) {
    const options = { direction, steps: 2 };
    const checked = chartedDisplacementPlan(battle, 'caster', 'target', options);
    assert.deepEqual(checked.blocker, { kind: 'occupied', point: point(blocker) });
    assert.deepEqual(checked.path, []);
    const result = applyChartedDisplacement(battle, 'caster', 'target', options);
    assert.deepEqual(chartedPosition(result.battle, 'target'), point('E9'));
    assert.equal(result.stopped, 'obstruction');
  }
});
