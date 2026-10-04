import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creatorErrors} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,endConditionTurn,meterSpeed} from '../src/combatConditions.js';
import {medicalExtractionPlan,painSuppressionDamage} from '../src/medicalSupport.js';
const ids=['restorative-palm','triage-pulse','field-extraction','pain-suppression'];
function fixture(){
 const jonin=finalizeCreator({...freshCreator(),name:'Medic',specialty:'Medical Arts',selectedTechniqueIds:ids});
 const state=createCombat({jonin,squad:[]}),medic=state.combatants.find(a=>a.kind==='jonin');
 medic.formationBand='Front';medic.hp=100;
 const patient={...structuredClone(medic),id:'patient',name:'Patient',kind:'genin',actions:[],hp:100,maxHp:300};
 const ko={...structuredClone(patient),id:'ko',name:'KO',hp:0};
 const back={...structuredClone(patient),id:'back',name:'Back',formationBand:'Back'};
 state.combatants.push(patient,ko,back);state.order=[medic.id,...state.combatants.filter(a=>a.id!==medic.id&&a.hp>0).map(a=>a.id)];state.turnIndex=0;
 state.gauge={clock:0,readyAt:Object.fromEntries(state.combatants.filter(a=>a.hp>0).map(a=>[a.id,100/meterSpeed(a)])),turns:{}};
 return {state,medic,patient,ko,back};
}
test('three new Medical picks finalize as real actions with a Triage prerequisite',()=>{
 const {state,medic}=fixture();for(const id of ids)assert.ok(medic.actions.some(a=>a.id===id));
 const j={...freshCreator(),name:'Medic',specialty:'Medical Arts',selectedTechniqueIds:['triage-pulse']};assert.match(creatorErrors(j)[0].message,/Restorative Palm/);
 assert.equal(JSON.parse(JSON.stringify(state)).combatants[0].id,state.combatants[0].id);
});
test('Triage heals only the selected allied band, applies self penalty and never revives',()=>{
 const {state,medic,patient,ko,back}=fixture();const out=resolveSingleAction(state,medic.id,'triage-pulse',patient.id);const hp=id=>out.combatants.find(a=>a.id===id).hp;
 assert.equal(hp(medic.id),112);assert.equal(hp(patient.id),116);assert.equal(hp(ko.id),0);assert.equal(hp(back.id),100);
 assert.equal(getActionPreview(state,medic.id,'triage-pulse',ko.id),null);
});
test('Field Extraction moves both actors free of extra recovery, including a KO patient',()=>{
 const {state,medic,ko}=fixture();const out=resolveSingleAction(state,medic.id,'field-extraction',ko.id);
 for(const id of [medic.id,ko.id]){const a=out.combatants.find(x=>x.id===id);assert.equal(a.formationBand,'Mid');assert.equal(a.pendingFormationRecovery||0,0);}
 const patient=out.combatants.find(a=>a.id===ko.id);assert.equal(patient.hp,0);assert.equal(patient.emergencyStabilizationUsed,undefined);
 assert.equal(out.turnIndex,state.turnIndex+1);
});
test('extraction rejects Back, other bands, self, blocked boundary, restraint and movement limit',()=>{
 const {state,medic,patient,back}=fixture();assert.equal(medicalExtractionPlan(medic,back,state),null);assert.equal(medicalExtractionPlan(medic,medic,state),null);
 assert.equal(medicalExtractionPlan({...medic,formationBand:'Back'},back,state),null);
 assert.equal(medicalExtractionPlan(medic,{...patient,formationMovementBlocked:true},state),null);
 assert.equal(medicalExtractionPlan({...medic,formationShiftBandsThisTurn:2},patient,state),null);
 state.formationBlockedBoundaries=[{side:'ally',from:'Front',to:'Mid'}];assert.equal(getActionPreview(state,medic.id,'field-extraction',patient.id),null);assert.equal(playerAct(state,'field-extraction',patient.id),state);
});
test('Pain Suppression applies, persists, reduces exactly two direct hits and expires after two turns',()=>{
 const {state,medic,patient}=fixture();const out=resolveSingleAction(state,medic.id,'pain-suppression',patient.id);const p=JSON.parse(JSON.stringify(out.combatants.find(a=>a.id===patient.id)));
 assert.equal(painSuppressionDamage(p,100),85);assert.equal(p.conditions['pain-suppression'].hits,2);
 assert.equal(painSuppressionDamage(p,0,{consume:true}),0);assert.equal(p.conditions['pain-suppression'].hits,2);
 assert.equal(painSuppressionDamage(p,100,{consume:true}),85);assert.equal(painSuppressionDamage(p,100,{consume:true}),85);assert.equal(painSuppressionDamage(p,100,{consume:true}),100);
 let timed=out.combatants.find(a=>a.id===patient.id);timed=endConditionTurn(timed,timed).actor;assert.ok(timed.conditions['pain-suppression']);timed=endConditionTurn(timed,timed).actor;assert.equal(timed.conditions['pain-suppression'],undefined);
});
test('player action path extracts KO without returning the patient to the turn order',()=>{
 const {state,medic,ko}=fixture();const original=Math.random;Math.random=()=>.5;let out;
 try{out=playerAct(state,'field-extraction',ko.id);}finally{Math.random=original;}
 const patient=out.combatants.find(a=>a.id===ko.id);assert.equal(patient.hp,0);assert.equal(patient.formationBand,'Mid');assert.ok(!out.order.includes(ko.id));assert.ok(out.combatants.find(a=>a.id===medic.id).cooldowns['field-extraction']>0);
});
test('damage resolver and preview apply protection after existing mitigation without consuming previews',()=>{
 const {state,medic,patient}=fixture();patient.side='enemy';patient.conditions={};const attack='straight-punch';
 const original=Math.random;Math.random=()=>.5;
 try{
  const plain=resolveSingleAction(state,medic.id,attack,patient.id);const unguarded=patient.hp-plain.combatants.find(a=>a.id===patient.id).hp;
  Object.assign(patient,applyCondition(patient,'pain-suppression','support',{turns:2,hits:2}));
  const preview=getActionPreview(state,medic.id,attack,patient.id);assert.ok(preview);assert.equal(patient.conditions['pain-suppression'].hits,2);
  const protectedState=resolveSingleAction(state,medic.id,attack,patient.id),p=protectedState.combatants.find(a=>a.id===patient.id);
  assert.equal(patient.hp-p.hp,Math.round(unguarded*.85));assert.equal(p.conditions['pain-suppression'].hits,1);
 }finally{Math.random=original;}
});
