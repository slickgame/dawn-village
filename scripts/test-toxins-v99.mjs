import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {createCombat,playerAct,advanceEnemies} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,endConditionTurn,meterSpeed,damageFactor} from '../src/combatConditions.js';
import {accuracyPenalty} from '../src/beginnerGenjutsu.js';
import {toxinCarriers,poisonSuppressed,toxinRiderPower} from '../src/toxinState.js';
import {prepareCoating,deliverCoating,assessToxin,antitoxinTreatment} from '../src/toxinCombat.js';
import {chooseBandTargets} from '../src/bandTargets.js';
import {deploymentSupplies,returnedSupplies} from '../src/missionPacking.js';
import {prepareFieldMaterial} from '../src/fieldMaterials.js';
const ids=['venom-coating','toxin-assessment','numbing-coating','irritant-coating','debilitating-coating','toxin-suppression','concentrated-venom','broad-antitoxin-treatment'];
const get=(s,id)=>s.combatants.find(a=>a.id===id);
const fixed=(f,r=.1)=>{const old=Math.random;Math.random=()=>r;try{return f();}finally{Math.random=old;}};
function fixture(id='venom-coating'){
 const chain=[];let t=creationTechnique(id);while(t.requires){chain.unshift(t.requires);t=creationTechnique(t.requires);}
 const draft={...freshCreator(),name:'Medic',specialty:'Medical Arts',primary:'Taijutsu',secondary:'Ninjutsu',selectedTechniqueIds:[...chain,id]};
 const j=finalizeCreator(draft);const s=createCombat({jonin:j,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');
 for(const c of s.combatants){c.hp=400;c.maxHp=500;c.chakra=c.maxChakra=1000;c.conditions={};c.conditionTurn=0;c.formationBand='Front';}
 const b={...structuredClone(a),id:'patient',name:'Patient',kind:'genin'};s.combatants.push(b);
 s.inventory={'basic-toxin-dose':5,'refined-toxin-dose':5,antidote:3};
 s.order=[a.id,b.id,...s.combatants.filter(c=>c.side==='enemy').map(c=>c.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:100])),turns:{}};
 return {s,a,b,e,j,t:creationTechnique(id),draft};
}
test('all eight authored toxin choices have legal prerequisite builds and playable actions',()=>{
 for(const id of ids){const {a,draft,t}=fixture(id);assert.equal(techniqueReason(draft,t),'',id);assert.ok(a.actions.some(x=>x.id===id),id);assert.ok(t.sourceId.startsWith('PLN-MED-07'));}
 assert.match(techniqueReason({...freshCreator(),specialty:'Generalist'},creationTechnique('venom-coating')),/Medical/);
});
test('materials require learning and ryō; prepare adds stock, never grants free battle refills',()=>{
 const {j}=fixture();const run={jonin:j,squad:[],ryo:30,fieldInventory:{items:{}}};
 const next=prepareFieldMaterial(run,'basic-toxin-dose');assert.equal(next.ryo,15);assert.equal(next.fieldInventory.items['basic-toxin-dose'],1);assert.equal(run.ryo,30);
 assert.equal(prepareFieldMaterial({...run,ryo:0},'basic-toxin-dose').ryo,0);
 assert.equal(createCombat({jonin:j,squad:[]}).inventory['basic-toxin-dose'],undefined);
});
test('coating consumes exactly one dose, then next compatible attempt including a miss; last projectile works',()=>{
 for(const mode of ['hit','miss','barrier','clone','substitution']){
  const {s,a,e}=fixture();a.supplies.Kunai=1;
  let out=resolveSingleAction(s,a.id,'venom-coating',a.id);assert.equal(out.inventory['basic-toxin-dose'],4);assert.equal(get(out,a.id).toxinCoating.carrier,'Kunai');
  if(mode==='barrier')Object.assign(get(out,e.id),applyCondition(e,'barrier','support',{integrity:9999}));
  if(mode==='clone')get(out,e.id).cloneDecoy={expiresAt:3};
  if(mode==='substitution')get(out,e.id).substitutionPrepared={mode:'next',expiresAt:3};
  out=fixed(()=>resolveSingleAction(out,a.id,'kunai-throw',e.id),mode==='miss'?.999:.1);
  assert.equal(get(out,a.id).toxinCoating,null);assert.equal(get(out,a.id).supplies.Kunai,0);assert.equal(out.inventory['basic-toxin-dose'],4);
  if(mode==='hit')assert.equal(get(out,e.id).conditions.poison?.tier,1);
  if(['miss','barrier','clone','substitution'].includes(mode))assert.equal(get(out,e.id).conditions.poison,undefined);
 }
});
test('coatings expire after two subsequent carrier turns and nonweapon attacks preserve them',()=>{
 const {s,a,e,t}=fixture();Object.assign(a,prepareCoating(a,t));
 const out=fixed(()=>resolveSingleAction(s,a.id,'straight-punch',e.id));assert.ok(get(out,a.id).toxinCoating);
 let x=endConditionTurn(a,a).actor;assert.equal(x.toxinCoating.remaining,2);x=endConditionTurn(x,x).actor;assert.equal(x.toxinCoating.remaining,1);x=endConditionTurn(x,x).actor;assert.equal(x.toxinCoating,null);
});
test('all coating tiers have one medical contest, fixed ticks and source-linked exact riders',()=>{
 for(const id of ['venom-coating','numbing-coating','irritant-coating','debilitating-coating','concentrated-venom']){
  const {a,e,t}=fixture(id);let x=deliverCoating(e,a,t.toxin,0);assert.equal(x.conditions.poison.tickDamage,t.toxin.damage);
  if(t.toxin.rider){assert.equal(toxinRiderPower(x,t.toxin.rider.id),t.toxin.rider.power);if(t.toxin.rider.id==='slow')assert.equal(meterSpeed(x),meterSpeed(e)*.9);if(t.toxin.rider.id==='accuracy-down')assert.equal(accuracyPenalty(x,a,{targetType:'enemy'}),10);if(t.toxin.rider.id==='damage-down')assert.equal(damageFactor(x,{formula:'ninjutsu'}),.9);}
  for(let turn=0;turn<3;turn++){x=endConditionTurn(x,x).actor;assert.equal(x.hp,400-t.toxin.damage*(turn+1));}
  assert.equal(x.conditions.poison,undefined);assert.equal(deliverCoating(e,a,t.toxin,.999),e);
 }
});
test('suppression pauses only existing poison and its linked riders, resumes unchanged, and cannot refresh',()=>{
 const {s,a,b}=fixture('toxin-suppression');Object.assign(b,deliverCoating(b,a,creationTechnique('numbing-coating').toxin,0));Object.assign(b,applyCondition(b,'slow','illusion',{power:.2,turns:4}));
 let out=resolveSingleAction(s,a.id,'toxin-suppression',b.id),x=get(out,b.id);assert.ok(poisonSuppressed(x));assert.equal(toxinRiderPower(x,'slow'),0);assert.equal(meterSpeed(x),meterSpeed({...x,conditions:{}})*.8);
 assert.equal(resolveSingleAction(out,a.id,'toxin-suppression',b.id),out);
 x=JSON.parse(JSON.stringify(x));for(let n=0;n<2;n++){x=endConditionTurn(x,x).actor;assert.equal(x.hp,400);assert.equal(x.conditions.poison.remaining,3);assert.equal(x.conditions.poison.rider.remaining,2);}
 assert.equal(poisonSuppressed(x),false);x=endConditionTurn(x,x).actor;assert.equal(x.hp,397);assert.equal(x.conditions.poison.remaining,2);
 const suppressedStrong=applyCondition(deliverCoating(b,a,creationTechnique('concentrated-venom').toxin,0),'toxin-suppression','medical',{turns:2,poisonRevision:b.conditionRevision+1});
 const freshWeak=deliverCoating(suppressedStrong,a,creationTechnique('venom-coating').toxin,0);assert.equal(poisonSuppressed(freshWeak),false);assert.equal(freshWeak.conditions.poison.tier,1);
 let newer=deliverCoating(get(out,b.id),a,creationTechnique('concentrated-venom').toxin,0);assert.equal(poisonSuppressed(newer),false);newer=endConditionTurn(newer,newer).actor;assert.equal(newer.hp,393);
});
test('assessment is visible-unit information only and remains an immutable squad snapshot',()=>{
 const {s,a,e}=fixture('toxin-assessment');Object.assign(e,deliverCoating(e,a,creationTechnique('irritant-coating').toxin,0));
 let out=resolveSingleAction(s,a.id,'toxin-assessment',e.id);const observed=get(out,e.id);assert.equal(observed.hp,400);assert.equal(observed.toxinAssessments.ally.remainingTicks,3);
 const ticked=endConditionTurn(observed,observed).actor;assert.equal(ticked.toxinAssessments.ally.remainingTicks,3);assert.equal(ticked.conditions.poison.remaining,2);
 e.hidden=true;assert.equal(resolveSingleAction(s,a.id,'toxin-assessment',e.id),s);
 const friend=resolveSingleAction(s,a.id,'toxin-assessment',a.id);assert.equal(get(friend,a.id).toxinAssessments.ally.remainingTicks,0);
});
test('Antitoxin cures linked riders, preserves unrelated debuffs and cannot block resistant toxins',()=>{
 const {a,e}=fixture();let x=deliverCoating(e,a,creationTechnique('irritant-coating').toxin,0);x=applyCondition(x,'accuracy-down','illusion',{power:15,turns:3});x=antitoxinTreatment(x);
 assert.equal(x.conditions.poison,undefined);assert.ok(x.conditions['accuracy-down']);assert.equal(deliverCoating(x,a,creationTechnique('concentrated-venom').toxin,0),x);
 const resistant=applyCondition(x,'poison','bespoke',{antidoteResistant:true,tickDamage:9,turns:3});assert.equal(antitoxinTreatment(resistant).conditions.poison.tickDamage,9);
});
test('Broad Treatment validates all supplies before casting, reserves one per selected ally and survives reload',()=>{
 const {s,a,b,e,t}=fixture('broad-antitoxin-treatment');Object.assign(a,deliverCoating(a,a,creationTechnique('venom-coating').toxin,0));Object.assign(b,deliverCoating(b,a,creationTechnique('numbing-coating').toxin,0));
 a.jonin.handSignSpeed=20;b.actions=[{id:'guard',label:'Guard',category:'Special',targetType:'self',effect:'guard',cost:0,combatUsable:true}];s.gauge.readyAt[b.id]=.01;
 const partner={...structuredClone(b),id:'partner2'};s.combatants.push(partner);s.order.splice(2,0,partner.id);s.gauge.readyAt[partner.id]=.02;
 let selected=chooseBandTargets(s,a.id,t,[a.id,b.id]);selected.inventory.antidote=1;
 assert.equal(fixed(()=>playerAct(selected,t.id,a.id),.5),selected);
 selected.inventory.antidote=3;let out=fixed(()=>playerAct(selected,t.id,a.id),.5);assert.equal(out.inventory.antidote,1);assert.ok(get(out,a.id).casting);
 out=JSON.parse(JSON.stringify(out));get(out,b.id).hp=0;
 for(let i=0;i<30&&get(out,a.id).casting;i++)out=fixed(()=>playerAct(out,'guard',null),.5);
 assert.equal(get(out,a.id).casting,null);assert.ok(get(out,a.id).conditions.antitoxin);assert.equal(get(out,a.id).conditions.poison,undefined);assert.equal(out.inventory.antidote,1);assert.equal(get(out,b.id).conditions.antitoxin,undefined);assert.equal(get(out,e.id).conditions.antitoxin,undefined);
});

test('mission packing deploys only allocated doses and returns unused supplies without duplication',()=>{
 const {j}=fixture();const run={jonin:j,squad:[],fieldInventory:{items:{'basic-toxin-dose':4,'refined-toxin-dose':2,antidote:3}},missions:{activeMission:{packing:{version:1,packs:{'player-jonin':{'basic-toxin-dose':2,antidote:1}}}}}};
 const result=deploymentSupplies(run,[{id:'player-jonin',hp:100,capacity:10}],{});assert.ok(result.ok);assert.equal(result.inventory['basic-toxin-dose'],2);assert.equal(result.inventory['refined-toxin-dose'],0);
 const returned=returnedSupplies(result,{...result.inventory,'basic-toxin-dose':1,antidote:0});assert.equal(returned['basic-toxin-dose'],3);assert.equal(returned.antidote,2);assert.equal(returned['refined-toxin-dose'],2);
});
test('a coating is reserved at delayed weapon commitment and survives JSON without a second coating charge',()=>{
 const {s,a,b,e,t}=fixture();a.jonin.handSignSpeed=20;Object.assign(a,prepareCoating(a,t));
 const attack={...a.actions.find(x=>x.id==='kunai-throw'),id:'delayed-kunai-test',label:'Delayed Kunai Test',handSigns:10,cost:12};a.actions.push(attack);
 b.actions=[{id:'guard',label:'Guard',category:'Special',targetType:'self',effect:'guard',cost:0,combatUsable:true}];s.gauge.readyAt[b.id]=.01;
 let out=fixed(()=>playerAct(s,attack.id,e.id),.5);assert.ok(get(out,a.id).casting);assert.equal(get(out,a.id).toxinCoating,null);assert.equal(get(out,a.id).casting.rolledAction.toxinDelivery.tier,1);
 out=JSON.parse(JSON.stringify(out));for(let n=0;n<20&&get(out,a.id).casting;n++)out=fixed(()=>playerAct(out,'guard',null),.1);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,e.id).conditions.poison?.tier,1);assert.equal(out.inventory['basic-toxin-dose'],5);
});
