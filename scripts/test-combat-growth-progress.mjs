import assert from 'node:assert/strict';
import { applyCombatGrowth } from '../src/combatGrowth.js';

const student = {
  id: 'student-1',
  name: 'Test Genin',
  hidden: {
    affinity: 'Water',
    disciplineAptitudes: { Ninjutsu: 60, Taijutsu: 50, Genjutsu: 45 },
    specialtyAptitudes: {}
  },
  visible: {
    techniques: ['Water Bullet']
  },
  development: {}
};

const run = {
  day: 1,
  jonin: {},
  squad: [student],
  combatGrowth: {}
};

const report = {
  id: 'combat-progress-1',
  completed: true,
  winner: 'ally',
  round: 1,
  techniqueUses: [{
    actorId: 'student-1',
    actorKind: 'genin',
    actorName: 'Test Genin',
    actualLabel: 'Water Bullet',
    actualCategory: 'Ninjutsu'
  }],
  itemUses: [],
  tacticUses: [],
  actionsByActor: { 'student-1': 1 },
  techniqueUsesByActor: { 'student-1': 1 },
  kosByActor: {},
  knockedOutAllies: [],
  projectileSpent: {}
};

const result = applyCombatGrowth(run, report, { day: 1 });
assert.equal(result.applied, true, 'Combat growth should apply.');
assert.equal(result.summary.techniqueProgress.length, 1, 'One technique progress row should be generated.');

const progress = result.summary.techniqueProgress[0];
assert.equal(progress.actorName, 'Test Genin');
assert.equal(progress.techniqueLabel, 'Water Bullet');
assert.equal(progress.usesBefore, 0);
assert.equal(progress.usesAfter, 1);
assert.ok(progress.proficiencyAfter > progress.proficiencyBefore, 'First field use should increase jutsu proficiency.');
assert.ok(progress.proficiencyAfter <= 100, 'Proficiency must remain capped at 100.');

console.log('Combat proficiency progress regression test passed.');
console.log(`Water Bullet: ${progress.proficiencyBefore}% -> ${progress.proficiencyAfter}% · uses ${progress.usesBefore} -> ${progress.usesAfter}`);
