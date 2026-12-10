import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../src/combatBase.js';
import * as timeline from '../src/combatTimeline.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {applyCondition,hasCondition,accuracyBonus,endConditionTurn} from '../src/combatConditions.js';
import {prepareClone,prepareSubstitution} from '../src/academyDefenses.js';
import {recordJoninTechniqueUse,recordStudentTechniqueUse,ensureJoninTechniqueLearning} from '../src/techniqueLearning.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {animationBeats} from '../src/combatAnimation.js';
const labels=['Straight Punch','Driving Strike','Kindling Touch','Ankle Wash','Crosswind Nudge','Soot Wisp','Spark Flinch','Firm Grip','Chakra Reinforcement','Clear Sight','Water Splash','Static Pulse','Ember Shot','Water Jet','Kunai Throw','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'elements65',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Earth',knownTechniques:labels},squad:generateSquad('elements65')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai'],supplies:{Kunai:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target')=>base.getActionPreview(s,actor(s).id,id,targetId);
test('Soot Wisp is zero damage, no Burn, paid once and countered by Wet',()=>fixed(()=>{
 for(const wet of [false,true]){const s=fixture();if(wet)s.combatants[2]=applyCondition(target(s),'wet');const p=preview(s,'soot-wisp');assert.equal(p.maxDamage,0);assert.equal(p.debuffChance===0,wet);const out=base.playerAct(s,'soot-wisp','target');assert.equal(target(out).hp,1000);assert.equal(hasCondition(target(out),'accuracy-down'),!wet);assert.ok(!hasCondition(target(out),'burn'));assert.ok(!hasCondition(target(out),'wet'));assert.equal(actor(out).chakra,96);assert.deepEqual(out.inventory,s.inventory);}
}));
test('Spark Flinch is weaker than Static Pulse; Wet changes damage but not status chance and never paralyzes',()=>fixed(()=>{
 const dry=fixture(),wet=fixture();wet.combatants[2]=applyCondition(target(wet),'wet');assert.ok(preview(dry,'spark-flinch').maxDamage<preview(dry,'static-pulse').maxDamage);assert.equal(preview(dry,'spark-flinch').debuffChance,preview(wet,'spark-flinch').debuffChance);
 const a=base.playerAct(dry,'spark-flinch','target'),b=base.playerAct(wet,'spark-flinch','target');assert.ok(target(b).hp<target(a).hp);assert.ok(!hasCondition(target(b),'wet'));assert.ok(hasCondition(target(b),'accuracy-down'));assert.ok(!hasCondition(target(b),'paralysis'));assert.equal(actor(b).chakra,95);
}));
test('accuracy setup is spent by a miss or clone diversion, persists through Guard, and never narrows older penalties',()=>{
 for(const mode of ['miss','clone']){const s=fixture();s.combatants[0]=applyCondition(actor(s),'accuracy-down','chakra',{consumeOnAttack:true});if(mode==='clone')s.combatants[2]=prepareClone(target(s));const out=fixed(()=>base.playerAct(s,'straight-punch','target'),mode==='miss'?.999:.1);assert.ok(!hasCondition(actor(out),'accuracy-down'));assert.equal(target(out).hp,1000);}
 const s=fixture();s.combatants[0]=applyCondition(actor(s),'accuracy-down','chakra',{consumeOnAttack:true});const normal=preview(fixture(),'straight-punch').hitChance;assert.equal(preview(s,'straight-punch').hitChance,normal-15);const guard=fixed(()=>timeline.playerAct(s,'guard',null));assert.ok(hasCondition(actor(guard),'accuracy-down'));assert.equal(actor(guard).conditions['accuracy-down'].remaining,1);
 const broad=applyCondition({},'accuracy-down','illusion');assert.equal(applyCondition(broad,'accuracy-down','chakra',{consumeOnAttack:true}),broad);
});
test('Clear Sight cures the new non-illusion penalty; both damaging and zero-damage setup respect decoys',()=>fixed(()=>{
 const s=fixture();s.combatants[1]=applyCondition(s.combatants[1],'accuracy-down','chakra',{consumeOnAttack:true});const out=base.playerAct(s,'clear-sight','partner');assert.ok(!hasCondition(out.combatants[1],'accuracy-down'));
 for(const id of ['soot-wisp','spark-flinch']){const c=fixture();c.combatants[2]=prepareClone(target(c));const out=base.playerAct(c,id,'target');assert.equal(target(out).hp,1000);assert.ok(!hasCondition(target(out),'accuracy-down'));}
}));
test('Firm Grip targets a conscious ally, changes no HP or supplies, and has support feedback with no healing',()=>fixed(()=>{
 const s=fixture();assert.equal(preview(s,'firm-grip','target'),null);assert.match(preview(s,'firm-grip','partner').supportLabel,/10%/);const out=base.playerAct(s,'firm-grip','partner');assert.equal(actor(out).chakra,95);assert.equal(out.combatants[1].hp,1000);assert.equal(out.combatants[1].conditions['damage-up'].power,.1);assert.deepEqual(out.inventory,s.inventory);const beat=animationBeats(s,out).find(b=>b.action==='Firm Grip');assert.equal(beat.type,'support');assert.equal(beat.kind,'chakra');assert.equal(beat.amount,undefined);
 s.combatants[1].hp=0;assert.equal(preview(s,'firm-grip','partner'),null);
}));
test('Firm Grip gives only 10% physical damage, expires, and cannot stack, weaken or extend Reinforcement',async()=>{
 const {damageFactor}=await import('../src/combatConditions.js');let a=applyCondition({},'damage-up','support',T['Firm Grip'].buff);assert.equal(damageFactor(a,T['Straight Punch']),1.1);assert.equal(damageFactor(a,T['Kunai Throw']),1.1);assert.equal(damageFactor(a,T['Spark Flinch']),1);
 const strong=applyCondition(a,'damage-up','support',T['Chakra Reinforcement'].buff);assert.equal(damageFactor(strong,T['Straight Punch']),1.15);assert.equal(applyCondition(strong,'damage-up','support',T['Firm Grip'].buff),strong);const broad=applyCondition({},'damage-up');assert.equal(applyCondition(broad,'damage-up','support',T['Firm Grip'].buff),broad);
 a={...a,hp:100,maxHp:100};a=endConditionTurn(a,reload(a)).actor;a=endConditionTurn(a,reload(a)).actor;assert.ok(!hasCondition(a,'damage-up'));
});
test('Fire and Lightning learn through existing milestones without skipping prior lessons or affinity',()=>{
 for(const [from,to,nature,prior] of [['Ember Shot','Soot Wisp','Fire','Cinder Flick'],['Static Pulse','Spark Flinch','Lightning',null]]){let j={affinity:nature,knownTechniques:[from,...(prior?[prior]:[])]},wrong={...j,affinity:'Earth'},st=generateSquad('support66'+nature)[0];st.hidden.affinity=nature;st.visible.techniques=[...j.knownTechniques];for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,from,{roll:()=>1}).jonin);st=reload(recordStudentTechniqueUse(st,from,{roll:()=>1}).student);wrong=recordJoninTechniqueUse(wrong,from,{roll:()=>1}).jonin;assert.equal(j.knownTechniques.includes(to),i===16);assert.equal(st.visible.techniques.includes(to),i===16);}assert.ok(!wrong.knownTechniques.includes(to));}
});
test('Firm Grip uses medical qualification and gradual Muscle Support learning for both ranks',()=>{
 let j={specialty:'Medical',knownTechniques:['Muscle Support']},wrong={knownTechniques:['Muscle Support']},st=generateSquad('med66')[0];st.hidden.attributes.Control=60;st.hidden.specialtyAptitudes['Medical Arts']=60;st.visible.techniques=['Muscle Support'];for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,'Muscle Support',{roll:()=>1}).jonin);wrong=recordJoninTechniqueUse(wrong,'Muscle Support',{roll:()=>1}).jonin;st=reload(recordStudentTechniqueUse(st,'Muscle Support',{roll:()=>1}).student);assert.equal(j.knownTechniques.includes('Firm Grip'),i===16);assert.equal(st.visible.techniques.includes('Firm Grip'),i===16);}assert.ok(!wrong.knownTechniques.includes('Firm Grip'));
});
