import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../src/combatBase.js';
import * as timeline from '../src/combatTimeline.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {applyCondition,hasCondition,damageFactor,endConditionTurn} from '../src/combatConditions.js';
import {recordJoninTechniqueUse,recordStudentTechniqueUse,ensureJoninTechniqueLearning} from '../src/techniqueLearning.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {applyCombatGrowth} from '../src/combatGrowth.js';
const reload=x=>JSON.parse(JSON.stringify(x));
const known=['Straight Punch','Driving Strike','Sweeping Kick','Wrist Tap','Staff Strike','Braced Thrust','Water Splash','Guard'];
const run=()=>ensureIntegratedRun({seed:'physical64',day:1,jonin:{name:'Sensei',primary:'Taijutsu',knownTechniques:known},squad:generateSquad('physical64')});
function fixture(){const s=base.createCombat(run()),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,equipment:['Staff'],actions:known.map(k=>T[k]),training:{},conditions:{},stats:{...a.stats,Strength:50,Perception:50},disciplines:{...a.disciplines,Taijutsu:50},coreTrait:'Calm'},{...e,id:'target',hp:1000,maxHp:1000,stats:{...e.stats,Agility:50},training:{},conditions:{}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
function fixed(fn,value=.1){const old=Math.random;Math.random=()=>value;try{return fn();}finally{Math.random=old;}}
const preview=(s,id)=>base.getActionPreview(s,s.combatants[0].id,id,'target');
test('Pursuing Step learns at four new milestones for both ranks without retroactive credit or new command',()=>{
 let j={knownTechniques:['Driving Strike'],techniqueUsage:{'Driving Strike':200},inventory:{key:1}};
 assert.equal(ensureJoninTechniqueLearning(j).physicalRefinements,undefined);
 let student=generateSquad('refine64')[0];student.visible.techniques=['Driving Strike'];
 for(let i=1;i<=16;i++){const r=recordJoninTechniqueUse(j,'Driving Strike',{roll:()=>1});j=reload(r.jonin);student=reload(recordStudentTechniqueUse(student,'Driving Strike',{roll:()=>1}).student);assert.equal(j.physicalRefinements['pursuing-step'].progress,Math.floor(i/4)*25);assert.equal(student.development.physicalRefinements['pursuing-step'].progress,Math.floor(i/4)*25);assert.equal(r.discoveries.filter(d=>d.refinement).length,i%4===0?1:0);}
 assert.deepEqual(j.knownTechniques,['Driving Strike']);assert.equal(j.techniqueUsage['Driving Strike'],216);assert.deepEqual(j.inventory,{key:1});assert.equal(recordJoninTechniqueUse(j,'Driving Strike').discoveries.length,0);
 assert.equal(recordJoninTechniqueUse({knownTechniques:['Straight Punch']},'Driving Strike').jonin.physicalRefinements,undefined);
});
test('completed report settlement awards refinement once and reload preserves it',()=>{
 const r=run(),report={id:'physical64-report',completed:true,winner:'ally',rounds:2,techniqueUses:Array.from({length:4},()=>({actorKind:'jonin',actorId:'player-jonin',actorName:'Sensei',actualLabel:'Driving Strike'}))};
 assert.equal(applyCombatGrowth(r,{...report,completed:false}).applied,false);
 const first=applyCombatGrowth(r,report);assert.equal(first.run.jonin.physicalRefinements['pursuing-step'].progress,25);const again=applyCombatGrowth(reload(first.run),report);assert.equal(again.duplicate,true);assert.deepEqual(again.run.jonin.physicalRefinements,first.run.jonin.physicalRefinements);
});
test('Pursuit affects only learned Driving Strike on eligible targets, once, capped and preview/resolver matched',()=>{
 for(const conditions of [[],['slow'],['off-balance'],['slow','off-balance']])for(const learned of [false,true]){
  const s=fixture();s.combatants[0].jonin={...s.combatants[0].jonin,physicalRefinements:{'pursuing-step':{uses:learned?16:12,progress:learned?100:75}}};for(const c of conditions)s.combatants[1]=applyCondition(s.combatants[1],c);
  const p=preview(s,'driving-strike');assert.equal(p.hitChance,learned&&conditions.length?99:90);assert.equal(preview(s,'straight-punch').hitChance,96);
  const out=fixed(()=>base.playerAct(reload(s),'driving-strike','target'),.95);assert.equal(out.combatants[1].hp<1000,!!(learned&&conditions.length));assert.equal(out.combatants[0].chakra,100);
 }
});
test('Wrist Tap is a genuinely light hit and applies scoped next-physical-attack penalty',()=>fixed(()=>{
 const s=fixture(),p=preview(s,'wrist-tap'),punch=preview(s,'straight-punch');assert.ok(p.maxDamage<punch.minDamage);
 const out=base.playerAct(s,'wrist-tap','target'),t=out.combatants[1];assert.ok(t.hp<1000);assert.equal(t.conditions['damage-down'].physicalOnly,true);assert.equal(t.conditions['damage-down'].consumeOnAttack,true);assert.equal(damageFactor(t,T['Straight Punch']),.85);assert.equal(damageFactor(t,T['Water Splash']),1);assert.deepEqual(reload(t).conditions,t.conditions);
}));
test('Wrist penalty spends on physical hits or misses, bypasses ninjutsu and expires through ordinary turns',()=>{
 for(const roll of [.1,.999]){const s=fixture();s.combatants[0]=applyCondition(s.combatants[0],'damage-down','physical',{physicalOnly:true,consumeOnAttack:true});const out=fixed(()=>base.playerAct(s,'straight-punch','target'),roll);assert.ok(!hasCondition(out.combatants[0],'damage-down'));}
 const s=fixture();s.combatants[0]=applyCondition(s.combatants[0],'damage-down','physical',{physicalOnly:true,consumeOnAttack:true});const out=fixed(()=>base.playerAct(s,'water-splash','target'));assert.ok(hasCondition(out.combatants[0],'damage-down'));
 let a=s.combatants[0];a=endConditionTurn(a,reload(a)).actor;a=endConditionTurn(a,reload(a)).actor;assert.ok(!hasCondition(a,'damage-down'));
 const broad=applyCondition({},'damage-down');assert.equal(applyCondition(broad,'damage-down','physical',{physicalOnly:true,consumeOnAttack:true}),broad);
});
test('Braced Thrust shares staff damage, spends only ordinary Guard on hit or miss and preview matches',()=>{
 for(const guardSource of [null,'guard','protect','flowing-guard'])for(const roll of [.1,.999]){
  const s=fixture(),a=s.combatants[0];a.guarding=true;a.guardSource=guardSource;
  const boosted=guardSource===null||guardSource==='guard',p=preview(s,'braced-thrust'),standard=preview(s,'staff-strike');assert.equal(p.maxDamage>standard.maxDamage,boosted);
  const out=fixed(()=>base.playerAct(reload(s),'braced-thrust','target'),roll);assert.equal(out.combatants[0].guarding,!boosted);assert.equal(out.combatants[0].chakra,a.chakra);
  const damage=1000-out.combatants[1].hp;if(damage)assert.ok(damage>=p.minDamage&&damage<=p.maxDamage);
 }
 const missing=fixture();missing.combatants[0].equipment=[];assert.ok(base.getAvailableActions(missing.combatants[0],missing).find(a=>a.id==='braced-thrust').disabled);
});
test('new moves learn through existing four-use milestones and require staff familiarity for students',()=>{
 for(const [source,to] of [['Sweeping Kick','Wrist Tap'],['Staff Strike','Braced Thrust']]){let j={knownTechniques:[source]};for(let i=1;i<=16;i++){j=recordJoninTechniqueUse(j,source,{roll:()=>1}).jonin;assert.equal(j.knownTechniques.includes(to),i===16);}}
 let s=generateSquad('staff64')[0];s.visible.techniques=['Staff Strike'];s.hidden.toolFamiliarity.Staff=40;for(let i=0;i<16;i++)s=recordStudentTechniqueUse(s,'Staff Strike',{roll:()=>1}).student;assert.ok(!s.visible.techniques.includes('Braced Thrust'));s.hidden.toolFamiliarity.Staff=60;for(let i=0;i<16;i++)s=recordStudentTechniqueUse(s,'Staff Strike',{roll:()=>1}).student;assert.ok(s.visible.techniques.includes('Braced Thrust'));
});
test('batch commits advance an ordinary turn and retain two-own-turn cooldowns through reload',()=>fixed(()=>{
 for(const id of ['wrist-tap','braced-thrust']){const s=fixture();const out=timeline.playerAct(s,id,'target');const a=reload(out).combatants[0];assert.equal(a.conditionTurn,1);assert.equal(a.cooldowns[id],2);assert.deepEqual(out.inventory,s.inventory);}
}));
