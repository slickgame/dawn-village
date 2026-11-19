import assert from 'node:assert/strict';
import test from 'node:test';

import { createMissionCombat } from '../src/missionCombat.js';
import { campaignInjuries } from '../src/campaignInjuries.js';
import { applyCondition } from '../src/combatConditions.js';
import { applyCombatGrowth, createCombatTelemetry, ensureCombatGrowthState, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { applyDevelopmentTelemetry, ensureDevelopmentTelemetryState } from '../src/developmentTelemetry.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { createCombatItemInventory } from '../src/fieldInventory.js';
import { generateSquad } from '../src/generator.js';
import { admitHospitalPatient, ensureHospitalCareState, restHospitalDay } from '../src/hospitalCare.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { acceptMission, ensureMissionState, lanternRoadPatrol } from '../src/missionGeneration.js';
import { acknowledgeMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { recordCombatRelationshipSeeds, recordFieldRelationshipSeed } from '../src/relationshipSeeds.js';
import { applyMissionRelationshipReport, ensureRelationshipState } from '../src/relationships.js';
import { applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';

const LEADER = 'player-jonin';
const patientFor = (run, id) => id === LEADER ? run.jonin : run.squad.find(member => member.id === id);
const actorFor = (battle, id) => battle.combatants.find(actor => actor.id === id);

function reload(run) {
  const saved = JSON.parse(JSON.stringify({ screen: 'squad', run })).run;
  let ready = ensureRelationshipState(ensureMissionState(ensureDevelopmentTelemetryState(ensureCombatGrowthState(ensureIntegratedRun(saved)))));
  if (ready.lastMissionReport?.finalized) ready = applyMissionRelationshipReport(ready, ready.lastMissionReport);
  return ensureHospitalCareState(ready);
}

function campaign(seed) {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Reika' });
  return reload({ seed, squadNumber: 28, day: 1, ryo: 150, villageTreasury: 30, jonin, squad: generateSquad(seed) });
}

function deployPatrol(run) {
  const accepted = acceptMission(run, lanternRoadPatrol(run).id);
  assert.ok(accepted.ok, accepted.reason);
  const deployed = startMissionField(accepted.run);
  assert.ok(deployed.ok, deployed.reason);
  return initializeMissionResources(deployed.run);
}

function takeFieldStep(run) {
  const choice = fieldChoicesForCurrentNode(run).find(row => row.available && (row.objectiveAction || !row.requirement));
  assert.ok(choice);
  const stepped = resolveFieldChoice(run, choice.id);
  assert.ok(stepped.ok, stepped.reason);
  return checkForRoutineEncounter(stepped.run).run;
}

function beginPatrolContact(run) {
  const contact = beginRoutineEncounter(run);
  assert.ok(contact.ok, contact.reason);
  return { run: contact.run, battle: createMissionCombat(contact.run, contact.spec) };
}

function winPatrolContact(run, battle, injuredId) {
  let telemetry = createCombatTelemetry(run, battle);
  const ending = { ...battle, winner: 'ally', combatants: battle.combatants.map(actor => {
    if (actor.side === 'enemy') return { ...actor, hp: 0 };
    if (actor.id !== injuredId) return actor;
    return applyCondition({ ...actor,
      hp: Math.floor(actor.maxHp * .45), chakra: 5,
      supplies: Object.fromEntries(Object.keys(actor.supplies).map(item => [item, 0]))
    }, 'bleed', 'physical', { turns: 3, tickDamage: 7, startTick: true });
  }) };
  const genin = battle.combatants.find(actor => actor.side === 'ally' && actor.kind === 'genin');
  const opponent = battle.combatants.find(actor => actor.side === 'enemy');
  ending.log = [...battle.log, `${opponent.name} is knocked out.`];
  telemetry = recordCombatResolution(telemetry, {
    actor: genin, command: { label: 'Straight Punch', id: 'straight-punch' }, targetId: opponent.id,
    beforeState: battle, afterState: ending
  });
  const report = finalizeCombatTelemetry(telemetry, ending);
  const grown = applyCombatGrowth(run, report);
  assert.ok(grown.applied);
  const resources = updateMissionResourcesFromCombatReport(applyDevelopmentTelemetry(grown.run, report), report);
  const withSeeds = recordCombatRelationshipSeeds(resources, report);
  return { run: continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(withSeeds, report)), report };
}

function finishPatrol(run, injuredId) {
  const reports = [];
  while (!run.missions.activeMission.fieldState.routeComplete) {
    if (run.missions.activeMission.routineEncounters.active) {
      const contact = beginPatrolContact(run);
      const result = winPatrolContact(contact.run, contact.battle, reports.length === 0 ? injuredId : null);
      run = result.run;
      reports.push(result.report);
    } else {
      run = takeFieldStep(run);
    }
  }
  assert.equal(reports.length, 2);
  const filed = finalizeMission(reload(run));
  assert.ok(filed.ok, filed.reason);
  assert.equal(filed.report.outcome, 'Success');
  return { run: reload(filed.run), report: filed.report, battles: reports };
}

test('a filed wound survives reload, Shiori bills one two-day stay, and the next patrol starts fresh', () => {
  const initial = campaign('hospital-v180-return');
  const patientId = initial.squad[0].id;
  const sortie = deployPatrol(initial);
  const full = sortie.missions.activeMission.resources.allies[patientId];
  const first = finishPatrol(sortie, patientId);
  const previous = first.report.resources.find(actor => actor.id === patientId);
  assert.ok(previous.hpPercent < 65);
  assert.ok(previous.chakra < full.chakra);
  assert.ok(Object.values(previous.supplies).every(count => count === 0));
  const [wound] = campaignInjuries(patientFor(first.run, patientId));
  assert.equal(wound?.severity, 'severe');
  assert.equal(wound?.missionId, first.report.missionId);
  assert.equal(settleMissionRewards(first.run), first.run);

  const home = acknowledgeMissionReport(first.run);
  const injured = deployPatrol(home).missions.activeMission.resources.allies[patientId];
  assert.equal(injured.hp, Math.round(injured.maxHp * .65));

  const admission = admitHospitalPatient(home, patientId);
  assert.ok(admission.ok, admission.reason);
  let resting = reload(admission.run);
  const paid = home.ryo - 40;
  const due = home.day + 2;
  assert.equal(resting.ryo, paid);
  assert.equal(resting.villageTreasury, home.villageTreasury);
  assert.deepEqual(patientFor(resting, patientId).hospitalStay, {
    admittedDay: home.day, dischargeDay: due, cost: 40, injuryIds: [wound.id]
  });
  const duplicate = admitHospitalPatient(resting, patientId);
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.run, resting);
  assert.equal(duplicate.run.ryo, paid);

  const firstDay = restHospitalDay(resting);
  assert.ok(firstDay.ok, firstDay.reason);
  resting = reload(firstDay.run);
  assert.equal(resting.day, due - 1);
  assert.equal(patientFor(resting, patientId).hospitalized, true);
  assert.deepEqual(campaignInjuries(patientFor(resting, patientId)), [wound]);
  assert.equal(resting.ryo, paid);

  const secondDay = restHospitalDay(resting);
  assert.ok(secondDay.ok, secondDay.reason);
  const discharged = reload(secondDay.run);
  const returned = patientFor(discharged, patientId);
  assert.equal(discharged.day, due);
  assert.equal(discharged.ryo, paid);
  assert.equal(returned.hospitalized, false);
  assert.equal(returned.hospitalStay, null);
  assert.deepEqual(returned.lastHospitalDischarge, { day: due, treatedCount: 1 });
  assert.deepEqual(campaignInjuries(returned), []);

  let next = deployPatrol(discharged);
  const mission = next.missions.activeMission;
  assert.notEqual(mission.id, first.report.missionId);
  assert.equal(mission.resources.initializedDay, due);
  assert.equal(mission.resources.encountersCompleted, 0);
  assert.equal(mission.resources.lastCombatReportId, null);
  assert.equal(mission.resources.combatReportIds, undefined);
  assert.deepEqual(Object.keys(mission.resources.allies), [LEADER, ...initial.squad.map(member => member.id)]);
  assert.equal(mission.resources.allies[patientId].medicalEvidence, undefined);
  assert.deepEqual(mission.resources.inventory, createCombatItemInventory(discharged));
  assert.equal(updateMissionResourcesFromCombatReport(next, first.battles[0]), next);
  while (!next.missions.activeMission.routineEncounters.active) next = takeFieldStep(next);
  const { battle } = beginPatrolContact(reload(next));
  const restored = actorFor(battle, patientId);
  assert.equal(restored.hp, restored.maxHp);
  assert.equal(restored.chakra, restored.maxChakra);
  assert.deepEqual(restored.supplies, full.supplies);
  assert.equal(restored.conditions?.bleed, undefined);
});

for (const isLeader of [false, true]) {
  test(`a hospitalized ${isLeader ? 'Jōnin' : 'Genin'} earns no combat, mission, or relationship credit while absent`, () => {
    let home = campaign(`hospital-v180-away-${isLeader}`);
    const patientId = isLeader ? LEADER : home.squad[0].id;
    patientFor(home, patientId).injuries = [{
      id: 'ward-round', kind: 'battle-wound', severity: 'critical',
      missionId: 'earlier-sortie', missionTitle: 'Earlier Sortie', recordedDay: home.day
    }];
    const admitted = admitHospitalPatient(home, patientId);
    assert.ok(admitted.ok, admitted.reason);
    home = reload(admitted.run);
    const before = patientFor(home, patientId);
    let deployed = deployPatrol(home);
    assert.equal(deployed.missions.activeMission.resources.allies[patientId], undefined);
    assert.equal(restHospitalDay(deployed).ok, false);
    const contributor = home.squad.find(member => member.id !== patientId);
    deployed = recordFieldRelationshipSeed(deployed, {
      choiceId: 'patrol-field-observer', label: 'Stand watch', intel: 3, source: { actorId: contributor.id }
    });
    const result = finishPatrol(deployed);
    for (const report of result.battles) assert.ok(!report.endingState.allies.some(actor => actor.id === patientId));
    assert.ok(!result.report.resources.some(actor => actor.id === patientId));
    assert.ok(result.report.relationshipHooks.some(hook => hook.id.startsWith('hook-combat-')));
    assert.ok(result.report.relationshipHooks.some(hook => hook.id.startsWith('hook-field-')));
    assert.ok(!result.report.relationshipHooks.some(hook => hook.fromId === patientId || hook.towardId === patientId));
    const after = patientFor(result.run, patientId);
    assert.equal(after.hospitalized, result.run.day < before.hospitalStay.dischargeDay);
    assert.deepEqual(after.development, before.development);
    assert.deepEqual(after.combatRecord, before.combatRecord);
    assert.deepEqual(after.missionRecord, before.missionRecord);
    const absentMemories = Object.values(result.run.relationships.edges).filter(edge => edge.fromId === patientId || edge.towardId === patientId);
    assert.ok(absentMemories.length > 0);
    assert.ok(absentMemories.every(edge => !edge.memories.length));
    const presentId = isLeader ? home.squad[0].id : LEADER;
    const present = patientFor(result.run, presentId);
    assert.equal((present.combatRecord || present.development.combatRecord).battles, 2);
  });
}
