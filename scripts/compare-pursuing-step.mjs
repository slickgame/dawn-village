// Review-only candidates injected into isolated combat fixtures, never into saves.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as combat from '../src/combatBase.js';
import {applyCondition} from '../src/combatConditions.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
const oldRandom=Math.random;
const run=ensureIntegratedRun({seed:'pursuit-v63',day:1,jonin:{name:'Sensei',primary:'Taijutsu',knownTechniques:['Straight Punch','Driving Strike']},squad:generateSquad('pursuit-v63')});
const original=JSON.stringify(run);
const rows=[];
try{
 Math.random=()=>.5;
 const template=combat.createCombat(run),hero=template.combatants.find(a=>a.kind==='jonin'),enemy=template.combatants.find(a=>a.side==='enemy');
 for(const matchup of [{name:'favorable',perception:80,agility:30,evasion:0},{name:'matched',perception:50,agility:50,evasion:0},{name:'evasive',perception:20,agility:90,evasion:5}]){
  for(const conditions of [[],['slow'],['off-balance'],['slow','off-balance']])for(const impaired of [false,true]){
   const eligible=conditions.length>0;
   const variants=[
    {name:'Straight Punch',action:T['Straight Punch']},
    {name:'Driving Strike',action:T['Driving Strike']},
    {name:'Standalone Pursuing Step proposal',action:{...T['Straight Punch'],id:'review-pursuing-step',label:'Review Pursuing Step',cooldown:2,accuracyBase:T['Straight Punch'].accuracyBase+(eligible?10:0)}},
    {name:'Driving Strike accuracy refinement proposal',action:{...T['Driving Strike'],accuracyBase:T['Driving Strike'].accuracyBase+(eligible?10:0)}}
   ];
   const results=[];
   for(const {name,action} of variants){
    let actor={...hero,coreTrait:'Calm',hp:1000,maxHp:1000,chakra:100,maxChakra:100,conditions:{},cooldowns:{},training:{},stats:{...hero.stats,Strength:50,Perception:matchup.perception},disciplines:{...hero.disciplines,Taijutsu:50},actions:[action]};
    if(impaired)actor=applyCondition(actor,'accuracy-down');
    let target={...enemy,id:'target',hp:1000,maxHp:1000,conditions:{},guarding:false,training:{evasion:matchup.evasion},stats:{...enemy.stats,Agility:matchup.agility}};
    for(const id of conditions)target=applyCondition(target,id);
    const state={...template,combatants:[actor,target],order:[actor.id,actor.id],turnIndex:0,winner:null,log:[],inventory:{}};delete state.gauge;
    const preview=combat.getActionPreview(state,actor.id,action.id,target.id);
    let hits=0,totalDamage=0,landedDamage=null;
    for(let roll=0;roll<100;roll++){
     let calls=0;Math.random=()=>++calls===1?(roll+.5)/100:.5;
     const out=combat.playerAct(JSON.parse(JSON.stringify(state)),action.id,target.id);
     const damage=1000-out.combatants.find(a=>a.id==='target').hp;
     if(damage){hits++;totalDamage+=damage;if(landedDamage!==null)assert.equal(damage,landedDamage);landedDamage=damage;assert.ok(damage>=preview.minDamage&&damage<=preview.maxDamage);}
     assert.equal(out.combatants.find(a=>a.id===actor.id).chakra,100);
     assert.deepEqual(out.inventory,{});
    }
    assert.equal(hits,preview.hitChance,`${matchup.name}/${conditions}/${impaired}/${name}: preview and resolver disagree`);
    results.push({name,hitChance:preview.hitChance,landedDamage,meanDamageAtMidpointRoll:totalDamage/100,previewRange:[preview.minDamage,preview.maxDamage],cooldown:action.cooldown||0});
   }
   rows.push({matchup:matchup.name,targetConditions:conditions,attackerAccuracyDown:impaired,results});
  }
 }
 assert.equal(JSON.stringify(run),original);
 const matched=rows.find(r=>r.matchup==='matched'&&r.targetConditions.length===1&&r.targetConditions[0]==='off-balance'&&!r.attackerAccuracyDown);
 assert.equal(matched.results[0].hitChance,96);assert.equal(matched.results[1].hitChance,90);assert.equal(matched.results[2].hitChance,99);assert.equal(matched.results[3].hitChance,99);
 assert.ok(matched.results[1].landedDamage>matched.results[0].landedDamage);
 for(const row of rows.filter(r=>!r.targetConditions.length))assert.deepEqual(row.results[3],{...row.results[1],name:row.results[3].name});
 const report={scope:'24 controlled matchups, four actions each, 100 exact accuracy samples each: 9600 isolated production-resolver commands. Candidates are fixture-only.',sourceHead:'e8567f707a8a3f8e581046e34faeffc832bd286f',assumptions:['Conditions and knowledge are seeded, not earned; no mission-frequency claim.','Damage RNG fixed at midpoint; meanDamageAtMidpointRoll is not a full damage-distribution expectation.','Standalone proposal uses Straight Punch damage/base accuracy, +10 percentage points before cap only on Slow or Off-Balance, cooldown 2.','Refinement keeps current Driving Strike power, Off-Balance bonus and cooldown; adds the same conditional accuracy before cap.','Target Slow does not itself reduce the Agility stat used by accuracy.','One isolated action; cooldown opportunity cost, acquisition, turn timing, kills and enemy responses are not simulated.'],rows};
 fs.mkdirSync('docs/balance-review-v63',{recursive:true});
 fs.writeFileSync('docs/balance-review-v63/pursuing-step.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({commands:9600,matchups:rows.length,matchedOffBalance:matched},null,2));
}finally{Math.random=oldRandom;}
