import fs from 'node:fs';
import {applyPlaytestCombatFixes} from '../src/combat.js';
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

const comparisons=[];
for(const stat of [35,50,80]){const plain=applyPlaytestCombatFixes(fixture());for(const a of plain.combatants){a.stats=Object.fromEntries(Object.keys(a.stats).map(k=>[k,stat]));a.disciplines=Object.fromEntries(Object.keys(a.disciplines).map(k=>[k,stat]));a.tool=stat;}const mark=reload(plain);mark.combatants[2]=applyCondition(target(mark),'dust-mark','physical',{callerSide:'ally'});const stacked=reload(mark);stacked.combatants[0]=applyCondition(actor(stacked),'accuracy-up','support');stacked.combatants[2]=applyCondition(target(stacked),'called-opening','teamwork',{callerId:'partner',callerSide:'ally'});
 for(const action of ['kunai-throw','straight-punch','static-pulse']){const baseline=preview(plain,action),marked=preview(mark,action),combined=preview(stacked,action);comparisons.push({stat,action,baselineHit:baseline.hitChance,markedHit:marked.hitChance,combinedHit:combined.hitChance});if(action==='kunai-throw')assert.equal(marked.hitChance,combined.hitChance);else assert.equal(marked.hitChance,baseline.hitChance);}
 const bitter=fixed(()=>base.playerAct(plain,'bitterleaf-flick','target')),kunai=fixed(()=>base.playerAct(plain,'kunai-throw','target'));comparisons.push({stat,action:'bitterleaf-flick',damage:1000-target(bitter).hp,kunaiDamage:1000-target(kunai).hp,poisonChance:preview(plain,'bitterleaf-flick').debuffChance,packetSpent:plain.inventory['bitterleaf-packet']-bitter.inventory['bitterleaf-packet']});
}
fs.mkdirSync('docs/balance-review-v72',{recursive:true});fs.writeFileSync('docs/balance-review-v72/comparison.json',JSON.stringify({passed:true,scope:'Controlled production previews and resolver examples; not encounter-frequency or whole-economy validation.',comparisons},null,2));console.log(JSON.stringify(comparisons,null,2));
