import { createMissionCombat } from '../src/missionCombat.js';
import { createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { applyCondition } from '../src/combatConditions.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { diagnosePatient } from '../src/medicalPrecision.js';
import { buildMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { beginCatContainment, applyCatCombatResult, finishCatPacification } from '../src/catEscalation.js';
import { catReport, fileCat } from '../src/catMission.js';
import { campaignInjuries, campaignMedicalReportRows, endingMedicalEvidence } from '../src/campaignInjuries.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { generateSquad } from '../src/generator.js';
import test from 'node:test';
import assert from 'node:assert/strict';

const owner = 'player-jonin';

function fixture(label) {
  const [patient] = generateSquad(label);
  const id = `test-${label}`;
  const jonin = finalizeCreator({ ...freshCreator(), name:'Chiyo', specialty:'Medical Arts', selectedTechniqueIds:['chakra-diagnostic'] });
  const run = initializeMissionResources({
    day: 2, ryo: 200, jonin, squad: [patient],
    missions: { activeMission: { id, title:'Medical return test', rank:'D', reward:100, acceptedDay:2,
      fieldState:{routeComplete:true}, objectiveState:{resolved:true,result:'Success'},
    }, history: [] },
  });
  return { run, patient, id };
}

function encounter(run, id) {
  return createMissionCombat(run, { id, missionId: run.missions.activeMission.id, kind:'routine', enemyCount:1 });
}

function unit(battle, id) {
  return battle.combatants.find(actor => actor.id === id);
}

function roundTrip(value) {
  return JSON.parse(JSON.stringify(value));
}

test('a real allied scan and a fresh moderate wound appear in a filed campaign report and roster after reload', () => {
  const {run,patient} = fixture('medical-evidence');
  const battle = encounter(run, 'ordinary-contact');
  const telemetry = createCombatTelemetry(run, battle);
  const target = unit(battle, patient.id);
  target.hp = Math.floor(target.maxHp * .45);
  Object.assign(target,applyCondition(target,'bleed','physical',{turns:2,tickDamage:2,startTick:true}));

  const scanned = resolveSingleAction(battle, owner, 'chakra-diagnostic', patient.id);
  assert.ok(unit(scanned, patient.id).medicalDiagnosis.ally.rows.length);
  unit(scanned, patient.id).medicalDiagnosis.enemy = {
    examiner:'Enemy sensor', rows:[{label:'Private',tier:'Confirmed',text:'Do not carry this'}],
  };
  const ending = roundTrip({ ...scanned, winner: 'ally' });
  const report = finalizeCombatTelemetry(roundTrip(telemetry), ending);

  const progress = updateMissionResourcesFromCombatReport(run, report);
  const beforeFiling = campaignMedicalReportRows(buildMissionReport(roundTrip(progress)));
  assert.equal(beforeFiling[0].injury.severity, 'moderate');
  assert.equal(beforeFiling[0].diagnosis.examiner, 'Chiyo');
  assert.equal(beforeFiling[0].diagnosis.rows.some(row => row.label === 'Private'), false);

  const filed = finalizeMission(roundTrip(progress));
  assert.equal(filed.ok,true);
  const saved = roundTrip(filed.run);
  assert.equal(campaignInjuries(saved.squad[0])[0].missionId,run.missions.activeMission.id);
  assert.deepEqual(saved.squad[0].lastMedicalDiagnosis.rows, beforeFiling[0].diagnosis.rows);
  assert.deepEqual(saved.missions.history[0].medicalRecords, saved.lastMissionReport.medicalRecords);
  assert.equal(settleMissionRewards(saved), saved);
  assert.equal(finalizeMission(saved).ok,false);
});

test('severe acute bleed survives field stabilization, HP restoration, and two encounter receipts without downgrading', () => {
  const {run,patient} = fixture('serious-wound');
  const first = encounter(run, 'first');
  const target = unit(first, patient.id);
  const begin = createCombatTelemetry(run, first);
  Object.assign(target,applyCondition(target,'bleed','physical',{turns:3,tickDamage:7,startTick:true}));
  Object.assign(target,applyCondition(target,'bleed-treatment','medical',{
    turns:2, bleedRevision:target.conditions.bleed.revision, lossAfter:0,
  }));
  const observed = recordCombatResolution(begin, {actor:unit(first, owner), command:{label:'Field Stabilization'}, afterState:first});
  target.conditions = {};
  target.hp = target.maxHp;
  const firstReport = finalizeCombatTelemetry(roundTrip(observed), {...roundTrip(first),winner:'ally'});
  const afterFirst = roundTrip(updateMissionResourcesFromCombatReport(run,firstReport));

  const second = encounter(afterFirst,'second');
  const telemetry = createCombatTelemetry(afterFirst,second);
  const secondReport = finalizeCombatTelemetry(telemetry,{...second,winner:'ally'});
  const afterSecond = roundTrip(updateMissionResourcesFromCombatReport(afterFirst,secondReport));
  assert.equal(updateMissionResourcesFromCombatReport(afterSecond,firstReport), afterSecond);
  assert.equal(afterSecond.missions.activeMission.resources.encountersCompleted,2);
  const filed = finalizeMission(afterSecond);
  const injury = campaignInjuries(filed.run.squad[0])[0];
  assert.equal(injury.severity,'severe');
  assert.match(injury.reason,/bleeding/);
  assert.equal(filed.report.resources.find(actor => actor.id === patient.id).hpPercent,100);
  const medic = unit(second,owner);
  const certainMedic = {...medic,medicalProficiency:100,stats:{...medic.stats,Control:100,Perception:100,Chakra:100}};
  const asking = diagnosePatient(certainMedic,{...target,sourceStudent:filed.run.squad[0]});
  assert.match(asking.rows.find(row => row.label === 'Injury').text,/recorded battle wound/i);
});

test('preexisting low HP, legacy status, non-mission practice and old reports do not create wounds', () => {
  const {run,patient} = fixture('no-new-injury');
  const resource = run.missions.activeMission.resources.allies[patient.id];
  resource.hp = Math.round(resource.maxHp * .40);
  resource.hpRatio = resource.hp / resource.maxHp;
  const battle = encounter(run,'undamaged-round');
  const target = unit(battle,patient.id);
  const telemetry = createCombatTelemetry(run,battle);
  Object.assign(target,applyCondition(target,'bleed','physical',{turns:2,tickDamage:7,startTick:false}));
  const report = finalizeCombatTelemetry(telemetry,{...battle,winner:'ally'});
  assert.equal(report.endingState.allies.find(actor => actor.id === patient.id).medicalEvidence,undefined);
  const oldEvidence = updateMissionResourcesFromCombatReport(run,{...report,id:'legacy',endingState:{allies:[{
    id:patient.id,kind:'genin',hp:0,maxHp:120,chakra:20,maxChakra:80,
  }]}});
  assert.deepEqual(campaignMedicalReportRows(buildMissionReport(oldEvidence)),[]);
  const saved = finalizeMission(oldEvidence).run;
  assert.deepEqual(campaignInjuries(saved.squad[0]),[]);
  const practice = { ...battle, missionEncounter: null, winner: 'ally' };
  unit(practice,patient.id).hp = 0;
  const practiceResult = finalizeCombatTelemetry(createCombatTelemetry(run,practice),practice);
  assert.equal(practiceResult.endingState.allies.find(actor => actor.id === patient.id).medicalEvidence,undefined);
});

test('specialist containment report includes a rescued, previously knocked-out student exactly once', () => {
  const {run,patient,id} = fixture('cat-medical-handoff');
  const initial = encounter(run,'scaling');
  const actors = initial.combatants.filter(actor=>actor.side==='ally').map(actor=>({
    id:actor.id,name:actor.name,kind:actor.kind,hp:actor.hp,maxHp:actor.maxHp,chakra:actor.chakra,maxChakra:actor.maxChakra,
  }));
  run.missions.activeMission = {
    id, engine:'cat-v18', title:'Test containing a mutant calico', rank:'C',cat:{
      stage:'warning',step:1,actors,inventory:{},log:[],gains:{},fieldChoices:[],minutes:0,mutation:true,
    },
  };
  const opened = beginCatContainment(run).run;
  const battle = createMissionCombat(opened, opened.missions.activeMission.encounterState.spec);
  let telemetry = createCombatTelemetry(opened,battle);
  const target = unit(battle,patient.id);
  target.hp = 0;
  telemetry = recordCombatResolution(telemetry,{actor:unit(battle,owner),command:{label:'Guard'},afterState:battle});
  target.hp = target.maxHp;
  const combatReport = finalizeCombatTelemetry(telemetry,{...battle,winner:'ally'});
  const returned = finishCatPacification(applyCatCombatResult(opened,combatReport)).run;
  const pending = catReport(roundTrip(returned));
  assert.equal(campaignMedicalReportRows(pending)[0].injury.severity,'critical');
  const result = fileCat(roundTrip(returned));
  assert.equal(result.ok,true);
  assert.equal(result.run.lastMissionReport.medicalRecords[0].actorId,patient.id);
  assert.equal(campaignInjuries(result.run.squad[0]).length,1);
  assert.equal(settleMissionRewards(result.run),result.run);
});

test('an already hospitalized member who did not deploy earns no report fatigue or mission progress', () => {
  const {run} = fixture('hospital-on-departure');
  const [other] = generateSquad('different-hospital-patient');
  const absent = {...other,hospitalized:true};
  const j = {...run.jonin,hospitalized:true};
  const {allies} = run.missions.activeMission.resources;
  delete allies[owner];
  run.jonin = j;
  run.squad.push(absent);
  const filed = finalizeMission(roundTrip(run));
  assert.equal(filed.ok,true);
  assert.deepEqual(filed.run.squad.find(member=>member.id===absent.id),absent);
  assert.deepEqual(filed.run.jonin,j);
});

test('preexisting low HP only records a new deficit after losing ten percent of max HP', () => {
  const actor = {id:'patient', kind:'genin', side:'ally', hp:39, maxHp:100};
  const telemetry = {missionId:'next-mission', medicalStartByActor:{patient:.4}};
  assert.equal(endingMedicalEvidence(actor,telemetry),null);
  assert.equal(endingMedicalEvidence({...actor,hp:31},telemetry),null);
  assert.deepEqual(endingMedicalEvidence({...actor,hp:30},telemetry),
    {injury:{severity:'moderate',reason:'low-hp'}});
});
