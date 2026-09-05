import assert from 'node:assert/strict';
import { generateSquad } from '../src/generator.js';
import { assignGeninArtSets } from '../src/geninRoster.js';
import { ensureRunDevelopment, resolveTrainingBlock, getDiscoveryRows } from '../src/training.js';

const seed = 'm2-training-smoke-test';
const squad = assignGeninArtSets(seed, generateSquad(seed));
const run = ensureRunDevelopment({
  version: 'M2A',
  seed,
  squadNumber: 42,
  jonin: {
    primary: 'Ninjutsu',
    secondary: 'Taijutsu',
    specialty: 'Sensory Arts',
    affinity: 'Wind',
    doctrine: 'Tactical',
    mentorStyle: 'Protective'
  },
  squad
});

assert.equal(run.day, 1);
assert.equal(run.trainingBlock, 0);
assert.equal(run.teamwork, 0);
assert.equal(run.squad.length, 3);
assert.ok(run.squad.every(student => student.visualProfile?.artSetId), 'All Genin should retain registered art sets.');

const plans = Object.fromEntries(run.squad.map(student => [
  student.id,
  student.visible.affinity === 'Untested' ? 'affinity' : 'control'
]));

const resolved = resolveTrainingBlock(run, plans, 'formation');

assert.equal(resolved.run.day, 6, 'A training block should advance five days.');
assert.equal(resolved.run.trainingBlock, 1);
assert.equal(resolved.report.results.length, 3);
assert.equal(resolved.run.squad.length, 3);
assert.ok(resolved.run.teamwork > 0, 'Formation drill should improve teamwork.');
assert.ok(resolved.run.squad.every(student => Number.isFinite(student.development?.fatigue)));
assert.ok(resolved.run.squad.every(student => student.visualProfile?.artSetId), 'Training must not disturb visual assignments.');

for (const result of resolved.report.results) {
  assert.ok(result.studentId);
  assert.ok(result.activity);
  assert.ok(result.narrative);
  assert.ok(Number.isFinite(result.fatigue));
}

const discoveryTotal = resolved.run.squad.reduce((sum, student) => sum + getDiscoveryRows(student).length, 0);
assert.ok(discoveryTotal >= 0);

console.log('M2 training smoke test passed.');
console.log(`day=${resolved.run.day} trainingBlock=${resolved.run.trainingBlock} teamwork=${resolved.run.teamwork} discoveries=${discoveryTotal}`);
