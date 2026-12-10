import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { acceptCat, deployCat } from '../src/catMission.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { createMissionRoute, dismissRouteOutcome, enterRouteNode, resolveRouteNode, routeStatus } from '../src/missionRoute.js';
import { ACTIVITY_ROUTE_STAGES, createMissionRouteTopology } from '../src/missionRouteTopology.js';

test('the original chart has ten three-node activity rows and two mandatory rows', () => {
  const nodes = createMissionRouteTopology();
  const layers = Array.from({length:12}, (_, index) => nodes.filter(node => node.stage === index + 1));
  assert.deepEqual(layers.map(layer => layer.length), [3,3,3,3,3,1,3,3,3,3,3,1]);
  assert.deepEqual(ACTIVITY_ROUTE_STAGES, [1,2,3,4,5,7,8,9,10,11]);
  assert.equal(nodes.length, 32);
  assert.equal(nodes.reduce((n, node) => n + node.next.length, 0), 65);
  assert.deepEqual(nodes.find(node => node.id==='1:0').next, ['2:0','2:1']);
  assert.deepEqual(nodes.find(node => node.id==='1:2').next, ['2:1','2:2']);
  assert.deepEqual(nodes.find(node => node.id==='5:2').next, ['6:0']);
  assert.deepEqual(nodes.find(node => node.id==='6:0').next, ['7:0','7:1','7:2']);
  assert.deepEqual(nodes.find(node => node.id==='11:0').next, ['12:0']);
  assert.deepEqual(nodes.find(node => node.id==='12:0').next, []);
});

function checkSeededGraph(nodes, noSoloTargets = new Set()) {
  const layers = Array.from({length:12}, (_, index) => nodes.filter(node => node.stage === index + 1));
  assert.deepEqual(layers.map(layer => layer.length), [3,3,3,3,3,1,3,3,3,3,3,1]);
  assert.equal(new Set(nodes.map(node => node.id)).size, 32);
  const known = new Map(nodes.map(node => [node.id, node]));
  for (let i = 0; i < layers.length - 1; i++) {
    const [from, to] = layers.slice(i, i + 2);
    assert.deepEqual(new Set(from.flatMap(node => node.next)), new Set(to.map(node => node.id)), `Stage ${i + 2} has an orphan`);
    for (const node of from) {
      const targets = node.next.map(id => known.get(id));
      assert.ok(targets.length >= 1 && targets.length <= 3, `Stage ${i + 1} has a dead end or excessive exits`);
      assert.equal(new Set(node.next).size, node.next.length);
      assert.ok(targets.every(target => target.stage === node.stage + 1), 'edges never jump rows');
      if (noSoloTargets.size) assert.ok(targets.some(target => !noSoloTargets.has(target.id)), 'a node must have an eligible exit if training is ineligible');
    }
    if (from.length === 3 && to.length === 3) {
      assert.ok(from.some(node => node.next.length === 1), `Stage ${i + 1} needs a constrained path`);
      assert.ok(from.some(node => node.next.length > 1), `Stage ${i + 1} needs a flexible path`);
      assert.ok(from.every(node => node.next.every(id => Math.abs(node.lane - known.get(id).lane) <= 1)), 'edges must not skip lanes');
      for (let left = 0; left < from.length - 1; left++) {
        for (let right = left + 1; right < from.length; right++) {
          assert.ok(from[left].next.every(a => from[right].next.every(b => known.get(a).lane <= known.get(b).lane)), 'branches must not cross');
        }
      }
    }
    if (to.length === 1) assert.deepEqual(from.map(node => node.next), Array.from({length:3}, () => [to[0].id]));
    if (from.length === 1) assert.deepEqual(from[0].next, to.map(node => node.id));
  }
  assert.deepEqual(layers.at(-1)[0].next, []);
}

test('seeded graphs vary, preserve noncrossing paths and never strand a stop', () => {
  const graphKeys = new Set();
  const forkDegrees = new Set();
  for (let i = 0; i < 100; i++) {
    const seed = `seeded-junction-${i}`;
    const nodes = createMissionRouteTopology(seed);
    checkSeededGraph(nodes);
    assert.deepEqual(nodes, createMissionRouteTopology(seed), 'the same deployment seed gets the same chart');
    graphKeys.add(JSON.stringify(nodes.map(node => node.next)));
    for (const node of nodes) if (node.stage !== 6) forkDegrees.add(node.next.length);
  }
  assert.ok(graphKeys.size >= 25, 'different deployment seeds should not just rotate two maps');
  assert.deepEqual(forkDegrees, new Set([0,1,2,3]));
});

test('seeded graphs preserve an exit when a training node cannot be used', () => {
  for (let n = 0; n < 30; n++) {
    const noSoloTargets = new Set(ACTIVITY_ROUTE_STAGES.map((stage, i) => `${stage}:${(n + i) % 3}`));
    checkSeededGraph(createMissionRouteTopology(`training-junction-${n}`, {noSoloTargets}), noSoloTargets);
  }
});

test('Cat and Herb keep their prior event placement and stable IDs across route versions', () => {
  const ids = Array.from({length:9}, (_, i) => 'route-topology-parity-' + i);
  const options = [{}, {treasure:true}, {treasure:true,fundamentals:true}];
  const plans = ids.flatMap(id => ['cat','herb'].flatMap(kind => options.map(opt => createMissionRoute(id,kind,opt))));
  for (const plan of plans) checkSeededGraph(plan.nodes);
  const legacy = new Map(createMissionRouteTopology().map(node => [node.id, node.next]));
  const oldEdges = plans.map(plan => ({...plan, nodes:plan.nodes.map(node => ({...node, next:legacy.get(node.id)}))}));
  // Prior-release hash, with only the intentionally replaced edges swapped back.
  assert.equal(createHash('sha256').update(JSON.stringify(oldEdges)).digest('hex'),
    '32b70549f127a84015a79cab9d0232e60ed5a1a7c8593263f12e0349e710ef42');
});

const verified = result => { assert.equal(result.ok,true,result.reason); return result.run; };
const reload = run => JSON.parse(JSON.stringify(run));

function specialtyDeployment(kind) {
  const seed = `specialty-junction-${kind}`;
  const home = ensureMissionState({seed, day:3, squadNumber:1, ryo:150,
    jonin:finalizeCreator({...freshCreator(),name:'Rin'}), squad:generateSquad(seed), missions:{lanternRoadPatrolCleared:true}});
  const [accept, deploy] = kind === 'cat' ? [acceptCat, deployCat] : [acceptHerb, deployHerb];
  return verified(deploy(verified(accept(home)), {branching:true}));
}

function afterSpecialtyVisit(run, node) {
  const entered = verified(enterRouteNode(run,node.id));
  return reload(verified(dismissRouteOutcome(verified(resolveRouteNode(entered,{mode:'skip'},node.id)))));
}

for (const kind of ['cat','herb']) {
  const read = run => run.missions.activeMission[kind].routeMap;

  test(`new ${kind} routes obey the saved single exit and reroll nothing on reload`, () => {
    const start = specialtyDeployment(kind);
    const route = read(start);
    checkSeededGraph(route.nodes);
    const restricted = route.nodes.find(node => node.stage === 1 && node.next.length === 1);
    assert.ok(restricted);
    const next = afterSpecialtyVisit(start,restricted);
    assert.deepEqual(read(next).visited,[restricted.id]);
    assert.deepEqual(read(next).nodes.map(node => node.next),route.nodes.map(node => node.next));
    const options = read(next).nodes.filter(node => node.stage === 2);
    assert.deepEqual(options.filter(node => routeStatus(read(next),node) === 'Reachable').map(node=>node.id),restricted.next);
    for (const option of options) assert.equal(enterRouteNode(next,option.id).ok,restricted.next.includes(option.id));
  });

  test(`an active ${kind} save keeps the original wider junction on resume`, () => {
    const start = specialtyDeployment(kind);
    const route = read(start);
    const legacy = new Map(createMissionRouteTopology().map(node => [node.id, node.next]));
    route.nodes = route.nodes.map(node => ({...node,next:legacy.get(node.id)}));
    const restricted = route.nodes.find(node => node.id === '1:0');
    const next = afterSpecialtyVisit(start,restricted);
    assert.deepEqual(read(next).nodes.map(node => node.next),route.nodes.map(node => node.next));
    const choices = read(next).nodes.filter(node => routeStatus(read(next),node) === 'Reachable');
    assert.deepEqual(choices.map(node=>node.id),['2:0','2:1']);
    assert.equal(enterRouteNode(next,'2:2').ok,false);
  });
}
