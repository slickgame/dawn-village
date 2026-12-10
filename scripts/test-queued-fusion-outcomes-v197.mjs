import assert from 'node:assert/strict';
import test from 'node:test';
import { describeQueuedFusionEnd, latestQueuedFusionEnd } from '../src/queuedFusionOutcome.js';

const cyclone = { id: 'CJ-003:1', recipeId: 'CJ-003', primerId: 'mika', primerCost: 13, partnerCost: 0, kunaiCost: 3 };
const expired = { id: cyclone.id, status: 'cancelled', reason: 'primer-next-turn' };
const mika = { id: 'mika', side: 'ally' };
const opponent = { id: 'opponent', side: 'enemy' };

test('saved expiry distinguishes paid Chakra from unused Kunai', () => {
  assert.deepEqual(describeQueuedFusionEnd(cyclone, expired), {
    id: cyclone.id,
    title: 'Shrapnel Cyclone expired',
    detail: 'The primer’s next turn began before the partner could release.',
    resources: '13 Chakra spent · 3 Kunai unspent',
  });
});

test('an interruption discloses unused partner Chakra and ammunition', () => {
  const notice = describeQueuedFusionEnd({ ...cyclone, partnerCost: 9 }, { ...expired, status: 'interrupted', reason: 'hostile-impact' });
  assert.equal(notice.title, 'Shrapnel Cyclone interrupted');
  assert.equal(notice.detail, 'An impact interrupted the handoff.');
  assert.equal(notice.resources, '13 Chakra spent · 9 partner Chakra unspent · 3 Kunai unspent');
});

test('checkpoint restores the latest allied settlement, then honors its dismissal', () => {
  const laterPrime = { ...cyclone, id: 'CJ-003:2', status: 'primed' };
  const enemyRecord = { ...cyclone, id: 'CJ-003:3', primerId: opponent.id };
  const battle = JSON.parse(JSON.stringify({
    combatants: [mika, opponent], queuedFusions: [cyclone, laterPrime, enemyRecord],
    queuedFusionReceipts: { [cyclone.id]: expired, [enemyRecord.id]: { ...expired, id: enemyRecord.id } },
  }));
  assert.equal(latestQueuedFusionEnd(battle).id, cyclone.id);
  assert.equal(latestQueuedFusionEnd({ ...battle, dismissedQueuedFusionOutcomeId: cyclone.id }), null);
  assert.equal(latestQueuedFusionEnd({ ...battle, queuedFusionReceipts: {
    ...battle.queuedFusionReceipts, [laterPrime.id]: { id: laterPrime.id, status: 'succeeded', reason: 'synchronization' },
  } }), null);
});
