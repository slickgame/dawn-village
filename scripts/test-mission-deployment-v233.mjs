import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateSquad } from '../src/generator.js';
import { acceptCat, deployCat } from '../src/catMission.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { acceptRelay, deployRelay } from '../src/relayMission.js';
import { acceptSupply, deploySupply } from '../src/supplyMission.js';
import { acceptMission, lanternRoadPatrol } from '../src/missionGeneration.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { beginDangerousEncounter } from '../src/missionEncounter.js';
import { fieldUtilitySourcesForRun, startMissionField } from '../src/fieldMission.js';
import { beginPacking, changePacking, packingActors } from '../src/missionPacking.js';
import { finalizeMission, initializeMissionResources } from '../src/missionPersistence.js';
import {
  beginMissionDeployment, missionDeploymentDraft, missionDeploymentReadiness, missionDeploymentRoster,
  setMissionDeploymentLeader, setMissionDeploymentSlot,
} from '../src/missionDeployment.js';

function campaign() {
  return {
    seed: 'dispatch-v233', day: 15, ryo: 120, squadNumber: 65,
    jonin: { name: 'Ren', specialty: 'Sensory Arts', knownTechniques: ['Analyze'] },
    squad: generateSquad('dispatch-v233'),
    missions: { history: [], activeMission: null },
    fieldInventory: { items: { 'first-aid-kit': 3 } },
  };
}

function assign(run, ids, leader = ids[0]) {
  let next = run;
  ids.forEach((id, index) => {
    const result = setMissionDeploymentSlot(next, index, id);
    assert.equal(result.ok, true, result.reason);
    next = result.run;
  });
  const result = setMissionDeploymentLeader(next, leader);
  assert.equal(result.ok, true, result.reason);
  return result.run;
}

test('new contract slots are empty, reject unavailable and duplicate assignments, and survive a reload', () => {
  const run = campaign();
  run.squad[2] = { ...run.squad[2], hospitalized: true };
  const [first, second, hospital] = run.squad.map(entry => entry.id);
  const oldSave = acceptHerb(run).run;
  assert.deepEqual(missionDeploymentDraft(oldSave).slots, ['player-jonin', first, second, null]);
  const draft = beginMissionDeployment(oldSave);
  assert.deepEqual(missionDeploymentDraft(draft), { slots: [null, null, null, null], leaderId: null });
  assert.equal(missionDeploymentRoster(draft).find(entry => entry.id === hospital).reason, 'Hospitalized');
  assert.equal(setMissionDeploymentSlot(draft, 0, hospital).ok, false);
  assert.equal(deployHerb(draft).ok, false);
  const selected = assign(draft, [first, second]);
  assert.equal(setMissionDeploymentSlot(selected, 2, second).ok, false);
  assert.equal(missionDeploymentReadiness(selected).independent, true);
  assert.deepEqual(missionDeploymentDraft(JSON.parse(JSON.stringify(selected))), {
    slots: [first, second, null, null], leaderId: first,
  });
  assert.equal(missionDeploymentReadiness(selected).ok, true);
  assert.equal(oldSave.missions.activeMission.deployment, undefined);
});

test('replacing a leader clears that assignment and only their uncommitted packed supplies', () => {
  const run = campaign();
  const [first, second] = run.squad.map(entry => entry.id);
  let plan = beginPacking(assign(beginMissionDeployment(acceptHerb(run).run), ['player-jonin', first]));
  for (const id of ['player-jonin', first]) {
    const result = changePacking(plan, id, 'first-aid-kit', 1);
    assert.equal(result.ok, true, result.reason);
    plan = result.run;
  }
  const edited = setMissionDeploymentSlot(plan, 0, second).run;
  assert.deepEqual(edited.fieldInventory, run.fieldInventory);
  assert.deepEqual(edited.missions.activeMission.packing.packs, { [first]: { 'first-aid-kit': 1 } });
  assert.equal(missionDeploymentDraft(edited).leaderId, null);
  assert.deepEqual(packingActors(edited).map(actor => actor.id), [second, first]);
  assert.equal(deployHerb(edited).ok, false);
  const ready = setMissionDeploymentLeader(edited, second).run;
  const deployed = deployHerb(ready, { branching: true });
  assert.equal(deployed.ok, true, deployed.reason);
  assert.equal(deployed.run.missions.activeMission.herb.inventory['first-aid-kit'], 1);
  assert.equal(deployed.run.missions.activeMission.herb.villageReserve['first-aid-kit'], 2);
});

test('senior authority is checked on selection and departure, including after an availability change', () => {
  const run = campaign();
  const [first, second] = run.squad.map(entry => entry.id);
  const accepted = acceptMission(run, lanternRoadPatrol(run).id).run;
  accepted.missions.activeMission.rank = 'B';
  const draft = beginMissionDeployment(accepted);
  const one = setMissionDeploymentSlot(draft, 0, first).run;
  const two = setMissionDeploymentSlot(one, 1, second).run;
  assert.match(setMissionDeploymentLeader(two, first).reason, /Chūnin or Jōnin/);
  assert.equal(startMissionField(two).ok, false);
  const ready = assign(draft, ['player-jonin', first]);
  assert.equal(missionDeploymentReadiness(ready).ok, true);
  const reloaded = JSON.parse(JSON.stringify(ready));
  reloaded.jonin.hospitalized = true;
  assert.equal(startMissionField(reloaded).ok, false);
});

test('each specialist mission departs with only the chosen shinobi and keeps the campaign roster', () => {
  for (const [accept, deploy, key] of [
    [acceptCat, deployCat, 'cat'], [acceptHerb, deployHerb, 'herb'],
    [acceptSupply, deploySupply, 'supply'], [acceptRelay, deployRelay, 'relay'],
  ]) {
    const run = campaign();
    const ids = run.squad.slice(1).map(entry => entry.id).reverse();
    const plan = assign(beginMissionDeployment(accept(run).run), ids);
    const result = deploy(JSON.parse(JSON.stringify(plan)));
    assert.equal(result.ok, true, result.reason);
    assert.deepEqual(result.run.missions.activeMission[key].actors.map(actor => actor.id), ids);
    assert.deepEqual(result.run.squad, run.squad);
  }
});

test('generic field resources, escalated combat, and filing keep sidelined shinobi out', () => {
  const run = campaign();
  const ids = run.squad.slice(0, 2).map(entry => entry.id);
  const accepted = acceptMission(run, lanternRoadPatrol(run).id).run;
  const plan = assign(beginMissionDeployment(accepted), ids);
  const started = startMissionField(plan);
  assert.equal(started.ok, true, started.reason);
  const field = initializeMissionResources(started.run);
  const mission = field.missions.activeMission;
  assert.deepEqual(Object.keys(mission.resources.allies), ids);
  assert.ok(fieldUtilitySourcesForRun(field).sources.every(source => ids.includes(source.actorId)));
  mission.hidden.escalation = { active: true, trueThreatRank: 'C' };
  mission.encounterState = { status: 'revealed' };
  assert.equal(beginDangerousEncounter(field, 'jonin-lead').ok, false);
  const combat = beginDangerousEncounter(field, 'none');
  assert.equal(combat.ok, true);
  const allies = createMissionCombat(combat.run, combat.spec).combatants.filter(actor => actor.side === 'ally');
  assert.deepEqual(allies.map(actor => actor.id), ids);

  delete mission.encounterState;
  mission.hidden.escalation.active = false;
  mission.fieldState.routeComplete = true;
  mission.fieldState.objectiveReached = true;
  mission.objectiveState.resolved = true;
  const filed = finalizeMission(field);
  assert.equal(filed.ok, true, filed.reason);
  assert.deepEqual(filed.run.squad[2], run.squad[2]);
  assert.deepEqual(filed.run.jonin, run.jonin);
});
