import assert from 'node:assert/strict';
import {test} from 'node:test';
import {elementPracticePresentation} from '../src/elementPracticePresentation.js';
import {FIELD_PRACTICE_BALANCE,previewFieldPractice,resolveFieldPractice} from '../src/fieldPractice.js';
import {generateSquad} from '../src/generator.js';
import {acceptHerb,deployHerb} from '../src/herbMission.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {grantStudentTechniqueProgress} from '../src/techniqueLearning.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';

// Disposable source records; grants and receipts come from the real progression APIs.
function fieldRun({learning=0}={}) {
 const seed='element-presentation-v246';
 const squad=generateSquad(seed);
 squad[0].hidden.affinity='Wind';squad[0].visible.affinity='Wind';
 squad[0].hidden.attributes.Control=50;
 let run=ensureMissionState(ensureIntegratedRun({seed,day:3,squad,jonin:{name:'Rin',affinity:'Fire',primary:'Ninjutsu',specialty:'Generalist',knownTechniques:['Ember Shot']}}));
 const actorId=run.squad[0].id;
 for(const [label,amount] of [['Wind Cutter',100],...(learning?[['Focused Gust',learning]]:[])]){
  const granted=grantStudentTechniqueProgress(run.squad[0],label,amount,{type:'Self Discovery',day:2,detail:'Disposable presentation test prior study.'});
  assert.equal(granted.error,undefined);
  run.squad=run.squad.map(s=>s.id===actorId?granted.student:s);
 }
 const accepted=acceptHerb(run);assert.equal(accepted.ok,true,accepted.reason);
 const deployed=deployHerb(accepted.run,{branching:true});assert.equal(deployed.ok,true,deployed.reason);
 return {run:deployed.run,actorId};
}
const choices=(actorId,mode)=>({mode,element:'Wind',actorId,...(mode==='known'?{technique:'Wind Cutter'}:{})});
function actual(mode,options){
 const {run,actorId}=fieldRun(options);
 const preview=previewFieldPractice(run,choices(actorId,mode));assert.equal(preview.ok,true,preview.reason);
 const resolved=resolveFieldPractice(run,choices(actorId,mode));assert.equal(resolved.ok,true,resolved.reason);
 return {run,actorId,preview,receipt:JSON.parse(JSON.stringify(resolved.outcome)),after:resolved.run};
}

test('element forecast and reloaded receipt retain the same original resource snapshot',()=>{
 for(const mode of ['nature','known','learn']){
  const {run,actorId,preview,receipt}=actual(mode);
  const identity=structuredClone(receipt);
  const actor=routeFieldState(run).actors.find(a=>a.id===actorId);
  const forecast=elementPracticePresentation(preview,{mode,maxChakra:actor.maxChakra});
  const result=elementPracticePresentation(receipt,{result:true,maxChakra:actor.maxChakra});
  assert.deepEqual(forecast.costs,result.costs);
  assert.deepEqual(result.costs.map(({resource,before,after,delta})=>({resource,before,after,delta})),[
   {resource:'chakra',before:actor.chakra,after:actor.chakra-6,delta:-6},
   {resource:'fatigue',before:preview.fatigueBefore,after:preview.fatigueBefore+4,delta:4}
  ]);
  assert.equal(result.costs[0].max,actor.maxChakra);assert.equal(result.costs[1].max,100);
  assert.equal(result.before,preview.before);assert.equal(result.after,preview.after);
  assert.deepEqual(receipt,identity,'presentation cannot modify the persisted receipt');
 }
});

test('known practice labels technique XP separately from derived proficiency and never claims an unlock',()=>{
 const {preview,receipt}=actual('known');
 const display=elementPracticePresentation(receipt,{result:true});
 assert.equal(display.before,preview.before);assert.equal(display.after,preview.after);
 assert.equal(display.practiceXp,FIELD_PRACTICE_BALANCE.practiceXp);
 assert.equal(display.gain,'+3 technique XP');assert.equal(display.percent,true);
 assert.equal(display.learned,false);assert.equal(display.kind,'practice');
 assert.match(display.note,/XP and proficiency are separate/);
 assert.doesNotMatch(display.title,/learned|mastered/i);
});

test('permanent nature at99 advertises the actual capped one-point gain',()=>{
 const {run,actorId}=fieldRun();
 run.squad.find(s=>s.id===actorId).development.natureProficiencies={Wind:99};
 const preview=previewFieldPractice(run,choices(actorId,'nature'));assert.equal(preview.ok,true);
 const display=elementPracticePresentation(preview,{mode:'nature'});
 assert.equal(display.before,99);assert.equal(display.after,100);assert.equal(display.delta,1);
 assert.equal(display.gain,'+1 nature proficiency');assert.equal(display.percent,false);
 assert.match(display.note,/Permanent/);assert.match(display.note,/100/);
});

test('partial learning and completed100-point unlock make distinct forecast and result promises',()=>{
 const partial=elementPracticePresentation(actual('learn').receipt,{result:true});
 assert.equal(partial.before,0);assert.equal(partial.after,25);assert.equal(partial.gain,'+25 learning points');
 assert.equal(partial.learned,false);assert.equal(partial.kind,'learning');assert.equal(partial.percent,false);
 assert.match(partial.note,/100% learning/);
 const unlock=actual('learn',{learning:75});
 assert.ok(unlock.after.squad.find(s=>s.id===unlock.actorId).visible.techniques.includes('Focused Gust'));
 const forecast=elementPracticePresentation(unlock.receipt);
 const result=elementPracticePresentation(unlock.receipt,{result:true});
 assert.equal(forecast.before,75);assert.equal(forecast.after,100);assert.equal(forecast.kind,'learning');
 assert.match(forecast.note,/will make the technique usable/);
 assert.equal(result.kind,'learned');assert.equal(result.learned,true);
 assert.equal(result.title,'Technique learned');assert.match(result.note,/Available in combat/);
});

test('historical research stays unavailable in combat and skipping advertises no resource change',()=>{
 const legacy={...actual('learn').receipt,research:true,before:75,after:90,label:'Legacy prototype learning'};
 const research=elementPracticePresentation(legacy,{result:true});
 assert.equal(research.kind,'research');assert.equal(research.learned,false);
 assert.equal(research.gain,'+15 research points');assert.match(research.note,/not combat-ready/);
 for(const input of [null,legacy]){
  const skipped=elementPracticePresentation(input,{skipped:true,result:true});
  assert.deepEqual(skipped.costs,[]);assert.equal(skipped.gain,null);assert.equal(skipped.kind,'skipped');
 }
});
