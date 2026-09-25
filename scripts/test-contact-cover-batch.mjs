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
import {animationBeats} from '../src/combatAnimation.js';
const labels=['Low Feint','Covering Retreat','Guard Break','Chakra Padding','Low Berm','Guard Recovery','Straight Punch','Driving Strike','Kindling Touch','Ankle Wash','Crosswind Nudge','Prepared Draw','Double Needle','Rallying Signal','Basic Slash','Senbon Throw','Senbon Pin','Water Splash','Static Pulse','Ember Shot','Water Jet','Kunai Throw','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'elements65',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Earth',knownTechniques:labels},squad:generateSquad('elements65')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai','Sword','Senbon'],supplies:{Kunai:4,Senbon:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target')=>base.getActionPreview(s,actor(s).id,id,targetId);

test('Low Feint pays an ordinary turn for low damage and one-turn physical Defense Down without imbalance',()=>fixed(()=>{
 const s=fixture(),p=preview(s,'low-feint');assert.ok(p.maxDamage<preview(s,'straight-punch').minDamage);const out=timeline.playerAct(s,'low-feint','target');assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['low-feint'],2);assert.ok(actor(out).conditionTurn>0);assert.equal(target(out).conditions['defense-down'].remaining,1);assert.equal(target(out).conditions['defense-down'].source,'physical');assert.ok(!hasCondition(target(out),'off-balance'));assert.ok(!hasCondition(endConditionTurn(target(out),reload(target(out))).actor,'defense-down'));
}));
test('Low Feint preserves longer penalties, does not stack an opening, and Guard Recovery cures its physical effect',()=>fixed(()=>{
 const s=fixture();s.combatants[2]=applyCondition(target(s),'defense-down','illusion');const old=reload(target(s).conditions['defense-down']);const out=base.playerAct(s,'low-feint','target');assert.deepEqual(target(out).conditions['defense-down'],old);
 const both=fixture();both.combatants[2]=applyCondition(applyCondition(target(both),'off-balance'),'defense-down');const one=fixture();one.combatants[2]=applyCondition(target(one),'off-balance');assert.equal(preview(both,'straight-punch').maxDamage,preview(one,'straight-punch').maxDamage);
 s.combatants[1]=applyCondition(s.combatants[1],'defense-down','physical',{turns:1});const cured=base.playerAct(s,'guard-recovery','partner');assert.ok(!hasCondition(cured.combatants[1],'defense-down'));
}));
test('Low Feint respects misses, Clone, Substitution and contact reach',()=>{
 for(const mode of ['miss','clone','substitute']){const s=fixture();if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));const out=fixed(()=>base.playerAct(s,'low-feint','target'),mode==='miss'?.999:.1);assert.equal(target(out).hp,1000);assert.ok(!hasCondition(target(out),'defense-down'));}
 const s=fixture();target(s).contactReachable=false;assert.equal(preview(s,'low-feint'),null);assert.equal(timeline.playerAct(s,'low-feint','target'),s);
});
test('Covering Retreat protects another ally, spends actor turn, and expires when the recipient next becomes current',()=>fixed(()=>{
 const s=fixture(),out=timeline.playerAct(s,'covering-retreat','partner'),covered=out.combatants[1];assert.ok(covered.conditions['defense-up'].contactOnly);assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['covering-retreat'],3);assert.ok(actor(out).conditionTurn>0);assert.equal(covered.hp,1000);assert.ok(!covered.guarding);const next={...out,order:['partner'],turnIndex:0};delete next.gauge;assert.ok(!hasCondition(timeline.getCurrentActor(next),'defense-up'));const beat=animationBeats(s,out).find(b=>b.action==='Covering Retreat');assert.equal(beat.type,'support');assert.equal(beat.amount,undefined);assert.equal(beat.recovery,undefined);
}));
test('contact cover reduces physical contact hits, remains for multiple hits in its window, and excludes ranged, ninjutsu and area',()=>fixed(()=>{
 const s=fixture();s.combatants[2]=applyCondition(target(s),'defense-up','support',T['Covering Retreat'].buff);assert.ok(preview(s,'straight-punch').maxDamage<preview(fixture(),'straight-punch').maxDamage);for(const label of ['Kunai Throw','Water Splash','Kindling Touch'])assert.equal(defenseReduction(target(s),T[label]),0);assert.equal(defenseReduction(target(s),{...T['Straight Punch'],area:true}),0);
 const out=base.playerAct(s,'straight-punch','target');assert.ok(hasCondition(target(out),'defense-up'));const bare=base.playerAct(fixture(),'straight-punch','target');assert.ok(target(out).hp>target(bare).hp);
 const broad=applyCondition(target(s),'defense-up','support');assert.equal(applyCondition(broad,'defense-up','support',T['Covering Retreat'].buff),broad);let narrow=applyCondition(target(s),'defense-up','support',T['Low Berm'].buff);assert.ok(narrow.conditions['defense-up'].projectileOnly);narrow=applyCondition(narrow,'defense-up','support',T['Covering Retreat'].buff);assert.ok(!narrow.conditions['defense-up'].projectileOnly);
}));
test('Covering Retreat rejects self, enemy and unconscious allies before spending',()=>{
 for(const id of ['self','target','partner']){const s=fixture();const targetId=id==='self'?actor(s).id:id;if(id==='partner')s.combatants[1].hp=0;assert.equal(preview(s,'covering-retreat',targetId),null);assert.equal(timeline.playerAct(s,'covering-retreat',targetId),s);}
});
test('Guard Break is light, costs no chakra, has three-turn cooldown and bypasses only ordinary Guard',()=>fixed(()=>{
 const s=fixture();assert.ok(preview(s,'guard-break').maxDamage<preview(s,'straight-punch').minDamage);target(s).guarding=true;target(s).guardSource='guard';const ordinary=preview(s,'guard-break').maxDamage;for(const source of ['protect','earthen-guard']){target(s).guardSource=source;assert.ok(preview(s,'guard-break').maxDamage<ordinary);}target(s).guardSource='guard';const out=timeline.playerAct(s,'guard-break','target');assert.ok(!target(out).guarding);assert.equal(actor(out).chakra,100);assert.equal(actor(out).cooldowns['guard-break'],3);assert.ok(out.log.some(l=>l.includes('ordinary Guard is broken')));assert.ok(!hasCondition(target(out),'defense-down'));
}));
test('Guard Break preserves Guard on misses, diversion and Substitution; respects contact reach',()=>{
 for(const mode of ['miss','clone','substitute']){const s=fixture();target(s).guarding=true;target(s).guardSource='guard';if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));const out=fixed(()=>base.playerAct(s,'guard-break','target'),mode==='miss'?.999:.1);assert.equal(target(out).hp,1000);assert.ok(target(out).guarding);}
 const s=fixture();target(s).contactReachable=false;assert.equal(preview(s,'guard-break'),null);assert.equal(timeline.playerAct(s,'guard-break','target'),s);
});
test('new physical lessons require four milestones after prior lessons; known Guard Break is retained with no new command',()=>{
 for(const [from,to,prior] of [['Sweeping Kick','Low Feint','Wrist Tap'],['Guard','Covering Retreat','Rallying Signal']]){let j={knownTechniques:[from,prior,'Guard Break']},st=generateSquad('physical69'+from)[0];st.visible.techniques=[from,prior,'Guard Break'];for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,from,{roll:()=>1}).jonin);st=reload(recordStudentTechniqueUse(st,from,{roll:()=>1}).student);assert.equal(j.knownTechniques.includes(to),i===16);assert.equal(st.visible.techniques.includes(to),i===16);}assert.ok(j.knownTechniques.includes('Guard Break'));assert.ok(st.visible.techniques.includes('Guard Break'));assert.ok(!j.knownTechniques.includes('Compact Guard Break'));}
});

test('already-upgraded checkpoints refresh Guard Break without resetting counters, casts, resources or known actions',async()=>{
 const {upgradeCombatRules}=await import('../src/combatRulesMigration.js');const s=fixture();s.combatRulesVersion=53;actor(s).actions=[{...T['Guard Break'],cooldown:2,tags:['Taijutsu'],description:'Old rule'}];actor(s).cooldowns={'guard-break':2};actor(s).casting={actionId:'water-jet',remainingSteps:2,reservedChakra:8};const out=upgradeCombatRules(reload(s));assert.equal(actor(out).actions[0].cooldown,3);assert.ok(actor(out).actions[0].tags.includes('Melee'));assert.equal(actor(out).actions.length,1);assert.deepEqual(actor(out).cooldowns,actor(s).cooldowns);assert.deepEqual(actor(out).casting,actor(s).casting);assert.deepEqual({...out,combatants:out.combatants.map(a=>({...a,actions:[]}))},{...s,combatants:s.combatants.map(a=>({...a,actions:[]}))});assert.equal(upgradeCombatRules(out),out);
});
