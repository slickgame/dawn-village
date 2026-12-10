import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateSquad} from '../src/generator.js';
import {acceptHerb,deployHerb} from '../src/herbMission.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {enterRouteNode,resolveRouteNode,dismissRouteOutcome,routeStatus} from '../src/missionRoute.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {handSignCandidates,previewHandSigns} from '../src/handSignFieldPractice.js';
import {handSignPresentation} from '../src/handSignPresentation.js';
import {applyFieldRelationshipEvent} from '../src/relationships.js';

const checked=result=>{assert.equal(result.ok,true,result.reason);return result.run;};
function enteredHands(){
 const seed='hand-presentation-v247';
 let run=ensureMissionState(ensureIntegratedRun({seed,day:3,squad:generateSquad(seed),jonin:{name:'Rin',affinity:'Wind',primary:'Ninjutsu',specialty:'Generalist'}}));
 run=checked(deployHerb(checked(acceptHerb(run)),{branching:true}));
 let map=routeFieldState(run).routeMap;
 const target=map.nodes.find(n=>n.event==='hands');assert.ok(target,'the test seed has an authored Hand-sign stop');
 const reaches=id=>{const n=map.nodes.find(n=>n.id===id);return id===target.id||n.stage<target.stage&&n.next.some(reaches);};
 while(true){
  map=routeFieldState(run).routeMap;
  const next=map.nodes.find(n=>routeStatus(map,n)==='Reachable'&&reaches(n.id));assert.ok(next);
  run=checked(enterRouteNode(run,next.id));if(next.id===target.id)return run;
  run=checked(resolveRouteNode(run,{mode:['midpoint','herbSurvey'].includes(next.event)?'leave':'skip'},next.id));
  run=checked(dismissRouteOutcome(run));
 }
}
const choice=(run,exercise)=>({mode:'hands',exercise,actorId:run.squad[0].id,...(exercise==='pair'?{partnerId:run.squad[1].id}:{})});
const receipt=(run,c)=>routeFieldState(checked(resolveRouteNode(run,c,routeFieldState(run).routeMap.active))).routeMap.outcome;

test('all three forecasts preserve the actual engine speed and fatigue bounds without spending chakra',()=>{
 const run=enteredHands();
 for(const exercise of ['steady','push','pair']){
  const preview=previewHandSigns(run,choice(run,exercise));assert.equal(preview.ok,true);
  const identity=structuredClone(preview);const shown=handSignPresentation(preview);
  assert.equal(shown.rows.length,exercise==='pair'?2:1);
  for(let i=0;i<shown.rows.length;i++){
   const row=shown.rows[i],p=preview.participants[i];
   assert.deepEqual(row.speed,{before:p.before,min:p.afterMin,max:p.after,gainMin:p.afterMin-p.before,gainMax:p.after-p.before});
   assert.deepEqual(row.fatigue,{before:p.fatigueBefore,min:p.fatigueBefore+p.fatigueMin,max:p.fatigueBefore+p.fatigue,gainMin:p.fatigueMin,gainMax:p.fatigue});
   assert.deepEqual(row.chakra,{before:p.chakraBefore,after:p.chakraBefore,cost:0});
  }
  assert.deepEqual(shown.relationships,[],'forecasts cannot promise rapport');assert.deepEqual(preview,identity);
 }
});

test('saved push receipt uses one exact committed roll after JSON reload instead of its retained forecast minimum',()=>{
 const run=enteredHands(),c=choice(run,'push'),preview=previewHandSigns(run,c);
 const saved=JSON.parse(JSON.stringify(receipt(run,c))),identity=structuredClone(saved);
 const shown=handSignPresentation(saved,{result:true});
 assert.ok(saved.after>=preview.afterMin&&saved.after<=preview.after);
 assert.equal(shown.rows[0].speed.min,saved.after);assert.equal(shown.rows[0].speed.max,saved.after);
 assert.equal(shown.rows[0].speed.before,saved.before);
 assert.equal(shown.rows[0].fatigue.min,saved.fatigueBefore+saved.fatigue);
 assert.equal(shown.rows[0].fatigue.max,saved.fatigueBefore+saved.fatigue);
 assert.equal(shown.rows[0].fatigue.gainMin,saved.fatigue);assert.equal(shown.rows[0].fatigue.gainMax,saved.fatigue);
 assert.deepEqual(saved,identity,'rendering a saved receipt is read-only');
});

test('near100 speed presents the capped actual gain for steady, demanding and paired practice',()=>{
 for(const exercise of ['steady','push','pair']){
  const run=enteredHands();run.squad[0].development.handSignSpeed=99.75;
  const c=choice(run,exercise),preview=previewHandSigns(run,c);assert.equal(preview.ok,true);
  const forecast=handSignPresentation(preview).rows[0],result=handSignPresentation(receipt(run,c),{result:true}).rows[0];
  for(const row of [forecast,result]){
   assert.equal(row.speed.before,99.75);assert.equal(row.speed.min,100);assert.equal(row.speed.max,100);
   assert.equal(row.speed.gainMin,.25);assert.equal(row.speed.gainMax,.25);
  }
 }
});

test('legacy single-person receipts retain their original row without inventing an exercise',()=>{
 const run=enteredHands(),saved=receipt(run,choice(run,'steady'));
 const legacy={...saved};delete legacy.participants;delete legacy.exercise;delete legacy.kind;
 const shown=handSignPresentation(JSON.parse(JSON.stringify(legacy)),{result:true});
 assert.equal(shown.rows.length,1);assert.equal(shown.rows[0].actorId,saved.actorId);
 assert.equal(shown.rows[0].speed.before,saved.before);assert.equal(shown.rows[0].speed.max,saved.after);
 assert.equal(shown.rows[0].chakra.after,saved.chakraBefore);
 assert.equal(legacy.exercise,undefined);
});

test('skipping never presents practice gains, costs, participants or rapport',()=>{
 const run=enteredHands(),saved=receipt(run,choice(run,'pair'));
 for(const record of [null,{text:'The squad continues.'},saved]){
  assert.deepEqual(handSignPresentation(record,{result:true,skipped:true}),{skipped:true,rows:[],relationships:[]});
 }
 assert.deepEqual(handSignPresentation({text:'Legacy skipped stop'},{result:true}).rows,[]);
});

test('rapport is displayed only from actual saved relationship changes and never from a forecast',()=>{
 let run=enteredHands();const actors=handSignCandidates(run,'pair'),history=[];
 for(const a of actors)for(const b of actors.filter(p=>p.id!==a.id))history.push({id:'test-support:'+a.id+':'+b.id,type:'routine-cohesion',intensity:20,positive:true,fromId:a.id,towardId:b.id});
 run=applyFieldRelationshipEvent(run,history);let found;
 for(const a of actors)for(const b of actors.filter(p=>p.id!==a.id)){
  const saved=receipt(run,{mode:'hands',exercise:'pair',actorId:a.id,partnerId:b.id});
  if(saved.relationships.length)found=saved;
 }
 assert.ok(found,'this deterministic test history supports at least one real rapport result');
 const shown=handSignPresentation(JSON.parse(JSON.stringify(found)),{result:true});
 assert.deepEqual(shown.relationships,found.relationships);
 assert.deepEqual(handSignPresentation(found).relationships,[],'before practice remains conditional');
 const unchanged={...found,relationships:found.relationships.map(edge=>({...edge,changes:edge.changes.map(change=>({...change,after:change.before}))}))};
 assert.deepEqual(handSignPresentation(unchanged,{result:true}).relationships,[],'zero changes cannot claim improved rapport');
});
