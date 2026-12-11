import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { beginMissionDeployment, setMissionDeploymentLeader, setMissionDeploymentSlot } from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey } from '../src/missionGeneration.js';
import { initializeMissionResources } from '../src/missionPersistence.js';
import { dismissRouteOutcome, resolveRouteNode } from '../src/missionRoute.js';
import { createMissionRouteTopology } from '../src/missionRouteTopology.js';
import { continueMissionTravel, missionTravelStop, resolveMissionTravelStop } from '../src/missionTravelItinerary.js';
import { acceptRelay, deployRelay } from '../src/relayMission.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { previewRouteRecovery } from '../src/routeRecovery.js';
import { acceptSupply, deploySupply } from '../src/supplyMission.js';
import { trailKnotPartners } from '../src/trailKnotDrills.js';
import { commitTravelFieldActivity, travelFieldActivityView } from '../src/travelFieldActivities.js';

const mission = run => run.missions.activeMission;
const route = run => mission(run).travelItinerary;
const reload = run => JSON.parse(JSON.stringify(run));
const take = result => {
  assert.equal(result.ok,true,result.reason);
  return result.run;
};
const fatigue = (run,id) => id === 'player-jonin' ? Number(run.jonin.fatigue || 0)
  : Number(run.squad.find(member => member.id === id).development?.fatigue || 0);

function campaign() {
  const seed = 'native-recovery-bridge';
  return ensureMissionState({
    seed, day:4, squadNumber:1, ryo:150, missions:{lanternRoadPatrolCleared:true},
    jonin:finalizeCreator({...freshCreator(),name:'Rin'}),
    squad:generateSquad(seed)
  });
}

function reed({ homeward = false } = {}) {
  const run = campaign();
  let accepted = beginMissionDeployment(take(acceptMission(run,reedCrossingSurvey(run).id)));
  for (const [slot,id] of ['player-jonin',run.squad[0].id,run.squad[1].id].entries()) {
    accepted = take(setMissionDeploymentSlot(accepted,slot,id));
  }
  accepted = take(setMissionDeploymentLeader(accepted,'player-jonin'));
  const initialized = initializeMissionResources(take(startMissionField(accepted)));
  const departure = fieldChoicesForCurrentNode(initialized).find(choice => choice.label === 'Take the old chart');
  const departed = take(resolveFieldChoice(initialized,departure.id));
  if (homeward) {
    const field = mission(departed).fieldState;
    field.currentNodeIndex = field.nodes.findIndex(node => node.type === 'return');
  }
  return departed;
}

function withRecovery(run, { stage = 3, kind = 'rest' } = {}) {
  const nodes = createMissionRouteTopology().map(node => ({...node,
    kind:node.stage === 6 ? 'midpoint' : node.stage === 12 ? 'finale' : 'supplies'}));
  const rest = nodes.find(node => node.stage === stage && node.lane === 0);
  rest.kind = kind;
  nodes.find(node => node.stage === stage + 1 && node.lane === 0).kind = 'relationship';
  const visited = nodes.filter(node => node.stage < stage && node.lane === 0 && node.stage !== 6).map(node => node.id);
  const receipts = Object.fromEntries(visited.map(id => [id,{optionId:id,kind:'supplies',acknowledged:true}]));
  mission(run).travelItinerary = {version:2,nodes,visited,receipts};
  return {run,node:rest};
}

function open({run,node}) {
  const stop = missionTravelStop(run);
  const option = stop.options.find(entry => entry.id === node.id);
  assert.equal(option.available,true);
  assert.equal(option.label,'Recovery');
  assert.equal(option.kind,'rest');
  const opened = resolveMissionTravelStop(run,stop.id,node.id);
  const pending = reload(take(opened));
  assert.equal(opened.receipt,undefined);
  assert.equal(missionTravelStop(pending).receipt,null);
  assert.deepEqual(route(pending).visited,route(run).visited);
  assert.deepEqual(mission(pending).resources,mission(run).resources);
  assert.equal(mission(pending).cat,undefined);
  assert.equal(continueMissionTravel(pending,stop.id).ok,false);
  assert.equal(resolveMissionTravelStop(pending,stop.id,node.id).ok,false);
  const view = travelFieldActivityView(pending);
  assert.equal(routeFieldState(view).routeMap.active,node.id);
  assert.equal(routeFieldState(view).routeMap.nodes.find(entry => entry.id === node.id).event,'rest');
  return {run,node,stop,pending,view};
}

function settle({run,node,stop,pending,view},choice) {
  const native = take(resolveRouteNode(view,choice,node.id));
  const result = commitTravelFieldActivity(pending,native);
  const saved = reload(take(result));
  const outcome = routeFieldState(travelFieldActivityView(saved)).routeMap.outcome;
  assert.equal(outcome.kind,'recovery');
  assert.deepEqual(route(saved).nodes,route(run).nodes);
  assert.equal(route(saved).visited.filter(id => id === node.id).length,1);
  assert.deepEqual(missionTravelStop(saved).receipt,result.receipt);
  assert.equal(commitTravelFieldActivity(saved,native).ok,false,'saved rewards cannot apply twice');
  assert.equal(continueMissionTravel(saved,stop.id).ok,false,'the dedicated recovery window acknowledges its own outcome');
  const dismissed = take(dismissRouteOutcome(travelFieldActivityView(saved)));
  const final = take(commitTravelFieldActivity(saved,dismissed));
  assert.equal(travelFieldActivityView(final),null);
  assert.equal(missionTravelStop(final).stage,node.stage + 1);
  assert.equal(route(final).receipts[node.id].acknowledged,true);
  assert.equal(commitTravelFieldActivity(final,dismissed).ok,false);
  assert.deepEqual(final.squad,saved.squad);
  return {final,outcome,receipt:result.receipt};
}

test('real Recovery opens without changing resources and uses native caps, deployed actors, and saved outcome', () => {
  const fixture = withRecovery(reed({homeward:true}),{stage:7});
  const original = mission(fixture.run);
  const actors = Object.entries(original.resources.allies);
  const [resting,knockedOut] = [actors[0],actors[1]];
  resting[1].hp = resting[1].maxHp - 1;
  resting[1].chakra = resting[1].maxChakra - 12;
  resting[1].hpRatio = resting[1].hp / resting[1].maxHp;
  resting[1].chakraRatio = resting[1].chakra / resting[1].maxChakra;
  knockedOut[1].hp = 0;
  knockedOut[1].hpRatio = 0;
  fixture.run.jonin.fatigue=3;
  const offRoster = fixture.run.squad.find(member => !original.deployment.slots.includes(member.id));
  (offRoster.development ||= {}).fatigue = 13;
  const opened = open(fixture);
  assert.equal(routeFieldState(opened.view).routeMap.visited.at(-1),'6:0');
  const forecast = previewRouteRecovery(opened.view);
  assert.equal(forecast.length,actors.length);
  assert.ok(!forecast.some(row => row.id === offRoster.id));
  const {final,outcome,receipt} = settle(opened,{mode:'rest'});
  assert.deepEqual(outcome.recovery,reload(forecast));
  const after = mission(final).resources.allies;
  assert.equal(after[resting[0]].hp,resting[1].maxHp);
  assert.equal(after[resting[0]].hpRatio,1);
  assert.equal(after[resting[0]].chakra,resting[1].chakra + Math.min(12,Math.ceil(resting[1].maxChakra * .05)));
  assert.equal(after[knockedOut[0]].hp,0);
  assert.equal(fatigue(final,'player-jonin'),0);
  assert.equal(fatigue(final,offRoster.id),13);
  assert.equal(receipt.recovery.hp,1);
  assert.deepEqual(mission(final).environment,original.environment);
  assert.deepEqual(mission(final).fieldState.nodes,original.fieldState.nodes);
  assert.equal(mission(final).fieldState.currentNodeIndex,original.fieldState.currentNodeIndex);
});

test('Recovery supports the real two-shinobi trail-knot drill and a later Squad Moment', () => {
  const opened = open(withRecovery(reed()));
  const [first,second] = trailKnotPartners(opened.view);
  assert.equal(resolveRouteNode(opened.view,{mode:'trail-knots',fromId:first.id,towardId:first.id},opened.node.id).ok,false);
  assert.equal(resolveRouteNode(opened.view,{mode:'trail-knots',fromId:first.id,towardId:'away'},opened.node.id).ok,false);
  const {final,outcome} = settle(opened,{mode:'trail-knots',fromId:first.id,towardId:second.id});
  assert.equal(outcome.trailKnotDrill.fromId,first.id);
  assert.equal(outcome.trailKnotDrill.towardId,second.id);
  assert.deepEqual(final.relationships.trailKnotDrills,[outcome.trailKnotDrill]);
  const stop = missionTravelStop(final);
  const followUp = stop.options.find(option => option.available && option.kind === 'relationship');
  const moment = take(resolveMissionTravelStop(reload(final),stop.id,followUp.id));
  const scene = routeFieldState(travelFieldActivityView(reload(moment))).routeMap.moment;
  assert.equal(scene.kind,'contest');
  assert.equal(scene.sourceDrillId,outcome.trailKnotDrill.id);
});

test('Supply and Relay rejoin their own field engine after explicit Recovery or skip', () => {
  for (const [kind,accept,deploy] of [['supply',acceptSupply,deploySupply],['relay',acceptRelay,deployRelay]]) {
    const fixture = withRecovery(take(deploy(take(accept(campaign())))));
    const field = mission(fixture.run)[kind];
    const conscious = field.actors.find(actor => actor.id === 'player-jonin');
    conscious.chakra -= 9;
    for (const actor of field.actors) if (actor.id !== conscious.id) actor.hp = 0;
    const opened = open(fixture);
    assert.equal(trailKnotPartners(opened.view).length,1,'a pair is optional even when Recovery is the only usable stop');
    const choice = kind === 'supply' ? {mode:'skip'} : {mode:'rest'};
    const {final,outcome,receipt} = settle(opened,choice);
    const after = mission(final)[kind];
    assert.equal(after.stage,field.stage);
    assert.deepEqual(after.gains,field.gains);
    assert.deepEqual(after.inventory,field.inventory);
    assert.equal(after.actors.find(actor => actor.id === conscious.id).chakra,conscious.chakra + receipt.recovery.chakra);
    assert.equal(after.actors.filter(actor => actor.hp > 0).length,1);
    if (kind === 'supply') {
      assert.equal(outcome.skipped,true);
      assert.deepEqual(receipt.recovery,{hp:0,chakra:0,fatigue:0});
    } else assert.ok(receipt.recovery.chakra > 0);
  }
});

test('an archived Recovery receipt stays unchanged and a legacy filler resolves only when visited', () => {
  const fixture = withRecovery(reed(),{kind:'direct'});
  const opened = open(fixture);
  assert.equal(route(opened.pending).nodes.find(node => node.id === fixture.node.id).kind,'direct');
  settle(opened,{mode:'rest'});

  const old = withRecovery(reed());
  const historical = {optionId:old.node.id,kind:'rest',label:'Sheltered clearing',title:'Sheltered clearing',
    description:'Squad totals: +2 HP.',recovery:{hp:2,chakra:0,fatigue:0},acknowledged:false};
  route(old.run).visited.push(old.node.id);
  route(old.run).receipts[old.node.id] = historical;
  const saved = reload(old.run);
  const stop = missionTravelStop(saved);
  assert.deepEqual(stop.receipt,historical);
  assert.equal(travelFieldActivityView(saved),null);
  assert.equal(resolveMissionTravelStop(saved,stop.id,old.node.id).ok,false);
  const closed = take(continueMissionTravel(saved,stop.id));
  assert.deepEqual(route(closed).receipts[old.node.id],{...historical,acknowledged:true});
  assert.deepEqual(mission(closed).resources,mission(saved).resources);
});

test('Passing rain keeps its existing instant Chance Encounter outcome and never launches Recovery', () => {
  const {run,node} = withRecovery(reed(),{kind:'encounter'});
  const owner = mission(run);
  const draw = id => rngFromSeed(`${id}:travel-encounter:outbound:${node.id}`)();
  const id = Array.from({length:50},(_,i) => `${owner.id}:rain-test:${i}`).find(candidate => draw(candidate) >= 2/3);
  assert.ok(id);
  owner.id = id;
  const rin = owner.resources.allies['player-jonin'];
  rin.hp -= 3;
  const stop = missionTravelStop(run);
  const result = resolveMissionTravelStop(run,stop.id,node.id);
  assert.equal(result.ok,true,result.reason);
  assert.equal(result.receipt.kind,'encounter');
  assert.equal(result.receipt.title,'Passing rain');
  assert.equal(result.receipt.recovery.hp,3);
  assert.equal(travelFieldActivityView(result.run),null);
  assert.deepEqual(missionTravelStop(reload(result.run)).receipt,result.receipt);
});
