import assert from 'node:assert/strict';
import {
  ADULT_GENIN_POLICY_VERSION,
  GENIN_MAX_STARTING_AGE,
  GENIN_MIN_AGE,
  ensureAdultGeninRun,
  generateSquad
} from '../src/generator.js';

for (let i = 0; i < 1000; i++) {
  const squad = generateSquad(`adult-genin-test-${i}`);
  assert.equal(squad.length, 3);
  for (const genin of squad) {
    assert.ok(genin.age >= GENIN_MIN_AGE, `Generated minor Genin: ${genin.name} age ${genin.age}`);
    assert.ok(genin.age <= GENIN_MAX_STARTING_AGE, `Generated starting Genin above configured max: ${genin.age}`);
    assert.equal(genin.visualProfile.ageStage, 'adult-genin');
  }
}

const legacy = {
  seed: 'legacy-age-migration',
  squad: [
    { id: 'a', age: 12, visualProfile: { ageStage: 'young-genin' } },
    { id: 'b', age: 15, visualProfile: { ageStage: 'young-genin' } },
    { id: 'c', age: 17, visualProfile: {} },
    { id: 'd', age: 31, visualProfile: { ageStage: 'adult-genin' } }
  ]
};

const migrated = ensureAdultGeninRun(legacy);
assert.equal(migrated.adultGeninPolicyVersion, ADULT_GENIN_POLICY_VERSION);
assert.deepEqual(migrated.squad.map(g => g.age), [18, 21, 23, 31]);
assert.ok(migrated.squad.every(g => g.visualProfile.ageStage === 'adult-genin'));

console.log('Adult Genin age policy test passed: all generated Genin are 18+ and legacy saves migrate deterministically.');
