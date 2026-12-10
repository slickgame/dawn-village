import assert from 'node:assert/strict';
import test from 'node:test';
import { describeQueuedFusionEnd } from '../src/queuedFusionOutcome.js';

const cyclone = {
  recipeId: 'CJ-003', primerCost: 13, partnerCost: 0, kunaiCost: 3,
  components: {
    primer: { id: 'cutting-gale', label: 'Cutting Gale' },
    partner: { id: 'kunai-fan', label: 'Kunai Fan', projectileCost: { Kunai: 3 } },
  },
};

test('a saved synchronization miss displays both reduced components and actual payments', () => {
  const receipt = {
    id: 'CJ-003:1', status: 'failed', reason: 'synchronization', releasedRoles: ['primer', 'partner'],
    effects: { fallback: [{ componentId: 'cutting-gale', targets: [] }, { componentId: 'kunai-fan', targets: [] }] },
  };
  assert.deepEqual(describeQueuedFusionEnd(cyclone, JSON.parse(JSON.stringify(receipt))), {
    id: 'CJ-003:1',
    title: 'Shrapnel Cyclone released reduced effects',
    detail: 'The pair fell out of sync. Cutting Gale and Kunai Fan released at reduced strength.',
    resources: '13 Chakra spent · 3 Kunai spent',
  });
});

test('lost overlap reports an empty fallback and preserves unspent Kunai', () => {
  const outcome = describeQueuedFusionEnd(cyclone, {
    id: 'CJ-003:1', status: 'failed', reason: 'overlap-lost', releasedRoles: ['primer'], effects: { fallback: [] },
  });
  assert.equal(outcome.title, 'Shrapnel Cyclone failed');
  assert.equal(outcome.detail, 'The shared area changed before release. No fallback effect resolved.');
  assert.equal(outcome.resources, '13 Chakra spent · 3 Kunai unspent');
});

test('partial steam reports its lane and the spent partner Chakra', () => {
  const outcome = describeQueuedFusionEnd({ recipeId: 'CJ-005', band: 'Mid', primerCost: 8, partnerCost: 11 }, {
    id: 'CJ-005:1', status: 'failed', reason: 'synchronization', releasedRoles: ['primer', 'partner'],
    effects: { partial: true, zoneId: 'CJ-005:1' },
  });
  assert.equal(outcome.title, 'Scalding Veil released reduced effects');
  assert.equal(outcome.detail, 'The pair fell out of sync. Partial steam formed in the Mid band.');
  assert.equal(outcome.resources, '8 Chakra spent · 11 partner Chakra spent');
});

test('an expired Slick Ground notice identifies surviving Fire and the unused Wall payment', () => {
  const outcome = describeQueuedFusionEnd({
    recipeId: 'CJ-005', band: 'Mid', primerCost: 10, partnerCost: 10,
    components: { primer: { id: 'flame-arc', label: 'Flame Arc' }, partner: { id: 'water-wall', label: 'Water Wall' } },
  }, {
    id: 'CJ-005:1', status: 'failed', reason: 'water-source-lost', releasedRoles: ['primer'],
    effects: { fallback: [{ componentId: 'flame-arc', targets: [] }] },
  });
  assert.equal(outcome.detail, 'The selected Slick Ground is gone. Flame Arc released at reduced strength.');
  assert.equal(outcome.resources, '10 Chakra spent · 10 partner Chakra unspent');
});
