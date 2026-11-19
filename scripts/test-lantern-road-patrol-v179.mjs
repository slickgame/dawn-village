import assert from 'node:assert/strict';
import test from 'node:test';
import { acceptMission, lanternRoadPatrol } from '../src/missionGeneration.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { buildMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { admitHospitalPatient, restHospitalDay } from '../src/hospitalCare.js';

test('the posted D-rank patrol links creator purchases, saved route effects, battle filing, and hospital care', () => {
  const seed = 'lantern-campaign-0';
  const jonin = finalizeCreator({
    ...freshCreator(), name:'Rin', primary:'Genjutsu', secondary:'Ninjutsu',
    selectedTechniqueIds:['distant-voice','false-footing','looping-corridor','chakra-pulse-scan']
  });
  const campaign = { seed, day:1, jonin, squad:generateSquad(seed) };
  const offer = lanternRoadPatrol(campaign);
  assert.deepEqual([offer.title,offer.rank,offer.terrain],['Lantern Road Patrol','D','Woodland']);
  assert.deepEqual(offer.routineEncounters.plan.map(contact=>[contact.nodeIndex,contact.mandatory]), [[2,false],[4,true]]);
  const accepted = acceptMission(campaign,offer.id);
  assert.equal(accepted.ok,true);
  assert.equal(acceptMission(accepted.run,offer.id).ok,false);
  const departure = startMissionField(accepted.run);
  assert.equal(departure.ok,true);
  let run = initializeMissionResources(departure.run);
  const take = predicate => {
    const choice = fieldChoicesForCurrentNode(run).find(row=>row.available&&predicate(row));
    assert.ok(choice);
    const outcome = resolveFieldChoice(run,choice.id);
    assert.equal(outcome.ok,true,outcome.reason);
    run = outcome.run;
    return outcome.outcome;
  };
  take(row=>!row.requirement);
  const lure = take(row=>row.source?.source==='Distant Voice');
  assert.equal(lure.fieldTechnique.bypass,true);
  run = JSON.parse(JSON.stringify(run));
  assert.equal(checkForRoutineEncounter(run).triggered,false);
  take(row=>!row.requirement);
  const corridor = take(row=>row.source?.source==='Looping Corridor');
  assert.ok(corridor.fieldTechnique.delayPoints>0);
  const contact = checkForRoutineEncounter(run);
  assert.equal(contact.triggered,true);
  assert.equal(contact.run.missions.activeMission.routineEncounters.active.id,offer.routineEncounters.plan[1].id);
  assert.equal(contact.run.missions.activeMission.routineEncounters.active.mandatory,true);
  const engagement = beginRoutineEncounter(contact.run,'standard');
  assert.equal(engagement.ok,true);
  const combat = createMissionCombat(engagement.run,engagement.spec);
  assert.ok(combat);
  assert.ok(combat.combatants.some(actor=>actor.side==='enemy'));
  assert.deepEqual(buildMissionReport(contact.run).contributions.map(row=>row.source).filter(label=>label==='Distant Voice'||label==='Looping Corridor'),['Distant Voice','Looping Corridor']);

  const patientId = run.squad[0].id;
  const telemetry = createCombatTelemetry(engagement.run,combat);
  const ending = { ...combat, winner:'ally', combatants:combat.combatants.map(actor=>({
    ...actor, hp:actor.side==='enemy' ? 0 : actor.id===patientId ? Math.floor(actor.maxHp*.4) : actor.hp
  })) };
  const battleReport = finalizeCombatTelemetry(telemetry,ending);
  const withResources = updateMissionResourcesFromCombatReport(engagement.run,battleReport);
  run = continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(withResources,battleReport));
  take(row=>row.objectiveAction||!row.requirement);
  take(row=>!row.requirement);
  const filed = finalizeMission(JSON.parse(JSON.stringify(run)));
  assert.equal(filed.ok,true,filed.reason);
  const patient = filed.run.squad.find(member=>member.id===patientId);
  assert.equal(patient.injuries[0]?.severity,'moderate');
  assert.ok(filed.report.medicalRecords.some(entry=>entry.actorId===patientId));
  const stay = admitHospitalPatient(filed.run,patientId);
  assert.equal(stay.ok,true,stay.reason);
  assert.equal(stay.run.ryo,filed.run.ryo-20);
  const discharge = restHospitalDay(JSON.parse(JSON.stringify(stay.run)));
  assert.equal(discharge.ok,true);
  assert.equal(discharge.run.day,stay.run.day+1);
  assert.deepEqual(discharge.run.squad.find(member=>member.id===patientId).injuries,[]);
});
