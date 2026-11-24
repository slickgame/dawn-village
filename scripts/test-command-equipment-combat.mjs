import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCombat } from '../src/combatBaseCore.js';
import { createCombat as createBalancedCombat } from '../src/combatFixes.js';
import { restoreWeaponState } from '../src/readyWeapons.js';
import { generateSquad } from '../src/generator.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { resolveFundamental } from '../src/fundamentalPractice.js';

function campaign() {
  return {
    seed: 'command-equipment-combat',
    day: 15,
    jonin: {
      name: 'Ren',
      primary: 'Taijutsu',
      specialty: 'Ninja Tools',
      priorityWeapons: ['Sword', 'Staff'],
      equipmentLoadout: {
        weapon: 'field-sword',
        body: 'shinobi-vest',
        hands: 'hand-wraps',
        accessory: 'travel-charm',
        tool: 'standard-kunai-pouch',
        toolCount: 2,
      },
    },
    squad: generateSquad('command-equipment-combat'),
    missions: { history: [], activeMission: null },
  };
}

const leader = battle => battle.combatants.find(actor => actor.id === 'player-jonin');

test('fresh battles apply loadout modifiers and ready kits once without changing campaign attributes', () => {
  const run = campaign();
  const student = run.squad[0];
  student.equipmentLoadout = { body: 'shinobi-vest', tool: 'senbon-kit' };
  const snapshot = structuredClone(run);
  const battle = createCombat(run);
  const jonin = leader(battle);
  const genin = battle.combatants.find(actor => actor.id === student.id);

  assert.equal(jonin.stats.Vitality, jonin.baseStats.Vitality + 3);
  assert.equal(jonin.stats.Resolve, jonin.baseStats.Resolve + 1);
  assert.equal(jonin.stats.Agility, jonin.baseStats.Agility - 1);
  assert.equal(jonin.stats.Control, jonin.baseStats.Control + 3);
  assert.equal(jonin.stats.Chakra, jonin.baseStats.Chakra + 2);
  assert.equal(jonin.maxHp, Math.round(80 + jonin.stats.Vitality * 1.8));
  assert.equal(jonin.maxChakra, Math.round(35 + jonin.stats.Chakra * 1.2));
  assert.deepEqual(jonin.supplies, { Kunai: 12 });
  assert.deepEqual(genin.supplies, { Senbon: 10 });
  assert.equal(genin.stats.Vitality, student.hidden.attributes.Vitality + 3);
  assert.deepEqual(genin.sourceStudent.hidden.attributes, snapshot.squad[0].hidden.attributes);
  assert.deepEqual(leader(createCombat(run)).stats, jonin.stats);
  assert.deepEqual(run, snapshot);

  run.jonin.equipmentLoadout = { tool: null, toolCount: 0 };
  const unarmed = leader(createCombat(run));
  assert.deepEqual(unarmed.supplies, {});
  assert.ok(!unarmed.equipment.includes('Kunai'));
  assert.equal(unarmed.stats.Vitality, unarmed.baseStats.Vitality);
});

test('switching a ready weapon refreshes only temporary gear bonuses and keeps spent ammo', () => {
  const jonin = leader(createCombat(campaign()));
  const inProgress = { ...jonin, hp: 31, chakra: 29, supplies: { Kunai: 5 } };
  const switched = restoreWeaponState(inProgress, {
    loadout: { ...jonin.jonin.equipmentLoadout, weapon: 'field-staff' },
    readyIds: ['field-sword', 'field-staff'],
    activeId: 'field-staff',
    switched: true,
  });

  assert.deepEqual(switched.equipment.filter(item => ['Sword', 'Staff'].includes(item)), ['Staff']);
  assert.equal(switched.stats.Perception, jonin.stats.Perception - 2);
  assert.equal(switched.stats.Agility, jonin.stats.Agility + 1);
  assert.equal(switched.stats.Resolve, jonin.stats.Resolve + 1);
  assert.equal(switched.stats.Vitality, jonin.stats.Vitality);
  assert.deepEqual(switched.supplies, { Kunai: 5 });
  assert.equal(switched.hp, 31);
  assert.equal(switched.chakra, 29);

  const checkpoint = { ...inProgress };
  delete checkpoint.baseStats;
  const oldSave = restoreWeaponState(checkpoint, switched.weaponState);
  assert.deepEqual(oldSave.stats, checkpoint.stats);
  assert.deepEqual(oldSave.supplies, { Kunai: 5 });
});

test('mission deployment uses the same opening gear attributes and ready projectiles', () => {
  const run = campaign();
  const accepted = acceptHerb(run);
  assert.equal(accepted.ok, true, accepted.reason);
  const expected = leader(createBalancedCombat(accepted.run));
  const result = deployHerb(accepted.run);
  assert.equal(result.ok, true, result.reason);
  const actor = result.run.missions.activeMission.herb.actors.find(row => row.id === expected.id);
  assert.deepEqual(actor.stats, expected.stats);
  assert.deepEqual(actor.supplies, { Kunai: 12 });
  assert.equal(actor.maxHp, expected.maxHp);
  assert.equal(actor.maxChakra, expected.maxChakra);
});

test('field Control training keeps the gear modifier outside permanent growth', () => {
  const run = campaign();
  const student = run.squad[0];
  student.equipmentLoadout = { hands: 'hand-wraps' };
  const deployed = deployHerb(acceptHerb(run).run, { branching: true });
  assert.equal(deployed.ok, true, deployed.reason);
  const result = resolveFundamental(deployed.run, { mode: 'control', exercise: 'edge', actorId: student.id });
  assert.equal(result.ok, true, result.reason);

  const control = result.run.squad.find(row => row.id === student.id).hidden.attributes.Control;
  const actor = result.run.missions.activeMission.herb.actors.find(row => row.id === student.id);
  assert.equal(control, result.outcome.changes[0].after);
  assert.ok(control - student.hidden.attributes.Control <= 1);
  assert.equal(actor.stats.Control, control + 2);
});
