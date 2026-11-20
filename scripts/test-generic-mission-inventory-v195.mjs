import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, getCurrentActor, playerUseItem } from '../src/combatFixes.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { acceptMission, ensureMissionState } from '../src/missionGeneration.js';
import { finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter, ensureRoutineEncounterState } from '../src/routineEncounter.js';

const smokeBomb = 'smoke-bomb';
const firstAid = 'first-aid-kit';
const saved = run => JSON.parse(JSON.stringify(run));
const missionFor = run => run.missions.activeMission;

function completeTwoContacts() {
  const seed = 'c-rank-audit-4';
  const campaign = ensureMissionState({
    seed, day: 1, ryo: 100,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Reika' }),
    squad: generateSquad(seed), fieldInventory: { items: { [firstAid]: 4 } }
  });
  const offer = campaign.missions.board.find(mission => mission.rank === 'C' && mission.title === 'Amahara Shrine: Rescue');
  assert.ok(offer);
  const accepted = acceptMission(campaign, offer.id);
  assert.ok(accepted.ok, accepted.reason);
  const departure = startMissionField(accepted.run);
  assert.ok(departure.ok, departure.reason);
  let run = ensureRoutineEncounterState(initializeMissionResources(departure.run));
  const smokeAtOpening = [];
  while (!missionFor(run).fieldState.routeComplete) {
    run = checkForRoutineEncounter(run).run;
    if (missionFor(run).routineEncounters.active) {
      const contact = beginRoutineEncounter(run);
      assert.ok(contact.ok, contact.reason);
      run = contact.run;
      const opening = advanceEnemies(createMissionCombat(run, contact.spec));
      const actor = getCurrentActor(opening);
      assert.equal(actor.side, 'ally');
      smokeAtOpening.push(opening.inventory[smokeBomb]);
      const telemetry = createCombatTelemetry(run, opening);
      const spent = playerUseItem(opening, smokeBomb, actor.id);
      assert.equal(spent.inventory[smokeBomb], opening.inventory[smokeBomb] - 1);
      // Settle the real item action with the standard completed-combat receipt.
      const battle = { ...spent, winner: 'ally', combatants: spent.combatants.map(fighter => fighter.side === 'enemy' ? { ...fighter, hp: 0 } : fighter) };
      const report = finalizeCombatTelemetry(telemetry, battle);
      assert.equal(report.itemSpent[smokeBomb], 1);
      run = saved(updateMissionResourcesFromCombatReport(run, report));
      assert.equal(updateMissionResourcesFromCombatReport(run, report), run);
      run = continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(run, report));
      continue;
    }
    const choices = fieldChoicesForCurrentNode(run).filter(choice => choice.available);
    const choice = choices.find(option => option.id === 'v16-cache-collect')
      || choices.find(option => option.id === 'travel-1-sensing-0')
      || choices.find(option => !option.requirement);
    assert.ok(choice);
    const result = resolveFieldChoice(run, choice.id);
    assert.ok(result.ok, result.reason);
    run = result.run;
  }
  assert.deepEqual(smokeAtOpening, [3, 2]);
  assert.equal(missionFor(run).resources.inventory[smokeBomb], 1);
  assert.equal(missionFor(run).fieldState.recoveredItems[smokeBomb], 1);
  return run;
}

function dropCount(report, item) {
  return report.loot.find(drop => drop.channel === 'completion')?.items[item] || 0;
}

test('C-rank filing applies two combat spends and one recovered pouch once after reload', () => {
  const run = completeTwoContacts();
  // A separately claimed reward added four bombs to the two in village stock.
  run.fieldInventory.items[smokeBomb] = 6;
  const filed = finalizeMission(saved(run));
  assert.ok(filed.ok, filed.reason);
  assert.equal(filed.report.outcome, 'Success');
  assert.equal(filed.report.postedRank, 'C');
  assert.equal(filed.report.encountersCompleted, 2);
  assert.equal(filed.report.recoveredItems[smokeBomb], 1);
  assert.equal(filed.run.fieldInventory.items[smokeBomb], 5 + dropCount(filed.report, smokeBomb));
  assert.equal(filed.run.fieldInventory.items[firstAid], 4 + dropCount(filed.report, firstAid));
  assert.equal(filed.run.ryo, run.ryo + filed.report.reward.total);
  assert.equal(filed.run.missions.history.filter(report => report.missionId === filed.report.missionId).length, 1);
  assert.equal(filed.run.rewardJournal.settled[filed.report.missionId], true);
  const reopened = saved(filed.run);
  assert.equal(settleMissionRewards(reopened), reopened);
  assert.equal(finalizeMission(reopened).run, reopened);
});

test('legacy generic field records honor stored counts and preserve an omitted item', () => {
  const run = completeTwoContacts();
  const resources = missionFor(run).resources;
  delete resources.departureInventory;
  delete resources.inventory[firstAid];
  const filed = finalizeMission(saved(run));
  assert.ok(filed.ok, filed.reason);
  assert.equal(filed.run.fieldInventory.items[smokeBomb], 1 + dropCount(filed.report, smokeBomb));
  assert.equal(filed.run.fieldInventory.items[firstAid], 4 + dropCount(filed.report, firstAid));
});

test('a legacy generic record with no field inventory preserves town stock', () => {
  const run = completeTwoContacts();
  const resources = missionFor(run).resources;
  delete resources.departureInventory;
  delete resources.inventory;
  const filed = finalizeMission(saved(run));
  assert.ok(filed.ok, filed.reason);
  assert.equal(filed.run.fieldInventory.items[smokeBomb], 2 + dropCount(filed.report, smokeBomb));
  assert.equal(filed.run.fieldInventory.items[firstAid], 4 + dropCount(filed.report, firstAid));
});
