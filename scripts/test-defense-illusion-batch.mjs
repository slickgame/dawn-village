import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../src/combatBase.js';
import * as timeline from '../src/combatTimeline.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {applyCondition,hasCondition,accuracyBonus,endConditionTurn,cureCondition,releasableIllusions} from '../src/combatConditions.js';
import {prepareClone,prepareSubstitution} from '../src/academyDefenses.js';
import {recordJoninTechniqueUse,recordStudentTechniqueUse,ensureJoninTechniqueLearning} from '../src/techniqueLearning.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {animationBeats} from '../src/combatAnimation.js';
const labels=['Anchored Step','Low Berm','Heavy Sleeves','Chakra Padding','Strength Recovery','Genjutsu Release','Straight Punch','Driving Strike','Kindling Touch','Ankle Wash','Crosswind Nudge','Prepared Draw','Double Needle','Rallying Signal','Basic Slash','Senbon Throw','Senbon Pin','Water Splash','Static Pulse','Ember Shot','Water Jet','Kunai Throw','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'elements65',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Earth',knownTechniques:labels},squad:generateSquad('elements65')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai','Sword','Senbon'],supplies:{Kunai:4,Senbon:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target')=>base.getActionPreview(s,actor(s).id,id,targetId);

test('Anchored Step spends a turn and chakra; clears physical imbalance, prepares while balanced, preserves other sources',()=>{
 for(const source of ['physical','chakra','illusion','injury',null]){const s=fixture();if(source)s.combatants[0]=applyCondition(actor(s),'off-balance',source,{turns:3});const out=fixed(()=>timeline.playerAct(s,'anchored-step',null));assert.equal(actor(out).chakra,96);assert.equal(actor(out).cooldowns['anchored-step'],2);assert.ok(actor(out).conditionTurn>0);assert.ok(hasCondition(actor(out),'slow-ward'));if(source&&source!=='physical'){assert.ok(hasCondition(actor(out),'off-balance'));assert.equal(actor(out).conditions['off-balance'].source,source);assert.ok(out.log.every(l=>!l.includes('act again')));}assert.equal(actor(out).hp,1000);assert.ok(!actor(out).footingProtection);if(source==='physical')assert.ok(!hasCondition(actor(out),'off-balance'));const beat=animationBeats(s,out).find(b=>b.action==='Anchored Step');assert.equal(beat.type,'support');assert.equal(beat.recovery,undefined);}
});
test('Slow ward blocks one physical application, leaves existing Slow, expires, and does not stop chakra or Ice',()=>{
 const s=fixture();let a=applyCondition(actor(s),'slow','physical');a=applyCondition(a,'slow-ward','support');assert.ok(hasCondition(a,'slow'));let blocked=applyCondition(a,'slow','physical');assert.ok(!hasCondition(blocked,'slow-ward'));assert.equal(blocked.conditions.slow.revision,a.conditions.slow.revision);assert.ok(hasCondition(applyCondition(blocked,'slow','physical'),'slow'));
 for(const [id,source] of [['slow','chakra'],['slow','illusion'],['chill','chakra'],['freeze','chakra']]){const out=applyCondition(a,id,source);assert.ok(hasCondition(out,id));assert.ok(hasCondition(out,'slow-ward'));}
 assert.ok(!hasCondition(endConditionTurn(a,reload(a)).actor,'slow-ward'));
});
test('Low Berm scopes preview and actual damage to projectiles, consumes one hit, and preserves broad Defense Up',()=>fixed(()=>{
 const s=fixture(),plain=preview(s,'kunai-throw');s.combatants[2]=applyCondition(target(s),'defense-up','support',T['Low Berm'].buff);const covered=preview(s,'kunai-throw');assert.ok(covered.maxDamage<plain.maxDamage);const contact=preview(s,'straight-punch');const bare=fixture();assert.equal(contact.maxDamage,preview(bare,'straight-punch').maxDamage);let out=base.playerAct(s,'straight-punch','target');assert.ok(hasCondition(target(out),'defense-up'));out=base.playerAct(s,'kunai-throw','target');assert.ok(!hasCondition(target(out),'defense-up'));const raw=base.playerAct(bare,'kunai-throw','target');assert.ok(target(out).hp>target(raw).hp);const broad=applyCondition(target(s),'defense-up','support');assert.equal(applyCondition(broad,'defense-up','support',T['Low Berm'].buff),broad);
 const cast=timeline.playerAct(fixture(),'low-berm','partner');assert.equal(actor(cast).chakra,95);assert.equal(actor(cast).cooldowns['low-berm'],3);assert.equal(cast.combatants[1].conditions['defense-up'].remaining,2);assert.equal(cast.combatants[1].hp,1000);
}));
test('Low Berm persists through misses, clone diversion, Substitution and area damage; expires at two recipient turns',()=>{
 for(const mode of ['miss','clone','substitute','area']){const s=fixture();s.combatants[2]=applyCondition(target(s),'defense-up','support',T['Low Berm'].buff);if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));if(mode==='area')actor(s).actions=actor(s).actions.map(a=>a.id==='kunai-throw'?{...a,area:true}:a);const out=fixed(()=>base.playerAct(s,'kunai-throw','target'),mode==='miss'?.999:.1);assert.ok(hasCondition(target(out),'defense-up'));}
 let a=applyCondition(target(fixture()),'defense-up','support',T['Low Berm'].buff);a=endConditionTurn(a,reload(a)).actor;a=endConditionTurn(a,reload(a)).actor;assert.ok(!hasCondition(a,'defense-up'));
});
test('Heavy Sleeves has zero damage, one resisted illusion, next damaging attack penalty, exposure and Release counter',()=>fixed(()=>{
 const s=fixture(),p=preview(s,'heavy-sleeves');assert.equal(p.maxDamage,0);const out=base.playerAct(s,'heavy-sleeves','target'),t=target(out);assert.equal(t.hp,1000);assert.ok(hasCondition(t,'damage-down'));assert.equal(t.conditions['damage-down'].source,'illusion');assert.ok(t.conditions['damage-down'].consumeOnAttack);assert.deepEqual(releasableIllusions(t),['damage-down']);assert.equal(cureCondition(t,'damage-down'),t);assert.equal(t.illusionExposure['heavy-sleeves'],1);assert.ok(preview(out,'heavy-sleeves').debuffChance<p.debuffChance);
 for(const attack of ['straight-punch','water-splash']){const f=fixture();f.combatants[0]=applyCondition(actor(f),'damage-down','illusion',{consumeOnAttack:true});assert.ok(preview(f,attack).maxDamage<preview(fixture(),attack).maxDamage);const hit=base.playerAct(f,attack,'target');assert.ok(!hasCondition(actor(hit),'damage-down'));}
 const f=fixture();f.combatants[1]=applyCondition(f.combatants[1],'damage-down','illusion',{consumeOnAttack:true});const released=base.playerAct(f,'genjutsu-release','partner');assert.ok(!hasCondition(released.combatants[1],'damage-down'));
}));
test('Heavy Sleeves penalty is spent on miss/diversion but not support or zero-damage actions; no sight rejects',()=>{
 for(const mode of ['miss','clone']){const s=fixture();s.combatants[0]=applyCondition(actor(s),'damage-down','illusion',{consumeOnAttack:true});if(mode==='clone')s.combatants[2]=prepareClone(target(s));const out=fixed(()=>base.playerAct(s,'straight-punch','target'),mode==='miss'?.999:.1);assert.ok(!hasCondition(actor(out),'damage-down'));}
 for(const id of ['guard','heavy-sleeves']){const s=fixture();s.combatants[0]=applyCondition(actor(s),'damage-down','illusion',{consumeOnAttack:true});assert.ok(hasCondition(actor(fixed(()=>base.playerAct(s,id,'target'))),'damage-down'));}
 const s=fixture();target(s).sightAvailable=false;assert.equal(preview(s,'heavy-sleeves'),null);assert.equal(timeline.playerAct(s,'heavy-sleeves','target'),s);
});
test('shared attack penalties do not stack or narrow broad existing effects; new lessons are gradual and affinity gated',()=>{
 const a=applyCondition({},'damage-down','physical');assert.equal(applyCondition(a,'damage-down','illusion',{consumeOnAttack:true}),a);
 for(const [from,to,prior] of [['Chakra Focus','Anchored Step',['Chakra Padding','Genjutsu Release']],['Gravel Rise','Low Berm',[]],['Distracting Image','Heavy Sleeves',['Minor Veil']]]){let j={affinity:'Earth',knownTechniques:[from,...prior]},st=generateSquad('defense68'+from)[0];st.hidden.affinity='Earth';st.visible.techniques=[from,...prior];let wrong={affinity:'Fire',knownTechniques:[from,...prior]};for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,from,{roll:()=>1}).jonin);st=reload(recordStudentTechniqueUse(st,from,{roll:()=>1}).student);wrong=recordJoninTechniqueUse(wrong,from,{roll:()=>1}).jonin;assert.equal(j.knownTechniques.includes(to),i===16);assert.equal(st.visible.techniques.includes(to),i===16);}if(to==='Low Berm')assert.ok(!wrong.knownTechniques.includes(to));}
});
