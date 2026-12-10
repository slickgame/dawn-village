import assert from 'node:assert/strict';
import test from 'node:test';

import { generateSquad } from '../src/generator.js';
import { acceptCat, deployCat } from '../src/catMission.js';
import { acceptRelay, deployRelay } from '../src/relayMission.js';
import { acceptSupply, deploySupply } from '../src/supplyMission.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { fieldUtilitySourcesForRun, startMissionField } from '../src/fieldMission.js';
import { createCombat } from '../src/combatFixes.js';
import { campaignInjuries } from '../src/campaignInjuries.js';
import {
  admitHospitalPatient, campaignStartingHp, deploymentReadinessReason,
  ensureHospitalCareState, hospitalPatients, restHospitalDay
} from '../src/hospitalCare.js';
import { resolveTrainingDay, validateTrainingDay } from '../src/trainingDiscovery.js';

const wound = (severity, id = 'first') => ({
  id, kind: 'battle-wound', severity, missionId: 'clinic-road',
  missionTitle: 'Clinic Road', recordedDay: 6
});
const diagnosis = {
  missionId: 'clinic-road', missionTitle: 'Clinic Road', recordedDay: 6, examiner: 'Shiori',
  rows: [{ label: 'Wound', tier: 'Probable', text: 'A serious field injury.' }]
};

function campaign() {
  const squad = generateSquad('hospital-care');
  squad[0] = {...squad[0], injuries: [wound('severe')], lastMedicalDiagnosis: diagnosis};
  return {
    seed: 'hospital-care', squadNumber: 28, day: 7, ryo: 120, villageTreasury: 25,
    squad, jonin: { name: 'Reika', specialty: 'Sensory Arts', knownTechniques: ['Analyze'] },
    missions: { history: [], activeMission: null }
  };
}

test('Shiori admits one patient for the highest wound tier and only bills one stay', () => {
  const run = campaign();
  const patient = run.squad[0];
  patient.injuries.push(wound('moderate', 'second'));
  const quote = hospitalPatients(run).find(row => row.id === patient.id);
  assert.deepEqual(quote.terms, { cost: 40, days: 2, startHp: .65 });
  assert.deepEqual(quote.diagnosis, diagnosis);
  const result = admitHospitalPatient(run, patient.id);
  assert.equal(result.ok, true);
  assert.equal(result.run.ryo, 80);
  assert.equal(result.run.villageTreasury, 25);
  assert.equal(run.ryo, 120);
  assert.equal(patient.hospitalStay, undefined);
  assert.equal(result.run.squad[0].hospitalized, true);
  assert.deepEqual(result.run.squad[0].hospitalStay, {
    admittedDay: 7, dischargeDay: 9, cost: 40, injuryIds: ['first', 'second']
  });
  const replay = admitHospitalPatient(result.run, patient.id);
  assert.equal(replay.ok, false);
  assert.equal(replay.run, result.run);
});

test('admission and calendar changes refuse poor funds, active missions and battle checkpoints', () => {
  const campaignRun = campaign();
  const patientId = campaignRun.squad[0].id;
  const noFunds = {...campaignRun, ryo: 39};
  for (const [run, options, reason] of [
    [noFunds, {}, /Needs 40 ryō/],
    [{...campaignRun, missions:{activeMission:{id:'active'}}}, {}, /assignment or battle/],
    [campaignRun, {battlePending:true}, /assignment or battle/]
  ]) {
    const result = admitHospitalPatient(run, patientId, options);
    assert.equal(result.ok, false);
    assert.match(result.reason, reason);
    assert.equal(result.run, run);
  }
  assert.match(restHospitalDay(campaignRun).reason, /No patient/);
  const admitted = admitHospitalPatient(campaignRun, patientId).run;
  const blocked = restHospitalDay(admitted, {battlePending:true});
  assert.equal(blocked.run, admitted);
  assert.match(blocked.reason, /assignment or battle/);
});

test('one-day rest reduces fatigue without granting progress or treating an unadmitted wound', () => {
  const run = campaign();
  run.jonin.fatigue = 7;
  run.squad[0] = {...run.squad[0], development: {fatigue: 43, handSignSpeed: 12, blocks: 2}};
  run.squad[1] = {...run.squad[1], development: {fatigue: 6}};
  run.squad[2] = {...run.squad[2], dead: true, development: {fatigue: 33}};
  for (const [pendingRun, options] of [
    [run, {battlePending: true}],
    [{...run, missions: {activeMission: {id: 'sortie'}}}, {}]
  ]) {
    const blocked = restHospitalDay(pendingRun, options);
    assert.equal(blocked.ok, false);
    assert.equal(blocked.run, pendingRun);
    assert.match(blocked.reason, /assignment or battle/);
  }

  const rested = restHospitalDay(run);
  assert.equal(rested.ok, true);
  assert.equal(rested.message, 'Day 8. Squad fatigue reduced.');
  assert.deepEqual(rested.run, {
    ...run,
    day: 8,
    jonin: {...run.jonin, fatigue: 0},
    squad: [
      {...run.squad[0], development: {fatigue: 25, handSignSpeed: 12, blocks: 2}},
      {...run.squad[1], development: {fatigue: 0}},
      run.squad[2]
    ]
  });
  assert.equal(campaignStartingHp(rested.run.squad[0], 100), 65);
  assert.equal(run.squad[0].development.fatigue, 43);
});

test('saved stays stay paid and clear exactly the scheduled wounds at discharge', () => {
  const run = campaign();
  run.squad[0].development = {fatigue: 24};
  const admitted = admitHospitalPatient(run, run.squad[0].id).run;
  const loaded = JSON.parse(JSON.stringify(admitted));
  const dayEight = restHospitalDay(loaded).run;
  assert.equal(dayEight.day, 8);
  assert.equal(dayEight.ryo, 80);
  assert.ok(dayEight.squad[0].hospitalized);
  assert.equal(dayEight.squad[0].development.fatigue, 6);
  dayEight.squad[0].injuries.push(wound('moderate', 'unlisted'));
  const result = restHospitalDay(dayEight);
  assert.equal(result.ok, true);
  assert.equal(result.run.day, 9);
  assert.match(result.message, /Discharged/);
  assert.equal(result.run.squad[0].hospitalized, false);
  assert.equal(result.run.squad[0].hospitalStay, null);
  assert.deepEqual(result.run.squad[0].lastHospitalDischarge, {day:9,treatedCount:1});
  assert.deepEqual(campaignInjuries(result.run.squad[0]), [wound('moderate', 'unlisted')]);
  assert.deepEqual(result.run.squad[0].lastMedicalDiagnosis, diagnosis);
  assert.equal(ensureHospitalCareState(result.run), result.run);
});

test('elapsed training days discharge patients while available squadmates still train', () => {
  const run = campaign();
  run.squad[0].injuries = [wound('moderate')];
  const admitted = admitHospitalPatient(run, run.squad[0].id).run;
  const assignments = Object.fromEntries(admitted.squad.slice(1).map(member =>
    [member.id,{activityId:'rest',method:'solo'}]));
  assert.equal(validateTrainingDay(admitted, assignments).valid,true);
  const result = resolveTrainingDay(admitted, assignments);
  assert.equal(result.report.results.length,2);
  assert.equal(result.run.day,8);
  assert.equal(result.run.squad[0].hospitalized,false);
  assert.deepEqual(campaignInjuries(result.run.squad[0]), []);
});

test('two available Genin can deploy with a Jōnin across mission entry points', () => {
  const run = campaign();
  const admitted = admitHospitalPatient(run, run.squad[0].id).run;
  assert.equal(deploymentReadinessReason(admitted), '');
  const raw = createCombat(admitted).combatants.filter(actor=>actor.side==='ally');
  assert.deepEqual(raw.map(actor=>actor.id), ['player-jonin', ...run.squad.slice(1).map(member=>member.id)]);
  for (const [accept, deploy, kind] of [[acceptCat,deployCat,'cat'],[acceptHerb,deployHerb,'herb'],
    [acceptRelay,deployRelay,'relay'],[acceptSupply,deploySupply,'supply']]) {
    const mission = deploy(accept(admitted).run);
    assert.equal(mission.ok,true,kind);
    assert.deepEqual(mission.run.missions.activeMission[kind].actors.map(actor=>actor.id),raw.map(actor=>actor.id),kind);
  }
  const underStrength = {...admitted, squad: admitted.squad.map((member,index)=>index===1?{...member,hospitalized:true}:member)};
  assert.match(deploymentReadinessReason(underStrength),/at least two/);
  for (const [accept,deploy] of [[acceptCat,deployCat],[acceptHerb,deployHerb],[acceptRelay,deployRelay],[acceptSupply,deploySupply]]) {
    assert.equal(deploy(accept(underStrength).run).ok,false);
  }
  const generic = {...underStrength, missions:{activeMission:{id:'regular',status:'accepted'}}};
  assert.equal(startMissionField(generic).ok,false);
});

test('three adult Genin can deploy without their admitted Jōnin and cannot use her field utility', () => {
  const run = campaign();
  run.jonin.injuries=[wound('critical')];
  const result = admitHospitalPatient(run,'player-jonin');
  assert.equal(result.ok,true);
  const admitted = result.run;
  assert.equal(admitted.ryo,60);
  assert.equal(admitted.jonin.hospitalStay.dischargeDay,10);
  assert.equal(deploymentReadinessReason(admitted),'');
  const mission = deployCat(acceptCat(admitted).run);
  assert.deepEqual(mission.run.missions.activeMission.cat.actors.map(actor=>actor.id),run.squad.map(member=>member.id));
  assert.ok(!fieldUtilitySourcesForRun(admitted).sources.some(row=>row.actorId==='player-jonin'));
  const notAdult = {...admitted,squad:[{...admitted.squad[0],age:17},...admitted.squad.slice(1)]};
  assert.match(deploymentReadinessReason(notAdult),/three available adult Genin/);
});

test('wounds affect sortie HP while earlier saves and historical clinic status are tolerated', () => {
  const run = campaign(), patient=run.squad[0];
  const wounded = createCombat(run).combatants.find(actor=>actor.id===patient.id);
  assert.equal(wounded.hp,Math.round(wounded.maxHp*.65));
  assert.equal(campaignStartingHp({injuries:[wound('moderate'),wound('critical','critical2')]},200),80);
  const oldest = {...run,squad:run.squad.map(member=>({...member,injuries:undefined}))};
  assert.equal(ensureHospitalCareState(oldest),oldest);
  const fresh = createCombat(oldest).combatants.find(actor=>actor.id===patient.id);
  assert.equal(fresh.hp,fresh.maxHp);
  const legacyAdmitted={...oldest,squad:[{...oldest.squad[0],hospitalized:true},...oldest.squad.slice(1)]};
  assert.equal(ensureHospitalCareState(legacyAdmitted),legacyAdmitted);
  assert.ok(!createCombat(legacyAdmitted).combatants.some(actor=>actor.id===patient.id));
});
