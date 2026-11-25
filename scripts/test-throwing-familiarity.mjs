import assert from 'node:assert/strict';
import test from 'node:test';

import { createCombat } from '../src/combatBaseCore.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { shurikenScore } from '../src/shurikenTechniques.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { buildGeninCombatProfile } from '../src/techniques.js';
import { setThrowingFamiliarity, throwingFamiliarityFor } from '../src/throwingFamiliarity.js';

const joninId = 'player-jonin';

test('the creator seeds field familiarity for generalist and Ninja Tools Jōnin', () => {
  const normal = finalizeCreator({ ...freshCreator(), name: 'Ren', specialty: 'Generalist' });
  const specialist = finalizeCreator({ ...freshCreator(), name: 'Ren', specialty: 'Ninja Tools', priorityWeapons: ['Kunai'] });
  assert.deepEqual(normal.throwingFamiliarity, { Kunai: 55, Senbon: 55, Shuriken: 55 });
  assert.deepEqual(specialist.throwingFamiliarity, { Kunai: 85, Senbon: 85, Shuriken: 85 });
});

test('a legacy Jōnin hydrates without overwriting previous values or learning history', () => {
  const legacy = {
    jonin: { name: 'Ren', specialty: 'Ninja Tools', toolFamiliarity: { Senbon: 71 }, techniqueProgress: { 'Kunai Feint': 45 } },
    squad: []
  };
  const hydrated = ensureIntegratedRun(legacy);
  assert.deepEqual(hydrated.jonin.throwingFamiliarity, { Kunai: 85, Senbon: 71, Shuriken: 85 });
  assert.deepEqual(hydrated.jonin.techniqueProgress, { 'Kunai Feint': 45 });
  assert.equal(legacy.jonin.throwingFamiliarity, undefined);
  setThrowingFamiliarity(hydrated, joninId, 'Senbon', 75);
  const reloaded = ensureIntegratedRun(JSON.parse(JSON.stringify(hydrated)));
  assert.equal(throwingFamiliarityFor(reloaded, joninId, 'Senbon'), 75);
  assert.deepEqual(reloaded.jonin.toolFamiliarity, { Senbon: 71 });
});

test('earned familiarity affects combat while preserving the original baseline and combat cap', () => {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Ren', specialty: 'Ninja Tools', priorityWeapons: ['Kunai'] });
  const run = { jonin, squad: [] };
  const fighter = () => createCombat(run).combatants.find(actor => actor.id === joninId);
  const kunai = () => fighter().actions.find(action => action.id === 'kunai-throw');
  assert.equal(kunai().weaponFamiliarity, 92);
  const unrelatedScore = shurikenScore(fighter(), 'Shuriken');
  setThrowingFamiliarity(run, joninId, 'Kunai', 103);
  assert.ok(kunai().weaponFamiliarity > 92);
  assert.ok(shurikenScore(fighter(), 'Kunai') > 92);
  assert.equal(shurikenScore(fighter(), 'Shuriken'), unrelatedScore);
  setThrowingFamiliarity(run, joninId, 'Kunai', 154);
  assert.equal(throwingFamiliarityFor(run, joninId, 'Kunai'), 150);
  assert.equal(kunai().weaponFamiliarity, 100);
});

test('Genin retain saved field values and melee familiarity while projectile combat stays bounded', () => {
  const student = {
    id: 'genin',
    equipmentLoadout: { tool: 'standard-kunai-pouch' },
    hidden: { toolFamiliarity: { Kunai: 97, Blade: 32 } }
  };
  const run = { squad: [student] };
  assert.equal(throwingFamiliarityFor(run, student.id, 'Kunai'), 97);
  setThrowingFamiliarity(run, student.id, 'Kunai', 151);
  assert.deepEqual(student.hidden.toolFamiliarity, { Kunai: 150, Blade: 32 });
  const kunai = buildGeninCombatProfile(student).actions.find(action => action.id === 'kunai-throw');
  assert.equal(kunai.weaponFamiliarity, 100);
  assert.equal(shurikenScore({ sourceStudent: student }, 'Kunai'), 100);
});
