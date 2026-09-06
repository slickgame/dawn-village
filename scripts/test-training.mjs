import assert from 'node:assert/strict';
import { generateSquad } from '../src/generator.js';
import { assignGeninArtSets } from '../src/geninRoster.js';
import { CORE_PROFICIENCIES, ensureRunDevelopment, resolveTrainingBlock, resolveTrainingSchedule, validateTrainingDay, getDiscoveryRows } from '../src/training.js';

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
assert.ok(run.squad.every(student => CORE_PROFICIENCIES.every(key => Number.isFinite(student.development.proficiencies[key]))), 'Training foundation should initialize all core proficiencies.');
assert.ok(run.squad.every(student => student.development.jutsuMastery && typeof student.development.jutsuMastery === 'object'), 'Training foundation should initialize jutsu mastery.');
assert.ok(run.teamSynergy && typeof run.teamSynergy.pairs === 'object', 'Run should initialize pair synergy tracking.');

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

const ids = run.squad.map(student => student.id);
const invalidSupervision = Object.fromEntries(ids.map(id => [id, { activityId: 'control', method: 'jonin', intensity: 'standard' }]));
assert.equal(validateTrainingDay(run, invalidSupervision, 'none').valid, false, 'Only one Genin may receive direct Jonin supervision per day.');

const schedule = [
  {
    squadActivityId: 'none',
    assignments: {
      [ids[0]]: { activityId: 'control', method: 'jonin', intensity: 'standard' },
      [ids[1]]: { activityId: 'strength', method: 'solo', intensity: 'standard' },
      [ids[2]]: { activityId: 'perception', method: 'solo', intensity: 'light' }
    }
  },
  {
    squadActivityId: 'none',
    assignments: {
      [ids[0]]: { activityId: 'handSigns', method: 'solo', intensity: 'standard' },
      [ids[1]]: { activityId: 'agility', method: 'jonin', intensity: 'standard' },
      [ids[2]]: { activityId: 'resolve', method: 'solo', intensity: 'standard' }
    }
  },
  { squadActivityId: 'formation', assignments: {} },
  {
    squadActivityId: 'none',
    assignments: Object.fromEntries(ids.map(id => [id, { activityId: 'rest', method: 'solo', intensity: 'light' }]))
  },
  {
    squadActivityId: 'none',
    assignments: {
      [ids[0]]: { activityId: 'ninjutsu', method: 'jonin', intensity: 'standard' },
      [ids[1]]: { activityId: 'taijutsu', method: 'solo', intensity: 'standard' },
      [ids[2]]: { activityId: 'genjutsu', method: 'solo', intensity: 'standard' }
    }
  }
];

const scheduled = resolveTrainingSchedule(run, schedule);
assert.equal(scheduled.run.day, 6, 'A five-day schedule should advance exactly five in-world days.');
assert.equal(scheduled.run.trainingBlock, 1, 'A completed five-day schedule should count as one training block.');
assert.equal(scheduled.report.dayReports.length, 5, 'Training schedule should produce one report per day.');
assert.ok(scheduled.run.teamwork > 0, 'A scheduled formation drill should improve teamwork.');
assert.ok(Object.values(scheduled.run.teamSynergy.pairs).some(value => value > 0), 'Squad drills should improve pair synergy.');

console.log('M2 training smoke test passed.');
console.log(`day=${resolved.run.day} trainingBlock=${resolved.run.trainingBlock} teamwork=${resolved.run.teamwork} discoveries=${discoveryTotal}`);
