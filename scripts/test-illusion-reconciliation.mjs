import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../src/combatBase.js';
import * as timeline from '../src/combatTimeline.js';
import {applyPlaytestCombatFixes} from '../src/combatFixes.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {applyCondition,hasCondition,cureCondition} from '../src/combatConditions.js';
import {accuracyPenalty} from '../src/beginnerGenjutsu.js';
import {prepareClone,prepareSubstitution} from '../src/academyDefenses.js';
import {upgradeCombatRules} from '../src/combatRulesMigration.js';
const labels=['False Sound','Distracting Image','Minor Veil','Dust Marker','Straight Punch','Kunai Throw','Water Splash','Guard','Genjutsu Release'];
const copy=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,value=.1){const old=Math.random;Math.random=()=>value;try{return fn();}finally{Math.random=old;}}
function fixture(){
 const run=ensureIntegratedRun({seed:'illusions73',day:1,jonin:{name:'Sensei',primary:'Genjutsu',affinity:'Fire',knownTechniques:labels},squad:generateSquad('illusions73')});
 const s=base.createCombat(run),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');
 s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai'],supplies:{Kunai:4},training:{},stats:{...a.stats,Control:50,Agility:50,Perception:50},disciplines:{...a.disciplines,Genjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:[T.Guard],coreTrait:'Calm'},{...e,id:'target',hp:1000,maxHp:1000,conditions:{},training:{},stats:{...e.stats,Agility:50,Resolve:50,Perception:50}}];
 s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;s.inventory['marking-sachet']=2;delete s.gauge;return s;
}
const actor=s=>s.combatants[0],target=s=>s.combatants[2];
const preview=(s,id)=>base.getActionPreview(s,actor(s).id,id,'target');

test('three existing illusion commands enforce their sensory gates before spending a turn or chakra',()=>{
 for(const [id,flag] of [['false-sound','hearingAvailable'],['distracting-image','sightAvailable'],['minor-veil','sightAvailable']]){
  const s=fixture();target(s)[flag]=false;const original=copy(s);
  assert.equal(preview(s,id),null);assert.deepEqual(copy(base.playerAct(s,id,'target')),copy(s));assert.equal(timeline.playerAct(s,id,'target'),s);assert.deepEqual(copy(s),original);
 }
});
test('missing sensory flags preserve ordinary targets; sight and hearing are independent',()=>{
 const s=fixture();for(const id of ['false-sound','distracting-image','minor-veil'])assert.ok(preview(s,id));
 target(s).sightAvailable=false;assert.ok(preview(s,'false-sound'));target(s).sightAvailable=true;target(s).hearingAvailable=false;assert.ok(preview(s,'distracting-image'));assert.ok(preview(s,'minor-veil'));
});
test('all three remain zero damage through production adjustments, preserving Guard, Sleep and Substitution',()=>fixed(()=>{
 for(const [id,condition] of [['false-sound','accuracy-down'],['distracting-image','off-balance'],['minor-veil','veiled-target']]){
  let s=applyPlaytestCombatFixes(fixture());s.combatants[2]=prepareSubstitution(applyCondition({...target(s),guarding:true},'sleep','illusion'));
  const out=base.playerAct(s,id,'target');assert.equal(target(out).hp,1000);assert.equal(target(out).guarding,true);assert.ok(target(out).substitutionPrepared);assert.ok(hasCondition(target(out),'sleep'));assert.equal(target(out).conditions[condition].source,'illusion');assert.equal(preview(s,id).maxDamage,0);
 }
}));
test('Dust Marker cannot spend the physical opening created by Distracting Image',()=>fixed(()=>{
 let s=applyPlaytestCombatFixes(fixture());s=base.playerAct(s,'distracting-image','target');const opening=copy(target(s).conditions['off-balance']);
 const marked=base.playerAct(s,'dust-marker','target');assert.equal(target(marked).hp,1000);assert.ok(hasCondition(target(marked),'dust-mark'));assert.deepEqual(target(marked).conditions['off-balance'],opening);assert.equal(marked.inventory['marking-sachet'],1);
 const struck=base.playerAct(marked,'straight-punch','target');assert.ok(target(struck).hp<1000);assert.ok(!hasCondition(target(struck),'off-balance'));
}));
test('physical opening survives ninjutsu, missed attacks, clones and Substitution until actually exploited',()=>{
 for(const mode of ['ninjutsu','miss','clone','substitution']){
  const s=fixture();s.combatants[2]=applyCondition(target(s),'off-balance','illusion');
  if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitution')s.combatants[2]=prepareSubstitution(target(s));
  const out=fixed(()=>base.playerAct(s,mode==='ninjutsu'?'water-splash':'straight-punch','target'),mode==='miss'?.999:.1);assert.ok(hasCondition(target(out),'off-balance'),mode);
 }
});
test('resisted deliveries build exposure, misses and clone diversion do not, and browsing is read-only',()=>{
 for(const mode of ['resisted','miss','clone'])for(const id of ['false-sound','distracting-image','minor-veil']){
  const s=fixture();if(mode==='clone')s.combatants[2]=prepareClone(target(s));const before=copy(s);preview(s,id);assert.deepEqual(copy(s),before);
  let calls=0;const old=Math.random;Math.random=()=>mode==='miss'?.999:mode==='resisted'?(++calls===3?.999:.1):.1;
  let out;try{out=base.playerAct(s,id,'target');}finally{Math.random=old;}
  assert.equal(target(out).illusionExposure?.[id]||0,mode==='resisted'?1:0);assert.deepEqual(target(out).conditions,{});
 }
});
test('illusion conditions require Release rather than physical cures and never stack aim penalties',()=>fixed(()=>{
 const s=fixture();let observer=applyCondition(actor(s),'veiled-target','illusion',{casterId:'target',power:20});observer=applyCondition(observer,'accuracy-down','illusion');
 assert.equal(accuracyPenalty(observer,target(s),T['Straight Punch']),20);assert.equal(accuracyPenalty(observer,{id:'partner'},T['Straight Punch']),15);assert.equal(cureCondition(observer,'veiled-target'),observer);
 s.combatants[0]=observer;const out=base.playerAct(s,'genjutsu-release',observer.id);assert.ok(!hasCondition(actor(out),'veiled-target'));assert.ok(hasCondition(actor(out),'accuracy-down'));
}));
test('saved illusion command refresh preserves costs, counters, conditions, inventory, order and paid snapshots',()=>{
 const s=fixture();s.combatRulesVersion=53;s.gauge={clock:12,readyAt:{[actor(s).id]:12,target:20},turns:{}};
 actor(s).actions=actor(s).actions.map(a=>['false-sound','distracting-image','minor-veil'].includes(a.id)?{...a,description:'saved description',tags:a.tags.filter(t=>t!=='Visual'),cost:9,originalCost:6}:a);
 actor(s).cooldowns={'minor-veil':1,'false-sound':4};actor(s).illusionExposure={'false-sound':2};actor(s).casting={actionId:'minor-veil',targetId:'target',remainingSteps:2,reservedChakra:9,rolledAction:copy(actor(s).actions.find(a=>a.id==='minor-veil'))};
 const original=copy(s),out=upgradeCombatRules(s);assert.deepEqual(copy(s),original);assert.equal(actor(out).actions.find(a=>a.id==='minor-veil').cost,9);assert.ok(actor(out).actions.find(a=>a.id==='minor-veil').tags.includes('Visual'));
 assert.deepEqual({...out,combatants:out.combatants.map(a=>({...a,actions:[]}))},{...s,combatants:s.combatants.map(a=>({...a,actions:[]}))});assert.equal(upgradeCombatRules(out),out);
});
test('legacy paid casts without a snapshot retain the pre-refresh command, including targeting',()=>{
 const s=fixture();s.combatRulesVersion=53;actor(s).actions=actor(s).actions.map(a=>a.id==='minor-veil'?{...a,tags:['Genjutsu','Defensive'],description:'old veil'}:a);actor(s).casting={actionId:'minor-veil',targetId:'target',reservedChakra:6,remainingSteps:2};
 const out=upgradeCombatRules(s);assert.equal(actor(out).casting.rolledAction.description,'old veil');assert.ok(!actor(out).casting.rolledAction.tags.includes('Visual'));assert.equal(actor(out).casting.remainingSteps,2);assert.equal(actor(out).chakra,100);
});
test('new delayed visual casts recheck sight after reload without refunding their committed cost',()=>fixed(()=>{
 const s=fixture();actor(s).jonin={...actor(s).jonin,handSignSpeed:20};s.order=[actor(s).id,'partner',actor(s).id];
 const started=copy(timeline.playerAct(s,'minor-veil','target'));assert.ok(actor(started).casting);const paid=actor(started).chakra;target(started).sightAvailable=false;
 const out=timeline.playerAct(started,'guard','partner');assert.ok(!actor(out).casting);assert.equal(actor(out).chakra,paid);assert.ok(!hasCondition(target(out),'veiled-target'));assert.ok(out.log.some(l=>l.includes('no longer valid')));
}));
test('reconciliation retains shipped command identities, base costs, cooldowns and effect chances',()=>{
 for(const [label,cost,cd,chance] of [['False Sound',5,1,55],['Distracting Image',6,2,45],['Minor Veil',6,2,55]]){assert.equal(T[label].cost,cost);assert.equal(T[label].cooldown,cd);assert.equal(T[label].debuff.baseChance,chance);}
 for(const alias of ['Misplaced Footfall','False Reach','Borrowed Shadow'])assert.equal(T[alias],undefined);
});
