import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,endConditionTurn} from '../src/combatConditions.js';
import {deflectionEligible,deflectionChance,resolveDeflection,screenPenalty} from '../src/windDefense.js';
import {validBandTargets} from '../src/bandTargets.js';
const get=(s,id)=>s.combatants.find(a=>a.id===id);
const draft=ids=>({...freshCreator(),name:'Wind defense',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Wind',selectedTechniqueIds:ids});
function rolls(fn,values=[.1]){const old=Math.random;let i=0;Math.random=()=>values[Math.min(i++,values.length-1)];try{return fn();}finally{Math.random=old;}}
function fixture(){
 const s=createCombat({jonin:finalizeCreator(draft(['wind-blade','deflection-current','crosswind-screen'])),squad:[]}),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');
 for(const c of s.combatants){c.hp=c.maxHp=c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}
 const ally={...structuredClone(a),id:'partner',name:'Partner',actions:a.actions.filter(t=>t.id==='guard')};s.combatants.push(ally);s.order=[a.id,ally.id,e.id];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:c.id===ally.id?.001:100])),turns:{}};
 const attack={id:'test-projectile',label:'Test projectile',menu:'Fight',category:'Weapon Arts',formula:'weapon',targetType:'enemy',tags:['Ranged'],basePower:20,accuracyBase:90,cost:0,combatUsable:true};e.actions=[attack];
 return {s,a,e,ally,attack};
}
function arm(actor){return applyCondition(actor,'deflection-current','wind',{band:'Front',strength:80,turns:2});}
test('Wind defense and both alternative Pull chains finalize and hydrate with correct gates',()=>{
 for(const root of ['wind-blade','gust-step']){
  const ids=[root,'deflection-current','crosswind-screen','vacuum-pull'];const j=finalizeCreator(draft(ids));assert.ok(j.creationPointsSpent<=14);const a=createCombat({jonin:JSON.parse(JSON.stringify(j)),squad:[]}).combatants.find(a=>a.kind==='jonin');for(const id of ids)assert.ok(a.actions.some(t=>t.id===id));
 }
 assert.match(techniqueReason(draft([]),creationTechnique('deflection-current')),/Wind Blade or Gust Step/);
 assert.match(techniqueReason(draft([]),creationTechnique('crosswind-screen')),/Deflection Current/);
 assert.match(techniqueReason({...draft(['wind-blade']),affinity:'Fire'},creationTechnique('deflection-current')),/affinity/);
});
test('Deflection prepares only self/same-band ally, spends once, and creates a saved bounded reaction',()=>{
 const {s,a,ally}=fixture();ally.formationBand='Back';assert.equal(getActionPreview(s,a.id,'deflection-current',ally.id),null);assert.equal(playerAct(s,'deflection-current',ally.id),s);ally.formationBand='Front';
 const p=getActionPreview(s,a.id,'deflection-current',ally.id),out=rolls(()=>playerAct(s,'deflection-current',ally.id));const defended=get(out,ally.id);
 assert.equal(a.chakra-get(out,a.id).chakra,p.action.cost);assert.equal(defended.conditions['deflection-current'].remaining,2);assert.equal(get(out,a.id).cooldowns['deflection-current'],1);
 assert.deepEqual(JSON.parse(JSON.stringify(defended.conditions)),defended.conditions);
});
test('reaction has full, partial and failed results; ineligible attacks preserve it',()=>{
 const {a,e,attack}=fixture();const target=arm(a),chance=deflectionChance(e,target,attack);
 assert.equal(resolveDeflection(e,target,attack,0).multiplier,0);assert.equal(resolveDeflection(e,target,attack,(chance-10)/100).multiplier,.5);assert.equal(resolveDeflection(e,target,attack,.999).multiplier,1);
 for(const action of [{...attack,area:true},{...attack,basePower:31},{...attack,tags:['Contact']},{...attack,tags:['Ranged','Heavy']},{...attack,tags:['Ranged','Point Blank']},{...attack,automatic:true}]){assert.equal(deflectionEligible(target,action),false);assert.equal(resolveDeflection(e,target,action,0).target,target);}
 assert.equal(deflectionEligible({...target,formationBand:'Mid'},attack),false);
});
test('full deflection prevents damage/riders and preserves Guard, Barrier and Substitution',()=>{
 const {s,a,e,attack}=fixture();Object.assign(a,arm(a));a.guarding=true;a.substitutionPrepared={mode:'next',expiresAt:10};Object.assign(a,applyCondition(a,'barrier','support',{integrity:50,turns:2}));attack.debuff={baseChance:100,label:'Poison'};
 const before=JSON.stringify(s),p=getActionPreview(s,e.id,attack.id,a.id);assert.equal(p.minDamage,0);assert.match(p.defenseLabel,/Deflection Current/);assert.equal(JSON.stringify(s),before);
 const out=rolls(()=>resolveSingleAction(s,e.id,attack.id,a.id),[0,0]);const target=get(out,a.id);assert.equal(target.hp,1000);assert.equal(target.conditions.poison,undefined);assert.equal(target.conditions['deflection-current'],undefined);assert.equal(target.conditions.barrier.integrity,50);assert.ok(target.guarding);assert.ok(target.substitutionPrepared);assert.equal(JSON.stringify(s),before);
});
test('partial deflection halves the normal packet, failure does not; misses preserve preparation',()=>{
 const {s,a,e,attack}=fixture();const ordinary=rolls(()=>resolveSingleAction(s,e.id,attack.id,a.id),[0,.5]);const fullDamage=1000-get(ordinary,a.id).hp;
 Object.assign(a,arm(a));const chance=deflectionChance(e,a,attack);const partial=rolls(()=>resolveSingleAction(s,e.id,attack.id,a.id),[0,(chance-10)/100,.5]);assert.ok(Math.abs((1000-get(partial,a.id).hp)-fullDamage*.5)<=1);assert.equal(get(partial,a.id).conditions['deflection-current'],undefined);
 const failure=rolls(()=>resolveSingleAction(s,e.id,attack.id,a.id),[0,.999,.5]);assert.equal(1000-get(failure,a.id).hp,fullDamage);
 const miss=rolls(()=>resolveSingleAction(s,e.id,attack.id,a.id),[.999]);assert.ok(get(miss,a.id).conditions['deflection-current']);
});
test('Screen affects eligible weapon projectiles before caps and uses strongest equivalent penalty',()=>{
 const {s,a,e,attack}=fixture();e.stats={...e.stats,Perception:50};a.stats.Agility=50;e.tool=50;attack.accuracyBase=90;
 const baseline=getActionPreview(s,e.id,attack.id,a.id).hitChance;Object.assign(a,applyCondition(a,'crosswind-screen','wind',{power:15,turns:2}));assert.equal(getActionPreview(s,e.id,attack.id,a.id).hitChance,baseline-15);
 Object.assign(e,applyCondition(e,'accuracy-down','physical',{power:20,turns:2}));assert.equal(getActionPreview(s,e.id,attack.id,a.id).hitChance,70);
 attack.accuracyBase=65;assert.equal(getActionPreview(s,e.id,attack.id,a.id).hitChance,60);
 for(const excluded of [{...attack,element:'Wind'},{...attack,tags:['Contact']},{...attack,automatic:true},{...attack,formula:'ninjutsu'}])assert.equal(screenPenalty(a,excluded),0);
});
test('Screen selects conscious allies in one friendly band, not the entire side, and lasts two recipient turns',()=>{
 const {s,a,ally,e}=fixture(),t=creationTechnique('crosswind-screen');ally.formationBand='Back';assert.equal(validBandTargets(s,a,t,[a.id,ally.id]),false);assert.equal(validBandTargets(s,a,t,[e.id]),false);
 a.bandTargetSelections={[t.id]:[ally.id]};const out=rolls(()=>resolveSingleAction(s,a.id,t.id,ally.id));assert.equal(get(out,a.id).conditions['crosswind-screen'],undefined);let target=get(out,ally.id);assert.equal(target.conditions['crosswind-screen'].power,15);
 target=endConditionTurn(target,target).actor;assert.equal(target.conditions['crosswind-screen'].remaining,1);target=endConditionTurn(target,target).actor;assert.equal(target.conditions['crosswind-screen'],undefined);
 let reaction=arm(a);reaction=endConditionTurn(reaction,reaction).actor;reaction=endConditionTurn(reaction,reaction).actor;assert.equal(reaction.conditions['deflection-current'],undefined);
});
test('Screen cast commitment survives save/reload, filters departed targets, and pays once',()=>rolls(()=>{
 const {s,a,ally}=fixture(),t=creationTechnique('crosswind-screen');a.jonin.handSignSpeed=20;a.bandTargetSelections={[t.id]:[a.id,ally.id]};
 let out=playerAct(s,t.id,ally.id);assert.ok(get(out,a.id).casting);const paid=get(out,a.id).chakra;out=JSON.parse(JSON.stringify(out));get(out,ally.id).formationBand='Back';
 for(let i=0;i<10&&get(out,a.id).casting;i++)out=playerAct(out,'guard',null);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,paid);assert.ok(get(out,a.id).conditions['crosswind-screen']);assert.equal(get(out,ally.id).conditions['crosswind-screen'],undefined);
}));
