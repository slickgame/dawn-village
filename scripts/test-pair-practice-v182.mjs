import assert from 'node:assert/strict';
import test from 'node:test';

import { comboPairKey, comboTeamKey } from '../src/firestormReservation.js';
import { COMBINATION_GUIDE, pairPracticeChoices, resolvePairPractice } from '../src/pairPractice.js';
import { followupKnowledgeKey } from '../src/terrainFollowups.js';

const joninId = 'player-jonin';
const partnerId = 'student';
const firestorm = comboTeamKey(joninId, partnerId);
const chemistry = comboPairKey(joninId, partnerId);

function campaign() {
  return {
    day: 7, seed: 'pair-practice', ryo: 200, teamwork: 11, trainingBlock: 3,
    jonin: {name: 'Mika', knownTechniques: ['Fire Wall', 'Slick Ground', 'Kunai Fan', 'Flame Arc']},
    squad: [
      {id: partnerId, name: 'Nao', visible: {techniques: ['Vacuum Pull', 'Chain Arc', 'Ground Shift', 'Cutting Gale', 'Water Wall']}, development: {fatigue: 20, blocks: 2}},
      {id: 'third', name: 'Ren', visible: {techniques: []}, development: {fatigue: 30, blocks: 1}}
    ],
    missions: {activeMission: null, history: []},
    pairChemistry: {[chemistry]: 35},
    comboKnowledge: Object.fromEntries(['CJ-002', 'CJ-003', 'CJ-004', 'CJ-005'].map(id => [
      followupKnowledgeKey(id, joninId, partnerId), {learned: true, drill: 5}
    ])),
    firestormMentorOffers: {
      [firestorm]: {teacherId: 'advanced-elemental-team-mentor', accepted: true, progress: 0, requiredDays: 2}
    }
  };
}

test('the guide shows all five mastery gates before a new squad can practice', () => {
  const fresh = { day: 1, jonin: { name: 'Mika' }, squad: [], missions: { activeMission: null } };
  assert.deepEqual(pairPracticeChoices(fresh), []);
  assert.deepEqual(COMBINATION_GUIDE.map(({ id, chemistry, drill }) => [id, chemistry, drill]), [
    ['CJ-001', 35, 20], ['CJ-002', 25, 15], ['CJ-003', 30, 20], ['CJ-004', 30, 20], ['CJ-005', 35, 25],
  ]);
  assert.equal(resolvePairPractice(fresh, 'firestorm').run, fresh);
});

test('one-day practice covers the four terrain and queued recipes and keeps earned progress', () => {
  const run = campaign();
  const drills = [
    ['thunder-current-drill', 'CJ-002'], ['mudslide-shift-drill', 'CJ-004'],
    ['shrapnel-cyclone-drill', 'CJ-003'], ['scalding-veil-drill', 'CJ-005']
  ];
  assert.equal(pairPracticeChoices(run).length, 6);
  assert.ok(pairPracticeChoices(run).every(choice => choice.days === 1));
  for (const [id, recipe] of drills) {
    const key = followupKnowledgeKey(recipe, joninId, partnerId);
    const result = resolvePairPractice(run, id);
    assert.equal(result.ok, true);
    assert.equal(result.run.day, run.day + 1);
    assert.equal(result.run.pairChemistry[chemistry], 38);
    assert.equal(result.run.comboKnowledge[key].drill, 10);
    assert.equal(run.comboKnowledge[key].drill, 5);
    assert.equal(result.run.squad, run.squad);
    assert.equal(result.run.jonin, run.jonin);
    assert.equal(result.run.trainingBlock, run.trainingBlock);
    assert.equal(result.run.teamwork, run.teamwork);
    assert.equal(result.run.ryo, run.ryo);
    assert.match(result.message, /Mika \+ Nao|Nao \+ Mika/);
  }
});

test('Firestorm referral takes two distinct days and the learned pair can then earn Drill', () => {
  const input = campaign();
  const first = resolvePairPractice(input, 'firestorm-mentor');
  assert.equal(first.ok, true);
  assert.equal(first.run.firestormMentorOffers[firestorm].progress, 1);
  assert.match(first.message, /lesson 1 of 2/);
  assert.equal(first.run.comboKnowledge[firestorm], undefined);

  const replay = {...first.run, day: input.day};
  assert.equal(resolvePairPractice(replay, 'firestorm-mentor').ok, false);
  assert.equal(resolvePairPractice(replay, 'firestorm').ok, false);
  assert.deepEqual(pairPracticeChoices(replay), []);

  const second = resolvePairPractice(JSON.parse(JSON.stringify(first.run)), 'firestorm-mentor');
  assert.equal(second.ok, true);
  assert.equal(second.run.day, input.day + 2);
  assert.equal(second.run.comboKnowledge[firestorm].learned, true);
  assert.equal(second.run.comboKnowledge[firestorm].drill, 0);
  assert.match(second.message, /learned Firestorm Vortex/);
  assert.equal(pairPracticeChoices(second.run).some(choice => choice.id === 'firestorm-mentor'), false);

  const drill = resolvePairPractice(second.run, 'firestorm');
  assert.equal(drill.ok, true);
  assert.equal(drill.run.comboKnowledge[firestorm].drill, 5);
  assert.equal(drill.run.pairChemistry[chemistry], 38);
});

test('unavailable partners, outstanding missions and saved battles cannot take a pair practice day', () => {
  const run = campaign();
  for (const ineligibleJonin of [
    {...run.jonin, hospitalStay: {dischargeDay: 8, injuryIds: []}},
    {...run.jonin, status: 'dead'},
    {...run.jonin, fatigue: 85}
  ]) {
    const blocked = {...run, jonin: ineligibleJonin};
    assert.deepEqual(pairPracticeChoices(blocked), []);
    assert.equal(resolvePairPractice(blocked, 'firestorm').run, blocked);
  }
  const onAssignment = {...run, missions: {activeMission: {id: 'patrol', status: 'accepted'}}};
  assert.deepEqual(pairPracticeChoices(onAssignment), []);
  assert.equal(resolvePairPractice(onAssignment, 'firestorm').run, onAssignment);
  assert.deepEqual(pairPracticeChoices(run, {battlePending: true}), []);
  assert.equal(resolvePairPractice(run, 'firestorm', {battlePending: true}).run, run);
});

test('an unrelated admission discharges at day end without earning pair practice', () => {
  const run = campaign();
  const third = run.squad[1];
  third.hospitalized = true;
  third.hospitalStay = {dischargeDay: 8, injuryIds: ['wound']};
  third.injuries = [{id: 'wound', severity: 'moderate', kind: 'battle-wound'}];
  third.visible.techniques.push('Vacuum Pull');

  const result = resolvePairPractice(run, 'firestorm');
  assert.equal(result.ok, true);
  assert.equal(result.run.squad.length, 2);
  assert.equal(result.run.squad[1].hospitalized, false);
  assert.equal(result.run.squad[1].lastHospitalDischarge.day, 8);
  assert.equal(result.run.pairChemistry[comboPairKey(joninId, third.id)], undefined);
  assert.equal(result.run.squad[1].development, third.development);
});
