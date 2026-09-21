import test from 'node:test';
import assert from 'node:assert/strict';
import {projectedTimeline,rebuildTimelineOrder} from '../src/stableTimeline.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun,resolveIntegratedTraining} from '../src/trainingIntegration.js';
import {getTrainingProjection,resolveTrainingDay,TRAINING_ACTIVITIES,SQUAD_ACTIVITIES} from '../src/trainingDiscovery.js';
const run=()=>ensureIntegratedRun({seed:'v11',day:1,trainingBlock:0,squadNumber:1,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Fire',priorities:{},specialty:'Ninja Tools'},squad:generateSquad('v11')});
test('forecast shares execution ordering at round boundaries and retains the cast gap',()=>{
 const combatants=[{id:'a',hp:100,stats:{Agility:10}},{id:'b',hp:100,stats:{Agility:90}},{id:'j',hp:100,stats:{Agility:50},casting:{label:'Test',remainingSteps:2}}];
 const state={combatants,order:['b','j','a'],turnIndex:2},snapshot=JSON.stringify(state),entries=projectedTimeline(state,null,8);
 assert.deepEqual(entries.slice(0,3).map(e=>e.type==='cast'?'cast':e.actor.id),['a','b','cast']);assert.deepEqual(entries.filter(e=>e.type==='actor').slice(1,4).map(e=>e.actor.id),rebuildTimelineOrder(combatants));assert.equal(JSON.stringify(state),snapshot);
 combatants[0].stats.Agility=100;assert.deepEqual(projectedTimeline(state,null,8).slice(0,3).map(e=>e.type==='cast'?'cast':e.actor.id),['a','a','cast']);
});
test('all training projections bound actual gains without mutating input',()=>{
 for(const focus of TRAINING_ACTIVITIES){const r=run(),student=r.squad[0],assignment={activityId:focus.id,method:'solo',intensity:'standard',target:student.visible.techniques[0]},before=JSON.stringify(r);
 const projection=getTrainingProjection(r,student.id,assignment);assert.equal(JSON.stringify(r),before);
 const assignments=Object.fromEntries(r.squad.map(s=>[s.id,{...assignment,target:s.visible.techniques[0]}])),actual=resolveTrainingDay(r,assignments,'none').report.results[0];
 for(const gain of actual.focusGains){const p=projection.projectedGains.find(g=>g.key===gain.key);assert.ok(p,focus.id);assert.ok(gain.gain>=p.min-1e-8&&gain.gain<=p.max+1e-8,focus.id);}}
});
test('intensity changes expected gains; capped stats promise no extra gains',()=>{
 const r=run(),s=r.squad[0],get=intensity=>getTrainingProjection(r,s.id,{activityId:'strength',method:'solo',intensity}).projectedGains[0];assert.ok(get('hard').min>get('light').min);s.hidden.attributes.Strength=99;assert.equal(get('hard').max,0);
});
test('four visible drills have distinct development; earned proficiency reaches combat',()=>{
 assert.deepEqual(SQUAD_ACTIVITIES.filter(a=>!a.retired&&a.consumesDay).map(a=>a.id),['formation','defensive','survival','sparring']);
 for(const [id,key] of [['defensive','Guard'],['sparring','Taijutsu']]){const r=run(),result=resolveIntegratedTraining(r,Array.from({length:5},()=>({squadActivityId:id,assignments:{}})));assert.ok(result.run.squad[0].development.combatTrainingGains[key]>0);assert.equal(result.report.dayReports[0].results.length,3);}
 const r=run(),after=resolveTrainingDay(r,{},'survival');assert.equal(after.run.squad[0].hidden.attributes.Perception,r.squad[0].hidden.attributes.Perception+.5);
});
