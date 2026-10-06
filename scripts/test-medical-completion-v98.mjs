import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {MEDICAL_CATALOGUE} from '../src/medicalCatalogue.js';
import {createCombat,playerAct,advanceEnemies,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,endConditionTurn,medicalHealing,meterSpeed} from '../src/combatConditions.js';
import {medicalTurnStart} from '../src/medicalTurnStart.js';
import {medicalEffectChance,effectiveValue,medicalAttackValue} from '../src/medicalMath.js';
import {painSuppressionDamage} from '../src/medicalSupport.js';
const ids=['nerve-tap','precision-palm','chakra-scalpel','trauma-guard','regenerative-surge','recovery-wave','battle-stimulant'];
const get=(s,id)=>s.combatants.find(a=>a.id===id);
function fixed(fn,r=.1){const old=Math.random;Math.random=()=>r;try{return fn();}finally{Math.random=old;}}
function fixture(id){
 const prerequisites=id==='regenerative-surge'?['restorative-palm','cellular-mend']:[];
 const j=finalizeCreator({...freshCreator(),name:'Medic',specialty:'Medical Arts',primary:'Taijutsu',secondary:'Ninjutsu',selectedTechniqueIds:[...prerequisites,id]});
 const s=createCombat({jonin:j,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin');
 for(const c of s.combatants){c.hp=100;c.maxHp=500;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}
 const patient={...structuredClone(a),id:'patient',name:'Patient',kind:'genin',hp:100,formationBand:'Back'};s.combatants.push(patient,{...structuredClone(patient),id:'ko',hp:0});
 const enemy=s.combatants.find(c=>c.side==='enemy');s.order=[a.id,patient.id,...s.combatants.filter(c=>c.side==='enemy').map(c=>c.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:100])),turns:{}};
 return {s,a,patient,enemy,t:creationTechnique(id)};
}
test('all seven original Medical gaps finalize as live actions; later/S content stays locked',()=>{
 for(const id of ids){const {a}=fixture(id);assert.ok(a.actions.some(t=>t.id===id));assert.equal(a.jonin.medicalProficiency,70);}
 assert.ok(MEDICAL_CATALOGUE.filter(t=>!t.later).every(t=>t.combatUsable));
 assert.match(techniqueReason({...freshCreator(),specialty:'Generalist'},creationTechnique('recovery-wave')),/Medical/);
 for(const t of MEDICAL_CATALOGUE.filter(t=>t.later))assert.ok(techniqueReason(freshCreator(),t));
});
test('canonical effective curve, hybrid output and Medical/Vitality contest retain calibration',()=>{
 assert.equal(effectiveValue(60),60);assert.equal(effectiveValue(80),70);assert.equal(effectiveValue(100),75);
 const a={stats:{Control:60,Strength:60},disciplines:{Taijutsu:60},medicalProficiency:60};
 assert.equal(medicalEffectChance(a,{stats:{Vitality:60}},40),40);
 assert.ok(Math.abs(medicalAttackValue(a,{basePower:24,medicalHybrid:true})-47.616)<1e-8);
 assert.equal(medicalHealing({...a,id:'a'},{id:'b'}, {category:'Medical',medicalScaling:true,basePower:40}),64);
});
test('contact medicine requires positive HP damage, uses exact riders and respects barriers/misses',()=>{
 for(const id of ids.slice(0,3))for(const mode of ['hit','barrier','miss']){
  const {s,a,enemy:e,t}=fixture(id);if(mode==='barrier')Object.assign(e,applyCondition(e,'barrier','support',{integrity:9999}));
  const out=fixed(()=>resolveSingleAction(s,a.id,id,e.id),mode==='miss'?.999:.1),after=get(out,e.id);
  const status={'nerve-tap':'slow','precision-palm':'damage-down','chakra-scalpel':'bleed'}[id];
  if(mode==='hit'){assert.ok(after.hp<100);assert.ok(after.conditions[status]);if(id==='precision-palm')assert.equal(after.conditions[status].power,.1);if(id==='chakra-scalpel')assert.equal(after.conditions.bleed.tickDamage,Math.floor((100-after.hp)*.2));}
  else{assert.equal(after.hp,100);assert.equal(after.conditions[status],undefined);}
 }
});
test('Bleed ticks at exactly three own-turn starts, survives JSON, never at turn end',()=>{
 const {enemy:e}=fixture('chakra-scalpel');let a=applyCondition(e,'bleed','physical',{startTick:true,tickDamage:8,turns:3});
 for(let turn=0;turn<3;turn++){
  a=medicalTurnStart(a).actor;assert.equal(a.hp,100-8*(turn+1));
  assert.equal(medicalTurnStart(a).actor,a);const hp=a.hp;a=endConditionTurn(a,a).actor;assert.equal(a.hp,hp);a=JSON.parse(JSON.stringify(a));
 }
 assert.equal(a.conditions.bleed,undefined);
});
test('Trauma Guard mitigates one positive direct hit, persists across turns, preserves weaker protection',()=>{
 const {a}=fixture('trauma-guard');let target=applyCondition(applyCondition(a,'pain-suppression','medical',{hits:2,turns:2}),'trauma-guard','medical',{hits:1,turns:999});
 assert.equal(painSuppressionDamage(target,100),70);assert.equal(target.conditions['trauma-guard'].hits,1);
 assert.equal(painSuppressionDamage(target,0,{consume:true}),0);assert.ok(target.conditions['trauma-guard']);
 target=endConditionTurn(target,target).actor;assert.equal(target.conditions['trauma-guard'].remaining,999);
 assert.equal(painSuppressionDamage(target,100,{consume:true}),70);assert.equal(target.conditions['trauma-guard'],undefined);assert.equal(target.conditions['pain-suppression'].hits,2);
 assert.equal(painSuppressionDamage(target,100,{consume:true}),85);
});
test('Regenerative Surge scales the initial self-reduced heal and grants three future start ticks without revive',()=>{
 const {s,a,t}=fixture('regenerative-surge');const out=resolveSingleAction(s,a.id,t.id,a.id);let after=get(out,a.id);
 assert.equal(after.hp,142);assert.equal(after.conditions.regeneration.heal,8);assert.equal(after.conditions.regeneration.remaining,3);
 for(let n=0;n<3;n++){after={...after,conditionTurn:n};after=medicalTurnStart(after).actor;}
 assert.equal(after.hp,166);assert.equal(after.conditions.regeneration,undefined);
 assert.equal(getActionPreview(s,a.id,t.id,'ko'),null);
 const ko=applyCondition({...a,hp:0},'regeneration','medical',{heal:40,turns:3,startTick:true});assert.equal(medicalTurnStart(ko).actor.hp,0);
});
test('party heal/buff reach all conscious friendly bands and leave enemies/KO unchanged',()=>{
 for(const id of ['recovery-wave','battle-stimulant']){
  const {s,a,patient,enemy:e}=fixture(id);const out=resolveSingleAction(s,a.id,id,patient.id);
  assert.equal(get(out,'ko').hp,0);assert.equal(get(out,e.id).hp,100);assert.deepEqual(get(out,e.id).conditions,{});
  if(id==='recovery-wave'){assert.equal(get(out,a.id).hp,129);assert.equal(get(out,patient.id).hp,136);}
  else for(const who of [a,patient]){assert.equal(get(out,who.id).conditions['damage-up'].power,.1);assert.equal(get(out,who.id).conditions['speed-up'].power,.15);}
 }
});
test('production turn-start Bleed can KO before action and is never undone by Regeneration',()=>{
 const {s,a,enemy:e}=fixture('nerve-tap');a.hp=5;Object.assign(a,applyCondition(applyCondition(a,'bleed','physical',{tickDamage:8,startTick:true,turns:3}),'regeneration','medical',{heal:40,startTick:true,turns:3}));
 const out=fixed(()=>playerAct(s,'nerve-tap',e.id));assert.equal(get(out,a.id).hp,0);assert.equal(get(out,e.id).hp,100);
});
test('A-rank support cast reserves once and preserves its effect across save/load',()=>fixed(()=>{
 const {s,a,patient,t}=fixture('recovery-wave');a.jonin.handSignSpeed=20;
 patient.actions=[{id:'guard',label:'Guard',category:'Special',targetType:'self',effect:'guard',cost:0,combatUsable:true}];
 s.gauge.readyAt[patient.id]=.01;
 const partner={...structuredClone(patient),id:'partner2'};s.combatants.push(partner);s.order.splice(2,0,partner.id);s.gauge.readyAt[partner.id]=.02;
 let out=playerAct(s,t.id,patient.id);assert.ok(get(out,a.id).casting);const paid=get(out,a.id).chakra;
 out=JSON.parse(JSON.stringify(out));get(out,patient.id).hp=0;
 assert.equal(get(out,a.id).casting.targetType,'self');
 for(let step=0;step<12&&get(out,a.id).casting;step++)out=playerAct(out,'guard',null);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,paid);assert.equal(get(out,patient.id).hp,0);assert.equal(get(out,'partner2').hp,136);assert.ok(get(out,a.id).cooldowns[t.id]>0);
}));
test('same-band medical support rejects other bands before payment; party support never targets enemies',()=>{
 const {s,a,patient,enemy,t}=fixture('regenerative-surge');
 assert.equal(playerAct(s,t.id,patient.id),s);assert.equal(getActionPreview(s,a.id,t.id,patient.id),null);assert.equal(playerAct(s,t.id,enemy.id),s);
});
