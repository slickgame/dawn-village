import test from 'node:test';
import assert from 'node:assert/strict';
import {DISCIPLINE_EXPANSION} from '../src/disciplineExpansion.js';
import {freshCreator,finalizeCreator,techniqueReason,creationTechnique} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview,getAvailableActions} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,endConditionTurn,directHitConditions} from '../src/combatConditions.js';
import {castProfileForAction,handSignCountForAction} from '../src/handSignTimeline.js';
import {startingDisciplines} from '../src/startingDisciplines.js';
const live=DISCIPLINE_EXPANSION.filter(t=>t.combatUsable&&!t.hitCount&&!t.bandTargets&&!t.runtimeReady);
const withRoll=(roll,fn)=>{const old=Math.random;Math.random=()=>roll;try{return fn();}finally{Math.random=old;}};
function fixture(t){
 const draft={...freshCreator(),name:'Expansion test',primary:t.category,secondary:t.category==='Taijutsu'?'Ninjutsu':'Taijutsu',affinity:t.element||'Fire',selectedTechniqueIds:[...(t.requires?[t.requires]:[]),t.id]};
 const jonin=JSON.parse(JSON.stringify(finalizeCreator(draft)));
 const state=createCombat({jonin,squad:[]});
 const actor=state.combatants.find(a=>a.kind==='jonin'),target=state.combatants.find(a=>a.side==='enemy');
 target.hp=target.maxHp=1000;target.formationBand='Front';actor.formationBand='Front';
 state.order=[actor.id,...state.combatants.filter(a=>a.id!==actor.id).map(a=>a.id)];state.turnIndex=0;
 state.gauge={clock:0,readyAt:Object.fromEntries(state.combatants.map(a=>[a.id,a.id===actor.id?0:100])),turns:{}};
 return {draft,state,actor,target};
}
test('all 11 paid attacks survive creator/save/combat hydration and preserve authored signs/costs',()=>{
 assert.equal(live.length,11);
 for(const t of live){
  const {state,actor,target,draft}=fixture(t);
  assert.deepEqual(actor.disciplines,startingDisciplines(draft));
  assert.ok(actor.actions.some(a=>a.id===t.id),t.label);
  assert.equal(handSignCountForAction(actor.actions.find(a=>a.id===t.id)),t.handSigns);
  const preview=getActionPreview(state,actor.id,t.id,target.id);assert.ok(preview.maxDamage>0,t.label);
  const out=withRoll(.5,()=>resolveSingleAction(state,actor.id,t.id,target.id));
  const after=out.combatants.find(a=>a.id===actor.id),hit=out.combatants.find(a=>a.id===target.id);
  assert.equal(actor.chakra-after.chakra,preview.action.cost,t.label);
  assert.ok(hit.hp<target.hp,t.label);assert.equal(out.turnIndex,state.turnIndex+1);
  if(t.element!=='Water')assert.equal(Object.keys(hit.conditions||{}).length,0,t.label);
 }
});
test('A rank requires primary, correct affinity, and predecessor; switching training invalidates choices',()=>{
 for(const t of live.filter(t=>t.rank==='A')){
  const {draft}=fixture(t);assert.equal(techniqueReason(draft,t),'');
  assert.match(techniqueReason({...draft,primary:draft.secondary,secondary:draft.primary},t),/primary/i);
  assert.match(techniqueReason({...draft,selectedTechniqueIds:[t.id]},t),/Requires/);
  if(t.element)assert.match(techniqueReason({...draft,affinity:'Wind'},t),/affinity/);
 }
 const b=creationTechnique('focused-chakra-lance');
 assert.equal(techniqueReason({...freshCreator(),primary:'Taijutsu',secondary:'Ninjutsu'},b),'');
 assert.ok(techniqueReason({...freshCreator(),primary:'Taijutsu',secondary:'Genjutsu',specialty:'Generalist'},b));
 for(const t of DISCIPLINE_EXPANSION.filter(t=>!t.combatUsable))assert.match(techniqueReason(freshCreator(),t),/Pending|predecessor gameplay/);
});
test('Water riders require HP damage: shields, misses, clones and Substitution block Wet',()=>{
 const t=creationTechnique('pressure-jet');
 for(const mode of ['barrier','miss','clone','substitution']){
  const {state,actor,target}=fixture(t);
  if(mode==='barrier')Object.assign(target,applyCondition(target,'barrier','support',{integrity:9999,turns:2}));
  if(mode==='clone')target.cloneDecoy={expiresAt:10};
  if(mode==='substitution')target.substitutionPrepared={mode:'next',expiresAt:10};
  const out=withRoll(mode==='miss'?.999:mode==='clone'?.1:.5,()=>resolveSingleAction(state,actor.id,t.id,target.id));
  const hit=out.combatants.find(a=>a.id===target.id);
  assert.equal(hit.hp,target.hp,mode);assert.equal(hit.conditions?.wet,undefined,mode);
  assert.ok(out.combatants.find(a=>a.id===actor.id).chakra<actor.chakra,mode);
 }
});
test('Water applies exactly two own turns, puts out Burn and never shortens existing Wet',()=>{
 const t=creationTechnique('deepwater-lance');const {state,actor,target}=fixture(t);
 Object.assign(target,applyCondition(target,'burn','chakra'));
 const out=withRoll(.5,()=>resolveSingleAction(state,actor.id,t.id,target.id));
 let hit=out.combatants.find(a=>a.id===target.id);
 assert.equal(hit.conditions.wet.remaining,2);assert.equal(hit.conditions.burn,undefined);
 hit=JSON.parse(JSON.stringify(hit));hit=endConditionTurn(hit,hit).actor;assert.equal(hit.conditions.wet.remaining,1);
 hit=endConditionTurn(hit,hit).actor;assert.equal(hit.conditions.wet,undefined);
 const wet=applyCondition(target,'wet','water',{turns:3});assert.equal(directHitConditions(wet,t,1).conditions.wet.remaining,3);
});
test('paid casts reserve once, survive a checkpoint and immediate Taijutsu starts its cooldown',()=>{
 const t=creationTechnique('concentrated-chakra-cannon');const {state,actor,target}=fixture(t);
 actor.jonin.handSignSpeed=20;
 const ally={...structuredClone(actor),id:'waiting-ally',name:'Waiting ally',kind:'genin',actions:[],sourceStudent:{}};
 state.combatants.push(ally);state.order.splice(1,0,ally.id);state.gauge.readyAt[ally.id]=.01;
 assert.ok(castProfileForAction(actor,actor.actions.find(a=>a.id===t.id)).delaySteps>0);
 const out=withRoll(.5,()=>playerAct(state,t.id,target.id));
 const saved=JSON.parse(JSON.stringify(out)),after=saved.combatants.find(a=>a.id===actor.id);
 assert.ok(after.casting,'long cast remains pending');assert.equal(after.casting.actionId,t.id);
 assert.ok(after.chakra<actor.chakra);assert.equal(saved.combatants.find(a=>a.id===target.id).hp,target.hp);
 const melee=fixture(creationTechnique('crushing-advance'));
 const struck=withRoll(.5,()=>playerAct(melee.state,'crushing-advance',melee.target.id));
 const ninja=struck.combatants.find(a=>a.id===melee.actor.id);
 assert.ok(ninja.cooldowns['crushing-advance']>0);assert.ok(getAvailableActions(ninja,struck).find(a=>a.id==='crushing-advance').disabled);
});
