import assert from 'node:assert/strict';
import test from 'node:test';
import { activeMissionCombatSpec, restartCombat } from '../src/combat.js';
import { canApplyCombatReport, loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { beginMissionDeployment, missionDeploymentRoster, setMissionDeploymentLeader, setMissionDeploymentSlot } from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey } from '../src/missionGeneration.js';
import { initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { initializeMissionTravel, missionTravelStop, resolveMissionTravelStop } from '../src/missionTravelItinerary.js';
import { beginRoutineEncounter, checkForRoutineEncounter } from '../src/routineEncounter.js';
import {
  acknowledgeReedRouteSkirmish, applyReedRouteSkirmishResult, beginReedRouteSkirmish, isReedSkirmishEnabled,
  REED_ROUTE_SKIRMISH_REASON, reedRouteSkirmishUnavailable, visitReedRouteSkirmish,
} from '../src/reedRouteSkirmish.js';
import { advanceReedCombatTurn } from './reed-campaign-test-utils.mjs';

const mission = run=>run.missions.activeMission;
const reload = value=>JSON.parse(JSON.stringify(value));
const accepted = result=>{assert.ok(result.ok,result.reason);return result.run};
function choose(run, label) {
  const choice = fieldChoicesForCurrentNode(run).find(row=>row.label===label && row.available);
  assert.ok(choice,label);
  return accepted(resolveFieldChoice(run,choice.id));
}
function chart(condition = 'fresh') {
  const seed='reed-islet-practice-v1';
  const jonin=finalizeCreator({...freshCreator(), name:'Rin', affinity:'Fire',
    primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Generalist',selectedTechniqueIds:['ember-shot']});
  let run=ensureMissionState({seed,day:3,squadNumber:1,ryo:150,jonin,squad:generateSquad(seed),
    ...(condition ? {reedSkirmishPlaytest:condition} : {})});
  run=beginMissionDeployment(accepted(acceptMission(run,reedCrossingSurvey(run).id)));
  for (const [index,actor] of missionDeploymentRoster(run).filter(actor=>actor.available).slice(0,4).entries()) {
    run=accepted(setMissionDeploymentSlot(run,index,actor.id));
  }
  run=accepted(setMissionDeploymentLeader(run,'player-jonin'));
  run=initializeMissionTravel(initializeMissionResources(accepted(startMissionField(run))));
  return choose(run,'Take the old chart');
}
function setup(condition) {
  const run=chart(condition);
  const m=mission(run);
  const row=m.travelItinerary.nodes.find(row=>row.id==='1:0');
  // This unit fixture exercises the optional combat model independently of the route generator.
  // The integrated generator also places Skirmish at 1:0.
  row.kind='skirmish';
  const stop={id:m.id+':travel:stage:1',stage:1,leg:'outbound'};
  const option={id:row.id,reachable:true,available:true,kind:row.kind};
  return {run,stop,option};
}
function requireBridge(run) {
  const branch=checkForRoutineEncounter(choose(run,'Follow the high bank'));
  assert.equal(branch.triggered,true);
  return accepted(beginRoutineEncounter(branch.run,'standard'));
}
function join(from) {
  const preview=accepted(visitReedRouteSkirmish(from.run,from.option,from.stop));
  return accepted(beginReedRouteSkirmish(reload(preview)));
}
function mutableStorage() {
  const kv=new Map();
  return {getItem:k=>kv.get(k)??null,setItem:(k,v)=>kv.set(k,String(v)),removeItem:k=>kv.delete(k)};
}

test('the playtest fork has all three explicit route nodes, and other campaigns do not opt in', ()=>{
  const regular=chart(null);
  assert.equal(isReedSkirmishEnabled(regular),false);
  assert.ok(!mission(regular).travelItinerary.nodes.some(node=>node.kind==='skirmish'));
  const preview=chart();
  assert.equal(isReedSkirmishEnabled(preview),true);
  const options=missionTravelStop(preview).options;
  assert.deepEqual(options.map(({kind,label})=>[kind,label]),[
    ['skirmish','Skirmish'],['field-event','Field Event'],['hands','Hand signs'],
  ]);
  const selected=accepted(resolveMissionTravelStop(preview,missionTravelStop(preview).id,'1:0'));
  assert.equal(mission(selected).travelItinerary.reedSkirmish.status,'briefing');
  assert.equal(resolveMissionTravelStop(selected,missionTravelStop(selected).id,'1:1').ok,false);
});

test('Skirmish commits once, uses a dry chart and carries paid resources out while preserving the literal bridge spec', ()=>{
  const originalRandom=Math.random;
  const storageDescription=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:mutableStorage()});
  Math.random=rngFromSeed('reed-route-skirmish-model-playtest');
  try {
    const fixture=setup('fresh');
    const {run,option,stop}=fixture;
    const initial=reload(run);
    assert.equal(visitReedRouteSkirmish(run,{...option,available:false},stop).ok,false);
    const visited=accepted(visitReedRouteSkirmish(run,option,stop));
    assert.deepEqual(run,initial);
    assert.equal(mission(visited).travelItinerary.reedSkirmish.status,'briefing');
    assert.deepEqual(mission(visited).resources,mission(run).resources);
    assert.equal(acknowledgeReedRouteSkirmish(visited).ok,false);
    const entered=accepted(beginReedRouteSkirmish(reload(visited)));
    assert.equal(mission(entered).routineEncounters.active.reason,REED_ROUTE_SKIRMISH_REASON);
    assert.equal(beginReedRouteSkirmish(entered).ok,false);
    assert.equal(activeMissionCombatSpec(entered).enemyCount,2);
    assert.equal(activeMissionCombatSpec(entered).trueThreatRank,'D');
    const fresh=restartCombat(entered);
    assert.equal(fresh.chartedBattlefield.id,'reed-survey-bank');
    assert.equal(fresh.chartedBattlefield.cols,6);
    assert.equal(fresh.chartedBattlefield.rows,7);
    assert.deepEqual(fresh.environment.waterBands,[]);
    assert.ok(Object.values(fresh.chartedBattlefield.tiles).every(kind=>!['water','deep-water','bridge'].includes(kind)));
    assert.ok(!fresh.chartedBattlefield.shallowsControlPrototype);
    let battle=fresh;
    let telemetry=createCombatTelemetry(entered,battle);
    ({battle,telemetry}=advanceReedCombatTurn(battle,telemetry));
    assert.ok(!battle.winner);
    assert.ok(saveCombatCheckpoint(entered,{battle,telemetry},'route-skirmish-fixture'));
    const opened=reload(entered);
    ({battle,telemetry}=loadCombatCheckpoint(opened,'route-skirmish-fixture'));
    for (let turn=0; !battle.winner && turn<30; turn++) {
      ({battle,telemetry}=advanceReedCombatTurn(battle,telemetry));
    }
    assert.equal(battle.winner,'ally');
    const report=finalizeCombatTelemetry(telemetry,battle);
    assert.equal(canApplyCombatReport(opened,report),true);
    assert.strictEqual(applyReedRouteSkirmishResult(opened,{...report,missionEncounterId:report.missionEncounterId+':foreign'}),opened);
    const gained=applyCombatGrowth(opened,report);
    assert.ok(gained.applied);
    const carried=updateMissionResourcesFromCombatReport(gained.run,report);
    const after=applyReedRouteSkirmishResult(carried,report);
    assert.ok(mission(after).resources.encountersCompleted>0);
    assert.deepEqual(mission(after).resources,mission(carried).resources);
    assert.equal(after.ryo,run.ryo);
    assert.equal(mission(after).reward,mission(run).reward);
    assert.deepEqual(mission(after).routineEncounters,mission(run).routineEncounters);
    assert.deepEqual(mission(after).fieldState.nodes,mission(run).fieldState.nodes);
    for (const key of ['readiness','intel','currentNodeIndex']) assert.equal(mission(after).fieldState[key],mission(run).fieldState[key]);
    assert.deepEqual(mission(after).travelItinerary.visited,[option.id]);
    const saved=reload(after);
    assert.strictEqual(applyReedRouteSkirmishResult(saved,report),saved);
    assert.equal(canApplyCombatReport(saved,report),false);
    assert.deepEqual(mission(saved).travelItinerary.nodes,mission(run).travelItinerary.nodes);
    const resumed=accepted(acknowledgeReedRouteSkirmish(saved));
    assert.equal(mission(resumed).travelItinerary.receipts[option.id].acknowledged,true);
    assert.equal(acknowledgeReedRouteSkirmish(resumed).ok,false);
    assert.deepEqual(activeMissionCombatSpec(requireBridge(resumed)),activeMissionCombatSpec(requireBridge(run)));
    const mandatory=restartCombat(requireBridge(resumed));
    assert.equal(mandatory.chartedBattlefield.id,'reed-islet');
    assert.equal(mandatory.chartedBattlefield.shallowsControlPrototype,true);
  } finally {
    Math.random=originalRandom;
    if (storageDescription) Object.defineProperty(globalThis,'localStorage',storageDescription);
    else delete globalThis.localStorage;
  }
});

test('injury carries into the same optional combat, and full defeat cannot skip the branch', ()=>{
  const healthy=setup('fresh'), injured=setup('injured');
  const allies = mission(injured.run).resources.allies;
  const injuredId=Object.keys(allies).find(id=>id!=='player-jonin');
  const tookDamage=allies[injuredId];
  const woundedHp=Math.floor(tookDamage.maxHp/2);
  tookDamage.hp=woundedHp;
  tookDamage.hpRatio=woundedHp/tookDamage.maxHp;
  const active=join(injured);
  const fresh=join(healthy);
  assert.deepEqual(activeMissionCombatSpec(active),activeMissionCombatSpec(fresh));
  assert.equal(restartCombat(active).combatants.find(actor=>actor.id===injuredId).hp,woundedHp);
  const spec=activeMissionCombatSpec(active);
  const defeat=applyReedRouteSkirmishResult(active,{
    id:'playtest-defeat',completed:true,missionId:spec.missionId,missionEncounterKind:'routine',
    missionEncounterId:spec.id,winner:'enemy',round:5
  });
  assert.equal(mission(defeat).status,'failed-combat');
  assert.equal(mission(defeat).routineEncounters.active.status,'defeat');
  assert.equal(acknowledgeReedRouteSkirmish(defeat).ok,false);
  assert.deepEqual(mission(defeat).travelItinerary.visited,[]);
  assert.equal(reedRouteSkirmishUnavailable(defeat),'The squad is no longer at this fork.');
});
