import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chestPackboardDecision, chestPackboardSlots} from '../src/chestPackboardState.js';

test('the rendered pack has exactly six or eight real slots, excluding incoming loot', () => {
  const pack = {'smoke-bomb':2,'chakra-ration':2,'first-aid-kit':1};
  assert.equal(chestPackboardSlots(pack,6).length,6);
  assert.deepEqual(chestPackboardSlots(pack,8).map(s=>s.id),['smoke-bomb','smoke-bomb','chakra-ration','chakra-ration','first-aid-kit',null,null,null]);
  assert.deepEqual(chestPackboardSlots({'first-aid-kit':2,'gear:trail-canteen':1},3).map(s=>s.id),['first-aid-kit','first-aid-kit','gear:trail-canteen']);
});

test('marking one unit in a stack makes a two-item bundle fit into a pack with one free', () => {
  const pack = {'smoke-bomb':3, 'chakra-ration':2};
  const contents = {'field-medicine':1, 'gear:silverleaf-hand-wraps':1};
  const initial = chestPackboardDecision(pack,6,contents,new Set());
  assert.deepEqual([initial.occupied,initial.incoming,initial.free,initial.shortfall],[5,2,1,1]);
  const marked = chestPackboardDecision(pack,6,contents,new Set(['chakra-ration:1']));
  assert.deepEqual(marked.discard,{'chakra-ration':1});
  assert.deepEqual([marked.leaving,marked.shortfall,marked.after],[1,0,6]);
  assert.equal(pack['chakra-ration'],2);
});

test('a full pack needs three real marks for a three-unit bundle, even with stacked loot', () => {
  const pack = {'chakra-ration':4,'smoke-bomb':1,'gear:trail-canteen':1};
  const contents = {'field-medicine':2, 'gear:silverleaf-hand-wraps':1};
  const mark = (...keys) => chestPackboardDecision(pack,6,contents,new Set(keys));
  assert.equal(mark().shortfall,3);
  assert.equal(mark('chakra-ration:0','nonexistent').shortfall,2);
  const fit = mark('chakra-ration:0','chakra-ration:2','gear:trail-canteen:0');
  assert.deepEqual(fit.discard,{'chakra-ration':2,'gear:trail-canteen':1});
  assert.equal(fit.after,6);
  assert.equal(fit.shortfall,0);
});
