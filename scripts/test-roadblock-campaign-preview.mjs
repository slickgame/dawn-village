import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCampaign, readCampaign, saveCampaign } from '../src/campaignSaves.js';
import { chartedCoverObject, chartedPosition, chartedTile, chartedTileLabel } from '../src/chartedBattlefield.js';
import { chartedObjectInteraction, interactChartedObject } from '../src/chartedObjects.js';
import { advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, playerAct, playerMoveOnChart } from '../src/combat.js';
import { canApplyCombatReport, clearCombatCheckpoint, loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { ensurePrototypeVisuals } from '../src/geninAssets.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { getLanternEscort, LANTERN_COURIER_ID, LANTERN_EXIT_ID, LANTERN_EXTRACTED } from '../src/lanternEscort.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { beginMissionDeployment, missionDeploymentReadiness, missionDeploymentRoster, setMissionDeploymentLeader, setMissionDeploymentSlot } from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, lanternRunContract, roadblockEscapeContract } from '../src/missionGeneration.js';
import { buildMissionReport, finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { ROADBLOCK_ESCAPE_PREVIEW_RULES } from '../src/roadblockEscapePreviewRules.js';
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

function extractAndFile(input, getOffer, lane, id, storage) {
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

  const telemetry = createCombatTelemetry(run, raw);
  const secured = secure(raw);
  assert.ok(saveCampaign(id, { run }, storage));
  assert.ok(saveCombatCheckpoint(run, { battle: secured, telemetry }, id));
  const savedRun = readCampaign(id, storage).run;
  assert.deepEqual(active(savedRun).routineEncounters.active.spec, spec);
  const checkpoint = loadCombatCheckpoint(savedRun, id);
  assert.equal(getLanternEscort(checkpoint.battle).carrierId, rin);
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
  const filed = finalizeMission(after);
  assert.ok(filed.ok, filed.reason);
  assert.ok(saveCampaign(id, { run: filed.run, report: filed.report }, storage));
  const persisted = readCampaign(id, storage).run;
  assert.equal(persisted.ryo - input.ryo, 425);
  assert.equal(persisted.missions.history.at(-1).missionId, offer.id);
  assert.equal(finalizeMission(persisted).ok, false);
  const record = persisted.missions[roadblock ? 'roadblockEscapeRecord' : 'lanternRunRecord'];
  assert.equal(record.actorId, rin);
  return { persisted, offer, record };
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
