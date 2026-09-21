import test from 'node:test';
import assert from 'node:assert/strict';
import {projectedTimeline} from '../src/handSignTimeline.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {restartCombat, getAvailableActions, getCastProjection, playerAct, getCurrentActor, getTimelineEntries} from '../src/combat.js';
function fixture(remaining){return {turnIndex:0,order:['a','b','j'],combatants:[{id:'a',name:'Genin A',hp:100},{id:'b',name:'Genin B',hp:100},{id:'j',name:'Jonin',hp:100,casting:{label:'Jutsu',remainingSteps:remaining}}]};}
for(const remaining of [0,1,2,3])test(`pending cast with ${remaining} remaining actions occupies the matching execution gap`,()=>{
 const s=fixture(remaining),snapshot=JSON.stringify(s),entries=projectedTimeline(s,null,10),castIndex=entries.findIndex(e=>e.type==='cast');
 assert.equal(entries.slice(0,castIndex).filter(e=>e.type==='actor').length,remaining);assert.equal(entries.filter(e=>e.type==='cast').length,1);assert.equal(JSON.stringify(s),snapshot);
});
test('proposed cast excludes its preparation action and skips defeated actors',()=>{
 const s=fixture(1);delete s.combatants[2].casting;s.order=['a','dead','b','j'];s.combatants.push({id:'dead',hp:0});s.turnIndex=3;
 const entries=projectedTimeline(s,{actorId:'j',label:'Jutsu',delaySteps:2},10),at=entries.findIndex(e=>e.type==='cast');assert.deepEqual(entries.slice(0,at).map(e=>e.actor.id),['j','a','b']);
});
test('live countdown and projected execution agree after preparation and intervening turns',()=>{
 const run=ensureIntegratedRun({seed:'v10-cast',day:1,trainingBlock:0,squadNumber:12,jonin:{name:'Sensei Test',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Fire',priorities:{},specialty:'Ninja Tools'},squad:generateSquad('v10-cast')});
 let state=restartCombat(run);const jonin=state.combatants.find(a=>a.kind==='jonin'),allies=state.combatants.filter(a=>a.side==='ally'&&a.id!==jonin.id),enemies=state.combatants.filter(a=>a.side==='enemy');
 state={...state,order:[jonin.id,...allies.map(a=>a.id),...enemies.map(a=>a.id)],turnIndex:0};
 const action=getAvailableActions(jonin).find(a=>!a.disabled&&a.handSignCast?.delaySteps>0&&a.handSignCast.delaySteps<3);assert.ok(action,'fixture must have a delayed jutsu');
 const delay=getCastProjection(state,jonin.id,action.id).delaySteps,originalRandom=Math.random;Math.random=()=>.5;
 try {
  state=playerAct(state,action.id,enemies[0].id);const pending=state.combatants.find(a=>a.id===jonin.id).casting;assert.ok(pending);assert.equal(pending.remainingSteps,delay);
  const entries=getTimelineEntries(state),at=entries.findIndex(e=>e.type==='cast'&&e.actor.id===jonin.id);assert.equal(entries.slice(0,at).filter(e=>e.type==='actor').length,delay);
  for(let step=0;step<delay;step++){const current=getCurrentActor(state),guard=getAvailableActions(current).find(a=>a.id==='guard');assert.ok(guard);state=playerAct(state,guard.id,null);}
  assert.equal(state.combatants.find(a=>a.id===jonin.id).casting,null);assert.ok(state.log.some(line=>line.includes('finishes casting')));
 } finally {Math.random=originalRandom;}
});

test('an existing cast can release after the current actor starts a different cast',()=>{
 const s=fixture(1),entries=projectedTimeline(s,{actorId:'a',label:'Second jutsu',delaySteps:2},10);
 assert.equal(entries[1].type,'cast');assert.equal(entries[1].actor.id,'j');
 const proposed=entries.findIndex(e=>e.proposed);assert.equal(entries.slice(0,proposed).filter(e=>e.type==='actor').length,3);
});
