import test from 'node:test';
import assert from 'node:assert/strict';
import {
  availableCount,
  equipItem,
  equipmentById,
  equippedCount,
  ensureEquipmentState,
  gearStatChanges,
  loadoutAttributeModifiers,
  readyToolSupplies,
  setToolKitStack
} from '../src/equipment.js';
import { techniqueByLabel } from '../src/techniques.js';

const kunai = 'standard-kunai-pouch';
const shuriken = 'shuriken-pouch';
const senbon = 'senbon-kit';
const joninId = 'player-jonin';

function legacyCampaign() {
  return {
    jonin: {
      name: 'Ren',
      equipmentLoadout: { tool: senbon, weapon: 'war-fan' },
      startingReserveEquipment: [kunai]
    },
    squad: ['alice', 'bob', 'cat'].map(id => ({ id })),
    armoryStock: { [kunai]: 1 }
  };
}

test('legacy ready tools count as one kit and existing stock is reconciled once', () => {
  const run = ensureEquipmentState(legacyCampaign());
  assert.equal(run.armoryStock[kunai], 4);
  assert.equal(run.armoryStock['war-fan'], 1);
  assert.deepEqual(readyToolSupplies(run.jonin.equipmentLoadout), { Senbon: 10 });
  assert.deepEqual(readyToolSupplies(run.squad[0].equipmentLoadout), { Kunai: 6 });
  assert.deepEqual(ensureEquipmentState(run), run);
});

test('kit counts use shared stock and release old stacks when switching or clearing', () => {
  let run = ensureEquipmentState(legacyCampaign());
  assert.equal(availableCount(run, kunai, 'alice', 'tool'), 2);
  assert.equal(setToolKitStack(run, 'alice', kunai, 3).ok, false);
  assert.equal(setToolKitStack(run, 'alice', kunai, 1.5).ok, false);
  run = setToolKitStack(run, 'alice', kunai, 2).run;
  assert.deepEqual(readyToolSupplies(run.squad[0].equipmentLoadout), { Kunai: 12 });
  assert.equal(equippedCount(run, kunai), 4);
  assert.equal(setToolKitStack(run, 'bob', kunai, 2).ok, false);
  run = setToolKitStack(run, 'alice', shuriken, 1).run;
  assert.equal(availableCount(run, kunai), 2);
  assert.deepEqual(readyToolSupplies(run.squad[0].equipmentLoadout), { Shuriken: 8 });
  run = setToolKitStack(run, 'alice', null, 0).run;
  assert.deepEqual(readyToolSupplies(ensureEquipmentState(run).squad[0].equipmentLoadout), {});
  assert.equal(availableCount(run, shuriken), 1);
});

test('wearables respect slots and ownership and contribute only while worn', () => {
  let run = ensureEquipmentState(legacyCampaign());
  run = equipItem(run, joninId, 'body', 'shinobi-vest').run;
  assert.equal(equipItem(run, 'alice', 'body', 'shinobi-vest').ok, false);
  assert.equal(equipItem(run, 'alice', 'head', 'dawn-cord').ok, false);
  run = equipItem(run, joninId, 'hands', 'hand-wraps').run;
  assert.deepEqual(loadoutAttributeModifiers(run.jonin.equipmentLoadout), {
    Vitality: 3, Resolve: 1, Agility: -1, Control: 2, Strength: 1
  });
  run = equipItem(run, joninId, 'body', null).run;
  assert.equal(availableCount(run, 'shinobi-vest'), 1);
  assert.deepEqual(loadoutAttributeModifiers(run.jonin.equipmentLoadout), { Control: 2, Strength: 1 });
});

test('weapon comparisons use the basic technique values and signed attribute differences', () => {
  const sword = equipmentById('field-sword');
  const staff = equipmentById('field-staff');
  for (const item of [sword, staff]) {
    assert.equal(item.statProfile.primary.value, techniqueByLabel(item.basicTechnique).basePower);
  }
  assert.deepEqual(Object.fromEntries(gearStatChanges(sword, staff)), {
    'Basic attack power': -1, Agility: 1, Resolve: 1, Perception: -2
  });
});
