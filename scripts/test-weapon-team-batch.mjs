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
const labels=['Straight Punch','Driving Strike','Kindling Touch','Ankle Wash','Crosswind Nudge','Prepared Draw','Double Needle','Rallying Signal','Basic Slash','Senbon Throw','Senbon Pin','Water Splash','Static Pulse','Ember Shot','Water Jet','Kunai Throw','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'elements65',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Earth',knownTechniques:labels},squad:generateSquad('elements65')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai','Sword','Senbon'],supplies:{Kunai:4,Senbon:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target')=>base.getActionPreview(s,actor(s).id,id,targetId);
test('Prepared Draw prepares a later sword command, pays a turn, requires a sword and grants no extra attack',()=>fixed(()=>{
 const s=fixture(),out=timeline.playerAct(s,'prepared-draw',null);assert.ok(hasCondition(actor(out),'accuracy-up'));assert.equal(actor(out).conditions['accuracy-up'].swordOnly,true);assert.equal(target(out).hp,1000);assert.ok(actor(out).conditionTurn>0);assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['prepared-draw'],3);actor(s).equipment=['Kunai'];assert.equal(timeline.playerAct(s,'prepared-draw',null),s);
}));
test('sword accuracy applies once, is spent on misses/diversion, and does not affect or consume on projectile or ninjutsu',()=>{
 for(const mode of ['miss','clone']){const s=fixture();s.combatants[0]=applyCondition(actor(s),'accuracy-up','support',T['Prepared Draw'].buff);if(mode==='clone')s.combatants[2]=prepareClone(target(s));const out=fixed(()=>base.playerAct(s,'basic-slash','target'),mode==='miss'?.999:.1);assert.ok(!hasCondition(actor(out),'accuracy-up'));assert.equal(target(out).hp,1000);}
 const s=fixture();s.combatants[0]=applyCondition(actor(s),'accuracy-up','support',T['Prepared Draw'].buff);assert.equal(accuracyBonus(actor(s),T['Basic Slash']),10);assert.equal(accuracyBonus(actor(s),T['Kunai Throw']),0);assert.equal(accuracyBonus(actor(s),T['Water Splash']),0);const out=fixed(()=>base.playerAct(s,'kunai-throw','target'));assert.ok(hasCondition(actor(out),'accuracy-up'));
});
test('sword and projectile preparation share one condition, preserve broad buffs and expire without attacking',()=>{
 let a=applyCondition({},'accuracy-up','support',T['Steady Aim'].buff);a=applyCondition(a,'accuracy-up','support',T['Prepared Draw'].buff);assert.equal(accuracyBonus(a,T['Basic Slash']),10);assert.equal(accuracyBonus(a,T['Kunai Throw']),0);a=applyCondition(a,'accuracy-up','support',T['Crosswind Nudge'].buff);assert.equal(accuracyBonus(a,T['Basic Slash']),0);assert.equal(accuracyBonus(a,T['Kunai Throw']),10);const broad=applyCondition({},'accuracy-up');assert.equal(applyCondition(broad,'accuracy-up','support',T['Prepared Draw'].buff),broad);
 a={...a,hp:100,maxHp:100};a=endConditionTurn(a,reload(a)).actor;a=endConditionTurn(a,reload(a)).actor;assert.ok(!hasCondition(a,'accuracy-up'));
});
test('Double Needle trades damage and two real senbon for stronger Slow; one delivery and status roll',()=>{
 const s=fixture();assert.ok(preview(s,'double-needle').maxDamage<preview(s,'senbon-pin').minDamage);assert.ok(preview(s,'double-needle').debuffChance>preview(s,'senbon-pin').debuffChance);let calls=0;const old=Math.random;Math.random=()=>{calls++;return .1;};let out;try{out=base.playerAct(s,'double-needle','target');}finally{Math.random=old;}assert.equal(calls,4);assert.equal(actor(out).supplies.Senbon,2);assert.equal(actor(out).chakra,100);assert.ok(hasCondition(target(out),'slow'));assert.equal(target(out).conditions.slow.remaining,2);assert.deepEqual(out.inventory,s.inventory);
});
test('Double Needle spends twice on misses, Clone and Substitution, but shortages reject without spending',()=>{
 for(const mode of ['miss','clone','substitute']){const s=fixture();if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));const out=fixed(()=>base.playerAct(s,'double-needle','target'),mode==='miss'?.999:.1);assert.equal(actor(out).supplies.Senbon,2);assert.equal(target(out).hp,1000);assert.ok(!hasCondition(target(out),'slow'));}
 const s=fixture();actor(s).supplies.Senbon=1;assert.equal(timeline.playerAct(s,'double-needle','target'),s);actor(s).supplies.Senbon=4;actor(s).equipment=['Sword'];assert.equal(timeline.playerAct(s,'double-needle','target'),s);
});
test('Rallying Signal spends the actor turn to clear another ally balance without HP, Footing or extra-action effects',()=>fixed(()=>{
 const s=fixture();s.combatants[1]=applyCondition(s.combatants[1],'off-balance','physical');const out=timeline.playerAct(s,'rallying-signal','partner');assert.ok(!hasCondition(out.combatants[1],'off-balance'));assert.equal(out.combatants[1].hp,1000);assert.ok(!out.combatants[1].footingProtection);assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['rallying-signal'],3);assert.ok(actor(out).conditionTurn>0);const beat=animationBeats(s,out).find(b=>b.action==='Rallying Signal');assert.equal(beat.type,'support');assert.equal(beat.recovery,undefined);assert.equal(beat.amount,undefined);
}));
test('Rallying Signal rejects self, enemies, KO, absent condition, illusion and injury without spending',()=>{
 for(const mode of ['self','enemy','ko','absent','illusion','injury']){const s=fixture();let id='partner';if(mode!=='absent')s.combatants[1]=applyCondition(s.combatants[1],'off-balance',['illusion','injury'].includes(mode)?mode:'physical');if(mode==='self'){s.combatants[0]=applyCondition(actor(s),'off-balance');id=actor(s).id;}if(mode==='enemy'){s.combatants[2]=applyCondition(target(s),'off-balance');id='target';}if(mode==='ko')s.combatants[1].hp=0;assert.equal(preview(s,'rallying-signal',id),null);assert.equal(timeline.playerAct(s,'rallying-signal',id),s);}
});
test('the three lessons are gradual for both ranks; weapon familiarity still gates Genin',()=>{
 for(const [from,to,skill] of [['Hilt Check','Prepared Draw','Blade'],['Senbon Pin','Double Needle','Senbon'],['Guard','Rallying Signal',null]]){let j={knownTechniques:[from]},st=generateSquad('weapon67'+from)[0];st.visible.techniques=[from];if(skill)st.hidden.toolFamiliarity[skill]=60;let low=reload(st);if(skill)low.hidden.toolFamiliarity[skill]=54;for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,from,{roll:()=>1}).jonin);st=reload(recordStudentTechniqueUse(st,from,{roll:()=>1}).student);low=recordStudentTechniqueUse(low,from,{roll:()=>1}).student;assert.equal(j.knownTechniques.includes(to),i===16);assert.equal(st.visible.techniques.includes(to),i===16);}if(skill)assert.ok(!low.visible.techniques.includes(to));}
});

