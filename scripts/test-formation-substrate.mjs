import test from 'node:test';
import assert from 'node:assert/strict';
import * as timeline from '../src/combatTimeline.js';
import * as base from '../src/combatBase.js';
import {advanceGauge,meterSpeed,orderGauge} from '../src/combatConditions.js';
import {FORMATION_RECOVERY_PER_BAND,applyFormationPlan,formationBandOf,formationPlanForAction,frontmostOccupiedBand,legalFormationTargets,shiftFormationActor} from '../src/formation.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';

const contact={id:'contact-test',label:'Contact',targetType:'enemy',formula:'taijutsu',tags:['Taijutsu'],basePower:5,accuracyBase:90};
const reach={...contact,id:'reach-test',label:'Reach',formula:'weapon',tags:['Weapon Arts','Reach']};
const ranged={...contact,id:'ranged-test',label:'Ranged',formula:'weapon',tags:['Weapon Arts','Ranged']};
const actor=(id,side,band,extra={})=>({id,side,hp:50,maxHp:50,chakra:20,maxChakra:20,stats:{Agility:40,Perception:40},disciplines:{Taijutsu:40,Ninjutsu:40,Genjutsu:40},tool:40,actions:[contact,reach,ranged],...(band?{formationBand:band}:{}),...extra});
const state=(combatants)=>({combatants,order:combatants.map(a=>a.id),turnIndex:0,round:1,winner:null,log:[]});

test('legacy actors without a formation band read as Front',()=>{
 const a=actor('a','ally');assert.equal(formationBandOf(a),'Front');
 assert.equal(frontmostOccupiedBand(state([a,actor('e','enemy','Mid')]),'enemy'),'Mid');
});

test('ordinary Contact respects frontmost screening while Ranged can target deeper bands',()=>{
 const a=actor('a','ally','Front'),front=actor('front','enemy','Front'),back=actor('back','enemy','Back'),s=state([a,front,back]);
 assert.equal(formationPlanForAction(s,a,contact,back).legal,false);
 assert.equal(formationPlanForAction(s,a,contact,front).legal,true);
 assert.equal(formationPlanForAction(s,a,ranged,back).legal,true);
 assert.deepEqual(legalFormationTargets(s,a,contact,[front,back]).map(x=>x.id),['front']);
});

test('Contact auto-advance and Reach access use the locked band costs',()=>{
 const target=actor('e','enemy','Front');
 let a=actor('a','ally','Mid'),s=state([a,target]),plan=formationPlanForAction(s,a,contact,target);
 assert.deepEqual({to:plan.destinationBand,bands:plan.bandsMoved,recovery:plan.recoveryAdded},{to:'Front',bands:1,recovery:10});
 a=actor('a','ally','Back');s=state([a,target]);plan=formationPlanForAction(s,a,contact,target);
 assert.deepEqual({to:plan.destinationBand,bands:plan.bandsMoved,recovery:plan.recoveryAdded},{to:'Front',bands:2,recovery:20});
 plan=formationPlanForAction(s,a,reach,target);
 assert.deepEqual({to:plan.destinationBand,bands:plan.bandsMoved,recovery:plan.recoveryAdded},{to:'Mid',bands:1,recovery:10});
 assert.equal(FORMATION_RECOVERY_PER_BAND,10);
});

test('voluntary shifting is free of main-action consumption but capped at two bands per turn',()=>{
 let s=state([actor('a','ally','Front'),actor('e','enemy','Front')]);
 let one=shiftFormationActor(s,'a','Mid');assert.equal(one.ok,true);assert.equal(one.state.combatants[0].pendingFormationRecovery,10);
 let two=shiftFormationActor(one.state,'a','Back');assert.equal(two.ok,true);assert.equal(two.state.combatants[0].pendingFormationRecovery,20);
 let blocked=shiftFormationActor(two.state,'a','Front');assert.equal(blocked.ok,false);
});

test('movement blocks stop required Contact advance instead of teleporting',()=>{
 const a=actor('a','ally','Mid',{formationMovementBlocked:true}),target=actor('e','enemy','Front'),s=state([a,target]);
 const plan=formationPlanForAction(s,a,contact,target);assert.equal(plan.legal,false);assert.match(plan.reason,/blocked/i);
});

test('gauge adapter applies canonical recovery points as 10/20 percent of ordinary interval and clears turn movement state',()=>{
 const a=actor('a','ally','Front'),e=actor('e','enemy','Front'),before={...state([a,e]),gauge:{clock:0,readyAt:{a:0,e:999},turns:{a:0,e:0}}};
 const moved={...a,pendingFormationRecovery:20,formationShiftBandsThisTurn:2};
 const after={...before,combatants:[moved,e],gauge:{...before.gauge}};
 const out=advanceGauge(before,after,'a'),expected=120/meterSpeed(moved);
 assert.ok(Math.abs(out.gauge.readyAt.a-expected)<1e-9);assert.equal(out.combatants.find(x=>x.id==='a').pendingFormationRecovery,undefined);assert.equal(out.combatants.find(x=>x.id==='a').formationShiftBandsThisTurn,undefined);
});

function runFixture(){
 return ensureIntegratedRun({seed:'formation-v76',day:1,jonin:{name:'Sensei',primary:'Taijutsu',secondary:'Ninjutsu',specialty:'Taijutsu',affinity:'Wind',knownTechniques:['Straight Punch','Kunai Throw'],equipment:['Kunai']},squad:generateSquad('formation-v76')});
}
function ownerWindow(s){
 const readyAt={...(s.gauge?.readyAt||{})};let n=10;
 for(const a of s.combatants){readyAt[a.id]=a.id==='player-jonin'?0:a.side==='ally'?n++:1000+n++;}
 return orderGauge({...s,gauge:{...s.gauge,clock:0,readyAt}});
}

test('production preview reports Mid-to-Front Contact advance and player action keeps the new band',()=>{
 let battle=ownerWindow(timeline.createCombat(runFixture()));
 const owner=battle.combatants.find(a=>a.id==='player-jonin'),enemy=battle.combatants.find(a=>a.side==='enemy');
 battle={...battle,combatants:battle.combatants.map(a=>a.id===owner.id?{...a,formationBand:'Mid'}:a)};
 const preview=timeline.getActionPreview(battle,owner.id,'straight-punch',enemy.id);assert.ok(preview);assert.equal(preview.formation?.destinationBand,'Front');assert.equal(preview.formation?.recoveryAdded,10);
 const out=timeline.playerAct(battle,'straight-punch',enemy.id),after=out.combatants.find(a=>a.id===owner.id);assert.equal(after.formationBand,'Front');
});

test('playerShiftFormation keeps the action window and accumulates movement recovery',()=>{
 let battle=ownerWindow(timeline.createCombat(runFixture()));
 const owner=timeline.getCurrentActor(battle),beforeTurns=Number(battle.gauge.turns?.[owner.id]||0);
 battle=timeline.playerShiftFormation(battle,'Mid');
 assert.equal(timeline.getCurrentActor(battle).id,owner.id);assert.equal(timeline.getCurrentActor(battle).formationBand,'Mid');assert.equal(timeline.getCurrentActor(battle).pendingFormationRecovery,10);assert.equal(Number(battle.gauge.turns?.[owner.id]||0),beforeTurns);
});

test('legacy all-Front production preview remains valid',()=>{
 const battle=ownerWindow(timeline.createCombat(runFixture())),owner=timeline.getCurrentActor(battle),enemy=battle.combatants.find(a=>a.side==='enemy');
 const preview=timeline.getActionPreview(battle,owner.id,'straight-punch',enemy.id);assert.ok(preview);
 assert.equal(preview.formation,undefined);
 assert.ok(base.getActionPreview(battle,owner.id,'straight-punch',enemy.id));
});
