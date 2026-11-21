import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, playerAct } from '../src/combatFixes.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { CURRENT_READING_COST, learnCurrentReading, prepareCurrentReading } from '../src/currentReading.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { acceptMission, ensureMissionState, ferryEscort } from '../src/missionGeneration.js';
import { finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { applyRoutineEncounterCombatResult, beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../src/routineEncounter.js';

const reload = state => JSON.parse(JSON.stringify(state));
const active = run => run.missions.activeMission;
const readerId = 'player-jonin';

function campaign(chartStatus) {
  const seed = 'ferry-escort-v206';
  return ensureMissionState({
    seed, day: 2, ryo: 500,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Toma' }),
    squad: generateSquad(seed),
    missions: chartStatus ? { reedCrossingMap: { status: chartStatus, filedDay: 2 } } : {}
  });
}

function choose(run, label) {
  const option = fieldChoicesForCurrentNode(run).find(choice => choice.label === label);
  assert.ok(option?.available, `${label} must be available`);
  const result = resolveFieldChoice(run, option.id);
  assert.ok(result.ok, result.reason);
  return result.run;
}

function deploy(run) {
  const accepted = acceptMission(run, ferryEscort(run).id);
  assert.ok(accepted.ok, accepted.reason);
  const launched = startMissionField(accepted.run);
  assert.ok(launched.ok, launched.reason);
  return choose(initializeMissionResources(launched.run), 'Walk with Mina');
}

function playFight(run, battle) {
  const originalRandom = Math.random;
  Math.random = rngFromSeed('ferry-escort-v206-combat');
  try {
    battle = advanceEnemies(battle);
    let telemetry = createCombatTelemetry(run, battle);
    for (let turn = 0; !battle.winner && turn < 45; turn++) {
      const actor = getCurrentActor(battle);
      const actions = getAvailableActions(actor, battle).filter(action => !action.disabled);
      const opponents = battle.combatants.filter(target => target.side === 'enemy' && target.hp > 0);
      const attacks = actions.filter(action => action.targetType === 'enemy' && action.basePower > 0)
        .flatMap(command => opponents.map(target => ({ command, target, preview: getActionPreview(battle, actor.id, command.id, target.id) })))
        .filter(entry => entry.preview?.maxDamage > 0)
        .sort((a, b) => b.preview.maxDamage * b.preview.hitChance - a.preview.maxDamage * a.preview.hitChance);
      const command = attacks[0]?.command ?? actions.find(action => action.id === 'guard');
      const targetId = attacks[0]?.target.id ?? actor.id;
      assert.ok(command);
      const next = playerAct(battle, command.id, targetId);
      telemetry = recordCombatResolution(telemetry, { kind: 'action', beforeState: battle, afterState: next, actor, command, targetId });
      battle = turn === 1 ? reload(next) : next;
    }
    assert.equal(battle.winner, 'ally');
    const report = finalizeCombatTelemetry(telemetry, battle);
    const growth = applyCombatGrowth(run, report);
    assert.equal(growth.applied, true);
    const carried = updateMissionResourcesFromCombatReport(growth.run, report);
    return continueAfterRoutineEncounter(reload(applyRoutineEncounterCombatResult(carried, report)));
  } finally {
    Math.random = originalRandom;
  }
}

test('the chart gates the escort and chooses its approach, travel cost, landing, and opposition', () => {
  assert.equal(ferryEscort(campaign()), null);
  const verified = deploy(campaign('surveyed'));
  const detour = deploy(campaign('detour'));
  assert.equal(active(verified).route.nodes[1].label, 'Surveyed Waterline');
  assert.equal(active(detour).route.nodes[1].label, 'High-Bank Detour');
  const approach = fieldChoicesForCurrentNode(detour).find(choice => choice.label === 'Read the current');
  assert.equal(approach.available, false);
  assert.equal(resolveFieldChoice(detour, approach.id).ok, false);
  for (const [run, label, time, water, enemy] of [
    [verified, 'Follow the waterline markers', 1, ['Mid'], 'Slipway Trickster'],
    [detour, 'Keep to the high-bank trail', 2, [], 'Ridge Strongarm']
  ]) {
    const reached = checkForRoutineEncounter(choose(run, label));
    assert.equal(reached.triggered, true);
    assert.equal(active(reached.run).fieldState.timeSpent, time);
    assert.equal(beginRoutineEncounter(reached.run, 'prepared-ambush').ok, false);
    const begun = beginRoutineEncounter(reached.run, 'standard');
    assert.equal(begun.ok, true);
    assert.deepEqual(begun.spec.environment.waterBands, water);
    assert.equal(begun.spec.enemies[1].name, enemy);
  }
});

test('Current Reading spends the prepared member’s Chakra, changes the opening, and earns a sheltered handoff', () => {
  const initial = campaign('surveyed');
  const taught = learnCurrentReading(initial, readerId);
  assert.equal(taught.ok, true, taught.reason);
  assert.equal(taught.run.day, initial.day + 1);
  const prepared = prepareCurrentReading(taught.run, readerId);
  assert.equal(prepared.ok, true, prepared.reason);
  const start = deploy(reload(prepared.run));
  const read = fieldChoicesForCurrentNode(start).find(choice => choice.label === 'Read the current');
  assert.equal(read.available, true);
  assert.equal(read.source.actorId, readerId);
  assert.equal(read.fieldChakraCost, CURRENT_READING_COST);
  const before = active(start).resources.allies[readerId].chakra;
  const reached = checkForRoutineEncounter(choose(start, read.label));
  assert.equal(reached.triggered, true);
  assert.equal(active(reached.run).fieldState.intel, 4);
  assert.equal(active(reached.run).resources.allies[readerId].chakra, before - CURRENT_READING_COST);
  assert.equal(resolveFieldChoice(reached.run, 'ferry-landing-objective-baseline').ok, false);
  const begun = beginRoutineEncounter(reached.run, 'prepared-ambush');
  assert.equal(begun.ok, true);
  assert.equal(begun.spec.openingDelays[0].points, 8);
  const opening = createMissionCombat(begun.run, begun.spec);
  assert.ok(opening.combatants.filter(actor => actor.side === 'ally').every(actor => actor.guarding));
  const won = playFight(begun.run, opening);
  const boarded = choose(won, 'Board at the sheltered mooring');
  const returned = choose(reload(boarded), 'Return to Tomoe');
  const filed = finalizeMission(returned);
  assert.equal(filed.ok, true, filed.reason);
  assert.equal(filed.report.reward.total, 525);
  assert.equal(filed.report.objectiveResult.primaryValue, 'Sheltered mooring');
  assert.equal(filed.report.encountersCompleted, 1);
  assert.equal(filed.report.contributions[0].source, 'Current Reading');
  const saved = ensureMissionState(reload(filed.run));
  assert.deepEqual(saved.missions.ferryEscortRecord, { status: 'escorted', through: 'surveyed', filedDay: filed.report.completedDay });
  assert.equal(ferryEscort(saved), null);
  assert.equal(finalizeMission(saved).ok, false);
});

test('the unprepared high bank reaches a 450 ryō filing and defeat reposts the ferry', () => {
  const contact = checkForRoutineEncounter(choose(deploy(campaign('detour')), 'Keep to the high-bank trail'));
  const begun = beginRoutineEncounter(contact.run, 'standard');
  const won = playFight(begun.run, createMissionCombat(begun.run, begun.spec));
  assert.equal(resolveFieldChoice(won, 'm41b-objective-ferry-sheltered').ok, false);
  const filed = finalizeMission(choose(choose(won, 'Board in single file'), 'Return to Tomoe'));
  assert.equal(filed.ok, true, filed.reason);
  assert.equal(filed.report.reward.total, 450);
  assert.equal(filed.run.missions.ferryEscortRecord.through, 'detour');
  const defeated = applyRoutineEncounterCombatResult(begun.run, {
    id: 'ferry-escort-test-defeat', missionEncounterKind: 'routine', missionEncounterId: begun.spec.id,
    winner: 'enemy', completed: true
  });
  const lost = finalizeMission(defeated);
  assert.equal(lost.ok, true);
  assert.equal(lost.run.missions.ferryEscortRecord, undefined);
  assert.ok(ferryEscort(lost.run));
});
