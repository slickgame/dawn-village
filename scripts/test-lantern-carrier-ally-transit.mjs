import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { chartedPosition, chartedTile, chartedTileLabel } from '../src/chartedBattlefield.js';
import { chartedObjectInteraction, interactChartedObject } from '../src/chartedObjects.js';
import { advanceEnemies, getCurrentActor, playerAct, playerMoveOnChart } from '../src/combat.js';
import { canApplyCombatReport, loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice } from '../src/fieldMissionM41b.js';
import { rngFromSeed } from '../src/generator.js';
import { getLanternEscort, LANTERN_COURIER_ID, LANTERN_EXIT_ID, LANTERN_EXTRACTED } from '../src/lanternEscort.js';
import { makeLanternRunPractice } from '../src/lanternRunPractice.js';
import { finalizeMission, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { applyRoutineEncounterCombatResult, continueAfterRoutineEncounter } from '../src/routineEncounter.js';

const leader = 'player-jonin';
const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const livingOpposition = battle => battle.combatants.filter(unit => unit.side === 'enemy' && unit.hp > 0);

function waitFor(input, id) {
  let battle = advanceEnemies(input);
  for (let index = 0; index < 24 && !battle.winner; index += 1) {
    const actor = getCurrentActor(battle);
    if (actor?.id === id) return battle;
    assert.equal(actor?.side, 'ally');
    battle = playerAct(battle, 'guard', actor.id);
  }
  assert.fail(`The encounter did not reach ${id}'s turn`);
}

function move(battle, who, destination) {
  const moved = playerMoveOnChart(battle, point(destination), { actorId: who });
  assert.ok(moved.ok, `${destination}: ${moved.reason}`);
  assert.deepEqual(chartedPosition(moved.state, who), point(destination));
  return moved.state;
}

test('the real Lantern carrier passes a teammate in the narrowed center lane and extracts with enemies alive', () => {
  const originalRandom = Math.random;
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = new Map();
  Math.random = rngFromSeed('lantern-run-screened-guard');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  } });
  try {
    const { run, battle: opening } = makeLanternRunPractice();
    const telemetry = createCombatTelemetry(run, opening);
    const opposition = livingOpposition(opening).map(unit => [unit.id, unit.hp]);
    assert.equal(opposition.length, 2);
    const teammate = opening.combatants.find(unit => unit.side === 'ally' &&
      chartedTileLabel(chartedPosition(opening, unit.id)) === 'D12');
    assert.ok(teammate);
    assert.equal(chartedTile(opening, point('D11')), 'rock');
    assert.equal(chartedTile(opening, point('B12')), 'rock');
    assert.deepEqual(getLanternEscort(opening).courierAt, point('D7'));
    assert.deepEqual(getLanternEscort(opening).exitAt, point('B15'));

    const adjacent = move(waitFor(opening, leader), leader, 'C7');
    const pickup = interactChartedObject(adjacent, leader, point('D7'), LANTERN_COURIER_ID);
    assert.ok(pickup.ok, pickup.reason);
    assert.equal(getLanternEscort(pickup.state).carrierId, leader);

    // A real player move puts the teammate at the center pinch point, with the
    // two authored rocks on its flanks. No positions or health are overwritten.
    const posted = move(waitFor(pickup.state, teammate.id), teammate.id, 'C12');
    let battle = move(waitFor(playerAct(posted, 'guard', teammate.id), leader), leader, 'C10');
    battle = waitFor(playerAct(battle, 'guard', leader), leader);
    assert.deepEqual(chartedPosition(battle, teammate.id), point('C12'));
    assert.deepEqual(getLanternEscort(battle).courierAt, point('C10'));
    assert.equal(createChartedMoveDraft(battle, point('C12')), null, 'The teammate is not a landing tile');
    const draft = createChartedMoveDraft(battle, point('C13'));
    assert.deepEqual(draft?.path.map(chartedTileLabel), ['C11', 'C12', 'C13']);
    const carrier = battle.combatants.find(unit => unit.id === leader);
    const crossed = resolveChartedMoveDraft(battle, { ...draft, confirmed: true });
    assert.equal(crossed.ok && crossed.ready, true);
    assert.deepEqual(crossed.path, draft.path);
    assert.equal(crossed.state.combatants.find(unit => unit.id === leader).pendingFormationRecovery,
      Number(carrier.pendingFormationRecovery || 0) + 15);
    assert.deepEqual(chartedPosition(crossed.state, teammate.id), point('C12'));
    assert.deepEqual(getLanternEscort(crossed.state).courierAt, point('C13'));
    assert.equal(getLanternEscort(crossed.state).carrierId, leader);
    assert.equal(crossed.state.winner, null);
    assert.ok(livingOpposition(crossed.state).length > 0);
    assert.equal(chartedObjectInteraction(crossed.state, leader, point('B15')).ok, false);

    assert.ok(saveCombatCheckpoint(run, { battle: crossed.state, telemetry }, 'lantern-carrier-transit'));
    const restored = loadCombatCheckpoint(run, 'lantern-carrier-transit');
    assert.equal(getLanternEscort(restored.battle).carrierId, leader);
    assert.deepEqual(getLanternEscort(restored.battle).courierAt, point('C13'));
    const arrived = move(waitFor(playerAct(restored.battle, 'guard', leader), leader), leader, 'B15');
    const extraction = interactChartedObject(arrived, leader, point('B15'), LANTERN_EXIT_ID);
    assert.ok(extraction.ok, extraction.reason);
    assert.equal(extraction.state.winner, 'ally');
    assert.equal(extraction.state.outcomeReason, LANTERN_EXTRACTED);
    assert.deepEqual(livingOpposition(extraction.state).map(unit => [unit.id, unit.hp]), opposition,
      'Both enemies remain alive at their opening HP');

    const report = finalizeCombatTelemetry(restored.telemetry, extraction.state);
    assert.equal(report.outcomeReason, LANTERN_EXTRACTED);
    assert.ok(canApplyCombatReport(run, report));
    const won = applyRoutineEncounterCombatResult(updateMissionResourcesFromCombatReport(run, report), report);
    assert.equal(canApplyCombatReport(won, report), false);
    const completed = won.missions.activeMission.routineEncounters.active;
    assert.equal(completed.extraction.actorId, leader);
    assert.equal(completed.extraction.tile, '14,1');
    let returned = continueAfterRoutineEncounter(won);
    for (let index = 0; index < 2; index += 1) {
      const choice = fieldChoicesForCurrentNode(returned).find(row => row.available);
      assert.ok(choice);
      const next = resolveFieldChoice(returned, choice.id);
      assert.ok(next.ok, next.reason);
      returned = next.run;
    }
    const filed = finalizeMission(returned);
    assert.ok(filed.ok, filed.reason);
    assert.equal(filed.report.outcome, 'Success');
    assert.equal(filed.run.missions.lanternRunRecord.actorId, leader);
    assert.equal(finalizeMission(filed.run).ok, false);
  } finally {
    Math.random = originalRandom;
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
    else delete globalThis.localStorage;
  }
});
