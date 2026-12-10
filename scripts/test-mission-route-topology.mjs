import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createMissionRoute } from '../src/missionRoute.js';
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

test('old Cat and Herb routes are byte-identical across their route versions', () => {
  const ids = Array.from({length:9}, (_, i) => 'route-topology-parity-' + i);
  const options = [{}, {treasure:true}, {treasure:true,fundamentals:true}];
  const plans = ids.flatMap(id => ['cat','herb'].flatMap(kind => options.map(opt => createMissionRoute(id,kind,opt))));
  // Recorded before extracting the shared topology from createMissionRoute.
  assert.equal(createHash('sha256').update(JSON.stringify(plans)).digest('hex'),
    '32b70549f127a84015a79cab9d0232e60ed5a1a7c8593263f12e0349e710ef42');
});
