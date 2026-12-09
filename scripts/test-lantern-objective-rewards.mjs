import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHEST_TABLES } from '../src/dRankBalance.js';
import { createTreasure, rollTreasureContents } from '../src/fieldTreasure.js';
import { createCombatItemInventory } from '../src/fieldInventory.js';
import {
  evaluateLanternRewardObjectives, lanternObjectiveRewardsForReport, LANTERN_REWARD_OBJECTIVES
} from '../src/lanternObjectiveRewards.js';
import { buildMissionReport, finalizeMission } from '../src/missionPersistence.js';
import { rollDrop, settleMissionRewards } from '../src/missionRewards.js';

const missionId = 'lantern-run-objective-reward-test-3';
const allMet = {
  squadSurvived: true,
  noConsumablesUsed: true,
  allEnemiesDefeated: true,
  courierUnharmed: true
};
const makeMission = (evidence = allMet) => ({
  id: missionId, title: 'Lantern Run', rank: 'D', archetype: 'lantern-run',
  archetypeLabel: 'Courier Extraction', status: 'in-field', reward: 425, distanceDays: 1,
  objective: 'Bring the courier south to the lantern exit.',
  acceptedDay: 3,
  fieldState: { routeComplete: true, nodes: [] },
  objectiveState: {
    archetype: 'lantern-run', resolved: true, result: 'Secure',
    extraction: { actorId: 'player-jonin', actorName: 'Rin', tile: '14,1' },
    lanternRewardEvidence: evidence
  },
  optionalObjectivesEnabled: true
});
const makeRun = (mission = makeMission()) => ({
  day: 3, seed: 'objective-reward-test', squad: [], jonin: { name: 'Rin' }, ryo: 27,
  fieldInventory: { items: { 'smoke-bomb': 4 }, keys: { Bronze: 0, Silver: 2, Gold: 0 } },
  missions: { activeMission: mission, history: [] }
});

test('each verified objective has its own earned chest even at the same tier', () => {
  const run = makeRun();
  const report = buildMissionReport(run);
  assert.deepEqual(report.optionalObjectives.map(({ result }) => result), ['met', 'met', 'met', 'met']);
  assert.ok(report.optionalObjectives.every(row => !row.reward), 'contents must not appear before filing');
  assert.deepEqual(lanternObjectiveRewardsForReport(report).drops, []);
  const filed = finalizeMission(run);
  assert.equal(filed.ok, true);
  const rows = filed.report.optionalObjectives;
  const chests = rows.map(row => row.reward);
  assert.deepEqual(chests.map(chest => chest.chestTier), ['Bronze', 'Silver', 'Silver', 'Gold']);
  assert.equal(new Set(chests.map(chest => chest.id)).size, 4);
  assert.ok(chests.every(chest => chest.unlocked && chest.keySpent === false && chest.status === 'collected'));
  assert.deepEqual(filed.run.fieldInventory.keys, run.fieldInventory.keys);
  assert.equal(filed.run.ryo - run.ryo, 425);
  assert.strictEqual(filed.run.missions.history.at(-1), filed.report);

  const expected = createCombatItemInventory(run);
  const originalCompletion = rollDrop(missionId, 'completion', 'completion');
  for (const { items } of [originalCompletion, ...chests]) {
    for (const [id, n] of Object.entries(items)) expected[id] = (expected[id] || 0) + n;
  }
  assert.deepEqual(filed.run.fieldInventory.items, expected);
  assert.equal(filed.run.rewardJournal.recent.filter(row => row.channel === 'objective-chest').length, 4);
  assert.deepEqual(filed.report.loot.map(row => row.id), [originalCompletion.id]);
  const reloaded = JSON.parse(JSON.stringify(filed.run));
  assert.equal(finalizeMission(reloaded).ok, false);
  assert.strictEqual(settleMissionRewards(reloaded), reloaded);
  assert.deepEqual(finalizeMission(makeRun()).report.optionalObjectives, rows);
});

test('extraction with enemies standing, consumable use, or courier damage still pays normally', () => {
  const cases = [
    ['squadSurvived', 'squad-survives'],
    ['noConsumablesUsed', 'no-consumables'],
    ['allEnemiesDefeated', 'all-enemies'],
    ['courierUnharmed', 'courier-unharmed']
  ];
  for (const [flag, id] of cases) {
    const run = makeRun(makeMission({ ...allMet, [flag]: false }));
    const filed = finalizeMission(run);
    assert.equal(filed.report.outcome, 'Success');
    assert.equal(filed.report.reward.total, 425);
    assert.equal(filed.report.optionalObjectives.filter(row => row.reward).length, 3);
    assert.deepEqual(filed.report.optionalObjectives.find(row => row.id === id).result, 'missed');
  }
});

test('failure, retreat, missing evidence, and unrelated missions do not earn objective loot', () => {
  for (const status of ['failed-combat', 'retreated']) {
    const run = makeRun({ ...makeMission(), status });
    const filed = finalizeMission(run);
    assert.ok(filed.ok);
    assert.ok(filed.report.optionalObjectives.every(row => row.result === 'missed' && !row.reward));
    assert.deepEqual(filed.run.fieldInventory.items, createCombatItemInventory(run));
    assert.deepEqual(filed.run.fieldInventory.keys, run.fieldInventory.keys);
  }
  const untracked = finalizeMission(makeRun(makeMission(null)));
  assert.ok(untracked.report.optionalObjectives.every(row => row.result === 'untracked' && !row.reward));
  const noRescue = makeMission();
  delete noRescue.objectiveState.extraction;
  assert.ok(evaluateLanternRewardObjectives(noRescue, 'Success').every(row => row.result === 'missed'));
  const older = { ...makeMission(), optionalObjectivesEnabled: undefined };
  assert.equal(buildMissionReport(makeRun(older)).optionalObjectives, undefined);
  assert.equal(evaluateLanternRewardObjectives({ ...makeMission(), archetype: 'patrol' }, 'Success'), undefined);
});

test('fixed-tier roll uses existing D chest contents and never returns an empty chest', () => {
  for (const { id, tier } of LANTERN_REWARD_OBJECTIVES) {
    for (let seed = 0; seed < 40; seed++) {
      const key = 'objective:' + id;
      const contents = rollTreasureContents(missionId + seed, key, tier, 49, { kind: 'lantern-run', rank: 'D' });
      assert.ok(CHEST_TABLES[tier].some(row => JSON.stringify(row.items) === JSON.stringify(contents.items)));
      assert.ok(Object.values(contents.items).some(count => count > 0));
      for (const version of [42, 46, 47, 48, 49]) {
        const context = { kind: 'herb', rank: 'D' };
        const treasure = createTreasure(missionId + seed, { id: key, event: 'chest' }, version, context);
        assert.deepEqual(rollTreasureContents(missionId + seed, key, treasure.tier, version, context), treasure.contents);
      }
    }
  }
});
