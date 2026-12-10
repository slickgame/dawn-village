import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCampaign, readCampaign, saveCampaign } from '../src/campaignSaves.js';
import { chartedCoverObject, chartedPosition, chartedTile, chartedTileLabel } from '../src/chartedBattlefield.js';
import { chartedObjectInteraction, interactChartedObject } from '../src/chartedObjects.js';
import { advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, getItemPreview, playerAct, playerMoveOnChart, playerUseItem } from '../src/combat.js';
import { canApplyCombatReport, clearCombatCheckpoint, loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { CHEST_TABLES, TREASURE_TIER_WEIGHTS } from '../src/dRankBalance.js';
import { itemById } from '../src/fieldInventory.js';
import { openObjectiveChest, rollDrop, settleMissionRewards, storeObjectiveChestContents } from '../src/missionRewards.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { ensurePrototypeVisuals } from '../src/geninAssets.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { getLanternEscort, LANTERN_COURIER_ID, LANTERN_EXIT_ID, LANTERN_EXTRACTED } from '../src/lanternEscort.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { beginMissionDeployment, missionDeploymentReadiness, missionDeploymentRoster, setMissionDeploymentLeader, setMissionDeploymentSlot } from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, lanternRunContract, roadblockEscapeContract } from '../src/missionGeneration.js';
import { buildMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { ROADBLOCK_ESCAPE_PREVIEW_RULES, ROADBLOCK_NO_CONSUMABLES } from '../src/roadblockEscapePreviewRules.js';
import { applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../src/routineEncounter.js';

const seed = 'lantern-campaign-0';
const rin = 'player-jonin';
const point = tile => ({ row: Number(tile.slice(1)) - 1, col: tile.charCodeAt(0) - 65 });
const courier = point('D7'), crack = point('C12'), exit = point('B15');
const active = run => run.missions.activeMission;
const livingEnemies = battle => battle.combatants.filter(actor => actor.side === 'enemy' && actor.hp > 0);
const accepted = result => { assert.ok(result.ok, result.reason); return result.run; };

function fresh(rule = ROADBLOCK_ESCAPE_PREVIEW_RULES) {
  return ensureMissionState(ensurePrototypeVisuals({
    seed, day: 3, squadNumber: 1, ryo: 150,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire', primary: 'Ninjutsu',
      secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] }),
    squad: generateSquad(seed),
    missions: { lanternRoadPatrolCleared: true },
    ...(rule ? { roadblockEscapePreview: rule } : {}),
  }));
}

function deployAndMeet(input, getOffer = roadblockEscapeContract, afterAcceptance = run => run) {
  const offer = getOffer(input);
  assert.ok(offer);
  let run = beginMissionDeployment(afterAcceptance(accepted(acceptMission(input, offer.id))));
  const selected = missionDeploymentRoster(run).filter(entry => entry.available).slice(0, 4);
  selected.forEach(({ id }, index) => { run = accepted(setMissionDeploymentSlot(run, index, id)); });
  run = accepted(setMissionDeploymentLeader(run, rin));
  assert.ok(missionDeploymentReadiness(run).ok);
  run = initializeMissionResources(accepted(startMissionField(run)));
  run = accepted(resolveFieldChoice(run, 'departure-baseline'));
  const contact = checkForRoutineEncounter(run);
  assert.ok(contact.triggered);
  const opened = beginRoutineEncounter(contact.run, 'standard');
  assert.ok(opened.ok, opened.reason);
  return { ...opened, selected, offer };
}

test('the optional D-rank Roadblock contract and stock Lantern Run appear independently', () => {
  const untagged = fresh(null);
  const badTag = fresh('unrecognized');
  for (const input of [untagged, badTag]) {
    assert.equal(roadblockEscapeContract(input), null);
    assert.equal(lanternRunContract(input).title, 'Lantern Run');
  }
  const input = fresh();
  const roadblock = roadblockEscapeContract(input);
  const lantern = lanternRunContract(input);
  assert.equal(roadblock.title, 'Roadblock Escape');
  assert.equal(roadblock.rank, 'D');
  assert.equal(roadblock.reward, 425);
  assert.match(roadblock.id, /^roadblock-escape-/);
  assert.deepEqual(roadblock.additionalObjectives, [ROADBLOCK_NO_CONSUMABLES]);
  assert.equal(lantern.additionalObjectives, undefined);
  assert.equal(lantern.title, 'Lantern Run');
  assert.equal(lantern.rank, 'D');
  assert.equal(lantern.reward, 425);
  assert.match(lantern.id, /^lantern-run-/);
  assert.notEqual(roadblock.id, lantern.id);
  assert.equal(acceptMission(untagged, roadblock.id).ok, false);
  assert.equal(acceptMission(input, roadblock.id).ok, true);
  assert.equal(acceptMission(input, lantern.id).ok, true);
});

test('the opt-in does not retrofit either ordinary accepted or legacy preview Lantern offers', () => {
  const legacy = deployAndMeet(fresh(null), lanternRunContract,
    run => ({ ...run, roadblockEscapePreview: ROADBLOCK_ESCAPE_PREVIEW_RULES }));
  assert.equal(legacy.spec.title, 'Lantern Run');
  const ordinary = createMissionCombat(legacy.run, legacy.spec);
  assert.equal(chartedTile(ordinary, crack), 'open');
  assert.equal(getLanternEscort(ordinary).status, 'waiting');
  assert.deepEqual(getLanternEscort(ordinary).exitAt, exit);
  // Older preview saves already accepted the renamed Lantern contract.
  // Preserve that original encounter instead of turning it into a new ID.
  const renamed = deployAndMeet(fresh(null), lanternRunContract, run => ({
    ...run,
    missions: { ...run.missions, activeMission: {
      ...active(run), title: 'Roadblock Escape', roadblockEscapePreview: ROADBLOCK_ESCAPE_PREVIEW_RULES,
    } },
  }));
  assert.match(renamed.offer.id, /^lantern-run-/);
  assert.equal(renamed.spec.id, renamed.offer.id + ':escort');
  assert.equal(renamed.spec.lanternEscort.layout, 'roadblock-escape');
  assert.equal(chartedCoverObject(createMissionCombat(renamed.run, renamed.spec), crack)?.hp, 34);
});

function waitFor(battle, id) {
  let state = advanceEnemies(battle);
  for (let i = 0; i < 25 && !state.winner; i++) {
    const actor = getCurrentActor(state);
    if (actor?.id === id) return state;
    assert.equal(actor?.side, 'ally');
    state = playerAct(state, 'guard', actor.id);
  }
  assert.fail('The chosen carrier could not take their next turn');
}

function secure(state) {
  const adjacent = playerMoveOnChart(waitFor(state, rin), point('C7'), { actorId: rin });
  assert.ok(adjacent.ok, adjacent.reason);
  assert.equal(chartedObjectInteraction(adjacent.state, rin, courier).ok, true);
  const take = interactChartedObject(adjacent.state, rin, courier, LANTERN_COURIER_ID);
  assert.ok(take.ok, take.reason);
  assert.equal(take.turnSpent, true);
  assert.equal(getLanternEscort(take.state).carrierId, rin);
  return take.state;
}

function escape(battle, lane, support) {
  const stops = lane === 'center' ? ['C10', 'C13', 'B15'] : ['B9', 'A11', 'A14', 'B15'];
  const paths = [];
  let breaches = 0;
  let state = battle;
  for (let i = 0; i < 39 && !state.winner; i++) {
    state = advanceEnemies(state);
    const who = getCurrentActor(state);
    assert.equal(who?.side, 'ally');
    const cover = chartedCoverObject(state, crack);
    if (who.id === rin && !(lane === 'center' && paths.length === 1 && cover)) {
      const tile = stops[paths.length];
      const moved = playerMoveOnChart(state, point(tile), { actorId: rin });
      assert.ok(moved.ok, tile + ': ' + moved.reason);
      state = moved.state;
      assert.deepEqual(getLanternEscort(state).courierAt, point(tile));
      paths.push(moved.path.map(chartedTileLabel));
      if (tile === 'B15') {
        const win = interactChartedObject(state, rin, exit, LANTERN_EXIT_ID);
        assert.ok(win.ok, win.reason);
        return { battle: win.state, paths, breaches };
      }
    } else if (lane === 'center' && who.id === support && cover) {
      const actions = getAvailableActions(who, state).filter(a => !a.disabled &&
        getActionPreview(state, support, a.id, cover.id)?.cover?.id === cover.id);
      const shot = actions.find(a => a.id === 'projected-strike') ?? actions[0];
      if (shot) {
        state = playerAct(state, shot.id, cover.id);
        breaches++;
        continue;
      }
    }
    state = playerAct(state, 'guard', who.id);
  }
  assert.fail('Failed to extract on the ' + lane + ' lane');
}

function withCampaignStorage(randomSeed, runTest) {
  const data = new Map();
  const storage = {
    get length() { return data.size; }, key: index => [...data.keys()][index] ?? null,
    getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const random = Math.random;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  Math.random = rngFromSeed(randomSeed);
  try { runTest(storage); }
  finally {
    Math.random = random;
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
    else delete globalThis.localStorage;
  }
}

function extractAndFile(input, getOffer, lane, id, storage, { useKit = false } = {}) {
  const { run, spec, selected, offer } = deployAndMeet(input, getOffer);
  const roadblock = getOffer === roadblockEscapeContract;
  assert.equal(spec.title, roadblock ? 'Roadblock Escape' : 'Lantern Run');
  if (roadblock) assert.equal(spec.lanternEscort.layout, 'roadblock-escape');
  else assert.notEqual(spec.lanternEscort.layout, 'roadblock-escape');
  assert.equal(spec.id, offer.id + ':escort');
  assert.deepEqual(active(run).deployment.slots, selected.map(a => a.id));
  const raw = createMissionCombat(run, spec);
  assert.deepEqual(raw.combatants.filter(a => a.side === 'ally').map(a => a.id), selected.map(a => a.id));
  assert.ok(raw.combatants.filter(a => a.side === 'ally').every(a => a.hp === a.maxHp));
  assert.equal(getLanternEscort(raw).status, 'waiting');
  assert.deepEqual(getLanternEscort(raw).courierAt, courier);
  assert.deepEqual(getLanternEscort(raw).exitAt, exit);
  assert.equal(chartedTile(raw, point('D11')), 'rock');
  assert.equal(chartedTile(raw, point('B12')), 'rock');
  const support = selected.find(a => chartedTileLabel(chartedPosition(raw, a.id)) === 'C9')?.id;
  if (roadblock) {
    assert.equal(chartedCoverObject(raw, crack)?.hp, 34);
    assert.ok(support);
    assert.equal(chartedTile(raw, point('D10')), 'open');
  } else {
    assert.equal(chartedTile(raw, crack), 'open');
  }

  let telemetry = createCombatTelemetry(run, raw);
  let secured = secure(raw);
  if (useKit) {
    const ready = waitFor(secured, rin);
    const patient = ready.combatants.find(actor => actor.side === 'ally' && actor.hp > 0 && actor.hp < actor.maxHp);
    assert.ok(patient, 'The missed-objective test treats an injured squad member.');
    const kit = itemById('first-aid-kit');
    assert.ok(getItemPreview(ready, rin, kit.id, patient.id));
    secured = playerUseItem(ready, kit.id, patient.id);
    assert.equal(secured.inventory[kit.id], ready.inventory[kit.id] - 1);
    assert.equal(getLanternEscort(secured).carrierId, rin);
    telemetry = recordCombatResolution(telemetry, {
      actor: getCurrentActor(ready), command: kit, targetId: patient.id, kind: 'item',
      beforeState: ready, afterState: secured
    });
  }
  assert.ok(saveCampaign(id, { run }, storage));
  assert.ok(saveCombatCheckpoint(run, { battle: secured, telemetry }, id));
  const savedRun = readCampaign(id, storage).run;
  assert.deepEqual(active(savedRun).routineEncounters.active.spec, spec);
  const checkpoint = loadCombatCheckpoint(savedRun, id);
  assert.equal(getLanternEscort(checkpoint.battle).carrierId, rin);
  assert.equal(checkpoint.telemetry.consumablesUsed, roadblock ? Number(useKit) : undefined);
  const result = escape(checkpoint.battle, lane, support);
  assert.equal(result.battle.winner, 'ally');
  assert.equal(result.battle.outcomeReason, LANTERN_EXTRACTED);
  assert.equal(livingEnemies(result.battle).length, 2);
  assert.equal(result.paths.length, lane === 'center' ? 3 : 4);
  assert.ok(result.paths.flat().includes(lane === 'center' ? 'C12' : 'A12'));
  if (roadblock && lane === 'center') assert.ok(result.breaches > 0);
  else assert.equal(result.breaches, 0);

  const report = finalizeCombatTelemetry(checkpoint.telemetry, result.battle);
  assert.ok(canApplyCombatReport(savedRun, report));
  assert.equal(report.outcomeReason, LANTERN_EXTRACTED);
  assert.equal(report.consumablesUsed, roadblock ? Number(useKit) : undefined);
  assert.equal(applyRoutineEncounterCombatResult(savedRun, { ...report, outcomeReason: undefined }), savedRun);
  let after = applyRoutineEncounterCombatResult(updateMissionResourcesFromCombatReport(savedRun, report), report);
  assert.equal(active(after).routineEncounters.active.extraction.actorId, rin);
  assert.equal(canApplyCombatReport(after, report), false);
  assert.ok(clearCombatCheckpoint(savedRun, id));
  after = continueAfterRoutineEncounter(after);
  for (let step = 0; step < 2; step++) {
    const choice = fieldChoicesForCurrentNode(after).find(c => c.available);
    after = accepted(resolveFieldChoice(after, choice.id));
  }
  const draft = buildMissionReport(after);
  assert.equal(draft.outcome, 'Success');
  assert.equal(draft.objectiveResult.primaryValue, 'Extracted at the lantern');
  assert.equal(draft.reward.total, 425);
  assert.equal(draft.additionalObjectives?.[0]?.status, roadblock ? useKit ? 'missed' : 'earned' : undefined);
  assert.equal(openObjectiveChest(after, offer.id, ROADBLOCK_NO_CONSUMABLES.id).ok, false);
  const filed = finalizeMission(after);
  assert.ok(filed.ok, filed.reason);
  assert.ok(saveCampaign(id, { run: filed.run, report: filed.report }, storage));
  const persisted = readCampaign(id, storage).run;
  assert.equal(persisted.ryo - input.ryo, 425);
  assert.equal(persisted.missions.history.at(-1).missionId, offer.id);
  assert.equal(finalizeMission(persisted).ok, false);
  const record = persisted.missions[roadblock ? 'roadblockEscapeRecord' : 'lanternRunRecord'];
  assert.equal(record.actorId, rin);
  return { persisted, offer, record, report: persisted.lastMissionReport };
}

for (const [first, roadblockLane] of [['roadblock', 'center'], ['lantern', 'west']]) {
  test(first + ' can file first without closing, overwriting or paying out the other contract', () => {
    withCampaignStorage('roadblock-campaign-replay-v1', storage => {
      const run = fresh();
      const id = createCampaign({ screen: 'squad', run }, storage);
      const unrelated = createCampaign({ screen: 'squad', run: fresh(null) }, storage);
      const untouched = readCampaign(unrelated, storage);
      const roadblockFirst = first === 'roadblock';
      const firstOffer = roadblockFirst ? roadblockEscapeContract : lanternRunContract;
      const secondOffer = roadblockFirst ? lanternRunContract : roadblockEscapeContract;
      const firstRecord = roadblockFirst ? 'roadblockEscapeRecord' : 'lanternRunRecord';
      const secondRecord = roadblockFirst ? 'lanternRunRecord' : 'roadblockEscapeRecord';
      const one = extractAndFile(run, firstOffer, roadblockFirst ? roadblockLane : 'center', id, storage);
      assert.equal(firstOffer(ensureMissionState(one.persisted)), null);
      assert.ok(secondOffer(ensureMissionState(one.persisted)));
      assert.equal(one.persisted.missions[secondRecord], undefined);
      assert.equal(loadCombatCheckpoint(one.persisted, id), null);
      Math.random = rngFromSeed('roadblock-campaign-replay-v1');
      const two = extractAndFile(one.persisted, secondOffer, roadblockFirst ? 'center' : roadblockLane, id, storage);
      assert.equal(two.persisted.ryo - run.ryo, 850);
      assert.equal(two.persisted.missions.history.filter(row => row.missionId === one.offer.id).length, 1);
      assert.equal(two.persisted.missions.history.filter(row => row.missionId === two.offer.id).length, 1);
      assert.deepEqual(two.persisted.missions[firstRecord], one.record);
      assert.deepEqual(two.persisted.missions[secondRecord], two.record);
      const reloaded = ensureMissionState(readCampaign(id, storage).run);
      assert.equal(firstOffer(reloaded), null);
      assert.equal(secondOffer(reloaded), null);
      assert.deepEqual(readCampaign(unrelated, storage), untouched);
      assert.equal(loadCombatCheckpoint(reloaded, unrelated), null);
    });
  });
}


test('Roadblock clean and first aid playtests keep pay and existing loot, and only the clean save awards an unlocked Bronze Chest', () => {
  withCampaignStorage('roadblock-objective-0', storage => {
    const input = { ...fresh(), fieldInventory: { keys: { Bronze: 0, Silver: 1 } } };
    const cleanId = createCampaign({ screen: 'squad', run: input }, storage);
    const usedId = createCampaign({ screen: 'squad', run: input }, storage);
    Math.random = rngFromSeed('roadblock-campaign-replay-v1');
    const clean = extractAndFile(input, roadblockEscapeContract, 'west', cleanId, storage);
    Math.random = rngFromSeed('roadblock-campaign-replay-v1');
    const used = extractAndFile(input, roadblockEscapeContract, 'west', usedId, storage, { useKit: true });
    const objectiveId = ROADBLOCK_NO_CONSUMABLES.id;
    assert.equal(clean.offer.id, used.offer.id);
    assert.deepEqual(clean.report.loot, [rollDrop(clean.offer.id, 'completion', 'completion')]);
    assert.deepEqual(used.report.loot, clean.report.loot);
    assert.deepEqual(clean.report.reward, used.report.reward);
    assert.deepEqual(TREASURE_TIER_WEIGHTS, { Bronze: 80, Silver: 18, Gold: 2 });
    assert.equal(clean.report.additionalObjectives[0].rewardOpened, false);
    assert.equal(used.report.additionalObjectives[0].reason, 'consumables-used');
    assert.equal(used.report.additionalObjectives[0].rewardDropId, undefined);
    assert.equal(used.persisted.rewardJournal.objectiveChests, undefined);
    assert.equal(openObjectiveChest(used.persisted, used.offer.id, objectiveId).ok, false);
    assert.equal(clean.persisted.fieldInventory.items['first-aid-kit'], used.persisted.fieldInventory.items['first-aid-kit'] + 1);

    const [cache] = Object.values(clean.persisted.rewardJournal.objectiveChests);
    assert.equal(cache.opened, false);
    assert.equal(cache.tier, 'Bronze');
    assert.equal(cache.unlocked, true);
    assert.ok(CHEST_TABLES.Bronze.some(row => JSON.stringify(row.items) === JSON.stringify(cache.contents.items)));
    assert.equal(settleMissionRewards(clean.persisted), clean.persisted);
    assert.equal(Object.keys(clean.persisted.rewardJournal.objectiveChests).length, 1);
    assert.equal(clean.report.loot.some(drop => drop.id === cache.id), false);

    assert.equal(storeObjectiveChestContents(clean.persisted, clean.offer.id, objectiveId).ok, false);
    const opened = openObjectiveChest(clean.persisted, clean.offer.id, objectiveId);
    assert.ok(opened.ok, opened.reason);
    assert.equal(opened.chest.opened, true);
    assert.equal(opened.chest.stored, false);
    assert.deepEqual(opened.find, { ...cache.contents, status: 'pending' });
    assert.deepEqual(opened.run.fieldInventory, clean.persisted.fieldInventory);
    assert.deepEqual(opened.report.loot, clean.report.loot);
    assert.equal(opened.report.additionalObjectives[0].rewardOpened, true);
    assert.equal(opened.report.additionalObjectives[0].rewardStored, false);
    assert.deepEqual(opened.run.rewardJournal.recent, clean.persisted.rewardJournal.recent);
    assert.ok(saveCampaign(cleanId, { run: opened.run, report: opened.report }, storage));

    const reloaded = readCampaign(cleanId, storage);
    const pendingChest = reloaded.run.rewardJournal.objectiveChests[cache.id];
    assert.equal(pendingChest.opened, true);
    assert.equal(pendingChest.stored, false);
    assert.deepEqual(pendingChest.contents, cache.contents);
    assert.equal(reloaded.report.additionalObjectives[0].rewardOpened, true);
    assert.equal(reloaded.report.additionalObjectives[0].rewardStored, false);
    assert.deepEqual(reloaded.run.lastMissionReport, reloaded.report);
    assert.deepEqual(reloaded.run.missions.history.at(-1), reloaded.report);
    const duplicate = openObjectiveChest(reloaded.run, clean.offer.id, objectiveId);
    assert.equal(duplicate.ok, false);
    assert.equal(duplicate.run, reloaded.run);

    const stored = storeObjectiveChestContents(reloaded.run, clean.offer.id, objectiveId);
    assert.ok(stored.ok, stored.reason);
    assert.deepEqual(stored.find, { ...cache.contents, status: 'collected', destination: 'village-storage' });
    assert.equal(stored.chest.stored, true);
    assert.deepEqual(stored.run.fieldInventory.keys, input.fieldInventory.keys);
    assert.equal(stored.report.additionalObjectives[0].rewardOpened, true);
    assert.equal(stored.report.additionalObjectives[0].rewardStored, true);
    assert.deepEqual(stored.report.loot.at(-1), stored.find);
    assert.equal(stored.report.loot.filter(drop => drop.channel === 'objective-chest').length, 1);
    for (const [itemId, count] of Object.entries(cache.contents.items)) {
      assert.equal(stored.run.fieldInventory.items[itemId], (clean.persisted.fieldInventory.items[itemId] || 0) + count);
    }
    assert.ok(saveCampaign(cleanId, { run: stored.run, report: stored.report }, storage));
    const afterDeposit = readCampaign(cleanId, storage);
    const repeat = storeObjectiveChestContents(afterDeposit.run, clean.offer.id, objectiveId);
    assert.equal(repeat.ok, false);
    assert.equal(repeat.run, afterDeposit.run);
    assert.deepEqual(afterDeposit.run.fieldInventory, stored.run.fieldInventory);
    assert.equal(settleMissionRewards(afterDeposit.run), afterDeposit.run);
    assert.equal(finalizeMission(afterDeposit.run).ok, false);
    assert.equal(afterDeposit.run.rewardJournal.recent.filter(drop => drop.id === cache.id).length, 1);

    // Previous previews credited on opening, even with no stored flag in the
    // receipt. Reloading a legacy opened chest must not turn it into pending.
    const legacyRun = structuredClone(afterDeposit.run);
    delete legacyRun.rewardJournal.objectiveChests[cache.id].stored;
    delete legacyRun.lastMissionReport.additionalObjectives[0].rewardStored;
    for (const entry of legacyRun.missions.history) {
      if (entry.missionId === clean.offer.id) delete entry.additionalObjectives[0].rewardStored;
    }
    const legacyDuplicate = storeObjectiveChestContents(legacyRun, clean.offer.id, objectiveId);
    assert.equal(legacyDuplicate.ok, false);
    assert.equal(legacyDuplicate.run, legacyRun);
  });
});

test('an unopened bonus remains claimable after Lantern Run is filed, and opening it cannot change Lantern Run', () => {
  withCampaignStorage('roadblock-bonus-history', storage => {
    const input = fresh();
    const id = createCampaign({ screen: 'squad', run: input }, storage);
    Math.random = rngFromSeed('roadblock-campaign-replay-v1');
    const road = extractAndFile(input, roadblockEscapeContract, 'west', id, storage);
    Math.random = rngFromSeed('roadblock-campaign-replay-v1');
    const lantern = extractAndFile(road.persisted, lanternRunContract, 'west', id, storage);
    const objectiveId = ROADBLOCK_NO_CONSUMABLES.id;
    assert.equal(lantern.report.additionalObjectives, undefined);
    const opened = openObjectiveChest(lantern.persisted, road.offer.id, objectiveId);
    assert.ok(opened.ok, opened.reason);
    assert.equal(opened.run.lastMissionReport, lantern.report);
    assert.equal(opened.run.missions.history.find(entry => entry.missionId === road.offer.id)
      .additionalObjectives[0].rewardOpened, true);
    const archived = { ...lantern.persisted, missions: { ...lantern.persisted.missions, history: [lantern.report] } };
    const stored = storeObjectiveChestContents(opened.run, road.offer.id, objectiveId);
    assert.ok(stored.ok, stored.reason);
    assert.equal(stored.run.lastMissionReport, lantern.report);
    assert.equal(stored.run.missions.history.find(entry => entry.missionId === road.offer.id)
      .additionalObjectives[0].rewardStored, true);

    const archivedOpen = openObjectiveChest(archived, road.offer.id, objectiveId);
    assert.ok(archivedOpen.ok, archivedOpen.reason);
    const archivedStored = storeObjectiveChestContents(archivedOpen.run, road.offer.id, objectiveId);
    assert.ok(archivedStored.ok, archivedStored.reason);
    assert.equal(archivedStored.report, null);
    assert.equal(archivedStored.run.lastMissionReport, lantern.report);
    assert.deepEqual(archivedStored.run.missions.history, [lantern.report]);
  });
});

test('opening the inventory or restoring a consumed item does not change the committed-use receipt', () => {
  const { run, spec } = deployAndMeet(fresh());
  const opening = createMissionCombat(run, spec);
  const ready = waitFor(opening, rin);
  const actor = getCurrentActor(ready);
  const kit = itemById('first-aid-kit');
  const initial = createCombatTelemetry(run, ready);
  const invalid = playerUseItem(ready, kit.id, 'missing');
  assert.deepEqual(invalid.inventory, ready.inventory);
  const attempted = recordCombatResolution(initial, {
    actor, command: kit, kind: 'item', targetId: 'missing', beforeState: ready, afterState: invalid
  });
  assert.equal(attempted.consumablesUsed, 0);

  const used = playerUseItem(ready, kit.id, rin);
  assert.equal(used.inventory[kit.id], ready.inventory[kit.id] - 1);
  const consumed = recordCombatResolution(attempted, {
    actor, command: kit, kind: 'item', targetId: rin, beforeState: ready, afterState: used
  });
  const refilled = { ...used, inventory: { ...ready.inventory }, winner: 'ally' };
  const report = finalizeCombatTelemetry(consumed, refilled);
  assert.deepEqual(report.itemSpent, {});
  assert.equal(report.consumablesUsed, 1);
});
