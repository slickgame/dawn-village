import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceEnemies, createCombat, getCurrentActor, playerAct, playerQueuedFusion } from '../src/combat.js';
import { activeQueuedFusion, previewQueuedFusion, previewQueuedFusionCompletion, reconcileQueuedFusions } from '../src/queuedFusions.js';
import { creationTechnique, finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { playerShiftFormation } from '../src/combatTimeline.js';

const actor = (state, id) => state.combatants.find(member => member.id === id);
const queueRoll = (sample, action) => {
  const random = Math.random;
  let calls = 0;
  Math.random = () => calls++ < 512 ? sample : .12;
  try { return action(); }
  finally { Math.random = random; }
};

function fixture(recipeId = 'CJ-003') {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Fusion test', primary: 'Ninjutsu', secondary: 'Taijutsu' });
  const state = createCombat({ jonin, squad: [] });
  const guard = state.combatants.find(member => member.side === 'ally').actions.find(move => move.id === 'guard');
  const members = [['first', 'ally', 'Front'], ['second', 'ally', 'Front'], ['watch', 'ally', 'Back'],
    ['e1', 'enemy', 'Mid'], ['e2', 'enemy', 'Mid'], ['e3', 'enemy', 'Mid']];
  const shrapnel = recipeId === 'CJ-003';
  state.combatants = members.map(([id, side, formationBand], index) => {
    const move = index === 0 ? shrapnel ? 'kunai-fan' : 'flame-arc' : index === 1 ? shrapnel ? 'cutting-gale' : 'water-wall' : null;
    return {
      id, name: id, side, formationBand, kind: side === 'ally' ? 'genin' : 'enemy', hp: 100, maxHp: 100,
      chakra: 100, maxChakra: 100, actions: move ? [creationTechnique(move), guard] : [guard],
      equipment: ['Kunai'], supplies: { Kunai: 6 }, tool: 65, toolsProficiency: 65, weaponFamiliarities: { Kunai: 75 },
      priorityWeapon: 'Kunai', weaponPriority: 'Kunai',
      jonin: { specialty: 'Ninja Tools', priorityWeapons: ['Kunai'] },
      stats: { Strength: 60, Vitality: 50, Agility: 65, Perception: 65, Control: 65, Resolve: 70, Chakra: 75 },
      disciplines: { Taijutsu: 50, Ninjutsu: 75 }, conditions: {}, cooldowns: {}, conditionTurn: 0,
    };
  });
  state.order = members.map(([id]) => id);
  state.turnIndex = 0;
  state.gauge = { clock: 0, readyAt: { first: 0, second: .01, watch: .02, e1: 2, e2: 3, e3: 4 }, turns: {} };
  state.comboKnowledge = { [JSON.stringify([recipeId, 'first', 'second'])]: { learned: true, drill: 90 } };
  state.pairChemistry = { [JSON.stringify(['first', 'second'])]: 90 };
  state.environment = { waterSource: false, groundAvailable: true };
  return { state, choice: { recipeId, partnerId: 'second', band: 'Mid', targetIds: ['e1', 'e2'] } };
}

function prime(state, choice, sample = .1) {
  const next = queueRoll(sample, () => playerQueuedFusion(state, 'prime', choice));
  assert.notEqual(next, state, JSON.stringify(previewQueuedFusion(state, 'first', choice)));
  assert.equal(getCurrentActor(next).id, 'second');
  return next;
}

test('Shrapnel spends the two turns and normal ammunition only when released, including after reload', () => {
  const { state, choice } = fixture();
  const queued = prime(state, choice);
  const record = activeQueuedFusion(queued, 'second');
  assert.ok(record);
  assert.equal(actor(queued, 'first').supplies.Kunai, 6);
  assert.equal(actor(queued, 'e1').hp, 100);
  assert.equal(playerShiftFormation(queued, 'Mid'), queued);
  const reloaded = JSON.parse(JSON.stringify(queued));
  assert.equal(previewQueuedFusionCompletion(reloaded, 'second').ok, true);
  const resolved = queueRoll(.3, () => playerQueuedFusion(reloaded, 'complete'));
  assert.equal(resolved.queuedFusionReceipts[record.id].status, 'succeeded');
  assert.equal(actor(resolved, 'first').supplies.Kunai, 3);
  assert.ok(actor(resolved, 'e1').hp < 100);
  assert.ok(actor(resolved, 'e1').conditions['defense-down']);
  assert.equal(getCurrentActor(resolved).id, 'watch');
  assert.equal(playerQueuedFusion(resolved, 'complete'), resolved);
});

test('wrong lane and unavailable ammunition reject without a turn or a reservation', () => {
  const { state, choice } = fixture();
  assert.equal(playerQueuedFusion(state, 'prime', { ...choice, band: 'Back' }), state);
  actor(state, 'first').supplies.Kunai = 2;
  assert.equal(playerQueuedFusion(state, 'prime', choice), state);
});

test('failed synchronization still spends released kunai and applies no Defense Down', () => {
  const { state, choice } = fixture();
  const queued = prime(state, choice, .99);
  const record = activeQueuedFusion(queued, 'second');
  const resolved = playerQueuedFusion(queued, 'complete');
  assert.equal(resolved.queuedFusionReceipts[record.id].status, 'failed');
  assert.equal(actor(resolved, 'first').supplies.Kunai, 3);
  assert.equal(actor(resolved, 'e1').conditions['defense-down'], undefined);
});

test('unreleased cancellation keeps the partner action and ammunition', () => {
  const { state, choice } = fixture();
  const queued = prime(state, choice);
  const record = activeQueuedFusion(queued, 'second');
  const next = playerQueuedFusion(queued, 'cancel');
  assert.equal(next.queuedFusionReceipts[record.id].status, 'cancelled');
  assert.equal(actor(next, 'first').supplies.Kunai, 6);
  assert.equal(actor(next, 'second').chakra, 100);
  assert.equal(getCurrentActor(next).id, 'second');
  assert.equal(activeQueuedFusion(next, 'second'), null);
});

test('saved interruption tears down the hold and applies no fusion or released ammo', () => {
  const { state, choice } = fixture();
  const queued = prime(state, choice);
  const record = activeQueuedFusion(queued, 'second');
  const impacted = structuredClone(queued);
  actor(impacted, 'first').hp -= 40;
  const first = reconcileQueuedFusions(queued, impacted);
  const replay = reconcileQueuedFusions(queued, JSON.parse(JSON.stringify(impacted)));
  assert.deepEqual(first.queuedFusionReceipts, replay.queuedFusionReceipts);
  assert.equal(first.queuedFusionReceipts[record.id].status, 'interrupted');
  assert.equal(actor(first, 'first').supplies.Kunai, 6);
  assert.equal(actor(first, 'second').chakra, 100);
});

test('Scalding Veil reserves dry Water Wall cost and creates steam with both paid releases', () => {
  const { state, choice } = fixture('CJ-005');
  const queued = prime(state, choice);
  const record = activeQueuedFusion(queued, 'second');
  assert.equal(record.partnerCost, 16);
  assert.equal(actor(queued, 'second').chakra, 100);
  const resolved = playerQueuedFusion(queued, 'complete');
  assert.equal(resolved.queuedFusionReceipts[record.id].status, 'succeeded');
  assert.equal(actor(resolved, 'second').chakra, 84);
  assert.ok(resolved.steamZones?.some(zone => zone.band === 'Mid'));
});

test('if the committed wet source expires before completion, only reduced Fire can release', () => {
  const { state, choice } = fixture('CJ-005');
  actor(state, 'watch').elementalFields = [
    { id: 'slick', kind: 'slick', ownerId: 'watch', ownerSide: 'ally', band: 'Mid', expiresAt: .009 }
  ];
  choice.fieldId = 'slick';
  const queued = JSON.parse(JSON.stringify(prime(state, choice)));
  const record = activeQueuedFusion(queued, 'second');
  assert.equal(record.partnerCost, 10);
  assert.equal(previewQueuedFusionCompletion(queued, 'second').collapsedWater, true);
  const resolved = playerQueuedFusion(queued, 'complete');
  const receipt = resolved.queuedFusionReceipts[record.id];
  assert.equal(receipt.reason, 'water-source-lost');
  assert.deepEqual(receipt.releasedRoles, ['primer']);
  assert.deepEqual(receipt.effects.fallback.map(move => move.componentId), ['flame-arc']);
  assert.deepEqual(receipt.effects.targets.map(target => target.id), ['e1', 'e2']);
  assert.equal(actor(resolved, 'e3').hp, 100);
  assert.equal(actor(resolved, 'first').chakra, 100 - record.primerCost);
  assert.equal(actor(resolved, 'second').chakra, 100);
  assert.equal(resolved.steamZones?.length || 0, 0);
});

test('losing water and every committed target preserves the held Fire Chakra and partner turn', () => {
  const { state, choice } = fixture('CJ-005');
  const first = actor(state, 'first'), second = actor(state, 'second');
  [first.actions, second.actions] = [second.actions, first.actions];
  actor(state, 'watch').elementalFields = [
    { id: 'slick', kind: 'slick', ownerId: 'watch', ownerSide: 'ally', band: 'Mid', expiresAt: .009 }
  ];
  choice.fieldId = 'slick';
  const queued = JSON.parse(JSON.stringify(prime(state, choice)));
  actor(queued, 'e1').formationBand = 'Back';
  actor(queued, 'e2').formationBand = 'Back';

  assert.deepEqual(previewQueuedFusionCompletion(queued, 'second'), {
    ok: false,
    reason: 'The selected Slick Ground is gone and no committed target is in reach. Cancel the fusion to keep this turn.',
  });
  assert.equal(playerQueuedFusion(queued, 'complete'), queued);
  const cancelled = playerQueuedFusion(queued, 'cancel');
  assert.equal(getCurrentActor(cancelled).id, 'second');
  assert.equal(actor(cancelled, 'first').chakra, 90);
  assert.equal(actor(cancelled, 'second').chakra, 100);
  assert.equal(actor(cancelled, 'e3').hp, 100);
});
