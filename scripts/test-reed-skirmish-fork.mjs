import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { generateSquad } from '../src/generator.js';
import { handSignCandidates } from '../src/handSignFieldPractice.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { beginMissionDeployment, missionDeploymentRoster, setMissionDeploymentLeader, setMissionDeploymentSlot } from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey } from '../src/missionGeneration.js';
import { initializeMissionResources } from '../src/missionPersistence.js';
import {
  continueMissionTravel, initializeMissionTravel, missionTravelItineraryStages, missionTravelStop, resolveMissionTravelStop,
} from '../src/missionTravelItinerary.js';
import { REED_SKIRMISH_PLAYTEST_SEED } from '../src/reedSkirmishPlaytest.js';
import { beginReedRouteSkirmish } from '../src/reedRouteSkirmish.js';
import { buildRoutineEncounterSpec } from '../src/routineEncounter.js';
import { travelFieldActivityView } from '../src/travelFieldActivities.js';

const active = run => run.missions.activeMission;
const chart = run => active(run).travelItinerary;
const resources = run => active(run).resources;
const yes = result => { assert.ok(result.ok, result.reason); return result.run; };
const json = value => JSON.parse(JSON.stringify(value));

function initial(flag) {
  const seed = REED_SKIRMISH_PLAYTEST_SEED;
  const jonin = finalizeCreator({ ...freshCreator(), name:'Rin', affinity:'Fire', primary:'Ninjutsu',
    secondary:'Taijutsu', specialty:'Generalist', selectedTechniqueIds:['ember-shot'] });
  const setup = { seed, day:3, squadNumber:1, ryo:150, jonin, squad:generateSquad('reed-crossing-v205'),
    missions:{lanternRoadPatrolCleared:true}, ...(flag ? {reedSkirmishPlaytest:flag} : {}) };
  let run = ensureMissionState(setup);
  run = beginMissionDeployment(yes(acceptMission(run, reedCrossingSurvey(run).id)));
  const party = missionDeploymentRoster(run).filter(row => row.available).slice(0,4);
  for (const [slot, member] of party.entries()) run = yes(setMissionDeploymentSlot(run, slot, member.id));
  run = yes(setMissionDeploymentLeader(run, 'player-jonin'));
  run = initializeMissionTravel(initializeMissionResources(yes(startMissionField(run))));
  const oldChart = fieldChoicesForCurrentNode(run).find(row => row.label === 'Take the old chart');
  return yes(resolveFieldChoice(run, oldChart.id));
}

const visit = (run, kind) => {
  const stop = missionTravelStop(run);
  const option = stop.options.find(row => row.kind === kind);
  assert.ok(option?.available, option?.unavailableReason);
  return resolveMissionTravelStop(run,stop.id,option.id);
};

test('both explicitly selected playtests share the chart, coequal offers and bridge spec', () => {
  const fresh = initial('fresh'), injured = initial('injured'), ordinary = initial();
  assert.deepEqual(chart(fresh),chart(injured));
  assert.deepEqual(fresh.squad,injured.squad);
  assert.deepEqual(fresh.jonin,injured.jonin);
  assert.deepEqual(active(fresh).deployment,active(injured).deployment);
  assert.deepEqual(resources(fresh).inventory,resources(injured).inventory);
  for (const [id,actor] of Object.entries(resources(fresh).allies)) {
    const wounded = resources(injured).allies[id];
    assert.ok(wounded.hp < actor.hp && wounded.chakra < actor.chakra);
    assert.equal(wounded.maxHp, actor.maxHp);
    assert.equal(wounded.maxChakra, actor.maxChakra);
  }
  const stops = missionTravelStop(fresh).options;
  assert.deepEqual(stops.map(row => [row.id,row.label,row.available]), [
    ['1:0','Skirmish',true], ['1:1','Field Event',true], ['1:2','Hand signs',true],
  ]);
  assert.deepEqual(stops,missionTravelStop(injured).options);
  assert.equal(missionTravelItineraryStages(fresh).length,12);
  assert.deepEqual(missionTravelItineraryStages(fresh)[0].nodes.map(n=>n.label),
    ['Skirmish','Field Event','Hand signs']);
  assert.equal(chart(ordinary).nodes.some(row => ['skirmish','field-event'].includes(row.kind)), false);
  const bridge = run => active(run).routineEncounters.plan.find(row => row.reason === 'reed-footbridge');
  assert.deepEqual(bridge(fresh),bridge(ordinary));
  assert.deepEqual(bridge(injured),bridge(ordinary));
  const spec = run => buildRoutineEncounterSpec(active(run),bridge(run),'standard');
  assert.deepEqual(spec(fresh),spec(ordinary));
  assert.deepEqual(spec(injured),spec(ordinary));
  assert.strictEqual(initializeMissionTravel(injured),injured);
});

test('skirmish, existing non-combat event, and native training are mutually exclusive real actions', () => {
  const fresh = initial('fresh'), injured = initial('injured');
  const stop = missionTravelStop(injured);
  const rested = visit(injured,'field-event');
  assert.equal(rested.receipt.title, 'Passing rain');
  assert.ok(rested.receipt.recovery.hp > 0 && rested.receipt.recovery.chakra > 0);
  assert.deepEqual(visit(fresh,'field-event').receipt.recovery, {hp:0, chakra:0, fatigue:0});
  const legacy = json(injured);
  chart(legacy).nodes.find(row => row.id === '1:1').kind = 'encounter';
  const compared = visit(legacy,'encounter');
  assert.equal(compared.receipt.title,rested.receipt.title);
  assert.deepEqual(compared.receipt.recovery,rested.receipt.recovery);
  assert.deepEqual(resources(compared.run),resources(rested.run));
  assert.equal(resolveMissionTravelStop(rested.run,stop.id,'1:0').ok,false);
  assert.equal(resolveMissionTravelStop(json(rested.run),stop.id,'1:1').ok,false);
  assert.equal(missionTravelStop(yes(continueMissionTravel(rested.run,stop.id))).stage,2);

  const practice = yes(visit(fresh,'hands'));
  const view = travelFieldActivityView(json(practice));
  assert.ok(handSignCandidates(view,'steady').length);
  assert.equal(missionTravelStop(practice).receipt,null);
  assert.equal(resolveMissionTravelStop(practice,stop.id,'1:0').ok,false);

  const briefFresh = yes(visit(fresh,'skirmish'));
  const briefInjured = yes(visit(injured,'skirmish'));
  assert.equal(beginReedRouteSkirmish(briefFresh).ok,true);
  assert.deepEqual(beginReedRouteSkirmish(briefFresh).spec,beginReedRouteSkirmish(briefInjured).spec);
  assert.equal(resolveMissionTravelStop(briefFresh,stop.id,'1:1').ok,false);
  assert.deepEqual(resources(briefFresh),resources(fresh),'opening a briefing does not spend a resource');
});
