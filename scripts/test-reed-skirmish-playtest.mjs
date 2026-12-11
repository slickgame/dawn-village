import assert from 'node:assert/strict';
import test from 'node:test';
import { applyReedSkirmishStartingCondition, REED_SKIRMISH_PLAYTEST_SEED } from '../src/reedSkirmishPlaytest.js';

const actor = (hp = 100, chakra = 80) => ({ hp, maxHp: 100, hpRatio: hp / 100,
  chakra, maxChakra: 80, chakraRatio: chakra / 80, supplies: { kunai: 2 } });
const makeRun = mode => ({
  seed: REED_SKIRMISH_PLAYTEST_SEED,
  reedSkirmishPlaytest: mode,
  squad: [{ id: 'yui' }, { id: 'nao' }],
  missions: { activeMission: {
    id: 'reed-id', archetype: 'reed-survey', rank: 'D', status: 'deployed', fieldState: {},
    routineEncounters: { plan: [{ reason: 'reed-footbridge' }] },
    resources: { allies: { 'player-jonin': actor(), yui: actor(), nao: actor(27, 3) }, inventory: { bandage: 1 } },
  } },
});

test('both Reed preview modes preserve the real campaign and only injured caps carried HP and chakra', () => {
  const fresh = makeRun('fresh');
  const injured = makeRun('injured');
  const freshResult = applyReedSkirmishStartingCondition(fresh);
  const injuredResult = applyReedSkirmishStartingCondition(injured);
  assert.equal(freshResult.missions, fresh.missions);
  const { resources } = injuredResult.missions.activeMission;
  assert.deepEqual(resources.allies, { 'player-jonin': actor(72, 64), yui: actor(60, 52), nao: actor(27, 3) });
  assert.equal(resources.inventory, injured.missions.activeMission.resources.inventory);
  assert.equal(injuredResult.squad, injured.squad);
  assert.equal(injuredResult.missions.activeMission.routineEncounters, injured.missions.activeMission.routineEncounters);
  assert.equal(injured.missions.activeMission.resources.allies.yui.hp, 100);
  assert.equal(injuredResult.reedSkirmishConditionApplied, injured.missions.activeMission.id);
});

test('save and reload never reapply the extra condition or modify non-preview routes', () => {
  const old = makeRun();
  assert.equal(applyReedSkirmishStartingCondition(old), old);
  const other = makeRun('injured');
  other.missions.activeMission.archetype = 'delivery';
  assert.equal(applyReedSkirmishStartingCondition(other), other);
  const underway = makeRun('injured');
  underway.missions.activeMission.travelItinerary = { visited: ['1:0'] };
  assert.equal(applyReedSkirmishStartingCondition(underway), underway);
  const saved = JSON.parse(JSON.stringify(applyReedSkirmishStartingCondition(makeRun('injured'))));
  saved.missions.activeMission.resources.allies.yui = actor(95, 77);
  assert.equal(applyReedSkirmishStartingCondition(saved), saved);
  assert.equal(saved.missions.activeMission.resources.allies.yui.hp, 95);
});
