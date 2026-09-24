import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun, resolveIntegratedTraining, trainingCombatBonuses} from '../src/trainingIntegration.js';
import {createCombat} from '../src/combatFixes.js';
import {applyCombatGrowth} from '../src/combatGrowth.js';
const base = () => ensureIntegratedRun({seed:'integration-v6',day:7,trainingBlock:2,squadNumber:28,
 jonin:{name:'Sensei Test',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Ninja Tools',affinity:'Wind',mentorStyle:'Patient',priorities:{}},
 squad:generateSquad('integration-v6'), missions:{sentinel:'preserve'},equipmentState:{sentinel:'preserve'},inventory:{sentinel:7}});
const plan = (run,activities) => Array.from({length:5},(_,day)=>({squadActivityId:'none',assignments:Object.fromEntries(run.squad.map((s,i)=>[s.id,{activityId:activities[i] || 'rest',method:'solo',intensity:'light',target:s.visible.techniques[0]}]))}));
test('planner preserves combat learning, save fields and input while advancing exactly five days',()=>{
 const run=base();
 for(const s of run.squad) Object.assign(s.development,{techniquePracticeXp:{Substitution:11},techniqueUsage:{Substitution:4},techniqueProgress:{'Wind Cutter':30},techniqueSources:{Substitution:['academy']},customField:{keep:true}});
 const frozen=JSON.stringify(run);
 const result=resolveIntegratedTraining(run,plan(run,['control','strength','rest']));
 assert.equal(result.run.day,12);assert.equal(result.run.trainingBlock,3);assert.equal(result.report.dayReports.length,5);
 assert.deepEqual(result.run.missions,run.missions);assert.deepEqual(result.run.inventory,run.inventory);assert.deepEqual(result.run.equipmentState,run.equipmentState);
 for(const s of result.run.squad){assert.equal(s.development.techniquePracticeXp.Substitution,11);assert.equal(s.development.techniqueUsage.Substitution,4);assert.equal(s.development.techniqueProgress['Wind Cutter'],30);assert.deepEqual(s.development.customField,{keep:true});}
 assert.equal(JSON.stringify(run),frozen);
 assert.ok(result.run.squad[0].hidden.attributes.Control > run.squad[0].hidden.attributes.Control);
});
test('discipline, hand signs, weapon and jutsu practice reach live combat without hydration double awards',()=>{
 let run=base();const trained=resolveIntegratedTraining(run,plan(run,['ninjutsu','handSigns','jutsuMastery'])).run;
 const first=trained.squad[0], second=trained.squad[1],third=trained.squad[2];
 assert.ok(trainingCombatBonuses(first).disciplines.Ninjutsu>0);
 assert.ok(second.development.handSignSpeed>run.squad[1].development.handSignSpeed);
 assert.ok(third.development.techniquePracticeXp[third.visible.techniques[0]]>0);
 const battle=createCombat(trained), actor=battle.combatants.find(a=>a.id===first.id);
 assert.ok(actor.disciplines.Ninjutsu>first.hidden.disciplineAptitudes.Ninjutsu);
 assert.equal(battle.combatants.find(a=>a.kind==='jonin').name,'Sensei Test');
 assert.deepEqual(ensureIntegratedRun(trained).squad[0].development.combatTrainingGains,first.development.combatTrainingGains);
 const weapons=resolveIntegratedTraining(run,plan(run,['weapons','guard','evasion'])).run;
 assert.ok(trainingCombatBonuses(weapons.squad[0]).weapons>0);
 assert.ok(trainingCombatBonuses(weapons.squad[1]).guardReduction>0);
 assert.ok(trainingCombatBonuses(weapons.squad[2]).evasion>0);
});
test('invalid supervision cannot advance or mutate a plan, and squad drills consume only five days',()=>{
 const run=base(), schedule=plan(run,['strength','strength','strength']);
 Object.values(schedule[0].assignments).forEach(a=>a.method='jonin');
 const snapshot=JSON.stringify(run);assert.throws(()=>resolveIntegratedTraining(run,schedule));assert.equal(JSON.stringify(run),snapshot);
 const drills=Array.from({length:5},()=>({squadActivityId:'formation',assignments:{}}));
 const result=resolveIntegratedTraining(run,drills);
 assert.equal(result.run.day,12);assert.ok(result.run.teamwork>run.teamwork);
 assert.equal(result.report.dayReports.length,5);
});
