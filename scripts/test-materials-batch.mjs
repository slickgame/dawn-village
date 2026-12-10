import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../src/combatBase.js';
import * as timeline from '../src/combatTimeline.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {applyCondition,hasCondition,accuracyBonus,endConditionTurn,defenseReduction} from '../src/combatConditions.js';
import {prepareClone,prepareSubstitution} from '../src/academyDefenses.js';
import {recordJoninTechniqueUse,recordStudentTechniqueUse,ensureJoninTechniqueLearning} from '../src/techniqueLearning.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {cureCondition,releasableIllusions,controlSkips} from '../src/combatConditions.js';
import {upgradeCombatRules} from '../src/combatRulesMigration.js';
import {animationBeats} from '../src/combatAnimation.js';
const labels=['Dust Marker','Paper Skitter','Bitterleaf Flick','Call the Opening','Steady Aim','Chakra Padding','Clear Sight','Poison Purge','Kunai Feint','Static Touch','Swaying Floor','Genjutsu Release','Steadying Touch','Nerve Release','Minor Veil','Low Feint','Covering Retreat','Guard Break','Chakra Padding','Low Berm','Guard Recovery','Straight Punch','Driving Strike','Kindling Touch','Ankle Wash','Crosswind Nudge','Prepared Draw','Double Needle','Rallying Signal','Basic Slash','Senbon Throw','Senbon Pin','Water Splash','Static Pulse','Ember Shot','Water Jet','Kunai Throw','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'elements65',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Earth',knownTechniques:labels},squad:generateSquad('elements65')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai','Sword','Senbon'],supplies:{Kunai:4,Senbon:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;s.inventory={'marking-sachet':2,'paper-prop':2,'bitterleaf-packet':2,'herbal-pouch':1};delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target')=>base.getActionPreview(s,actor(s).id,id,targetId);

import {dustMarkApplies,attackAccuracyBonus,calledOpeningApplies,directHitConditions} from '../src/combatConditions.js';
import {prepareFieldMaterial,materialPreparationReason,bitterleafLearners,studyBitterleafFlick} from '../src/fieldMaterials.js';
import {createCombatItemInventory} from '../src/fieldInventory.js';
import {validatePacking,deploymentSupplies,returnedSupplies} from '../src/missionPacking.js';
import {reconcileCarriedSupplies} from '../src/carriedSupplies.js';
import {studyHerbalIrritant} from '../src/naoHerbLearning.js';
function village(){return {day:1,ryo:200,jonin:{name:'Sensei',specialty:'Medical',knownTechniques:['Dust Marker','Paper Skitter']},squad:[{id:'student',name:'Learner',hidden:{attributes:{Control:50},specialtyAptitudes:{'Medical Arts':60}},visible:{techniques:['Straight Punch']},development:{fatigue:0}}],missionContacts:{nao:{helped:true,lastOutcome:'give',encounterRetired:true}},missions:{history:[{engine:'herb-v28',actualRank:'C',finalized:true,resolution:'give',leaves:4,actors:[{id:'student',hp:20},{id:'player-jonin',hp:100}]}]}};}

test('Dust Marker spends a carried sachet, marks a dry hit without damage and expires after two target turns',()=>fixed(()=>{
 const s=fixture(),out=timeline.playerAct(s,'dust-marker','target');assert.equal(target(out).hp,1000);assert.equal(out.inventory['marking-sachet'],1);assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['dust-marker'],2);assert.equal(target(out).conditions['dust-mark'].callerSide,'ally');assert.equal(target(out).conditions['dust-mark'].remaining,2);
 let e=target(out);for(let i=0;i<2;i++)e=endConditionTurn(e,reload(e)).actor;assert.ok(!hasCondition(e,'dust-mark'));
}));
test('Dust mark applies only to allied damaging weapon projectiles and shares the existing ten-point cap',()=>{
 const s=fixture();s.combatants[2]=applyCondition(target(s),'dust-mark','physical',{callerSide:'ally'});
 assert.equal(attackAccuracyBonus(actor(s),target(s),T['Kunai Throw']),10);
 for(const name of ['Straight Punch','Static Pulse','Dust Marker','Paper Skitter','Guard'])assert.equal(attackAccuracyBonus(actor(s),target(s),T[name]),0);
 const a=applyCondition(actor(s),'accuracy-up','support'),e=applyCondition(target(s),'called-opening','teamwork',{callerSide:'ally',callerId:'partner'});assert.equal(attackAccuracyBonus(a,e,T['Kunai Throw']),10);assert.equal(attackAccuracyBonus({...a,side:'enemy',conditions:{}},e,T['Kunai Throw']),0);
 const out=fixed(()=>base.playerAct({...s,combatants:[a,s.combatants[1],e]},'kunai-throw','target'));assert.ok(!hasCondition(target(out),'dust-mark'));assert.ok(!hasCondition(target(out),'called-opening'));
});
test('Water washes off the mark; Wet rejects marking without being consumed and preview agrees',()=>fixed(()=>{
 const s=fixture();s.combatants[2]=applyCondition(target(s),'dust-mark','physical',{callerSide:'ally'});assert.ok(!hasCondition(directHitConditions(target(s),T['Water Splash'],0),'dust-mark'));
 s.combatants[2]=applyCondition(target(s),'wet','water');assert.ok(!hasCondition(target(s),'dust-mark'));assert.equal(preview(s,'dust-marker').debuffChance,0);const out=base.playerAct(s,'dust-marker','target');assert.ok(hasCondition(target(out),'wet'));assert.ok(!hasCondition(target(out),'dust-mark'));assert.equal(out.inventory['marking-sachet'],1);
}));
test('misses and clones spend materials without effects; Substitution cancels only the damaging Bitterleaf hit',()=>{
 for(const [id,key,status] of [['dust-marker','marking-sachet','dust-mark'],['paper-skitter','paper-prop','accuracy-down'],['bitterleaf-flick','bitterleaf-packet','poison']])for(const mode of ['miss','clone','substitute']){const s=fixture();if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));const out=fixed(()=>base.playerAct(s,id,'target'),mode==='miss'?.999:.1);assert.equal(out.inventory[key],1);assert.equal(target(out).hp,1000);if(mode==='substitute'&&id!=='bitterleaf-flick'){assert.ok(hasCondition(target(out),status));assert.ok(target(out).substitutionPrepared);}else assert.ok(!hasCondition(target(out),status),id+':'+mode);}
});
test('an eligible marked projectile consumes the mark on a miss or defensive diversion; other attacks preserve it',()=>{
 for(const mode of ['miss','clone','substitute']){const s=fixture();s.combatants[2]=applyCondition(target(s),'dust-mark','physical',{callerSide:'ally'});if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));const out=fixed(()=>base.playerAct(s,'kunai-throw','target'),mode==='miss'?.999:.1);assert.ok(!hasCondition(target(out),'dust-mark'));}
 const s=fixture();s.combatants[2]=applyCondition(target(s),'dust-mark','physical',{callerSide:'ally'});assert.ok(hasCondition(target(fixed(()=>base.playerAct(s,'straight-punch','target'))),'dust-mark'));
});
test('Paper Skitter requires sight, deals no damage, applies a physical next-attack penalty and preserves broader penalties',()=>fixed(()=>{
 const s=fixture(),out=base.playerAct(s,'paper-skitter','target');assert.equal(target(out).hp,1000);assert.equal(actor(out).chakra,96);assert.equal(out.inventory['paper-prop'],1);assert.equal(target(out).conditions['accuracy-down'].sourceTag,'paper');assert.equal(target(out).conditions['accuracy-down'].consumeOnAttack,true);assert.equal(target(out).conditions['accuracy-down'].remaining,2);assert.equal(target(out).conditions['accuracy-down'].source,'physical');assert.deepEqual(releasableIllusions(target(out)),[]);assert.ok(!hasCondition(cureCondition(target(out),'accuracy-down'),'accuracy-down'));
 target(s).sightAvailable=false;assert.equal(preview(s,'paper-skitter'),null);assert.equal(timeline.playerAct(s,'paper-skitter','target'),s);
 const broad=fixture();broad.combatants[2]=applyCondition(target(broad),'accuracy-down','injury',{turns:3});assert.deepEqual(target(base.playerAct(broad,'paper-skitter','target')).conditions,target(broad).conditions);
}));
test('Paper penalty is consumed by the next attack, and failed effect rolls still spend the prop',()=>{
 const s=fixed(()=>base.playerAct(fixture(),'paper-skitter','target'));const e=target(s);e.side='ally';actor(s).side='enemy';e.actions=[T['Straight Punch']];s.order=[e.id,e.id];s.turnIndex=0;const out=fixed(()=>base.playerAct(s,'straight-punch',actor(s).id),.999);assert.ok(!hasCondition(target(out),'accuracy-down'));
 const fail=fixed(()=>base.playerAct(fixture(),'paper-skitter','target'),.8);assert.equal(fail.inventory['paper-prop'],1);assert.ok(!hasCondition(target(fail),'accuracy-down'));
});
test('Bitterleaf is a quarter-strength setup hit with ordinary four-turn poison and no ammunition cost',()=>fixed(()=>{
 const s=fixture(),out=timeline.playerAct(s,'bitterleaf-flick','target');assert.ok(preview(s,'bitterleaf-flick').maxDamage<preview(s,'kunai-throw').minDamage);assert.equal(out.inventory['bitterleaf-packet'],1);assert.deepEqual(actor(out).supplies,actor(s).supplies);assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['bitterleaf-flick'],3);assert.equal(target(out).conditions.poison.remaining,4);assert.ok(!hasCondition(cureCondition(target(out),'poison'),'poison'));assert.equal(preview(s,'bitterleaf-flick').debuffChance,35);
}));
test('empty materials and invalid targets reject before resources, cooldowns or turns change',()=>{
 for(const [id,key] of [['dust-marker','marking-sachet'],['paper-skitter','paper-prop'],['bitterleaf-flick','bitterleaf-packet']]){const s=fixture();s.inventory[key]=0;assert.equal(timeline.playerAct(s,id,'target'),s);assert.match(base.getAvailableActions(actor(s),s).find(a=>a.id===id).disabledReason,/Requires a carried/);}
});
test('preparation charges actual stock, blocks while assigned, preserves stock and never grants default materials',()=>{
 let r=village();assert.equal(createCombatItemInventory(r)['marking-sachet'],undefined);const old=reload(r);r=prepareFieldMaterial(r,'marking-sachet');r=prepareFieldMaterial(r,'paper-prop');assert.equal(r.ryo,187);assert.equal(r.fieldInventory.items['marking-sachet'],1);assert.equal(r.fieldInventory.items['paper-prop'],1);assert.ok(r.fieldInventory.items['first-aid-kit']>0);assert.deepEqual(r.missions,old.missions);assert.equal(prepareFieldMaterial(r,'bitterleaf-packet'),r);assert.equal(prepareFieldMaterial(r,'unknown'),r);
 for(const change of [r=>r.ryo=0,r=>r.missions.activeMission={status:'accepted'}]){const x=reload(r);change(x);assert.ok(materialPreparationReason(x,'marking-sachet'));assert.equal(prepareFieldMaterial(x,'marking-sachet'),x);}
});
test('Bitterleaf lessons need a real eligible insight and control; four paid distinct days unlock no medical skill or free items',()=>{
 let r=village();const hidden=reload(r.squad[0].hidden);for(let day=1;day<=4;day++){r.day=day;r=studyBitterleafFlick(r,'student');r=reload(r);assert.equal(r.squad[0].development.techniqueProgress['Bitterleaf Flick'],day*25);assert.equal(studyBitterleafFlick(r,'student'),r);assert.equal(studyHerbalIrritant(r,'student'),r);}
 assert.equal(r.ryo,160);assert.equal(r.squad[0].development.fatigue,32);assert.ok(r.squad[0].visible.techniques.includes('Bitterleaf Flick'));assert.ok(r.squad[0].visible.techniques.includes('Straight Punch'));assert.deepEqual(r.squad[0].hidden,hidden);assert.equal(r.fieldInventory,undefined);assert.equal(r.missions.history[0].leaves,4);assert.equal(r.missionContacts.nao.encounterRetired,true);assert.equal(prepareFieldMaterial(r,'bitterleaf-packet').fieldInventory.items['bitterleaf-packet'],1);
 for(const change of [r=>r.squad[0].hidden.attributes.Control=44,r=>r.missions.history[0].actors[0].hp=0,r=>r.missions.history[0].finalized=false,r=>r.ryo=9,r=>r.squad[0].development.fatigue=93,r=>r.missions.activeMission={status:'accepted'}]){const x=village();change(x);assert.equal(studyBitterleafFlick(x,'student'),x);}
});
test('Dust and Paper use gradual four-use milestones for students and Jōnin with no hydration award',()=>{
 for(const [source,label] of [['Steady Aim','Dust Marker'],['Chakra Padding','Paper Skitter']]){let j={knownTechniques:[source]},s=generateSquad('materials72')[0];s.visible.techniques=[source];for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,source,{roll:()=>1}).jonin);s=reload(recordStudentTechniqueUse(s,source,{roll:()=>1}).student);assert.equal(j.knownTechniques.includes(label),i===16);assert.equal(s.visible.techniques.includes(label),i===16);}}
 const j=ensureJoninTechniqueLearning({knownTechniques:['Steady Aim','Chakra Padding']});assert.ok(!j.knownTechniques.includes('Dust Marker'));assert.ok(!j.knownTechniques.includes('Paper Skitter'));
});
test('new materials occupy real pack slots and consumed stock is reconciled on return',()=>{
 const r=village();r.fieldInventory={items:{'marking-sachet':3,'paper-prop':2,'bitterleaf-packet':1}};r.missions.activeMission={packing:{version:1,packs:{'player-jonin':{'marking-sachet':2,'paper-prop':1,'bitterleaf-packet':1}}}};assert.equal(validatePacking(r,[{id:'player-jonin',capacity:8,hp:100}]).ok,true);
 const dep=deploymentSupplies(r,[{id:'player-jonin',capacity:8,hp:100}]);assert.equal(dep.inventory['marking-sachet'],2);const field={...dep,carriedPacks:dep.departurePacks,inventory:{...dep.inventory,'marking-sachet':1,'paper-prop':0,'bitterleaf-packet':0}};const reconciled=reconcileCarriedSupplies(field);assert.equal(reconciled.carriedPacks['player-jonin']['marking-sachet'],1);assert.equal(returnedSupplies(reconciled,reconciled.inventory)['marking-sachet'],2);assert.equal(returnedSupplies(reconciled,reconciled.inventory)['paper-prop'],1);
 r.missions.activeMission.packing.packs['player-jonin']['marking-sachet']=9;assert.equal(validatePacking(r,[{id:'player-jonin',capacity:8,hp:100}]).ok,false);
});

test('Paper cast commits its prop once, persists that payment, and finishes even when shared stock is now empty',()=>fixed(()=>{
 const s=fixture();actor(s).jonin={...actor(s).jonin,handSignSpeed:20};s.inventory['paper-prop']=1;s.order=[actor(s).id,'partner',actor(s).id];
 const started=timeline.playerAct(s,'paper-skitter','target');assert.equal(started.inventory['paper-prop'],0);assert.equal(actor(started).casting.spentMaterial,'paper-prop');assert.equal(actor(started).casting.remainingSteps,1);assert.equal(target(started).hp,1000);
 const reloaded=reload(started),out=timeline.playerAct(reloaded,'guard','partner');assert.equal(out.inventory['paper-prop'],0);assert.ok(out.log.some(l=>l.includes('Paper Skitter finishes casting')));assert.ok(!actor(out).casting);assert.ok(hasCondition(target(out),'accuracy-down'));
}));
test('a failed or invalidated paid Paper cast does not refund or double-charge its prop',()=>fixed(()=>{
 for(const failure of ['execution','sight']){const s=fixture();actor(s).jonin={...actor(s).jonin,handSignSpeed:20};s.inventory['paper-prop']=1;s.order=[actor(s).id,'partner',actor(s).id];let started=reload(timeline.playerAct(s,'paper-skitter','target'));if(failure==='execution')actor(started).casting.proficiencyFailureApplied=true;else target(started).sightAvailable=false;const out=timeline.playerAct(started,'guard','partner');assert.equal(out.inventory['paper-prop'],0);assert.ok(!actor(out).casting);assert.ok(!hasCondition(target(out),'accuracy-down'));}
}));

import * as production from '../src/combat.js';
test('the public game pipeline keeps Dust and Paper at zero damage, including cached Dust weapon bonuses',()=>fixed(()=>{
 for(const id of ['dust-marker','paper-skitter']){const s=fixture(),prepared=production.applyPlaytestCombatFixes(s);assert.equal(production.getActionPreview(prepared,actor(prepared).id,id,'target').maxDamage,0);const out=production.playerAct(prepared,id,'target');assert.equal(target(out).hp,target(prepared).hp);}
 const s=fixture();actor(s).actions=actor(s).actions.map(a=>a.id==='dust-marker'?{...a,basePower:9,_playtestWeaponBalanceV2:true,_joninEarlyBalanceV1:true,description:a.description+' Playtest balance: stale bonus.'}:a);actor(s).cooldowns={'dust-marker':1};const corrected=production.applyPlaytestCombatFixes(s);assert.equal(actor(corrected).actions.find(a=>a.id==='dust-marker').basePower,0);assert.deepEqual(actor(corrected).cooldowns,actor(s).cooldowns);assert.deepEqual(corrected.inventory,s.inventory);assert.deepEqual(corrected.order,s.order);
}));
