import fs from 'node:fs';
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

const comparisons=[];
for(const stat of [35,50,80])for(const id of ['false-sound','distracting-image','minor-veil']){
 const s=applyPlaytestCombatFixes(fixture());for(const a of s.combatants){a.stats=Object.fromEntries(Object.keys(a.stats).map(k=>[k,stat]));a.disciplines=Object.fromEntries(Object.keys(a.disciplines).map(k=>[k,stat]));}
 const before=preview(s,id),out=fixed(()=>base.playerAct(s,id,'target')),repeated=preview(out,id),again=copy(out);target(again).illusionExposure[id]=3;
 assert.equal(target(out).hp,1000);assert.equal(repeated.debuffChance,Math.max(10,before.debuffChance-10));
 const victim=target(out),normal=base.getActionPreview(s,victim.id,victim.actions[0]?.id,actor(s).id);
 comparisons.push({stat,action:id,deliveryChance:before.hitChance,effectAfterDelivery:before.debuffChance,afterOneExposure:repeated.debuffChance,afterThreeExposures:preview(again,id).debuffChance,damage:1000-victim.hp,condition:copy(victim.conditions)});
}
const s=applyPlaytestCombatFixes(fixture()),normal=preview(s,'straight-punch').maxDamage,opened=fixed(()=>base.playerAct(s,'distracting-image','target')),marked=fixed(()=>base.playerAct(opened,'dust-marker','target'));
comparisons.push({action:'distracting-image-follow-up',punchBefore:normal,punchAfterOpening:preview(opened,'straight-punch').maxDamage,punchAfterDust:preview(marked,'straight-punch').maxDamage,openingSurvivesUtility:hasCondition(target(marked),'off-balance')});
assert.equal(preview(opened,'straight-punch').maxDamage,preview(marked,'straight-punch').maxDamage);assert.ok(preview(opened,'straight-punch').maxDamage>normal);
fs.mkdirSync('docs/balance-review-v73',{recursive:true});fs.writeFileSync('docs/balance-review-v73/comparison.json',JSON.stringify({passed:true,scope:'Controlled production resolver fixtures. Not encounter frequency, human balance testing or justification for new unlocks.',comparisons},null,2));console.log(JSON.stringify(comparisons,null,2));
