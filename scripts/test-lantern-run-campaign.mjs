import assert from 'node:assert/strict';
import {test} from 'node:test';
import {advanceEnemies, getCurrentActor, playerAct, playerMoveOnChart} from '../src/combat.js';
import {canApplyCombatReport, loadCombatCheckpoint, saveCombatCheckpoint} from '../src/combatCheckpoint.js';
import {createCombatTelemetry, finalizeCombatTelemetry} from '../src/combatGrowth.js';
import {chartedTile, chartedTileLabel} from '../src/chartedBattlefield.js';
import {chartedObjectInteraction, interactChartedObject} from '../src/chartedObjects.js';
import {currentFieldNode, fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField} from '../src/fieldMissionM41b.js';
import {ensurePrototypeVisuals} from '../src/geninAssets.js';
import {generateSquad, rngFromSeed} from '../src/generator.js';
import {makeHoshinoScoutingPractice} from '../src/hoshinoScoutingPractice.js';
import {finalizeCreator, freshCreator} from '../src/joninCreation.js';
import {LANTERN_COURIER_ID, LANTERN_EXIT_ID, LANTERN_EXTRACTED, getLanternEscort} from '../src/lanternEscort.js';
import {createMissionCombat} from '../src/missionCombat.js';
import {acceptMission, ensureMissionState, lanternRunContract} from '../src/missionGeneration.js';
import {buildMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport} from '../src/missionPersistence.js';
import {missionSchedule} from '../src/missionSchedule.js';
import {applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter} from '../src/routineEncounter.js';

const seed = 'lantern-campaign-0';
const leader = 'player-jonin';
const courier = {row:6,col:3}; // D7
const exit = {row:14,col:1}; // B15
const active = run => run.missions.activeMission;
const hunter = battle => battle.combatants.filter(actor => actor.side === 'enemy' && actor.hp > 0).length;
const fresh = () => ensureMissionState(ensurePrototypeVisuals({ seed, day: 3, squadNumber: 1, ryo: 150,
  jonin: finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire', primary: 'Ninjutsu', secondary: 'Genjutsu', specialty: 'Generalist' }),
  squad: generateSquad(seed)
}));
const witnessedPatrol = run => ({ ...run, missions: { ...run.missions,
  history: [{missionId:'lantern-road-patrol-example-1', title:'Lantern Road Patrol', outcome:'Success'}]
} });

function checked(result) {
  assert.ok(result?.ok, result?.reason);
  return result.run;
}

function startLanternRun(input) {
  const contract = lanternRunContract(input);
  assert.ok(contract);
  let run = initializeMissionResources(checked(startMissionField(checked(acceptMission(input, contract.id)))));
  run = checked(resolveFieldChoice(run,'departure-baseline'));
  const contact = checkForRoutineEncounter(run);
  assert.equal(contact.triggered,true);
  assert.equal(active(contact.run).routineEncounters.active.reason,'lantern-run');
  const result = beginRoutineEncounter(contact.run, 'standard');
  assert.ok(result.ok);
  return result;
}

function waitForLeader(input) {
  let battle = advanceEnemies(input);
  for (let i = 0; i < 20 && !battle.winner; i++) {
    const actor = getCurrentActor(battle);
    if (actor?.id === leader) return battle;
    assert.equal(actor?.side, 'ally');
    battle = playerAct(battle, 'guard');
  }
  assert.fail('An ordinary Guard-based escort could not reach its next turn');
}

function move(battle, point) {
  const result = playerMoveOnChart(battle, point, {actorId:leader});
  assert.ok(result.ok, `${chartedTileLabel(point)}: ${result.reason}`);
  assert.deepEqual(result.state.chartedBattlefield.positions[leader], point);
  return result.state;
}

function escortMoves(state, points) {
  let battle = state;
  for (const [index, point] of points.entries()) {
    battle = move(waitForLeader(battle),point);
    if (index < points.length - 1) battle = playerAct(battle,'guard');
  }
  return battle;
}

test('Lantern Run is a one-day optional follow-up to a filed patrol, leaving the scouting fixture intact', () => {
  const run = fresh();
  assert.equal(lanternRunContract(run),null);
  const preview = lanternRunContract(run,{preview:true});
  assert.equal(acceptMission(run,preview.id).ok,false);
  assert.equal(lanternRunContract({...run,missions:{...run.missions,history:[{missionId:'lantern-road-patrol-example-1',outcome:'Failed'}]}}),null);
  const eligible = witnessedPatrol(run);
  assert.equal(lanternRunContract(eligible).id,preview.id);
  const estimate = missionSchedule(eligible,preview);
  assert.equal(estimate.earliestDuration,1);
  assert.equal(estimate.latestDuration,1);
  const { battle } = makeHoshinoScoutingPractice();
  assert.equal(battle.chartedBattlefield.id,'hoshino-crossing');
  assert.equal(getLanternEscort(battle),null);
  assert.match(battle.missionEncounter.id,/:roadblock$/);
});

test('carry and save the courier through the real encounter, then file the recovery once with actor credit', () => {
  const originalRandom = Math.random;
  const originalStorage = globalThis.localStorage;
  const memory = new Map();
  Math.random = rngFromSeed('lantern-run-ordinary-guard');
  globalThis.localStorage = {getItem: key => memory.get(key) ?? null, setItem: (key,value) => memory.set(key,value), removeItem: key => memory.delete(key)};
  try {
    const {run, spec} = startLanternRun(witnessedPatrol(fresh()));
    const before = advanceEnemies(createMissionCombat(run,spec));
    assert.equal(before.chartedBattlefield.rows,16);
    assert.equal(before.chartedBattlefield.cols,4);
    assert.deepEqual(before.chartedBattlefield.positions[leader],{row:9,col:2}); // C10
    assert.equal(chartedTile(before,{row:10,col:3}),'rock'); // D11
    assert.equal(chartedTile(before,{row:11,col:1}),'rock'); // B12
    assert.deepEqual(getLanternEscort(before).exitAt,exit);
    assert.equal(currentFieldNode(run).scenario.title,'Lantern Handoff');
    assert.equal(resolveFieldChoice(run,'lantern-handoff-baseline').ok,false);
    const telemetry = createCombatTelemetry(run,before);
    let battle = move(waitForLeader(before), {row:6,col:2});
    assert.equal(chartedObjectInteraction(battle,leader,courier).ok,true);
    const secure = interactChartedObject(battle,leader,courier,LANTERN_COURIER_ID);
    assert.equal(secure.ok,true);
    battle = secure.state;
    assert.equal(getLanternEscort(battle).carrierId,leader);
    assert.equal(battle.winner,null);
    assert.equal(saveCombatCheckpoint(run,{battle,telemetry},'lantern-run-test'),true);
    battle = loadCombatCheckpoint(run,'lantern-run-test').battle;
    assert.equal(getLanternEscort(battle).carrierId,leader);
    // Usual walking and Guard, with the carrier choosing a route around
    // the western edge of the B12 rock. No route mechanic or marker is used.
    battle = escortMoves(battle,[{row:8,col:1},{row:10,col:1},{row:12,col:0},exit]); // B9, B11, A13, B15
    const result = interactChartedObject(battle,leader,exit,LANTERN_EXIT_ID);
    assert.equal(result.ok,true);
    battle = result.state;
    assert.ok(hunter(battle) > 0, 'opposition must still be alive');
    assert.equal(battle.outcomeReason,LANTERN_EXTRACTED);
    const report = finalizeCombatTelemetry(telemetry,battle);
    assert.equal(report.outcomeReason,LANTERN_EXTRACTED);
    assert.equal(report.lanternObjectiveEvidence.squadSurvived,true);
    assert.equal(report.lanternObjectiveEvidence.noConsumablesUsed,true);
    assert.equal(report.lanternObjectiveEvidence.allEnemiesDefeated,false);
    assert.equal(typeof report.lanternObjectiveEvidence.courierUnharmed,'boolean');
    assert.equal(canApplyCombatReport(run,report),true);
    assert.equal(applyRoutineEncounterCombatResult(run,{...report,outcomeReason:undefined}),run);
    const resourced = updateMissionResourcesFromCombatReport(run,report);
    assert.equal(updateMissionResourcesFromCombatReport(resourced,report),resourced);
    assert.equal(active(resourced).fieldState.discoveries.witness,true);
    const victory = applyRoutineEncounterCombatResult(resourced,report);
    assert.equal(canApplyCombatReport(victory,report),false);
    assert.equal(active(victory).routineEncounters.active.extraction.actorId,leader);
    let returnRun = continueAfterRoutineEncounter(victory);
    assert.equal(active(returnRun).routineEncounters.history[0].outcomeReason,LANTERN_EXTRACTED);
    returnRun = checked(resolveFieldChoice(returnRun,fieldChoicesForCurrentNode(returnRun)[0].id));
    returnRun = checked(resolveFieldChoice(returnRun,fieldChoicesForCurrentNode(returnRun)[0].id));
    const draft = buildMissionReport(returnRun);
    assert.equal(draft.outcome,'Success');
    assert.equal(draft.objectiveResult.primaryValue,'Extracted at the lantern');
    assert.equal(draft.objectiveResult.secondaryValue,'Rin');
    assert.deepEqual(draft.contributions.map(entry=>entry.actorId),[leader]);
    assert.equal(draft.fieldRecoveries[spec.id].length,1);
    assert.equal(draft.optionalObjectives.find(row=>row.id==='all-enemies').result,'missed');
    assert.ok(draft.optionalObjectives.every(row=>!row.reward));
    const filed = finalizeMission(returnRun);
    assert.ok(filed.ok);
    assert.equal(filed.run.missions.lanternRunRecord.actorId,leader);
    assert.equal(filed.run.ryo - run.ryo,425);
    const chests = Object.fromEntries(filed.report.optionalObjectives.map(row=>[row.id,row.reward]));
    assert.equal(chests['squad-survives'].chestTier,'Bronze');
    assert.equal(chests['no-consumables'].chestTier,'Silver');
    assert.equal(chests['all-enemies'],undefined);
    assert.equal(!!chests['courier-unharmed'],report.lanternObjectiveEvidence.courierUnharmed);
    assert.deepEqual(filed.run.fieldInventory.keys,returnRun.fieldInventory?.keys);
    assert.equal(finalizeMission(filed.run).ok,false);
    assert.equal(lanternRunContract(ensureMissionState(filed.run)),null);
  } finally {
    Math.random = originalRandom;
    if (originalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalStorage;
  }
});

test('ordinary movement and Guard can take the east side of the B12 rock without a scan, attack, or combo', () => {
  const originalRandom = Math.random;
  Math.random = rngFromSeed('lantern-run-screened-guard');
  try {
    const {run, spec} = startLanternRun(witnessedPatrol(fresh()));
    const opened = advanceEnemies(createMissionCombat(run,spec));
    let battle = move(waitForLeader(opened), {row:6,col:2});
    const secure = interactChartedObject(battle,leader,courier,LANTERN_COURIER_ID);
    assert.equal(secure.ok,true,secure.reason);
    // Stay in the natural center lane between B12 and D11, without moving
    // any squadmate or relying on an authored route helper.
    battle = escortMoves(secure.state,[{row:9,col:2},{row:12,col:2},exit]); // C10, C13, B15
    const result = interactChartedObject(battle,leader,exit,LANTERN_EXIT_ID);
    assert.equal(result.ok,true,result.reason);
    assert.ok(hunter(result.state) > 0);
    assert.equal(result.state.outcomeReason,LANTERN_EXTRACTED);
    assert.deepEqual(result.state.combatants.find(x=>x.id===leader).supplies,opened.combatants.find(x=>x.id===leader).supplies);
  } finally { Math.random = originalRandom; }
});

test('legacy 4×12 Lantern Run specs and saved carrier checkpoints still extract and file at B11', () => {
  const originalRandom = Math.random;
  const originalStorage = globalThis.localStorage;
  const memory = new Map();
  Math.random = rngFromSeed('lantern-run-original-layout');
  globalThis.localStorage = {getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)};
  try {
    const current = startLanternRun(witnessedPatrol(fresh()));
    const run = JSON.parse(JSON.stringify(current.run));
    const oldExit = {row:10,col:1}; // B11
    const oldSpec = {...current.spec,lanternEscort:{courierAt:courier,exitAt:oldExit}};
    active(run).routineEncounters.active.spec = oldSpec;
    let battle = advanceEnemies(createMissionCombat(run,oldSpec));
    assert.equal(battle.chartedBattlefield.rows,12);
    assert.equal(battle.chartedBattlefield.cols,4);
    assert.equal(chartedTile(battle,{row:10,col:3}),'open');
    assert.equal(chartedTile(battle,{row:11,col:1}),'open');
    assert.deepEqual(getLanternEscort(battle).exitAt,oldExit);
    const telemetry = createCombatTelemetry(run,battle);
    battle = move(waitForLeader(battle),{row:6,col:2});
    const secured = interactChartedObject(battle,leader,courier,LANTERN_COURIER_ID);
    assert.ok(secured.ok,secured.reason);
    assert.ok(saveCombatCheckpoint(run,{battle:secured.state,telemetry},'legacy-lantern-run'));
    const restored = loadCombatCheckpoint(run,'legacy-lantern-run');
    assert.equal(restored.battle.chartedBattlefield.rows,12);
    assert.deepEqual(getLanternEscort(restored.battle).exitAt,oldExit);
    assert.equal(getLanternEscort(restored.battle).carrierId,leader);
    battle = escortMoves(restored.battle,[{row:8,col:1},oldExit]); // B9, B11
    const extracted = interactChartedObject(battle,leader,oldExit,LANTERN_EXIT_ID);
    assert.ok(extracted.ok,extracted.reason);
    assert.equal(extracted.state.outcomeReason,LANTERN_EXTRACTED);
    const report = finalizeCombatTelemetry(restored.telemetry,extracted.state);
    const returned = applyRoutineEncounterCombatResult(updateMissionResourcesFromCombatReport(run,report),report);
    assert.equal(active(returned).objectiveState.extraction.tile,'10,1');
    let filedRoute = continueAfterRoutineEncounter(returned);
    filedRoute = checked(resolveFieldChoice(filedRoute,fieldChoicesForCurrentNode(filedRoute)[0].id));
    filedRoute = checked(resolveFieldChoice(filedRoute,fieldChoicesForCurrentNode(filedRoute)[0].id));
    const filing = finalizeMission(filedRoute);
    assert.ok(filing.ok,filing.reason);
    assert.equal(filing.report.reward.total,425);
    assert.equal(filing.run.missions.lanternRunRecord.actorId,leader);
  } finally {
    Math.random=originalRandom;
    if (originalStorage===undefined) delete globalThis.localStorage;
    else globalThis.localStorage=originalStorage;
  }
});

test('squad defeat never files a courier rescue or awards contract pay', () => {
  const {run,spec} = startLanternRun(witnessedPatrol(fresh()));
  const battle = advanceEnemies(createMissionCombat(run,spec));
  const telemetry = createCombatTelemetry(run,battle);
  const defeated = advanceEnemies({...battle, combatants:battle.combatants.map(actor => actor.side==='ally' ? {...actor,hp:0} : actor)});
  assert.equal(defeated.winner,'enemy');
  const report = finalizeCombatTelemetry(telemetry,defeated);
  const after = applyRoutineEncounterCombatResult(updateMissionResourcesFromCombatReport(run,report),report);
  assert.equal(active(after).objectiveState.extraction,null);
  assert.equal(buildMissionReport(after).objectiveResult.primaryValue,'Not extracted');
  const filed = finalizeMission(after);
  assert.ok(filed.ok);
  assert.equal(filed.report.outcome,'Failed');
  assert.equal(filed.report.reward.total,0);
  assert.equal(filed.run.missions.lanternRunRecord,undefined);
});
