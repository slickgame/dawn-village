import assert from 'node:assert/strict';
import test from 'node:test';
import { generateSquad } from '../src/generator.js';
import { freshCreator, finalizeCreator } from '../src/joninCreation.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey, roadblockEscapeContract } from '../src/missionGeneration.js';
import { ROADBLOCK_ESCAPE_PREVIEW_RULES } from '../src/roadblockEscapePreviewRules.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { buildMissionReport, initializeMissionResources } from '../src/missionPersistence.js';
import { acceptSupply, actSupply, deploySupply, supplyKey } from '../src/supplyMission.js';
import { acceptRelay, actRelay, deployRelay } from '../src/relayMission.js';
import { beginRoutineEncounter, buildRoutineEncounterSpec, checkForRoutineEncounter } from '../src/routineEncounter.js';
import { rollDrop } from '../src/missionRewards.js';
import {
  continueMissionTravel, initializeMissionTravel, missionTravelItineraryStages, missionTravelLoot,
  missionTravelStop, resolveMissionTravelStop
} from '../src/missionTravelItinerary.js';

function campaign(seed = 'reed-crossing-v205') {
  return ensureMissionState({
    seed, day:3, squadNumber:1, ryo:150,
    jonin:finalizeCreator({...freshCreator(), name:'Rin'}),
    squad:generateSquad(seed),
    roadblockEscapePreview:ROADBLOCK_ESCAPE_PREVIEW_RULES,
    missions:{lanternRoadPatrolCleared:true}
  });
}
function value(result) {
  assert.equal(result.ok, true, result.reason);
  return result.run;
}
const mission = run => run.missions.activeMission;
const reload = value => JSON.parse(JSON.stringify(value));
function native(seed, offer = reedCrossingSurvey) {
  const base = campaign(seed);
  const accepted = value(acceptMission(base, offer(base).id));
  assert.equal(initializeMissionTravel(accepted), accepted);
  return initializeMissionResources(value(startMissionField(accepted)));
}
function choose(run, label) {
  const choice = fieldChoicesForCurrentNode(run).find(choice => choice.label === label);
  assert.ok(choice?.available, label);
  return value(resolveFieldChoice(run, choice.id));
}
function finishStop(run, option, leg) {
  const stop = missionTravelStop(run);
  assert.equal(stop.leg, leg);
  const result = resolveMissionTravelStop(run, stop.id, option);
  assert.ok(result.ok, result.reason);
  const saved = reload(result.run);
  assert.deepEqual(missionTravelStop(saved).receipt, result.receipt);
  assert.equal(resolveMissionTravelStop(saved, stop.id, option).ok, false);
  const gone = value(continueMissionTravel(saved, stop.id));
  assert.equal(missionTravelStop(gone), null);
  assert.equal(continueMissionTravel(gone, stop.id).ok, false);
  return { run:gone, receipt:result.receipt };
}
function endWithResources(run) {
  const end = reload(run);
  const state = mission(end).fieldState;
  state.currentNodeIndex = state.nodes.findIndex(node => node.type === 'return');
  const alive = Object.values(mission(end).resources.allies).find(actor => actor.hp > 0);
  alive.hp -= 8;
  alive.hpRatio = alive.hp / alive.maxHp;
  alive.chakra -= 8;
  alive.chakraRatio = alive.chakra / alive.maxChakra;
  const knockedOut = Object.values(mission(end).resources.allies).find(actor => actor !== alive);
  knockedOut.hp = 0;
  knockedOut.hpRatio = 0;
  return { end, before:{...alive}, knockedOut };
}

test('the Reed branch has four real activity nodes and preserves the known dry approach and combat spec', () => {
  const legacy = native();
  assert.equal(missionTravelStop(legacy), null);
  assert.deepEqual(missionTravelItineraryStages(legacy), []);
  const original = choose(legacy, 'Take the old chart');
  const started = initializeMissionTravel(legacy);
  assert.equal(missionTravelStop(started), null);
  assert.equal(initializeMissionTravel(started), started);
  const fork = choose(started, 'Take the old chart');
  const stop = missionTravelStop(fork);
  assert.equal(continueMissionTravel(fork, stop.id).ok, false);
  assert.equal(resolveMissionTravelStop(fork, 'saved-old-fork', 'supplies').ok, false);
  assert.equal(resolveMissionTravelStop(fork, stop.id, 'invented-battle').ok, false);
  const stages = missionTravelItineraryStages(fork);
  const outbound = stages.find(stage => stage.id === stop.id+':activities');
  assert.deepEqual(outbound.nodes.map(node => node.choiceId), ['rest','training','supplies','encounter','direct']);
  assert.equal(outbound.nodes.every(node => node.selectable && node.next.includes('mission:flood-markers')), true);

  const direct = finishStop(fork, 'direct', 'outbound').run;
  assert.deepEqual(mission(direct).resources, mission(original).resources);
  assert.deepEqual(mission(direct).fieldState.nodes, mission(original).fieldState.nodes);
  const afterBank = checkForRoutineEncounter(choose(direct, 'Follow the high bank')).run;
  const oldBank = checkForRoutineEncounter(choose(original, 'Follow the high bank')).run;
  const now = beginRoutineEncounter(afterBank, 'standard');
  const before = beginRoutineEncounter(oldBank, 'standard');
  assert.equal(now.ok, true);
  assert.deepEqual(now.spec, before.spec);
  assert.equal(missionTravelStop(now.run), null);
});

test('Roadblock outbound activity does not change the mandatory courier contact or contract terms', () => {
  const start = initializeMissionTravel(native('lantern-campaign-0', roadblockEscapeContract));
  const route = checkForRoutineEncounter(choose(start, 'Begin mission')).run;
  const active = mission(route).routineEncounters.active;
  assert.equal(active.status, 'revealed');
  assert.equal(active.mandatory, true);
  assert.equal(missionTravelStop(route).leg, 'outbound');
  const {run, receipt} = finishStop(route, 'training', 'outbound');
  assert.deepEqual(receipt.practice, { actorId:receipt.practice.actorId, skill:'Reconnaissance', amount:10 });
  assert.deepEqual(mission(run).routineEncounters.active, active);
  assert.deepEqual(buildRoutineEncounterSpec(mission(run), active), buildRoutineEncounterSpec(mission(route), active));
  assert.equal(mission(run).reward, 425);
  assert.deepEqual(mission(run).additionalObjectives, mission(route).additionalObjectives);
});

test('the returning squad can rest once without reviving a KO or increasing contract pay', () => {
  const route = finishStop(choose(initializeMissionTravel(native()), 'Take the old chart'), 'direct', 'outbound').run;
  const {end,before} = endWithResources(route);
  assert.equal(missionTravelStop(end).leg, 'return');
  const stopped = finishStop(end,'rest','return');
  const after = Object.values(mission(stopped.run).resources.allies);
  assert.equal(after[0].hp, before.hp + Math.min(8,Math.ceil(before.maxHp*.05)));
  assert.equal(after[0].chakra, before.chakra + Math.min(8,Math.ceil(before.maxChakra*.05)));
  assert.equal(after[1].hp, 0);
  assert.equal(after[1].hpRatio, 0);
  assert.deepEqual(buildMissionReport(stopped.run).reward, buildMissionReport(end).reward);
});

test('travel supplies use the existing field loot table and persistent chance events never reroll', () => {
  let seed;
  for(let i=0; i<100; i++){
    const trySeed = 'travel-test-'+i;
    if (rollDrop(reedCrossingSurvey(campaign(trySeed)).id, 'travel:outbound:search', 'field').rarity !== 'None') { seed=trySeed;break; }
  }
  assert.ok(seed);
  const route = choose(initializeMissionTravel(native(seed)), 'Take the old chart');
  const supplies = finishStop(route, 'supplies', 'outbound');
  const unchangedTable = rollDrop(mission(route).id, 'travel:outbound:search', 'field');
  assert.deepEqual(supplies.receipt.drop, {...unchangedTable, status:'collected'});
  assert.deepEqual(missionTravelLoot(mission(supplies.run)), [supplies.receipt.drop]);
  const old = mission(route).resources.inventory;
  assert.deepEqual(mission(supplies.run).resources.inventory, {
    ...old, ...Object.fromEntries(Object.entries(unchangedTable.items).map(([id,n]) => [id,(old[id] || 0)+n]))
  });

  const before = JSON.stringify(route);
  const stop = missionTravelStop(route);
  assert.equal(JSON.stringify(route), before);
  assert.deepEqual(resolveMissionTravelStop(route,stop.id,'encounter').receipt, resolveMissionTravelStop(reload(route),stop.id,'encounter').receipt);
});

test('Supply and Relay use their actual own travel fields and then resume their prior actions', () => {
  const base = campaign('travel-specialists');
  const supply = initializeMissionTravel(value(deploySupply(value(acceptSupply(base)))));
  const drill = finishStop(supply,'training','outbound');
  assert.equal(mission(drill.run).supply.stage,'triage');
  assert.equal(mission(drill.run).supply.gains[drill.receipt.practice.actorId].Reconnaissance,10);
  const investigating = value(actSupply(drill.run,'shelter',null,supplyKey(mission(drill.run).supply)));
  assert.equal(mission(investigating).supply.stage,'investigate');

  const relay = initializeMissionTravel(value(deployRelay(value(acceptRelay(base)))));
  const old = mission(relay).relay;
  const resupplied = finishStop(relay,'supplies','outbound').run;
  assert.equal(mission(resupplied).relay.rations,old.rations+1);
  assert.equal(mission(resupplied).relay.parts,old.parts);
  const repair = value(actRelay(resupplied,'road',old.actors.find(actor=>!actor.isJonin).id,'lead','route:0'));
  assert.equal(mission(repair).relay.stage,'repair');
});

test('Relay return does not offer an unusable leftover camp ration', () => {
  const base = campaign('travel-relay-return');
  const started = initializeMissionTravel(value(deployRelay(value(acceptRelay(base)))));
  const past = finishStop(started, 'direct', 'outbound').run;
  mission(past).relay.stage = 'return';
  const stop = missionTravelStop(past);
  assert.equal(stop.leg, 'return');
  const ration = stop.options.find(option => option.id === 'supplies');
  assert.equal(ration.available, false);
  assert.match(ration.unavailableReason, /already ended/);
  assert.equal(resolveMissionTravelStop(past,stop.id,'supplies').ok, false);
  const unknown = finishStop(past,'encounter','return').run;
  assert.equal(mission(unknown).relay.rations, mission(past).relay.rations);
  const visible = missionTravelItineraryStages(past).flatMap(stage => stage.nodes);
  assert.ok(visible.some(node => node.label === 'Restore the relay'));
  assert.ok(!visible.some(node => /combat|battle/i.test(node.label)));
});
