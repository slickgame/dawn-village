import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {GENJUTSU_PREREQUISITES} from '../src/genjutsuPrerequisites.js';
import {createCombat,getActionPreview,playerAct} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyIllusionPackage,releaseIllusionGroup} from '../src/advancedGenjutsu.js';
import {illusionStat} from '../src/illusionStats.js';
import {applyCondition,endConditionTurn,meterSpeed,releaseChance,controlSkips} from '../src/combatConditions.js';
import {formationPlanForAction,shiftFormationActor} from '../src/formation.js';
import {getTacticPreview,resolveTacticAction} from '../src/tacticsCombat.js';
const draft=ids=>({...freshCreator(),name:'Genjutsu test',primary:'Genjutsu',secondary:'Ninjutsu',selectedTechniqueIds:ids});
const get=(s,id)=>s.combatants.find(a=>a.id===id);
function fixed(fn,roll=.1){const old=Math.random;let calls=0;Math.random=()=>{calls++;return roll;};try{return {value:fn(),calls};}finally{Math.random=old;}}
function fixture(id){
 const s=createCombat({jonin:finalizeCreator(draft([])),squad:[]}),a=s.combatants.find(a=>a.kind==='jonin');
 a.actions=[creationTechnique(id),...a.actions];
 for(const c of s.combatants){c.hp=c.maxHp=1000;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}
 const enemies=s.combatants.filter(a=>a.side==='enemy');
 s.order=[a.id,...enemies.map(a=>a.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:100])),turns:{}};
 return {s,a,t:creationTechnique(id),e:enemies[0]};
}
test('both A-rank chains and either Dread prerequisite fit creator rules and hydrate actions',()=>{
 for(const ids of [
 ['false-opening','echoing-footsteps','sensory-static','fractured-battlefield'],
 ['false-opening','binding-image','dread-reflection','hollow-victory'],
 ['false-opening','echoing-footsteps','blurred-distance','dread-reflection','hollow-victory']]){
  const j=JSON.parse(JSON.stringify(finalizeCreator(draft(ids))));assert.ok(j.creationPointsSpent<=14);assert.ok(ids.length<=7);
  const a=createCombat({jonin:j,squad:[]}).combatants.find(x=>x.kind==='jonin');
  for(const id of ids)assert.ok(a.actions.some(t=>t.id===id));
 }
 assert.match(techniqueReason(draft([]),creationTechnique('dread-reflection')),/Binding Image or Blurred Distance/);
 const secondary={...draft(['false-opening','binding-image','dread-reflection']),primary:'Ninjutsu',secondary:'Genjutsu'};
 assert.match(techniqueReason(secondary,creationTechnique('hollow-victory')),/primary discipline/);
 for(const t of GENJUTSU_PREREQUISITES){assert.ok(Number.isInteger(t.handSigns));assert.equal(t.basePower,0);assert.ok(t.duration&&t.description&&t.sourceId);}
});
test('six prerequisites make one contest, no HP damage, read-only preview, and miss applies no conditions',()=>{
 for(const t of GENJUTSU_PREREQUISITES){
  const {s,a,e}=fixture(t.id),before=JSON.stringify(s),p=getActionPreview(s,a.id,t.id,e.id);assert.equal(p.maxDamage,0);assert.equal(JSON.stringify(s),before);
  const {value:out,calls}=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(calls,1);assert.equal(get(out,e.id).hp,e.hp);assert.equal(JSON.stringify(s),before);assert.ok(Object.keys(get(out,e.id).conditions).length);
  const miss=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),.999).value;assert.deepEqual(get(miss,e.id).conditions,{});
 }
});
test('False Opening helps only its caster, consumes even on miss, Release and duration clear it',()=>{
 const {s,a,t,e}=fixture('false-opening');Object.assign(e,applyIllusionPackage(e,a,t));
 const attack={id:'opening-test',label:'Test',menu:'Fight',category:'Taijutsu',formula:'taijutsu',targetType:'enemy',basePower:10,accuracyBase:60,cost:0,combatUsable:true};a.actions.push(attack);
 const boosted=getActionPreview(s,a.id,attack.id,e.id).hitChance;
 e.conditions['false-opening'].casterId='someone-else';const unboosted=getActionPreview(s,a.id,attack.id,e.id).hitChance;assert.equal(boosted-unboosted,10);
 e.conditions['false-opening'].casterId=a.id;
 const out=fixed(()=>resolveSingleAction(s,a.id,attack.id,e.id),.999).value;assert.equal(get(out,e.id).conditions['false-opening'],undefined);assert.equal(get(out,e.id).hp,e.hp);
 assert.deepEqual(releaseIllusionGroup(e).target.conditions,{});
 let expired=endConditionTurn(e,e).actor;expired=endConditionTurn(expired,expired).actor;assert.equal(expired.conditions['false-opening'],undefined);
});
test('sensory interference projects Perception without mutating base stats, respects stronger source, saves and releases',()=>{
 const {a,e,t}=fixture('sensory-static'),base=e.stats.Perception,oldSpeed=meterSpeed(e);
 let target=applyIllusionPackage(e,a,t);assert.equal(illusionStat(target,'Perception'),base-15);assert.equal(target.stats.Perception,base);assert.ok(meterSpeed(target)<oldSpeed);
 target=applyIllusionPackage(target,a,creationTechnique('echoing-footsteps'));assert.equal(target.conditions['sensory-noise'].power,15);
 target=JSON.parse(JSON.stringify(target));assert.equal(illusionStat(target,'Perception'),base-15);
 assert.equal(illusionStat(releaseIllusionGroup(target).target,'Perception'),base);
});
test('Blurred Distance lowers only ranged aim and adds voluntary movement recovery, including free shifts',()=>{
 const {s,a,e,t}=fixture('blurred-distance');const action={id:'ranged-test',label:'Test',menu:'Fight',category:'Ninjutsu',formula:'ninjutsu',targetType:'enemy',basePower:10,accuracyBase:80,cost:0,combatUsable:true,tags:['Ranged']};a.actions.push(action);
 const clean=getActionPreview(s,a.id,action.id,e.id).hitChance;
 Object.assign(a,applyIllusionPackage(a,e,t));assert.equal(getActionPreview(s,a.id,action.id,e.id).hitChance,clean-15);
 action.tags=[];const contact=getActionPreview(s,a.id,action.id,e.id).hitChance;assert.equal(contact,clean);
 const shifted=shiftFormationActor(s,a.id,'Mid');assert.equal(shifted.recoveryAdded,20);
 assert.equal(shiftFormationActor(s,a.id,'Mid',{free:true}).recoveryAdded,10);
});
test('Binding Image tiers block movement without skipping attacks/Release; no refresh or immediate rebind after Release',()=>{
 const {s,a,e,t}=fixture('binding-image');
 let weak=applyIllusionPackage(e,a,t,24);assert.equal(weak.conditions.slow.remaining,1);assert.equal(weak.conditions.bind,undefined);
 let bound=applyIllusionPackage(e,a,t,25);assert.equal(controlSkips(bound),false);
 const battle={...s,combatants:s.combatants.map(c=>c.id===e.id?bound:c)};assert.equal(shiftFormationActor(battle,e.id,'Mid').ok,false);
 assert.equal(formationPlanForAction(battle,bound,{targetType:'enemy',formula:'taijutsu'},a).legal,true);
 bound=JSON.parse(JSON.stringify(bound));bound=releaseIllusionGroup(bound).target;assert.equal(bound.conditions.bind,undefined);
 const again=applyIllusionPackage(bound,a,t,80);assert.equal(again.conditions.bind,undefined);assert.equal(again.conditions.slow.remaining,1);
 bound=endConditionTurn(bound,bound).actor;bound=endConditionTurn(bound,bound).actor;assert.ok(applyIllusionPackage(bound,a,t,80).conditions.bind);
});
test('Dread has fearless/resistant counters, repeat resistance, linked Release and a concrete Resolve penalty',()=>{
 const {s,a,e,t}=fixture('dread-reflection'),normal=getActionPreview(s,a.id,t.id,e.id).hitChance;
 e.fearless=true;assert.equal(getActionPreview(s,a.id,t.id,e.id).hitChance,0);let out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),0).value;assert.deepEqual(get(out,e.id).conditions,{});
 e.fearless=false;e.fearResistant=true;assert.ok(getActionPreview(s,a.id,t.id,e.id).hitChance<normal);e.fearResistant=false;
 out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),0).value;const after=get(out,e.id);assert.equal(after.illusionExposure[t.id],1);assert.equal(illusionStat(after,'Resolve'),e.stats.Resolve-10);
 assert.equal(after.externalDelay.points,10);assert.equal(releaseIllusionGroup(after).ids.length,3);
 const released=releaseIllusionGroup(after).target;const noFear={...after,conditions:{...after.conditions}};delete noFear.conditions.dread;assert.ok(releaseChance(a,after)<releaseChance(a,noFear));
 assert.equal(released.conditions.dread,undefined);
});
test('Analyze under interference warns before acting and does not reveal or record a profile',()=>{
 const {s,a,e,t}=fixture('sensory-static');Object.assign(a,applyIllusionPackage(a,e,t));
 assert.match(getTacticPreview(s,null,a.id,'analyze',e.id).effectLabel,/inconclusive/);
 const out=fixed(()=>resolveTacticAction(s,null,'analyze',e.id)).value;
 assert.equal(out.analysis,null);assert.equal(get(out.state,e.id).bingoKnown,undefined);assert.equal(get(out.state,e.id).analyzedBy,undefined);assert.ok(out.state.log.some(x=>x.includes('inconclusive')));
});
test('new Static forces a cast stability check using the existing interruption/refund path',()=>{
 const {s,a,e,t}=fixture('sensory-static');a.actions=a.actions.map(x=>x.id===t.id?{...x,handSigns:0}:x);
 const partner={...structuredClone(a),id:'partner',name:'Partner',actions:a.actions.filter(x=>x.id==='guard')};s.combatants.push(partner);s.order.splice(1,0,partner.id);s.gauge.readyAt[partner.id]=.001;
 e.casting={actionId:'test-cast',label:'Test cast',remainingSteps:10,totalSteps:10,reservedChakra:20,proficiencyScore:0};e.reservedChakra=20;e.chakra=980;
 const out=fixed(()=>playerAct(JSON.parse(JSON.stringify(s)),t.id,e.id),0).value;
 assert.equal(get(out,e.id).casting,null);assert.equal(get(out,e.id).reservedChakra,0);assert.ok(out.log.some(x=>x.includes('interrupted')));
 assert.equal(get(out,e.id).chakra,994);
});
