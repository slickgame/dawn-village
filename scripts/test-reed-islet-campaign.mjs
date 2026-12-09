import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAMPAIGN_SAVE_PREFIX, createCampaign, readCampaign, saveCampaign,
} from '../src/campaignSaves.js';
import {
  activeMissionCombatSpec, advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, playerAct, playerMoveOnChart, restartCombat,
} from '../src/combat.js';
import {
  canApplyCombatReport, clearCombatCheckpoint, loadCombatCheckpoint, saveCombatCheckpoint,
} from '../src/combatCheckpoint.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { upgradeCombatRules } from '../src/combatRulesMigration.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { chartedCoverObject, chartedPosition, chartedTileLabel, refreshChartedSurvey, REED_ISLET_CAMPAIGN_RULES } from '../src/chartedBattlefield.js';
import { meterSpeed, orderGauge } from '../src/combatConditions.js';
import { currentFieldNode, fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { ensurePrototypeVisuals } from '../src/geninAssets.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { beginMissionDeployment, missionDeploymentRoster, setMissionDeploymentLeader, setMissionDeploymentSlot } from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, ferryEscort, reedCrossingSurvey } from '../src/missionGeneration.js';
import { buildMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { advanceReedCombatTurn, livingEnemies } from './reed-campaign-test-utils.mjs';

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

function withCheckpointStorage(fn) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const random = Math.random;
  const storage = memoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  try { fn(storage); } finally {
    Math.random = random;
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
}

function choose(run, label) {
  const choice = fieldChoicesForCurrentNode(run).find(row => row.label === label);
  assert.ok(choice?.available, `${label} is available`);
  const result = resolveFieldChoice(run, choice.id);
  assert.ok(result.ok, result.reason);
  return result.run;
}

const activeMission = run => run.missions.activeMission;
const rin = 'player-jonin';
const at = (row, col) => ({ row: row - 1, col: col.charCodeAt(0) - 65 });
const unit = (battle, id = rin) => battle.combatants.find(actor => actor.id === id);

function requireRun(result) {
  assert.ok(result.ok, result.reason);
  return result.run;
}

/** Enter via the real offer, deployed roster, and two field choices. */
function enterReedFootbridge({ affinity = 'Fire', tech = 'ember-shot' } = {}) {
  const seed = 'reed-islet-practice-v1';
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity, primary: 'Ninjutsu',
    secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: [tech] });
  let run = ensureMissionState(ensurePrototypeVisuals({ seed, day: 3, squadNumber: 1,
    ryo: 150, jonin, squad: generateSquad(seed) }));
  const offer = reedCrossingSurvey(run);
  run = beginMissionDeployment(requireRun(acceptMission(run, offer.id)));
  const team = missionDeploymentRoster(run).filter(actor => actor.available).slice(0, 4);
  team.forEach((actor, slot) => { run = requireRun(setMissionDeploymentSlot(run, slot, actor.id)); });
  run = requireRun(setMissionDeploymentLeader(run, rin));
  run = initializeMissionResources(requireRun(startMissionField(run)));
  run = choose(run, 'Take the old chart');
  const reached = checkForRoutineEncounter(choose(run, 'Follow the high bank'));
  assert.equal(reached.triggered, true);
  return requireRun(beginRoutineEncounter(reached.run, 'standard'));
}

test('Reed Islet plays a real filed campaign encounter across a save and combat checkpoint reload', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalRandom = Math.random;
  const storage = memoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  Math.random = rngFromSeed('reed-islet-campaign-combat');
  try {
    const entered = enterReedFootbridge();
    const mission = activeMission(entered);
    assert.equal(currentFieldNode(entered).label, 'Reed Footbridge');
    assert.ok(mission.fieldState.log.some(entry => entry.startsWith('Take the old chart.')));
    assert.ok(mission.fieldState.log.some(entry => entry.startsWith('Follow the high bank.')));
    assert.equal(finalizeMission(entered).ok, false);
    const spec = activeMissionCombatSpec(entered);
    assert.equal(spec.id, `${mission.id}:footbridge`);
    assert.equal(spec.reedIsletRules, REED_ISLET_CAMPAIGN_RULES);
    const id = createCampaign({ screen: 'squad', run: entered }, storage);
    assert.ok(id);
    const unrelatedId = createCampaign({ screen: 'squad', run: { ...entered, ryo: 987 } }, storage);
    assert.ok(unrelatedId && unrelatedId !== id);
    const unrelatedKey = `${CAMPAIGN_SAVE_PREFIX}${unrelatedId}`;
    const unrelatedBefore = storage.getItem(unrelatedKey);

    const opening = restartCombat(entered);
    assert.equal(opening.chartedBattlefield.shallowsControlPrototype, true);
    const telemetry = createCombatTelemetry(entered, opening);
    const preview = createChartedMoveDraft(opening, { row: 5, col: 2 });
    assert.ok(preview);
    const drafted = previewChartedMoveDraft(opening, preview);
    assert.equal(saveCombatCheckpoint(entered, { battle: drafted, telemetry }, id), false, 'A draft must not autosave');
    const committed = resolveChartedMoveDraft(opening, { ...preview, confirmed: true });
    assert.ok(committed.ok, committed.reason);
    const frontliner = getCurrentActor(committed.state);
    const mantlet = chartedCoverObject(committed.state, at(6, 'D'));
    assert.equal(mantlet.hp, 50);
    const punch = getAvailableActions(frontliner, committed.state).find(action => action.id === 'straight-punch');
    assert.equal(getActionPreview(committed.state, frontliner.id, punch.id, mantlet.id)?.cover?.id, mantlet.id);
    const damaged = playerAct(committed.state, punch.id, mantlet.id);
    const remaining = chartedCoverObject(damaged, at(6, 'D')).hp;
    assert.ok(remaining < 50);
    const damagedTelemetry = recordCombatResolution(telemetry, { kind: 'action', beforeState: committed.state,
      afterState: damaged, actor: frontliner, command: punch, targetId: mantlet.id });
    assert.ok(saveCombatCheckpoint(entered, { battle: damaged, telemetry: damagedTelemetry }, id));
    assert.ok(saveCampaign(id, { screen: 'squad', run: entered }, storage));

    const reloaded = readCampaign(id, storage).run;
    assert.deepEqual(activeMissionCombatSpec(reloaded), spec);
    assert.equal(loadCombatCheckpoint(reloaded, unrelatedId), null);
    const saved = loadCombatCheckpoint(reloaded, id);
    assert.equal(saved.telemetry.id, telemetry.id);
    assert.equal(saved.battle.chartedBattlefield.id, 'reed-islet');
    assert.equal(chartedTileLabel(chartedPosition(saved.battle, 'player-jonin')), 'C6');
    assert.equal(chartedCoverObject(saved.battle, at(6, 'D')).hp, remaining, 'Reload must not repair the damaged mantlet');
    let battle = advanceEnemies(upgradeCombatRules(saved.battle));
    let resumedTelemetry = saved.telemetry;
    for (let turn = 0; !battle.winner && turn < 55; turn += 1) {
      ({ battle, telemetry: resumedTelemetry } = advanceReedCombatTurn(battle, resumedTelemetry));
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

test('an already-started legacy footbridge spec and checkpoint reload on their original band arena', () => withCheckpointStorage(storage => {
  const current = enterReedFootbridge();
  const mission = activeMission(current);
  const active = mission.routineEncounters.active;
  const { chartedMapId: _map, reedIsletRules: _rules, ...old } = active.spec;
  const legacySpec = { ...old, environment: { ...old.environment, waterBands: ['Mid'] } };
  const legacy = { ...current, missions: { ...current.missions, activeMission: {
    ...mission, routineEncounters: { ...mission.routineEncounters, active: { ...active, spec: legacySpec } }
  } } };
  const id = createCampaign({ run: legacy }, storage);
  const battle = restartCombat(legacy);
  assert.equal(battle.chartedBattlefield, undefined);
  assert.deepEqual(battle.environment.waterBands, ['Mid']);
  const testedActor = getCurrentActor(battle);
  const progressed = playerAct(battle, 'guard', testedActor.id);
  assert.notEqual(progressed, battle);
  assert.ok(saveCampaign(id, { run: legacy }, storage));
  assert.ok(saveCombatCheckpoint(legacy, { battle: progressed }, id));

  const reloaded = readCampaign(id, storage).run;
  assert.deepEqual(activeMissionCombatSpec(reloaded), legacySpec);
  assert.equal(restartCombat(reloaded).chartedBattlefield, undefined, 'Reopening before any committed turn must also stay legacy');
  const resumed = loadCombatCheckpoint(reloaded, id).battle;
  assert.deepEqual(resumed, JSON.parse(JSON.stringify(progressed)));
  assert.deepEqual(resumed.environment.waterBands, ['Mid']);
  assert.equal(resumed.chartedBattlefield, undefined);
}));

test('a real paid technique remains committed across a promoted Reed campaign checkpoint', () => withCheckpointStorage(storage => {
  Math.random = rngFromSeed('reed-native-pending-cast');
  const entered = enterReedFootbridge({ affinity: 'Wind', tech: 'wind-cutter' });
  const id = createCampaign({ run: entered }, storage);
  const opening = restartCombat(entered);
  const moved = playerMoveOnChart(opening, at(6, 'C'));
  assert.ok(moved.ok, moved.reason);
  const target = livingEnemies(moved.state).find(actor => actor.name === 'Reed Lookout');
  assert.ok(target);
  assert.equal(getActionPreview(moved.state, rin, 'wind-cutter', target.id)?.cover?.id, 'cover:5,3');
  const queued = playerAct(moved.state, 'wind-cutter', target.id);
  const caster = unit(queued);
  assert.equal(caster.casting?.actionId, 'wind-cutter');
  assert.ok(caster.chakra < unit(moved.state).chakra);
  assert.ok(saveCombatCheckpoint(entered, { battle: queued }, id));

  const saved = loadCombatCheckpoint(readCampaign(id, storage).run, id).battle;
  assert.deepEqual(unit(saved).casting, JSON.parse(JSON.stringify(caster.casting)));
  assert.equal(unit(saved).chakra, caster.chakra);
  assert.deepEqual(saved.gauge, queued.gauge);
  let resumed = advanceEnemies(upgradeCombatRules(saved));
  for (let turns = 0; unit(resumed).casting && turns < 10; turns++) {
    const actor = getCurrentActor(resumed);
    resumed = playerAct(resumed, 'guard', actor.id);
  }
  assert.equal(unit(resumed).casting, null);
  assert.equal(unit(resumed).chakra, caster.chakra, 'Resuming and finishing a paid cast must not charge again');
  assert.ok(resumed.log.some(line => line.includes('Wind Cutter') && line.includes('Timber mantlet')));
}));

test('the persisted +10 shallows delay resumes the same unspent action on the real campaign board', () => withCheckpointStorage(storage => {
  const entered = enterReedFootbridge();
  const id = createCampaign({ run: entered }, storage);
  const battle = restartCombat(entered);
  const carrier = getCurrentActor(battle);
  const teammate = battle.combatants.find(actor => actor.side === 'ally' && actor.id !== carrier.id);
  // Stage a later position for a bounded save-state test, without using a
  // practice encounter, starting-layout override, or gameplay replay seed.
  const now = battle.gauge.readyAt[carrier.id];
  const setup = orderGauge(refreshChartedSurvey({ ...battle,
    gauge: { ...battle.gauge,
      readyAt: { ...battle.gauge.readyAt, [teammate.id]: now + 5 / meterSpeed(carrier) } },
    chartedBattlefield: { ...battle.chartedBattlefield, positions: {
      ...battle.chartedBattlefield.positions, [carrier.id]: at(8, 'H'),
    } }
  }));
  assert.equal(setup.chartedBattlefield.shallowsControlSeed, undefined);
  Math.random = () => 0.97;
  const moved = playerMoveOnChart(setup, at(6, 'H'));
  assert.ok(moved.ok, moved.reason);
  assert.equal(moved.shallowsCheck.passed, false);
  assert.equal(moved.shallowsCheck.delay, 10);
  assert.equal(chartedTileLabel(chartedPosition(moved.state, carrier.id)), 'H7');
  assert.equal(getCurrentActor(moved.state).id, teammate.id);
  assert.equal(moved.state.gauge.readyAt[carrier.id], now + 10 / meterSpeed(carrier));
  assert.ok(saveCombatCheckpoint(entered, { battle: moved.state }, id));

  const saved = loadCombatCheckpoint(readCampaign(id, storage).run, id).battle;
  const resumed = advanceEnemies(upgradeCombatRules(saved));
  assert.equal(unit(resumed, carrier.id).shallowsActionDelay.amount, 10);
  assert.equal(unit(resumed, carrier.id).hp, carrier.hp);
  assert.equal(getCurrentActor(resumed).id, teammate.id);
  Math.random = rngFromSeed('reed-native-resumed-shallows');
  const givenBack = playerAct(resumed, 'guard', teammate.id);
  assert.equal(getCurrentActor(givenBack).id, carrier.id);
  assert.equal(givenBack.gauge.turns?.[carrier.id] || 0, 0);
  assert.equal(chartedTileLabel(chartedPosition(givenBack, carrier.id)), 'H7');
  const spent = playerAct(givenBack, 'guard', carrier.id);
  assert.equal(spent.gauge.turns[carrier.id], 1);
  assert.equal(unit(spent, carrier.id).shallowsActionDelay, undefined);
}));
