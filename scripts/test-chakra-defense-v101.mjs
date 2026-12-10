import test from 'node:test';import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason,techniqueSpent} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,endConditionTurn,expireOwnTurnStartConditions} from '../src/combatConditions.js';
import {absorbSummonBarrier} from '../src/summonGuard.js';
import {chakraGuardValue} from '../src/chakraDefense.js';
import {chooseBandTargets,validBandTargets} from '../src/bandTargets.js';
const get=(s,id)=>s.combatants.find(a=>a.id===id);
const fixed=f=>{const old=Math.random;Math.random=()=>.5;try{return f();}finally{Math.random=old;}};
function fixture(id){
 const chain=[];let t=creationTechnique(id);while(t.requires){chain.unshift(t.requires);t=creationTechnique(t.requires);}
 const draft={...freshCreator(),name:'Defender',primary:'Ninjutsu',secondary:'Taijutsu',selectedTechniqueIds:[...chain,id]};
 const s=createCombat({jonin:finalizeCreator(draft),squad:[]}),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');
 for(const c of s.combatants){c.hp=c.maxHp=500;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}
 const b={...structuredClone(a),id:'b',kind:'genin',name:'B'},c={...structuredClone(b),id:'c',name:'C'};s.combatants.push(b,c);
 s.order=[a.id,b.id,c.id,...s.combatants.filter(x=>x.side==='enemy').map(x=>x.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(x=>[x.id,x.id===a.id?0:100])),turns:{}};
 return {s,a,b,c,e,draft,t:creationTechnique(id)};
}
test('full defensive creator chain fits budget and respects prerequisites and A-rank gates',()=>{
 for(const id of ['chakra-guard','layered-chakra-guard','chakra-shelter']){const {a,draft,t}=fixture(id);assert.equal(techniqueReason(draft,t),'');assert.ok(a.actions.some(x=>x.id===id));if(t.requires)assert.ok(techniqueReason({...draft,selectedTechniqueIds:[id]},t));}
 const {draft,t}=fixture('chakra-shelter');assert.equal(techniqueSpent(draft),10);assert.match(techniqueReason({...draft,primary:'Taijutsu',secondary:'Ninjutsu'},t),/primary/i);
});
test('Chakra Guard arms scaled one-hit mitigation, zero damage does not spend it, spill-through is exact',()=>{
 const {s,a,t}=fixture('chakra-guard');const preview=getActionPreview(s,a.id,t.id,a.id);assert.match(preview.supportLabel,new RegExp(String(chakraGuardValue(a))));
 const out=resolveSingleAction(s,a.id,t.id,a.id),target=get(out,a.id),value=chakraGuardValue(a);assert.equal(target.chakra,1000-preview.action.cost);assert.equal(target.conditions['chakra-guard'].integrity,value);
 assert.equal(absorbSummonBarrier(target,0),0);assert.ok(target.conditions['chakra-guard']);assert.equal(absorbSummonBarrier(target,value+12),12);assert.equal(target.conditions['chakra-guard'],undefined);assert.equal(absorbSummonBarrier(target,12),12);
 assert.equal(chakraGuardValue({stats:{Vitality:60,Resolve:60,Control:60}}),29);
});
test('guard expires at next own-turn start, survives checkpoint, and never absorbs Poison ticks',()=>{
 const {s,a,t}=fixture('chakra-guard');let x=get(resolveSingleAction(s,a.id,t.id,a.id),a.id);x=applyCondition(x,'poison','physical',{turns:3,tickDamage:5});
 x=endConditionTurn(x,x).actor;assert.equal(x.hp,495);assert.ok(x.conditions['chakra-guard']);x=JSON.parse(JSON.stringify(x));x=expireOwnTurnStartConditions(x);assert.equal(x.conditions['chakra-guard'],undefined);
});
test('barrier refresh keeps greater remaining integrity and longer duration across sources without adding',()=>{
 let a={conditions:{}};a=applyCondition(a,'barrier','summon',{integrity:70,turns:4});a=applyCondition(a,'barrier','chakra',{integrity:40,turns:2});assert.equal(a.conditions.barrier.integrity,70);assert.equal(a.conditions.barrier.remaining,4);
 a=applyCondition(a,'barrier','chakra',{integrity:90,turns:2});assert.equal(a.conditions.barrier.integrity,90);assert.equal(a.conditions.barrier.remaining,4);
 assert.equal(absorbSummonBarrier(a,25),0);assert.equal(a.conditions.barrier.integrity,65);a=applyCondition(a,'barrier','summon',{integrity:18,turns:5});assert.equal(a.conditions.barrier.integrity,65);assert.equal(a.conditions.barrier.remaining,5);
});
test('Layered Chakra Guard grants40 only to conscious same-band allies; rejects before resource spending',()=>{
 const {s,a,b,e,t}=fixture('layered-chakra-guard');let out=resolveSingleAction(s,a.id,t.id,b.id);assert.equal(get(out,b.id).conditions.barrier.integrity,40);assert.equal(get(out,b.id).conditions.barrier.remaining,2);
 b.formationBand='Back';assert.equal(playerAct(s,t.id,b.id),s);assert.equal(getActionPreview(s,a.id,t.id,b.id),null);b.formationBand='Front';b.hp=0;assert.equal(playerAct(s,t.id,b.id),s);assert.equal(playerAct(s,t.id,e.id),s);
});
test('Chakra Shelter selects a remote friendly band, protects only chosen allies, never charges Antidotes',()=>{
 const {s,a,b,c,e,t}=fixture('chakra-shelter');b.formationBand=c.formationBand='Back';const ids=[b.id,c.id];assert.ok(validBandTargets(s,a,t,ids));assert.equal(validBandTargets(s,a,t,[a.id,b.id]),false);
 const selected=chooseBandTargets(s,a.id,t,ids),out=resolveSingleAction(selected,a.id,t.id,b.id);assert.equal(get(out,b.id).conditions.barrier.integrity,30);assert.equal(get(out,c.id).conditions.barrier.integrity,30);assert.equal(get(out,a.id).conditions.barrier,undefined);assert.equal(get(out,e.id).conditions.barrier,undefined);assert.deepEqual(out.inventory,s.inventory);assert.equal(get(out,a.id).chakra,1000-getActionPreview(selected,a.id,t.id,b.id).action.cost);
});
test('guard and barrier absorb separate direct layers once, never mutate damage previews',()=>{
 const {s,a,e,t}=fixture('chakra-guard');Object.assign(e,applyCondition(applyCondition(e,'chakra-guard','chakra',{integrity:18,turns:1,armedAt:0}),'barrier','chakra',{integrity:20,turns:2}));
 const snap=JSON.stringify(e);getActionPreview(s,a.id,'straight-punch',e.id);assert.equal(JSON.stringify(e),snap);
 assert.equal(absorbSummonBarrier(e,10),0);assert.equal(e.conditions['chakra-guard'],undefined);assert.equal(e.conditions.barrier.integrity,20);assert.equal(absorbSummonBarrier(e,25),5);assert.equal(e.conditions.barrier,undefined);
});
test('Shelter cast saves targets, pays once, and excludes recipients that leave the committed band',()=>fixed(()=>{
 const {s,a,b,c,t}=fixture('chakra-shelter');a.jonin.handSignSpeed=20;b.formationBand=c.formationBand='Back';
 for(const ally of [b,c])ally.actions=[{id:'guard',label:'Guard',targetType:'self',category:'Special',effect:'guard',cost:0,combatUsable:true}];s.gauge.readyAt[b.id]=.01;s.gauge.readyAt[c.id]=.02;
 let out=playerAct(chooseBandTargets(s,a.id,t,[b.id,c.id]),t.id,b.id);assert.ok(get(out,a.id).casting);const paid=get(out,a.id).chakra;out=JSON.parse(JSON.stringify(out));get(out,b.id).formationBand='Mid';
 for(let n=0;n<20&&get(out,a.id).casting;n++)out=playerAct(out,'guard',null);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,paid);assert.equal(get(out,b.id).conditions.barrier,undefined);assert.equal(get(out,c.id).conditions.barrier.integrity,30);assert.ok(get(out,a.id).cooldowns[t.id]>0);
}));
