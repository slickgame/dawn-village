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
import { acceptMission, ensureMissionState, lanternRunContract } from '../src/missionGeneration.js';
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

function deployAndMeet(input, afterAcceptance = run => run) {
  const offer = lanternRunContract(input);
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
  return { ...opened, selected };
}

test('only a tagged campaign offer selects Roadblock Escape, and an untagged accepted contract stays Lantern Run', () => {
  const preview = lanternRunContract(fresh());
  assert.equal(preview.title, 'Roadblock Escape');
  assert.equal(preview.reward, 425);
  assert.equal(lanternRunContract(fresh('unrecognized')).title, 'Lantern Run');
  // Adding the launcher marker after acceptance is not an upgrade of an old contract.
  const legacy = deployAndMeet(fresh(null), run => ({ ...run, roadblockEscapePreview: ROADBLOCK_ESCAPE_PREVIEW_RULES }));
  assert.equal(legacy.spec.title, 'Lantern Run');
  const ordinary = createMissionCombat(legacy.run, legacy.spec);
  assert.equal(chartedTile(ordinary, crack), 'open');
  assert.equal(getLanternEscort(ordinary).status, 'waiting');
  assert.deepEqual(getLanternEscort(ordinary).exitAt, exit);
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

for (const lane of ['center', 'west']) {
  test(lane + ' extraction starts from normal deployment and files once with both foes alive', () => {
    withCampaignStorage('roadblock-campaign-replay-v1', storage => {
      const { run, spec, selected } = deployAndMeet(fresh());
      assert.equal(spec.title, 'Roadblock Escape');
      assert.equal(spec.lanternEscort.layout, 'roadblock-escape');
      assert.deepEqual(active(run).deployment.slots, selected.map(a => a.id));
      const raw = createMissionCombat(run, spec);
      assert.deepEqual(raw.combatants.filter(a => a.side === 'ally').map(a => a.id), selected.map(a => a.id));
      assert.ok(raw.combatants.filter(a => a.side === 'ally').every(a => a.hp === a.maxHp));
      assert.equal(getLanternEscort(raw).status, 'waiting');
      assert.deepEqual(getLanternEscort(raw).courierAt, courier);
      assert.equal(chartedTile(raw, point('D10')), 'open');
      assert.equal(chartedCoverObject(raw, crack)?.hp, 34);
      const support = selected.find(a => chartedTileLabel(chartedPosition(raw, a.id)) === 'C9').id;
      const id = createCampaign({ screen: 'squad', run }, storage);
      const telemetry = createCombatTelemetry(run, raw);
      const secured = secure(raw);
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
      if (lane === 'center') assert.ok(result.breaches > 0);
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
      assert.equal(persisted.ryo - run.ryo, 425);
      assert.equal(persisted.missions.lanternRunRecord.actorId, rin);
      assert.equal(finalizeMission(persisted).ok, false);
    });
  });
}
