import assert from 'node:assert/strict';
import test from 'node:test';
import { generateSquad } from '../src/generator.js';
import { freshCreator, finalizeCreator } from '../src/joninCreation.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey, lanternRunContract } from '../src/missionGeneration.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { buildMissionReport, initializeMissionResources } from '../src/missionPersistence.js';
import { acceptSupply, actSupply, deploySupply, supplyKey } from '../src/supplyMission.js';
import { acceptRelay, actRelay, deployRelay } from '../src/relayMission.js';
import { beginRoutineEncounter, buildRoutineEncounterSpec, checkForRoutineEncounter } from '../src/routineEncounter.js';
import { rollDrop } from '../src/missionRewards.js';
import { isGuaranteedTravelStop, travelRouteActivityWeights } from '../src/missionRoutePools.js';
import { ACTIVITY_ROUTE_STAGES, createMissionRouteTopology, ROUTE_STAGES } from '../src/missionRouteTopology.js';
import { isAuthoredFieldActivityKind } from '../src/universalRouteActivities.js';
import { dismissRouteOutcome, resolveRouteNode } from '../src/missionRoute.js';
import { commitTravelFieldActivity, travelFieldActivityView } from '../src/travelFieldActivities.js';
import {
  continueMissionTravel, initializeMissionTravel, missionTravelItineraryStages, missionTravelLoot,
  missionTravelStop, resolveMissionTravelStop
} from '../src/missionTravelItinerary.js';

function campaign(seed = 'reed-crossing-v205') {
  return ensureMissionState({
    seed, day:3, squadNumber:1, ryo:150,
    jonin:finalizeCreator({...freshCreator(), name:'Rin'}),
    squad:generateSquad(seed),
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

function v1(run) {
  const m = mission(run);
  const saved = {
    ...run, missions: {
      ...run.missions, activeMission: {
        ...m, travelItinerary: {
          version:1,
          stops: Object.fromEntries(['outbound','return'].map(leg => [leg,{id:m.id+':travel:'+leg,receipt:null}]))
        }
      }
    }
  };
  assert.equal(initializeMissionTravel(saved), saved, 'in-flight v1 must not be rewritten');
  return saved;
}

// A pass-through chosen in a previous release is a historical receipt, not a
// new selectable node or a claim on any activity that replaces it.
function savedNeutralTravelReceipt(run, { acknowledged = false, id = 'direct' } = {}) {
  const saved = reload(run);
  const itinerary = mission(saved).travelItinerary;
  const receipt = { optionId:id, kind:'direct', label:'Keep moving', title:'Keep moving',
    description:'The squad continues without a side stop.', acknowledged };
  if (itinerary.version === 1) itinerary.stops.outbound.receipt = receipt;
  else {
    itinerary.visited.push(id);
    itinerary.receipts[id] = receipt;
  }
  return { run:saved, receipt };
}

test('an in-flight v1 Reed route retains its two saved forks and original combat spec', () => {
  const legacy = native();
  assert.equal(missionTravelStop(legacy), null);
  assert.deepEqual(missionTravelItineraryStages(legacy), []);
  const original = choose(legacy, 'Take the old chart');
  const started = v1(legacy);
  assert.equal(missionTravelStop(started), null);
  assert.equal(initializeMissionTravel(started), started);
  const fork = choose(started, 'Take the old chart');
  const stop = missionTravelStop(fork);
  assert.equal(continueMissionTravel(fork, stop.id).ok, false);
  assert.equal(resolveMissionTravelStop(fork, 'saved-old-fork', 'supplies').ok, false);
  assert.equal(resolveMissionTravelStop(fork, stop.id, 'invented-battle').ok, false);
  const stages = missionTravelItineraryStages(fork);
  const outbound = stages.find(stage => stage.id === stop.id+':activities');
  assert.deepEqual(outbound.nodes.map(node => node.choiceId), ['rest','training','supplies','encounter']);
  assert.equal(outbound.nodes.every(node => node.selectable && node.next.includes('mission:flood-markers')), true);
  assert.equal(resolveMissionTravelStop(fork, stop.id, 'direct').ok, false);

  const neutral = savedNeutralTravelReceipt(fork);
  assert.deepEqual(missionTravelStop(neutral.run).receipt, neutral.receipt);
  const direct = value(continueMissionTravel(neutral.run, stop.id));
  const neutralRecord = missionTravelItineraryStages(direct).flatMap(row => row.nodes).find(node => node.choiceId === 'direct');
  assert.equal(neutralRecord.label, 'Travel record');
  assert.equal(neutralRecord.selectable, false);
  assert.equal(neutralRecord.state, 'reached');
  assert.deepEqual(mission(direct).resources, mission(original).resources);
  assert.deepEqual(mission(direct).fieldState.nodes, mission(original).fieldState.nodes);
  const afterBank = checkForRoutineEncounter(choose(direct, 'Follow the high bank')).run;
  const oldBank = checkForRoutineEncounter(choose(original, 'Follow the high bank')).run;
  const now = beginRoutineEncounter(afterBank, 'standard');
  const before = beginRoutineEncounter(oldBank, 'standard');
  assert.equal(now.ok, true);
  assert.deepEqual(now.spec, before.spec);
  const oldBattle = createMissionCombat(before.run, before.spec);
  const restoredBattle = createMissionCombat(now.run, now.spec);
  assert.deepEqual(restoredBattle.chartedBattlefield, oldBattle.chartedBattlefield);
  assert.deepEqual(restoredBattle.gauge, oldBattle.gauge);
  assert.deepEqual(restoredBattle.order, oldBattle.order);
  assert.equal(missionTravelStop(now.run), null);
});

test('Lantern Run outbound activity does not change the mandatory courier contact or contract terms', () => {
  const start = v1(native('lantern-campaign-0', lanternRunContract));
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
  const route = savedNeutralTravelReceipt(choose(v1(native()), 'Take the old chart'), { acknowledged:true }).run;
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
  const route = choose(v1(native(seed)), 'Take the old chart');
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
  const supply = v1(value(deploySupply(value(acceptSupply(base)))));
  const drill = finishStop(supply,'training','outbound');
  assert.equal(mission(drill.run).supply.stage,'triage');
  assert.equal(mission(drill.run).supply.gains[drill.receipt.practice.actorId].Reconnaissance,10);
  const investigating = value(actSupply(drill.run,'shelter',null,supplyKey(mission(drill.run).supply)));
  assert.equal(mission(investigating).supply.stage,'investigate');

  const relay = v1(value(deployRelay(value(acceptRelay(base)))));
  const old = mission(relay).relay;
  const resupplied = finishStop(relay,'supplies','outbound').run;
  assert.equal(mission(resupplied).relay.rations,old.rations+1);
  assert.equal(mission(resupplied).relay.parts,old.parts);
  const repair = value(actRelay(resupplied,'road',old.actors.find(actor=>!actor.isJonin).id,'lead','route:0'));
  assert.equal(mission(repair).relay.stage,'repair');
});

test('Relay return does not offer an unusable leftover camp ration', () => {
  const base = campaign('travel-relay-return');
  const started = v1(value(deployRelay(value(acceptRelay(base)))));
  const past = savedNeutralTravelReceipt(started, { acknowledged:true }).run;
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

function visitStage(run, expectedStage, {kind, lane} = {}) {
  const stop = missionTravelStop(run);
  assert.equal(stop.stage, expectedStage);
  assert.equal(stop.totalStages, 12);
  assert.equal(stop.totalActivities, 10);
  assert.equal(stop.activityNumber, ACTIVITY_ROUTE_STAGES.indexOf(expectedStage) + 1);
  assert.equal(stop.options.length, 3);
  const guaranteed = stop.options.filter(o => o.available && isGuaranteedTravelStop(o.kind) && (lane == null || o.lane === lane));
  const option = guaranteed.find(o => kind == null || o.kind === kind) ?? guaranteed[0];
  assert.ok(option, 'at least one reachable activity works without participant or gear requirements');
  assert.equal(continueMissionTravel(run, stop.id).ok, false);
  const inputBefore = JSON.stringify(run);
  const picked = resolveMissionTravelStop(run, stop.id, option.id);
  assert.ok(picked.ok, picked.reason);
  const nativeRecovery = travelFieldActivityView(picked.run);
  const result = nativeRecovery
    ? commitTravelFieldActivity(picked.run,value(resolveRouteNode(nativeRecovery,{mode:'rest'},option.id)))
    : picked;
  assert.ok(result.ok, result.reason);
  assert.equal(JSON.stringify(run), inputBefore, 'activity effects never mutate their input');
  assert.equal(mission(result.run).travelItinerary.visited.at(-1), option.id);
  assert.equal(mission(result.run).travelItinerary.visited.filter(id => id === option.id).length, 1);
  const saved = reload(result.run);
  assert.deepEqual(missionTravelStop(saved).receipt, result.receipt);
  assert.equal(resolveMissionTravelStop(saved, stop.id, option.id).ok, false);
  assert.ok(!missionTravelStop(saved).receipt.acknowledged);
  const onward = nativeRecovery ? value(commitTravelFieldActivity(saved,value(dismissRouteOutcome(travelFieldActivityView(saved)))))
    : value(continueMissionTravel(saved, stop.id));
  assert.equal(continueMissionTravel(onward, stop.id).ok, false);
  assert.equal(mission(onward).travelItinerary.receipts[option.id].acknowledged, true);
  return {run:onward, choice:option, receipt:result.receipt};
}

test('new campaign offers reuse the 12-row, 32-node topology with ten three-choice rows', () => {
  const started = initializeMissionTravel(native());
  const route = mission(started).travelItinerary;
  assert.equal(route.version, 2);
  assert.equal(route.nodes.length, 32);
  const legacy = createMissionRouteTopology();
  assert.deepEqual(route.nodes.map(({id,stage,lane}) => ({id,stage,lane})), legacy.map(({id,stage,lane}) => ({id,stage,lane})));
  assert.notDeepEqual(route.nodes.map(node => node.next), legacy.map(node => node.next));
  assert.deepEqual(mission(initializeMissionTravel(native())).travelItinerary, route);
  assert.notDeepEqual(mission(initializeMissionTravel(native('another-crossing-chart'))).travelItinerary.nodes.map(n => n.next), route.nodes.map(n => n.next));
  assert.equal(missionTravelStop(started), null, 'the original departure precedes map travel');
  const atFork = choose(started, 'Take the old chart');
  const stages = missionTravelItineraryStages(atFork);
  const openingOptions = new Map(missionTravelStop(atFork).options.map(option => [option.id, option]));
  assert.equal(stages.length, ROUTE_STAGES);
  for (const row of stages) {
    const activity = ACTIVITY_ROUTE_STAGES.includes(row.stage);
    assert.equal(row.nodes.length, activity ? 3 : 1);
    assert.equal(new Set(row.nodes.map(n => n.kind)).size, row.nodes.length);
    if (activity) {
      assert.ok(row.nodes.some(node => isAuthoredFieldActivityKind(node.kind)));
      assert.ok(row.nodes.every(node => node.kind !== 'direct'));
    }
    for (const point of row.nodes) {
      const mapped = route.nodes.find(n => point.id.endsWith(':'+n.id));
      assert.deepEqual(point.next, mapped.next.map(id => stages.flatMap(s => s.nodes).find(n => n.id.endsWith(':'+id)).id));
      assert.equal(point.lane, activity ? mapped.lane : 1);
      assert.equal(point.selectable, row.stage === 1, 'current-row stops can be inspected');
      if (row.stage === 1) {
        const option = openingOptions.get(mapped.id);
        assert.equal(point.state, option.available ? 'available' : 'blocked');
        if (!option.available) {
          assert.match(point.statusLabel, /Unavailable$/);
          assert.equal(point.hint,option.unavailableReason);
        }
      }
    }
  }
  assert.equal(stages[5].nodes[0].label, 'Reed Footbridge');
  assert.equal(stages[11].nodes[0].label, 'Dawn Map Room');
});

test('visiting a lane persists through a save and prevents jumping rows or taking an unconnected edge', () => {
  let run, single;
  for (let i=0; i<80 && !single; i++) {
    run = choose(initializeMissionTravel(native('travel-one-way-'+i)), 'Take the old chart');
    single = mission(run).travelItinerary.nodes.find(node => node.stage === 1 && node.next.length === 1 && isGuaranteedTravelStop(node.kind));
  }
  const before = mission(run).travelItinerary.nodes;
  assert.ok(single);
  const first = missionTravelStop(run);
  assert.equal(first.options.filter(o => o.reachable).length,3);
  assert.equal(resolveMissionTravelStop(run,first.id,'2:0').ok,false);
  run = visitStage(run,1,{lane:single.lane}).run;
  assert.deepEqual(mission(run).travelItinerary.nodes,before);
  const next = missionTravelStop(reload(run));
  assert.equal(next.stage,2);
  assert.deepEqual(next.options.filter(o => o.reachable).map(o => o.id),single.next);
  const blocked = next.options.filter(o => !single.next.includes(o.id));
  assert.equal(blocked.length,2);
  for (const option of blocked) {
    assert.equal(option.available,false);
    assert.match(option.unavailableReason,/not connected/);
    assert.equal(resolveMissionTravelStop(run,next.id,option.id).ok,false);
    const unreachable = missionTravelItineraryStages(run)[1].nodes.find(node => node.choiceId === option.id);
    assert.equal(unreachable.statusLabel, unreachable.category+' · Unreachable');
  }
  assert.equal(resolveMissionTravelStop(run,first.id,'1:2').ok,false);
  assert.equal(missionTravelItineraryStages(run)[0].nodes.filter(node => node.statusLabel === 'Not taken').length,2);
});

test('in-flight seeded release keeps the exact old 65-edge v2 itinerary and its saved receipt', () => {
  const started = initializeMissionTravel(native());
  const old = new Map(createMissionRouteTopology().map(node => [node.id,node.next]));
  const route = mission(started).travelItinerary;
  route.nodes = route.nodes.map(node => ({...node,kind:['1:0','2:0'].includes(node.id) ? 'direct' : node.kind,next:old.get(node.id)}));
  assert.equal(route.nodes.reduce((edges,node) => edges + node.next.length, 0), 65);
  const first = choose(started,'Take the old chart');
  const stop = missionTravelStop(first);
  assert.notEqual(stop.options.find(option => option.id === '1:0').kind, 'direct', 'the unvisited legacy slot has a real activity');
  const historical = savedNeutralTravelReceipt(first, { id:'1:0' });
  const resumed = reload(historical.run);
  assert.equal(initializeMissionTravel(resumed),resumed);
  assert.deepEqual(missionTravelStop(resumed).receipt,historical.receipt);
  assert.equal(resolveMissionTravelStop(resumed, stop.id, '1:0').ok, false);
  const onward = value(continueMissionTravel(resumed,stop.id));
  assert.deepEqual(mission(onward).travelItinerary.nodes,route.nodes);
  assert.deepEqual(mission(onward).resources,mission(first).resources);
  assert.deepEqual(missionTravelStop(onward).options.filter(option => option.reachable).map(option => option.id),['2:0','2:1']);
  assert.ok(isGuaranteedTravelStop(missionTravelStop(onward).options.find(option => option.id === '2:0').kind));
});

test('every seeded native and specialist junction lets a squad with no trainees move onward', () => {
  for (let i=0; i<12; i++) {
    const base = campaign(`unavailable-training-${i}`);
    const starts = [
      native(base.seed),
      value(deploySupply(value(acceptSupply(base)))),
      value(deployRelay(value(acceptRelay(base))))
    ];
    for (const start of starts) {
      const {nodes} = mission(initializeMissionTravel(start)).travelItinerary;
      const byId = new Map(nodes.map(node => [node.id,node]));
      for (const node of nodes) if (node.stage < 12) {
        assert.ok(node.next.some(id => {
          const destination = byId.get(id);
          return isGuaranteedTravelStop(destination.kind) || ['midpoint','finale'].includes(destination.kind);
        }),`No route exit that works without additional eligibility from ${node.id}`);
      }
      for (const stage of ACTIVITY_ROUTE_STAGES) assert.ok(nodes.some(node => node.stage === stage && isGuaranteedTravelStop(node.kind)));
    }
  }
});

test('five real visits on each side leave the mandatory Reed map, water rules, and pay in the original engine', () => {
  const original = choose(native(), 'Take the old chart');
  let run = choose(initializeMissionTravel(native()), 'Take the old chart');
  for (const stage of ACTIVITY_ROUTE_STAGES.slice(0,5)) run = visitStage(run,stage,{kind:'rest'}).run;
  assert.equal(missionTravelStop(run),null,'the engine controls the required midpoint');
  assert.equal(missionTravelItineraryStages(run)[5].nodes[0].state,'current');
  assert.equal(mission(run).fieldState.currentNodeIndex,mission(original).fieldState.currentNodeIndex);
  const beforeContact = checkForRoutineEncounter(choose(original, 'Follow the high bank')).run;
  const actualContact = checkForRoutineEncounter(choose(run, 'Follow the high bank')).run;
  const beforeCombat = beginRoutineEncounter(beforeContact,'standard');
  const actualCombat = beginRoutineEncounter(actualContact,'standard');
  assert.equal(actualCombat.ok,true,actualCombat.reason);
  assert.deepEqual(actualCombat.spec,beforeCombat.spec);
  assert.equal(missionTravelStop(actualCombat.run),null,'itinerary never appears over combat');
  // Return-stage fixture moves only the engine's milestone flag. Actual combat
  // values and all intervening story buttons use their independent test suite.
  const {end,before} = endWithResources(run);
  assert.equal(missionTravelStop(end).stage,7);
  assert.equal(missionTravelStop(end).options.filter(o => o.reachable).length,3,'the midpoint reconnects all three lanes');
  let returning = end;
  for (const stage of ACTIVITY_ROUTE_STAGES.slice(5)) {
    const due = missionTravelStop(returning);
    assert.equal(due.stage,stage);
    returning = visitStage(returning,stage,{kind:'rest'}).run;
  }
  const receipts = mission(returning).travelItinerary;
  assert.equal(receipts.visited.length,10);
  assert.equal(Object.keys(receipts.receipts).length,10);
  assert.equal(missionTravelStop(returning),null,'the final report stays engine-owned');
  assert.equal(missionTravelItineraryStages(returning)[11].nodes[0].state,'current');
  assert.equal(mission(returning).reward,mission(original).reward);
  assert.equal(Object.values(mission(returning).resources.allies)[1].hp,0);
  assert.ok(Object.values(mission(returning).resources.allies)[0].hp >= before.hp);
});

test('v2 node finds and roadside encounters are seeded by lane and paid at most once after reload', () => {
  let run, option;
  for (let i=0; i<100; i++) {
    const candidate = choose(initializeMissionTravel(native('long-route-loot-'+i)), 'Take the old chart');
    const options = missionTravelStop(candidate).options;
    const search = options.find(o => o.kind === 'supplies');
    if (search && options.some(o => o.kind === 'encounter') &&
        rollDrop(mission(candidate).id, 'travel:outbound:'+search.id+':search', 'field').rarity !== 'None') {
      run=candidate; option=search; break;
    }
  }
  assert.ok(run && option);
  const unchangedTable = rollDrop(mission(run).id, 'travel:outbound:'+option.id+':search','field');
  const searched = visitStage(run,1,{kind:'supplies'});
  assert.equal(searched.choice.id,option.id);
  assert.deepEqual(searched.receipt.drop,{...unchangedTable,status:'collected'});
  assert.deepEqual(missionTravelLoot(mission(searched.run)),[searched.receipt.drop]);
  assert.deepEqual(buildMissionReport(searched.run).loot,[searched.receipt.drop]);
  const chance = missionTravelStop(run).options.find(row => row.kind==='encounter');
  assert.ok(chance);
  const id = missionTravelStop(run).id;
  assert.deepEqual(resolveMissionTravelStop(run,id,chance.id).receipt,resolveMissionTravelStop(reload(run),id,chance.id).receipt);
});

test('new Supply and Relay keep five outbound stops and their original required objectives', () => {
  const base = campaign('long-route-specialists');
  let supply = initializeMissionTravel(value(deploySupply(value(acceptSupply(base)))));
  let relay = initializeMissionTravel(value(deployRelay(value(acceptRelay(base)))));
  for (const stage of ACTIVITY_ROUTE_STAGES.slice(0,5)) {
    supply = visitStage(supply,stage).run;
    relay = visitStage(relay,stage).run;
  }
  assert.equal(missionTravelStop(supply),null);
  assert.equal(missionTravelStop(relay),null);
  assert.equal(mission(supply).supply.stage,'triage');
  assert.equal(mission(relay).relay.stage,'route');
  assert.equal(missionTravelItineraryStages(supply)[5].nodes[0].label, 'Recover the cargo');
  assert.equal(missionTravelItineraryStages(relay)[5].nodes[0].label, 'Restore the relay');
  assert.equal(mission(value(actSupply(supply,'shelter',null,supplyKey(mission(supply).supply)))).supply.stage,'investigate');
  assert.equal(mission(value(actRelay(relay,'road',mission(relay).relay.actors.find(a => !a.isJonin).id,'lead','route:0'))).relay.stage,'repair');
});

test('relay homeward rows always have a reachable stop even if only the Jōnin is conscious', () => {
  const base = campaign('long-route-specialists-home');
  let relay = initializeMissionTravel(value(deployRelay(value(acceptRelay(base)))));
  for (const stage of ACTIVITY_ROUTE_STAGES.slice(0,5)) relay = visitStage(relay,stage).run;
  const original = mission(relay).relay;
  original.stage = 'return';
  for (const actor of original.actors) if(!actor.isJonin) actor.hp=0;
  for (const stage of ACTIVITY_ROUTE_STAGES.slice(5)) {
    const stop = missionTravelStop(relay);
    assert.equal(stop.stage,stage);
    const kinds = new Set(stop.options.map(o => o.kind));
    assert.equal(kinds.size,3);
    const legalKinds = travelRouteActivityWeights(mission(relay), stage);
    assert.ok([...kinds].every(kind => Object.hasOwn(legalKinds,kind)));
    assert.ok([...kinds].some(isAuthoredFieldActivityKind));
    assert.ok(!kinds.has('direct') && !kinds.has('supplies'));
    const drill = stop.options.find(o => o.kind==='training');
    if (drill) assert.equal(drill.available,false);
    assert.ok(stop.options.some(o => o.available));
    relay=visitStage(relay,stage).run;
  }
  assert.equal(mission(relay).relay.rations,original.rations);
  assert.equal(mission(relay).travelItinerary.visited.length,10);
});
