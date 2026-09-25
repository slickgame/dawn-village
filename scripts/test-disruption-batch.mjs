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
const labels=['Kunai Feint','Static Touch','Swaying Floor','Genjutsu Release','Steadying Touch','Nerve Release','Minor Veil','Low Feint','Covering Retreat','Guard Break','Chakra Padding','Low Berm','Guard Recovery','Straight Punch','Driving Strike','Kindling Touch','Ankle Wash','Crosswind Nudge','Prepared Draw','Double Needle','Rallying Signal','Basic Slash','Senbon Throw','Senbon Pin','Water Splash','Static Pulse','Ember Shot','Water Jet','Kunai Throw','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'elements65',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Earth',knownTechniques:labels},squad:generateSquad('elements65')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai','Sword','Senbon'],supplies:{Kunai:4,Senbon:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target')=>base.getActionPreview(s,actor(s).id,id,targetId);

test('Kunai Feint uses one kunai for a light hit and physical Defense Down lasting one target turn',()=>fixed(()=>{
 const s=fixture(),p=preview(s,'kunai-feint');assert.ok(p.maxDamage<preview(s,'kunai-throw').minDamage);
 const out=timeline.playerAct(s,'kunai-feint','target');assert.equal(actor(out).supplies.Kunai,3);assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['kunai-feint'],2);assert.equal(target(out).conditions['defense-down'].remaining,1);assert.equal(target(out).conditions['defense-down'].source,'physical');assert.ok(!hasCondition(target(out),'off-balance'));assert.ok(!hasCondition(endConditionTurn(target(out),reload(target(out))).actor,'defense-down'));assert.ok(!hasCondition(cureCondition(target(out),'defense-down'),'defense-down'));
}));
test('Kunai Feint spends ammunition on misses and diversion, requires equipment and stock, preserves longer debuffs',()=>{
 for(const mode of ['miss','clone','substitute']){const s=fixture();if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));const out=fixed(()=>base.playerAct(s,'kunai-feint','target'),mode==='miss'?.999:.1);assert.equal(actor(out).supplies.Kunai,3);assert.equal(target(out).hp,1000);assert.ok(!hasCondition(target(out),'defense-down'));}
 for(const mode of ['stock','equipment']){const s=fixture();if(mode==='stock')actor(s).supplies.Kunai=0;else actor(s).equipment=[];assert.equal(timeline.playerAct(s,'kunai-feint','target'),s);}
 const s=fixture();s.combatants[2]=applyCondition(target(s),'defense-down','illusion');const original=reload(target(s).conditions['defense-down']);const out=fixed(()=>base.playerAct(s,'kunai-feint','target'));assert.deepEqual(target(out).conditions['defense-down'],original);
});
test('Static Touch scales the entire attack to setup damage, uses six chakra and three-turn cooldown',()=>fixed(()=>{
 const s=fixture(),legacy=reload(s);actor(legacy).actions=actor(legacy).actions.map(a=>a.id==='static-touch'?{...a,damageScale:1,cost:7,cooldown:0}:a);
 assert.ok(preview(s,'static-touch').maxDamage<preview(legacy,'static-touch').minDamage*.4);
 const out=timeline.playerAct(s,'static-touch','target');assert.equal(T['Static Touch'].cost,6);assert.equal(actor(out).chakra,95);assert.equal(actor(out).cooldowns['static-touch'],3);assert.equal(target(out).conditions.paralysis.remaining,4);assert.equal(target(out).conditions.paralysis.source,'chakra');assert.ok(!hasCondition(cureCondition(target(out),'paralysis'),'paralysis'));
}));
test('Static Touch respects contact, misses and diversion; Wet changes damage but not status chance',()=>{
 const dry=fixture(),wet=fixture();wet.combatants[2]=applyCondition(target(wet),'wet','water');assert.equal(preview(wet,'static-touch').debuffChance,preview(dry,'static-touch').debuffChance);assert.ok(preview(wet,'static-touch').maxDamage>preview(dry,'static-touch').maxDamage);
 const s=fixture();target(s).contactReachable=false;assert.equal(preview(s,'static-touch'),null);assert.equal(timeline.playerAct(s,'static-touch','target'),s);
 for(const mode of ['miss','clone','substitute']){const f=fixture();if(mode==='clone')f.combatants[2]=prepareClone(target(f));if(mode==='substitute')f.combatants[2]=prepareSubstitution(target(f));const out=fixed(()=>base.playerAct(f,'static-touch','target'),mode==='miss'?.999:.1);assert.equal(target(out).hp,1000);assert.ok(!hasCondition(target(out),'paralysis'));assert.equal(actor(out).chakra,94);}
});
test('Static Touch uses shared lock protection and cannot refresh active paralysis or force consecutive skips',()=>fixed(()=>{
 for(const flags of [{controlRecovery:1},{controlProtected:true}]){const s=fixture();Object.assign(target(s),flags);assert.ok(!hasCondition(target(base.playerAct(s,'static-touch','target')),'paralysis'));}
 const s=fixture();s.combatants[2]=applyCondition(target(s),'paralysis','chakra',{turns:2});const old=reload(target(s).conditions.paralysis);const out=base.playerAct(s,'static-touch','target');assert.deepEqual(target(out).conditions.paralysis,old);assert.ok(controlSkips(target(out),.1));assert.ok(!controlSkips({...target(out),controlProtected:true},.1));assert.ok(!controlSkips(target(out),.5));
}));
test('Swaying Floor deals zero damage, uses sight, creates a resisted illusion opening and exposure',()=>fixed(()=>{
 const s=fixture(),p=preview(s,'swaying-floor');assert.equal(p.maxDamage,0);const out=base.playerAct(s,'swaying-floor','target');assert.equal(target(out).hp,1000);assert.equal(target(out).conditions['off-balance'].source,'illusion');assert.equal(target(out).conditions['off-balance'].remaining,1);assert.equal(cureCondition(target(out),'off-balance'),target(out));assert.deepEqual(releasableIllusions(target(out)),['off-balance']);assert.equal(target(out).illusionExposure['swaying-floor'],1);assert.equal(preview(out,'swaying-floor').debuffChance,p.debuffChance-10);
 const blind=fixture();target(blind).sightAvailable=false;assert.equal(preview(blind,'swaying-floor'),null);assert.equal(timeline.playerAct(blind,'swaying-floor','target'),blind);
 const covered=fixture();target(covered).footingProtection={armedAt:0};const hit=base.playerAct(covered,'swaying-floor','target');assert.ok(hasCondition(target(hit),'off-balance'));assert.ok(target(hit).footingProtection);
 const release=fixture();release.combatants[1]=applyCondition(release.combatants[1],'off-balance','illusion');assert.ok(!hasCondition(base.playerAct(release,'genjutsu-release','partner').combatants[1],'off-balance'));
}));
test('Swaying Floor misses and failed effect rolls spend the action without damage or a guaranteed interruption',()=>{
 for(const n of [.999,.8]){const s=fixture();const out=fixed(()=>timeline.playerAct(s,'swaying-floor','target'),n);assert.equal(target(out).hp,1000);assert.ok(!hasCondition(target(out),'off-balance'));assert.equal(actor(out).chakra,95);assert.equal(actor(out).cooldowns['swaying-floor'],3);}
});
test('Swaying Floor can interrupt a pending cast without damage through the existing resisted check',()=>{
 for(const interrupt of [true,false]){const s=fixture();target(s).casting={actionId:'water-jet',label:'Water Jet',remainingSteps:3,reservedChakra:8,proficiencyScore:0,rolledAction:T['Water Jet']};target(s).reservedChakra=8;let calls=0;const old=Math.random;Math.random=()=>{calls++;return calls<=3?.1:interrupt?.1:.99;};let out;try{out=timeline.playerAct(s,'swaying-floor','target');}finally{Math.random=old;}assert.equal(target(out).hp,1000);assert.ok(hasCondition(target(out),'off-balance'));if(interrupt)assert.ok(!target(out).casting);else assert.ok(target(out).casting);}
});
test('Swaying Floor learning requires four new four-use milestones after Release; existing move identities remain',()=>{
 let j={knownTechniques:['Minor Veil','Genjutsu Release','Kunai Feint','Static Touch']},st=generateSquad('disruption71')[0];st.visible.techniques=[...j.knownTechniques];for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,'Minor Veil',{roll:()=>1}).jonin);st=reload(recordStudentTechniqueUse(st,'Minor Veil',{roll:()=>1}).student);assert.equal(j.knownTechniques.includes('Swaying Floor'),i===16);assert.equal(st.visible.techniques.includes('Swaying Floor'),i===16);}assert.ok(j.knownTechniques.includes('Kunai Feint'));assert.ok(j.knownTechniques.includes('Static Touch'));assert.ok(!T['Offset Throw']);assert.ok(!T['Static Clasp']);
});
test('saved command metadata updates without changing resources, counters, order, conditions or paid cast snapshots',()=>{
 const s=fixture();s.combatRulesVersion=53;actor(s).actions=[{...T['Static Touch'],damageScale:undefined,cost:7,originalCost:7,cooldown:0,debuff:{label:'Paralysis',baseChance:35},description:'old touch'},{...T['Kunai Feint'],damageScale:undefined,cooldown:0,debuff:{label:'Off-Balance',baseChance:42},description:'old feint'}];actor(s).cooldowns={'static-touch':1,'kunai-feint':4};actor(s).casting={actionId:'static-touch',remainingSteps:2,reservedChakra:7,rolledAction:reload(actor(s).actions[0])};const out=upgradeCombatRules(reload(s));assert.equal(actor(out).actions[0].damageScale,.25);assert.equal(actor(out).actions[0].originalCost,6);assert.equal(actor(out).actions[1].damageScale,.5);assert.deepEqual(actor(out).casting,actor(s).casting);assert.deepEqual({...out,combatants:out.combatants.map(a=>({...a,actions:[]}))},{...s,combatants:s.combatants.map(a=>({...a,actions:[]}))});assert.equal(upgradeCombatRules(out),out);
 delete actor(s).casting.rolledAction;const legacy=upgradeCombatRules(reload(s));assert.equal(actor(legacy).casting.rolledAction.description,'old touch');assert.equal(actor(legacy).casting.reservedChakra,7);assert.equal(actor(legacy).casting.remainingSteps,2);
});

test('batch animation retains projectile kunai, contact Lightning and zero-damage illusion delivery',()=>fixed(()=>{
 for(const [id,label,delivery,kind] of [['kunai-feint','Kunai Feint','projectile','weapon'],['static-touch','Static Touch','melee','lightning'],['swaying-floor','Swaying Floor','illusion','genjutsu']]){const before=fixture(),after=base.playerAct(before,id,'target'),beat=animationBeats(before,after).find(b=>b.action===label&&b.type==='attack');assert.ok(beat);assert.equal(beat.delivery,delivery);assert.equal(beat.kind,kind);if(id==='swaying-floor')assert.equal(beat.damage,0);if(id==='static-touch')assert.equal(beat.actorPose,'attack');}
}));
