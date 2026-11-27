import assert from 'node:assert/strict';
import {test} from 'node:test';
import {advanceEnemies, getCurrentActor, playerAct, playerMoveOnChart} from '../src/combat.js';
import {canApplyCombatReport, loadCombatCheckpoint, saveCombatCheckpoint} from '../src/combatCheckpoint.js';
import {createCombatTelemetry, finalizeCombatTelemetry} from '../src/combatGrowth.js';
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
  assert.ok(result.ok, result.reason);
  assert.deepEqual(result.state.chartedBattlefield.positions[leader], point);
  return result.state;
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
    const courier = {row:6,col:3}, exit = {row:10,col:1};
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
    battle = move(waitForLeader(battle),{row:8,col:1});
    battle = playerAct(battle,'guard');
    battle = move(waitForLeader(battle),exit);
    const result = interactChartedObject(battle,leader,exit,LANTERN_EXIT_ID);
    assert.equal(result.ok,true);
    battle = result.state;
    assert.ok(hunter(battle) > 0, 'opposition must still be alive');
    assert.equal(battle.outcomeReason,LANTERN_EXTRACTED);
    const report = finalizeCombatTelemetry(telemetry,battle);
    assert.equal(report.outcomeReason,LANTERN_EXTRACTED);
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
    const filed = finalizeMission(returnRun);
    assert.ok(filed.ok);
    assert.equal(filed.run.missions.lanternRunRecord.actorId,leader);
    assert.equal(filed.run.ryo - run.ryo,425);
    assert.equal(finalizeMission(filed.run).ok,false);
    assert.equal(lanternRunContract(ensureMissionState(filed.run)),null);
  } finally {
    Math.random = originalRandom;
    if (originalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalStorage;
  }
});

test('ordinary gear can take the screened route without a sensory scan, weapon attack, or team combo', () => {
  const originalRandom = Math.random;
  Math.random = rngFromSeed('lantern-run-screened-guard');
  try {
    const {run, spec} = startLanternRun(witnessedPatrol(fresh()));
    const opened = advanceEnemies(createMissionCombat(run,spec));
    const courier = {row:6,col:3}, exit = {row:10,col:1};
    let battle = move(waitForLeader(opened), {row:7,col:3});
    const secure = interactChartedObject(battle,leader,courier,LANTERN_COURIER_ID);
    assert.equal(secure.ok,true,secure.reason);
    // Use D9 first so the carrier follows the screened D-column choice
    // rather than diagonally cutting back toward the C-column road.
    battle = move(waitForLeader(secure.state),{row:8,col:3});
    battle = playerAct(battle,'guard');
    battle = move(waitForLeader(battle),{row:8,col:0});
    battle = playerAct(battle,'guard');
    battle = move(waitForLeader(battle),{row:10,col:0});
    battle = playerAct(battle,'guard');
    battle = move(waitForLeader(battle),exit);
    const result = interactChartedObject(battle,leader,exit,LANTERN_EXIT_ID);
    assert.equal(result.ok,true,result.reason);
    assert.ok(hunter(result.state) > 0);
    assert.equal(result.state.outcomeReason,LANTERN_EXTRACTED);
    assert.deepEqual(result.state.combatants.find(x=>x.id===leader).supplies,opened.combatants.find(x=>x.id===leader).supplies);
  } finally { Math.random = originalRandom; }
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
