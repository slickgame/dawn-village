import test from 'node:test';
import assert from 'node:assert/strict';
import {creationTechnique,freshCreator,finalizeCreator,techniqueReason} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,damageFactor,endConditionTurn,meterSpeed} from '../src/combatConditions.js';
import {applyIllusionPackage,releaseIllusionGroup} from '../src/advancedGenjutsu.js';
import {applyInstantDelay} from '../src/instantDelay.js';
import {chooseBandTargets} from '../src/bandTargets.js';
const get=(s,id)=>s.combatants.find(a=>a.id===id);
function fixed(fn,roll=.1){const old=Math.random;let calls=0;Math.random=()=>{calls++;return roll;};try{return {value:fn(),calls};}finally{Math.random=old;}}
function fixture(id='false-pursuit'){
 const j=finalizeCreator({...freshCreator(),name:'Illusion test',primary:'Genjutsu',secondary:'Ninjutsu',selectedTechniqueIds:['false-pursuit']});
 const s=createCombat({jonin:j,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin');
 // A-rank effect fixtures are internal only; creator prerequisite locks stay intact.
 const t={...creationTechnique(id),combatUsable:true};delete t.unavailableReason;a.actions=[t,...a.actions.filter(x=>x.id!==id)];
 for(const c of s.combatants){c.hp=c.maxHp=1000;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}
 const enemies=s.combatants.filter(a=>a.side==='enemy');
 s.order=[a.id,...enemies.map(a=>a.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:100])),turns:{}};
 return {s,a,t,enemies};
}
test('False Pursuit is purchasable; A-rank effects require their actual predecessors',()=>{
 const j={...freshCreator(),name:'Test',primary:'Genjutsu',secondary:'Ninjutsu',selectedTechniqueIds:[]};
 assert.equal(techniqueReason(j,creationTechnique('false-pursuit')),'');
 for(const id of ['fractured-battlefield','hollow-victory']){
  assert.match(techniqueReason(j,creationTechnique(id)),/Requires (Sensory Static|Dread Reflection)/);
  assert.throws(()=>finalizeCreator({...j,selectedTechniqueIds:[id]}),/Requires (Sensory Static|Dread Reflection)/);
 }
});
test('False Pursuit uses one resistance roll, deals zero damage and moves gauge exactly 20 points',()=>{
 const {s,a,t,enemies:[e]}=fixture(),p=getActionPreview(s,a.id,t.id,e.id),original=JSON.stringify(s);
 const {value:out,calls}=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));
 assert.equal(calls,1);assert.equal(JSON.stringify(s),original);assert.equal(get(out,e.id).hp,1000);
 assert.ok(Math.abs((out.gauge.readyAt[e.id]-100)*meterSpeed(e)-20)<1e-8);
 assert.equal(a.chakra-get(out,a.id).chakra,p.action.cost);assert.deepEqual(get(out,e.id).conditions,{});
 const miss=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),.999).value;assert.equal(miss.gauge.readyAt[e.id],100);
 assert.equal(p.minDamage,0);assert.match(p.supportLabel,/one Genjutsu contest/);
});
test('shared Delay cap survives JSON, limits accumulated effects, resets after target turn',()=>{
 let {s,a,t,enemies:[e]}=fixture();const speed=meterSpeed(e);
 assert.equal(applyInstantDelay(s.gauge,e,20,speed),20);
 s=JSON.parse(JSON.stringify(s));e=get(s,e.id);
 assert.equal(applyInstantDelay(s.gauge,e,20,speed),15);assert.equal(applyInstantDelay(s.gauge,e,15,speed),0);
 Object.assign(e,endConditionTurn(e,e).actor);assert.equal(applyInstantDelay(s.gauge,e,20,speed),20);
 assert.equal(applyInstantDelay(null,e,20,speed),0);
});
test('hidden target needs squad detection; allies and incapacitated targets cannot be selected',()=>{
 for(const mode of ['hidden','ally','ko']){
  const {s,a,t,enemies:[e]}=fixture();if(mode==='hidden')e.hidden=true;if(mode==='ally')e.side=a.side;if(mode==='ko')e.hp=0;
  assert.equal(getActionPreview(s,a.id,t.id,e.id),null);assert.equal(playerAct(s,t.id,e.id),s);
 }
 const {s,a,t,enemies:[e]}=fixture();e.hidden=true;e.detectedBy=[a.side];assert.ok(getActionPreview(s,a.id,t.id,e.id));
});
test('Fractured Battlefield rolls once per selected target and releases its two linked effects',()=>{
 const {s,a,t,enemies}=fixture('fractured-battlefield');const selected=chooseBandTargets(s,a.id,t,enemies.slice(0,2).map(e=>e.id));
 const {value:out,calls}=fixed(()=>resolveSingleAction(selected,a.id,t.id,enemies[0].id));assert.equal(calls,2);
 for(const e of enemies.slice(0,2)){
  const after=get(out,e.id);assert.equal(after.hp,1000);assert.equal(after.conditions.slow.source,'illusion');assert.equal(after.conditions.slow.remaining,2);assert.equal(after.conditions['accuracy-down'].power,15);
  const release=releaseIllusionGroup(after);assert.equal(release.ids.length,2);assert.equal(release.target.conditions.slow,undefined);
 }
 assert.deepEqual(get(out,enemies[2].id).conditions,{});
});
test('Hollow Victory uses 20% damage penalty without reducing healing/barriers and does not undo elapsed Delay on Release',()=>{
 const {s,a,t,enemies:[e]}=fixture('hollow-victory');const {value:out,calls}=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));
 assert.equal(calls,1);const after=get(out,e.id);assert.equal(damageFactor(after,{formula:'ninjutsu'}),.8);assert.equal(damageFactor(after,{formula:'taijutsu'}),.8);
 assert.equal(after.hp,1000);const ready=out.gauge.readyAt[e.id];const released=releaseIllusionGroup(after);assert.equal(released.target.conditions['damage-down'],undefined);assert.equal(out.gauge.readyAt[e.id],ready);
});
test('stronger or longer same-family penalties survive weaker applications',()=>{
 const {a,t,enemies:[e]}=fixture('hollow-victory');
 let target=applyCondition(e,'damage-down','chakra',{power:.3,turns:4});assert.equal(applyIllusionPackage(target,a,t).conditions['damage-down'].power,.3);
 target=applyIllusionPackage(e,a,t);target=applyCondition(target,'damage-down','physical',{turns:1});assert.equal(target.conditions['damage-down'].power,.2);
 target=applyCondition(e,'damage-down','illusion',{power:.2,turns:4});assert.equal(applyIllusionPackage(target,a,t).conditions['damage-down'].remaining,4);
});
test('single-target illusion can hit a clone; non-damage success preserves HP defenses',()=>{
 const {s,a,t,enemies:[e]}=fixture();e.cloneDecoy={expiresAt:10};
 const out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id)).value;
 assert.equal(get(out,e.id).cloneDecoy,null);assert.equal(out.gauge.readyAt[e.id],100);
 e.cloneDecoy=null;e.guarding=true;e.substitutionPrepared={mode:'next',expiresAt:10};Object.assign(e,applyCondition(e,'barrier','support',{integrity:40,turns:2}));
 const success=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id)).value;
 const after=get(success,e.id);assert.ok(after.guarding);assert.ok(after.substitutionPrepared);assert.equal(after.conditions.barrier.integrity,40);assert.equal(after.hp,1000);
});
test('casting False Pursuit pays once across save/reload and completes with a cooldown',()=>fixed(()=>{
 const {s,a,t,enemies:[e]}=fixture();a.jonin.handSignSpeed=20;
 const guard=a.actions.find(x=>x.id==='guard')||{id:'guard',label:'Guard',category:'Special',effect:'guard',targetType:'self',cost:0,combatUsable:true};
 const partner={...structuredClone(a),id:'partner',name:'Partner',actions:[guard]};
 s.combatants.push(partner);s.order=[a.id,partner.id,...s.order.slice(1)];s.gauge.readyAt[partner.id]=.01;
 let out=playerAct(s,t.id,e.id);assert.ok(get(out,a.id).casting);const paid=get(out,a.id).chakra;
 out=JSON.parse(JSON.stringify(out));
 for(let step=0;step<8&&get(out,a.id).casting;step++)out=playerAct(out,'guard',null);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,paid);assert.ok(get(out,a.id).cooldowns[t.id]>0);assert.equal(get(out,e.id).externalDelay.points,20);
}));
