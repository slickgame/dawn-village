import assert from 'node:assert/strict';
import { techniqueByLabel } from '../src/techniques.js';
import { getJutsuProficiencyProfile } from '../src/jutsuProficiency.js';

const windCutter = techniqueByLabel('Wind Cutter');
assert.ok(windCutter, 'Wind Cutter must exist in the technique library.');

const startingJonin = {
  kind: 'jonin',
  side: 'ally',
  affinity: 'Wind',
  jonin: {
    affinity: 'Wind',
    techniqueUsage: {},
    techniquePracticeXp: {},
    techniqueSources: {}
  }
};

const startingProfile = getJutsuProficiencyProfile(startingJonin, windCutter);
assert.equal(startingProfile.score, 100, 'Starting Jonin techniques should begin at 100 proficiency.');
assert.equal(startingProfile.tier, 'Mastered', 'Starting Jonin techniques should begin Mastered.');
assert.equal(startingProfile.failureChance, 0, 'Starting Jonin techniques must not fail proficiency execution checks.');
assert.equal(startingProfile.spikeChance, 0, 'Starting Jonin techniques must not suffer proficiency chakra spikes.');
assert.equal(startingProfile.executionReliability, 100, 'Starting Jonin techniques should have 100% execution reliability.');

const learnedJonin = {
  ...startingJonin,
  jonin: {
    ...startingJonin.jonin,
    techniqueSources: {
      'Wind Cutter': [{ type: 'Self Discovery', sourceName: 'Training' }]
    }
  }
};

const learnedProfile = getJutsuProficiencyProfile(learnedJonin, windCutter);
assert.equal(learnedProfile.score, 25, 'Newly acquired Jonin techniques should begin at Practiced proficiency.');
assert.equal(learnedProfile.tier, 'Practiced', 'Newly acquired Jonin techniques should not begin Mastered.');
assert.ok(learnedProfile.failureChance > 0, 'New techniques should still have execution risk until practiced.');

console.log('Jonin proficiency regression test passed.');
console.log(`Starting Wind Cutter: ${startingProfile.tier} ${startingProfile.score}% · reliability ${startingProfile.executionReliability}% · chakra spike ${startingProfile.spikeChance}%`);
console.log(`Newly learned Wind Cutter: ${learnedProfile.tier} ${learnedProfile.score}% · reliability ${learnedProfile.executionReliability}% · chakra spike ${learnedProfile.spikeChance}%`);
