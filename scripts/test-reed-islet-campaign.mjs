import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAMPAIGN_SAVE_PREFIX, createCampaign, readCampaign, saveCampaign,
} from '../src/campaignSaves.js';
import {
  activeMissionCombatSpec, advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, playerAct, restartCombat,
} from '../src/combat.js';
import {
  canApplyCombatReport, clearCombatCheckpoint, loadCombatCheckpoint, saveCombatCheckpoint,
} from '../src/combatCheckpoint.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { upgradeCombatRules } from '../src/combatRulesMigration.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { chartedDistance, chartedMoves, chartedPosition, chartedTileLabel } from '../src/chartedBattlefield.js';
import { currentFieldNode, fieldChoicesForCurrentNode, resolveFieldChoice } from '../src/fieldMissionM41b.js';
import { rngFromSeed } from '../src/generator.js';
import { ferryEscort, reedCrossingSurvey } from '../src/missionGeneration.js';
import { buildMissionReport, finalizeMission, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { makeReedIsletPractice } from '../src/reedIsletPreview.js';
import { applyRoutineEncounterCombatResult, continueAfterRoutineEncounter } from '../src/routineEncounter.js';

function memoryStorage() {
  const store = new Map();
  return {
    get length() { return store.size; },
    key: index => [...store.keys()][index] ?? null,
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key),
  };
}

function choose(run, label) {
  const choice = fieldChoicesForCurrentNode(run).find(row => row.label === label);
  assert.ok(choice?.available, `${label} is available`);
  const result = resolveFieldChoice(run, choice.id);
  assert.ok(result.ok, result.reason);
  return result.run;
}

const activeMission = run => run.missions.activeMission;
const livingEnemies = battle => battle.combatants.filter(target => target.side === 'enemy' && target.hp > 0);

function bestAttack(battle, actor) {
  const actions = getAvailableActions(actor, battle).filter(action => !action.disabled &&
    action.targetType === 'enemy' && action.basePower > 0);
  return actions.flatMap(action => livingEnemies(battle).map(target => {
    const preview = getActionPreview(battle, actor.id, action.id, target.id);
    return { action, target, score: preview?.cover ? 0 : (preview?.minDamage + preview?.maxDamage) * preview?.hitChance };
  })).filter(row => row.score > 0).sort((a, b) => b.score - a.score)[0];
}

function advanceOneTurn(state, telemetry) {
  const actor = getCurrentActor(state);
  assert.equal(actor?.side, 'ally');
  const enemies = livingEnemies(state);
  const near = point => Math.min(...enemies.map(enemy => chartedDistance(point, chartedPosition(state, enemy.id))));
  const position = chartedPosition(state, actor.id);
  const options = [{ state, move: null, position }, ...Array.from(chartedMoves(state, actor.id).values(), ({ to }) => {
    const move = createChartedMoveDraft(state, to);
    return { move, position: to, state: previewChartedMoveDraft(state, move) };
  }).filter(option => option.move)];
  const candidates = options.map(option => ({ ...option, attack: bestAttack(option.state, actor) }));
  candidates.sort((a, b) => (b.attack?.score || 0) - (a.attack?.score || 0) || near(a.position) - near(b.position));
  const move = candidates[0].move;
  let current = state;
  if (move) {
    const moved = resolveChartedMoveDraft(state, { ...move, confirmed: true });
    assert.ok(moved.ok, moved.reason);
    current = moved.state;
  }
  if (getCurrentActor(current)?.id !== actor.id || current.winner) return { battle: current, telemetry };

  const attack = bestAttack(current, actor);
  const command = attack?.action || getAvailableActions(actor, current).find(action => action.id === 'guard');
  assert.ok(command, `An available command for ${actor.name}`);
  const targetId = attack?.target.id || actor.id;
  const battle = playerAct(current, command.id, targetId);
  assert.notEqual(battle, current, `${actor.name} committed ${command.label}`);
  return { battle, telemetry: recordCombatResolution(telemetry,
    { kind: 'action', beforeState: current, afterState: battle, actor, command, targetId }) };
}

test('Reed Islet plays a real filed campaign encounter across a save and combat checkpoint reload', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalRandom = Math.random;
  const storage = memoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  Math.random = rngFromSeed('reed-islet-campaign-combat');
  try {
    const entered = makeReedIsletPractice();
    const mission = activeMission(entered);
    assert.equal(currentFieldNode(entered).label, 'Reed Footbridge');
    assert.ok(mission.fieldState.log.some(entry => entry.startsWith('Take the old chart.')));
    assert.ok(mission.fieldState.log.some(entry => entry.startsWith('Follow the high bank.')));
    assert.equal(finalizeMission(entered).ok, false);
    const spec = activeMissionCombatSpec(entered);
    assert.equal(spec.id, `${mission.id}:footbridge`);
    const id = createCampaign({ screen: 'squad', run: entered }, storage);
    assert.ok(id);
    const unrelatedId = createCampaign({ screen: 'squad', run: { ...entered, ryo: 987 } }, storage);
    assert.ok(unrelatedId && unrelatedId !== id);
    const unrelatedKey = `${CAMPAIGN_SAVE_PREFIX}${unrelatedId}`;
    const unrelatedBefore = storage.getItem(unrelatedKey);

    const opening = restartCombat(entered);
    const telemetry = createCombatTelemetry(entered, opening);
    const preview = createChartedMoveDraft(opening, { row: 5, col: 2 });
    assert.ok(preview);
    const drafted = previewChartedMoveDraft(opening, preview);
    assert.equal(saveCombatCheckpoint(entered, { battle: drafted, telemetry }, id), false, 'A draft must not autosave');
    const committed = resolveChartedMoveDraft(opening, { ...preview, confirmed: true });
    assert.ok(committed.ok, committed.reason);
    assert.ok(saveCombatCheckpoint(entered, { battle: committed.state, telemetry }, id));
    assert.ok(saveCampaign(id, { screen: 'squad', run: entered }, storage));

    const reloaded = readCampaign(id, storage).run;
    assert.deepEqual(activeMissionCombatSpec(reloaded), spec);
    assert.equal(loadCombatCheckpoint(reloaded, unrelatedId), null);
    const saved = loadCombatCheckpoint(reloaded, id);
    assert.equal(saved.telemetry.id, telemetry.id);
    assert.equal(saved.battle.chartedBattlefield.id, 'reed-islet');
    assert.equal(chartedTileLabel(chartedPosition(saved.battle, 'player-jonin')), 'C6');
    let battle = advanceEnemies(upgradeCombatRules(saved.battle));
    let resumedTelemetry = saved.telemetry;
    for (let turn = 0; !battle.winner && turn < 55; turn += 1) {
      ({ battle, telemetry: resumedTelemetry } = advanceOneTurn(battle, resumedTelemetry));
    }
    assert.equal(battle.winner, 'ally');
    assert.deepEqual(livingEnemies(battle), []);

    const report = finalizeCombatTelemetry(resumedTelemetry, battle);
    assert.equal(report.missionEncounterId, spec.id);
    assert.ok(canApplyCombatReport(reloaded, report));
    const gained = applyCombatGrowth(reloaded, report);
    assert.ok(gained.applied);
    const carried = updateMissionResourcesFromCombatReport(gained.run, report);
    const won = applyRoutineEncounterCombatResult(carried, report);
    assert.equal(activeMission(won).routineEncounters.active.status, 'victory');
    assert.equal(activeMission(won).resources.encountersCompleted, 1);
    assert.equal(canApplyCombatReport(won, report), false);
    assert.ok(clearCombatCheckpoint(reloaded, id));
    assert.equal(loadCombatCheckpoint(reloaded, id), null);
    assert.ok(saveCampaign(id, { run: won }, storage));

    let returned = continueAfterRoutineEncounter(readCampaign(id, storage).run);
    assert.equal(activeMission(returned).routineEncounters.history.at(-1).id, spec.id);
    assert.equal(currentFieldNode(returned).label, 'Reed Footbridge');
    assert.equal(finalizeMission(returned).ok, false);
    returned = choose(returned, 'Mark a temporary detour');
    returned = choose(returned, 'Bring the chart to Tomoe');
    assert.equal(buildMissionReport(returned).outcome, 'Success');
    const filed = finalizeMission(returned);
    assert.ok(filed.ok, filed.reason);
    assert.equal(filed.report.reward.total, 400);
    assert.equal(filed.report.objectiveResult.primaryValue, 'High-bank detour');
    assert.ok(saveCampaign(id, { run: filed.run, report: filed.report }, storage));

    const persisted = readCampaign(id, storage);
    assert.equal(persisted.run.ryo - entered.ryo, 400);
    assert.equal(persisted.run.missions.reedCrossingMap.status, 'detour');
    assert.equal(persisted.run.missions.activeMission, null);
    assert.equal(persisted.run.missions.history.filter(row => row.missionId === mission.id).length, 1);
    assert.equal(reedCrossingSurvey(persisted.run), null);
    assert.ok(ferryEscort(persisted.run));
    assert.equal(finalizeMission(persisted.run).ok, false);
    assert.equal(storage.getItem(unrelatedKey), unrelatedBefore);
  } finally {
    Math.random = originalRandom;
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
