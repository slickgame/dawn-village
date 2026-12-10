import assert from 'node:assert/strict';
import test from 'node:test';
import {actCat, catKey, catReport} from '../src/catMission.js';
import {newCatSearch} from '../src/catSearch.js';
import {resolveCheck} from '../src/fieldChecks.js';
import {HERB_TYPE, herbReport} from '../src/herbMission.js';
import {resolveRouteNode} from '../src/missionRoute.js';

const routeNode = '6:0';
const scout = {id:'scout',name:'Scout',hp:40,stats:{Perception:52,Resolve:46,Agility:44,Control:44}};
const partner = {...scout,id:'partner',name:'Partner'};
const rollPasses = (id,key,actor,skill,difficulty) => resolveCheck(id,key,actor,skill,{difficulty,partial:false}).progress >= 2;

function campaign(engine, event, id, rank = 'D') {
  const state = {
    stage:'route', step:0, rank, minutes:0, actors:[scout,partner], gains:{}, log:[], visited:[], clues:[],
    inventory:{}, loot:[], routeMap:{active:routeNode,visited:[],nodes:[{id:routeNode,event}]}
  };
  const mission = {id,rank,engine:engine==='cat'?'cat-v18':HERB_TYPE};
  if (engine==='cat') state.searchPlan = newCatSearch(id);
  return {missions:{activeMission:{...mission,[engine]:state}}};
}

function missionId(where, matches) {
  for (let index = 0; index < 200; index += 1) {
    const id = `v183-field-${where}-${index}`;
    if (matches(id)) return id;
  }
  assert.fail(`Missing a deterministic ${where} outcome`);
}

function investigate(run, mode, actor = scout) {
  const result = resolveRouteNode(run,{mode,actorId:actor.id},routeNode);
  assert.equal(result.ok,true,result.reason);
  return result.run;
}

const reload = run => JSON.parse(JSON.stringify(run));

test('Cat tracks and lane survey record the scout’s Perception once across a reload', () => {
  const id = missionId('cat-success', id => rollPasses(id,'search23:prints',scout,'Tracking',24) &&
    rollPasses(id,'search23:survey',scout,'Investigation',24) && rollPasses(id,'search23:witness',partner,'Negotiation',24));
  const before = campaign('cat','midpoint',id);
  const tracked = investigate(before,'prints');
  const surveyed = investigate(reload(tracked),'survey');
  const resolved = investigate(surveyed,'witness',partner);
  const afterWitness = resolved.missions.activeMission.cat;
  assert.equal(afterWitness.searchPlan.clues.length,3);
  assert.deepEqual(afterWitness.attributeEvidence,{[scout.id]:{Perception:true}});
  assert.deepEqual(catReport(reload(resolved)).attributeEvidence,afterWitness.attributeEvidence);
  assert.equal(before.missions.activeMission.cat.attributeEvidence,undefined);
});

test('an unsuccessful Cat tracking check provides no attribute evidence', () => {
  const id = missionId('cat-failure', id => !rollPasses(id,'search23:prints',scout,'Tracking',24));
  const result = investigate(campaign('cat','midpoint',id),'prints').missions.activeMission.cat;
  assert.deepEqual(result.searchPlan.clues,[]);
  assert.equal(result.attributeEvidence,undefined);
});

test('the legacy Cat tracking choice keeps its guaranteed sheltered approach', () => {
  const run = campaign('cat','midpoint','v183-legacy-cat');
  const cat = run.missions.activeMission.cat;
  delete cat.searchPlan;
  cat.stage = 'search';
  cat.used = [];
  const result = actCat(run,'tracks',scout.id,catKey(cat));
  assert.equal(result.ok,true,result.reason);
  assert.equal(result.run.missions.activeMission.cat.safeRoute,true);
  assert.equal(catReport(result.run).attributeEvidence,undefined);
});

test('a successful Silverleaf cover read records only the scout’s Perception', () => {
  const id = missionId('silverleaf', id => rollPasses(id,'leaves',partner,'Field Medicine',24) &&
    rollPasses(id,'tracks',scout,'Reconnaissance',24));
  const inspected = investigate(campaign('herb','herbSurvey',id),'leaves',partner);
  assert.equal(inspected.missions.activeMission.herb.identified,true);
  assert.equal(inspected.missions.activeMission.herb.attributeEvidence,undefined);
  const resolved = reload(investigate(inspected,'tracks'));
  const tracked = resolved.missions.activeMission.herb;
  assert.equal(tracked.cover,true);
  assert.deepEqual(tracked.attributeEvidence,{[scout.id]:{Perception:true}});
  assert.deepEqual(herbReport(resolved).attributeEvidence,tracked.attributeEvidence);
});

test('failed contested Silverleaf tracks give neither cover nor attribute evidence', () => {
  const id = missionId('contested-silverleaf', id => !rollPasses(id,'tracks',scout,'Reconnaissance',54));
  const result = investigate(campaign('herb','herbSurvey',id,'C'),'tracks').missions.activeMission.herb;
  assert.equal(result.cover,undefined);
  assert.equal(result.attributeEvidence,undefined);
});
