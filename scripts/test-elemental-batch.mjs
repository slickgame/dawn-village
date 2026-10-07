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
const labels=['Straight Punch','Driving Strike','Kindling Touch','Ankle Wash','Crosswind Nudge','Water Splash','Static Pulse','Ember Shot','Water Jet','Kunai Throw','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'elements65',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Earth',knownTechniques:labels},squad:generateSquad('elements65')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai'],supplies:{Kunai:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target')=>base.getActionPreview(s,actor(s).id,id,targetId);
test('setup moves use genuinely reduced damage and spend the authored chakra on one action',()=>fixed(()=>{
 for(const [id,standard,cost] of [['kindling-touch','ember-shot',4],['ankle-wash','water-jet',5]]){const s=fixture();assert.ok(preview(s,id).maxDamage<preview(s,standard).minDamage*.4);const out=base.playerAct(s,id,'target');assert.equal(actor(out).chakra,100-cost);assert.ok(target(out).hp<1000);assert.deepEqual(out.inventory,s.inventory);}
}));
test('Kindling applies Burn on dry hits; Wet suppresses Burn, reduces damage, dries and previews that counter',()=>fixed(()=>{
 const dry=fixture(),dryOut=base.playerAct(dry,'kindling-touch','target');assert.ok(hasCondition(target(dryOut),'burn'));
 const wet=fixture();wet.combatants[2]=applyCondition(target(wet),'wet');const p=preview(wet,'kindling-touch');assert.equal(p.debuffChance,0);assert.match(p.debuffLabel,/blocked by Wet/);const wetOut=base.playerAct(wet,'kindling-touch','target');assert.ok(!hasCondition(target(wetOut),'burn'));assert.ok(!hasCondition(target(wetOut),'wet'));assert.ok(target(wetOut).hp>target(dryOut).hp);
}));
test('Ankle Wash applies Wet and extinguishes Burn even if Slow is resisted; Lightning consumes Wet',()=>{
 const s=fixture();s.combatants[2]=applyCondition(target(s),'burn');let calls=0;const old=Math.random;Math.random=()=>++calls===4?.999:.1;let out;try{out=base.playerAct(s,'ankle-wash','target');}finally{Math.random=old;}
 assert.ok(hasCondition(target(out),'wet'));assert.ok(!hasCondition(target(out),'burn'));assert.ok(!hasCondition(target(out),'slow'));
 const slow=fixed(()=>base.playerAct(fixture(),'ankle-wash','target'));assert.equal(target(slow).conditions.slow.remaining,2);
 out.order=[actor(out).id,actor(out).id];out.turnIndex=0;const lightning=fixed(()=>base.playerAct(out,'static-pulse','target'));assert.ok(!hasCondition(target(lightning),'wet'));assert.ok(target(lightning).hp<target(out).hp);
});
test('clone diversion and Substitution block elemental damage and on-hit conditions while spending chakra once',()=>fixed(()=>{
 for(const move of ['kindling-touch','ankle-wash'])for(const prepare of [prepareClone,prepareSubstitution]){const s=fixture();s.combatants[2]=prepare(target(s));const out=base.playerAct(s,move,'target');assert.equal(target(out).hp,1000);assert.ok(!hasCondition(target(out),'wet'));assert.ok(!hasCondition(target(out),'burn'));assert.ok(!hasCondition(target(out),'slow'));assert.equal(actor(out).chakra,100-T[move==='kindling-touch'?'Kindling Touch':'Ankle Wash'].cost);}
}));
test('unreachable/airborne targets reject before spending, with the same rule in preview and timeline',()=>{
 for(const [id,flag] of [['kindling-touch',{contactReachable:false}],['ankle-wash',{airborne:true}],['ankle-wash',{grounded:false}]]){const s=fixture();Object.assign(target(s),flag);assert.equal(preview(s,id),null);assert.equal(timeline.playerAct(s,id,'target'),s);assert.equal(actor(s).chakra,100);assert.equal(actor(s).cooldowns?.[id],undefined);}
});
test('a target losing ground eligibility during casting cancels the paid cast without effects or a second charge',()=>fixed(()=>{
 const s=fixture();actor(s).jonin={...actor(s).jonin,handSignSpeed:20};s.order=[actor(s).id,'partner','target'];
 let out=timeline.playerAct(s,'ankle-wash','target');assert.ok(actor(out).casting);const spent=actor(out).chakra;assert.ok(spent<100);out=reload(out);target(out).airborne=true;
 out=timeline.playerAct(out,'guard',null);assert.equal(actor(out).casting,null);assert.equal(actor(out).chakra,spent);assert.ok(!hasCondition(target(out),'wet'));assert.ok(!hasCondition(target(out),'slow'));assert.match(out.log.join(' '),/committed target is no longer valid/);
}));
test('Crosswind buffs the chosen ally only, deals no damage, costs chakra and has support-only feedback',()=>fixed(()=>{
 const s=fixture(),p=preview(s,'crosswind-nudge','partner');assert.equal(p.minDamage,0);assert.match(p.supportLabel,/Next projectile/);assert.equal(preview(s,'crosswind-nudge','target'),null);
 const out=base.playerAct(s,'crosswind-nudge','partner'),ally=out.combatants[1];assert.equal(actor(out).chakra,96);assert.equal(ally.hp,1000);assert.equal(ally.chakra,s.combatants[1].chakra);assert.equal(ally.conditions['accuracy-up'].projectileOnly,true);assert.ok(!hasCondition(actor(out),'accuracy-up'));const beat=animationBeats(s,out).find(b=>b.action==='Crosswind Nudge');assert.equal(beat.type,'support');assert.equal(beat.damage,undefined);assert.equal(beat.kind,'wind');
}));
test('Crosswind and Steady Aim share one non-stacking buff, preserve a broader buff and expire in two own turns',()=>{
 let a=applyCondition({},'accuracy-up','support',T['Steady Aim'].buff);a=applyCondition(a,'accuracy-up','support',T['Crosswind Nudge'].buff);assert.equal(accuracyBonus(a,T['Kunai Throw']),10);assert.equal(accuracyBonus(a,T['Water Splash']),0);assert.equal(accuracyBonus(a,T['Straight Punch']),0);
 a={...a,hp:100,maxHp:100};a=endConditionTurn(a,reload(a)).actor;a=endConditionTurn(a,reload(a)).actor;assert.ok(!hasCondition(a,'accuracy-up'));
 const broad=applyCondition({},'accuracy-up');assert.equal(applyCondition(broad,'accuracy-up','support',T['Crosswind Nudge'].buff),broad);
});
test('projectile misses and clone diversion consume accuracy and one ammunition; ninjutsu and empty pouches do not',()=>{
 for(const mode of ['miss','clone']){const s=fixture();s.combatants[0]=applyCondition(actor(s),'accuracy-up','support',T['Crosswind Nudge'].buff);if(mode==='clone')s.combatants[2]=prepareClone(target(s));const out=fixed(()=>base.playerAct(s,'kunai-throw','target'),mode==='miss'?.999:.1);assert.ok(!hasCondition(actor(out),'accuracy-up'));assert.equal(actor(out).supplies.Kunai,3);assert.equal(target(out).hp,1000);}
 const s=fixture();s.combatants[0]=applyCondition(actor(s),'accuracy-up','support',T['Crosswind Nudge'].buff);const out=fixed(()=>base.playerAct(s,'water-splash','target'));assert.ok(hasCondition(actor(out),'accuracy-up'));actor(s).supplies.Kunai=0;assert.equal(timeline.playerAct(s,'kunai-throw','target'),s);
});
test('three elemental lessons use gradual milestones, existing prior lessons and matching affinity for both ranks',()=>{
 for(const [from,to,nature,prior] of [['Cinder Flick','Kindling Touch','Fire',null],['Water Jet','Ankle Wash','Water','Water Splash'],['Focused Gust','Crosswind Nudge','Wind','Fan the Embers']]){
  let j={knownTechniques:[from,...(prior?[prior]:[])],affinity:nature},wrong={...j,affinity:'Earth'};let st=generateSquad('learn65'+nature)[0];st.hidden.affinity=nature;st.visible.techniques=[...j.knownTechniques];assert.ok(!ensureJoninTechniqueLearning(j).knownTechniques.includes(to));
  for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,from,{roll:()=>1}).jonin);wrong=recordJoninTechniqueUse(wrong,from,{roll:()=>1}).jonin;st=reload(recordStudentTechniqueUse(st,from,{roll:()=>1}).student);assert.equal(j.knownTechniques.includes(to),i===16);assert.equal(st.visible.techniques.includes(to),i===16);}
  assert.ok(!wrong.knownTechniques.includes(to));assert.equal(j.techniqueProgress[to],100);
 }
});
test('Genin Pursuing Step survives the timeline commanded-actor wrapper and retains its accuracy bonus',()=>{
 for(const learned of [false,true]){const s=fixture(),a=actor(s);a.kind='genin';a.jonin=undefined;a.sourceStudent={id:a.id,visible:{techniques:['Driving Strike']},hidden:{attributes:{},disciplineAptitudes:{Taijutsu:50}},development:{physicalRefinements:{'pursuing-step':{progress:learned?100:75,uses:learned?16:12}}}};a.disciplines.Taijutsu=50;s.combatants[2]=applyCondition(target(s),'slow');const out=fixed(()=>timeline.playerAct(s,'driving-strike','target'),.95);assert.equal(target(out).hp<1000,learned);assert.equal(actor(out).kind,'genin');}
});

