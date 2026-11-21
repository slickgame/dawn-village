import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, getActionPreview, getAvailableActions, getCurrentActor, playerAct } from '../src/combatFixes.js';
import { canApplyCombatReport } from '../src/combatCheckpoint.js';
import { applyCombatGrowth, createCombatTelemetry, finalizeCombatTelemetry, recordCombatResolution } from '../src/combatGrowth.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { acceptMission, ensureMissionState, lanternRoadPatrol, reedCrossingSurvey } from '../src/missionGeneration.js';
import { finalizeMission, initializeMissionResources, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import {
  applyRoutineEncounterCombatResult, avoidRoutineEncounter, beginRoutineEncounter,
  checkForRoutineEncounter, continueAfterRoutineEncounter
} from '../src/routineEncounter.js';

const mission = run => run.missions.activeMission;
const reload = state => JSON.parse(JSON.stringify(state));

function choose(run, label) {
  const choice = fieldChoicesForCurrentNode(run).find(row => row.label === label);
  assert.ok(choice?.available, `${label} is available`);
  const result = resolveFieldChoice(run, choice.id);
  assert.ok(result.ok, result.reason);
  return result;
}

function atFloodMarkers() {
  const seed = 'reed-crossing-v205';
  const run = ensureMissionState({
    seed, day: 1, ryo: 100,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' }),
    squad: generateSquad(seed)
  });
  const offer = reedCrossingSurvey(run);
  assert.equal(offer.title, 'Reed Crossing Survey');
  assert.equal(offer.rank, 'D');
  assert.ok(acceptMission(run, lanternRoadPatrol(run).id).ok);
  const accepted = acceptMission(run, offer.id);
  assert.ok(accepted.ok, accepted.reason);
  const deployed = startMissionField(accepted.run);
  assert.ok(deployed.ok, deployed.reason);
  assert.equal(mission(deployed.run).fieldState.nodes[0].scenario.speaker, 'Tomoe');
  return choose(initializeMissionResources(deployed.run), 'Take the old chart').run;
}

function engage(run, approach, preparation) {
  const movement = choose(run, approach);
  const contact = checkForRoutineEncounter(reload(movement.run));
  assert.equal(contact.triggered, true);
  assert.equal(mission(contact.run).routineEncounters.active.mandatory, true);
  assert.equal(avoidRoutineEncounter(contact.run).ok, false);
  assert.equal(resolveFieldChoice(contact.run, 'reed-crossing-chart-baseline').ok, false);
  const begun = beginRoutineEncounter(contact.run, preparation);
  assert.ok(begun.ok, begun.reason);
  return begun;
}

function fight(run, spec, opening) {
  const roll = Math.random;
  Math.random = rngFromSeed('reed-crossing-v205-combat');
  try {
    let battle = advanceEnemies(opening);
    let telemetry = createCombatTelemetry(run, battle);
    for (let step = 0; !battle.winner && step < 45; step++) {
      const actor = getCurrentActor(battle);
      assert.equal(actor.side, 'ally');
      const actions = getAvailableActions(actor, battle).filter(action => !action.disabled);
      const targets = battle.combatants.filter(target => target.side === 'enemy' && target.hp > 0);
      const attacks = actions.filter(action => action.targetType === 'enemy' && action.basePower > 0)
        .flatMap(action => targets.map(target => ({ action, target, preview: getActionPreview(battle, actor.id, action.id, target.id) })))
        .filter(row => row.preview?.maxDamage > 0)
        .sort((a, b) => (b.preview.minDamage + b.preview.maxDamage) * b.preview.hitChance -
          (a.preview.minDamage + a.preview.maxDamage) * a.preview.hitChance);
      const command = attacks[0]?.action ?? actions.find(action => action.id === 'guard');
      assert.ok(command, `Available command for ${actor.name}`);
      const targetId = attacks[0]?.target.id ?? actor.id;
      const next = playerAct(battle, command.id, targetId);
      telemetry = recordCombatResolution(telemetry, { kind: 'action', beforeState: battle, afterState: next, actor, command, targetId });
      battle = step === 1 ? reload(next) : next;
    }
    assert.equal(battle.winner, 'ally');
    const report = finalizeCombatTelemetry(telemetry, battle);
    assert.equal(report.missionEncounterId, spec.id);
    assert.equal(canApplyCombatReport(run, report), true);
    const grown = applyCombatGrowth(run, report);
    assert.equal(grown.applied, true);
    const carried = updateMissionResourcesFromCombatReport(grown.run, report);
    const won = applyRoutineEncounterCombatResult(carried, report);
    assert.equal(canApplyCombatReport(won, report), false);
    return continueAfterRoutineEncounter(reload(won));
  } finally {
    Math.random = roll;
  }
}

test('Survey reconnaissance carries its Chakra cost into a prepared fight and permanently posts the verified chart', () => {
  const start = atFloodMarkers();
  const scout = fieldChoicesForCurrentNode(start).find(row => row.label === 'Scout the flood markers');
  assert.ok(scout?.available && scout.fieldChakraCost > 0);
  const { run, spec } = engage(start, scout.label, 'prepared-ambush');
  assert.equal(mission(run).fieldState.intel, 4);
  const opening = createMissionCombat(run, spec);
  assert.deepEqual(opening.environment.waterBands, ['Mid']);
  assert.deepEqual(spec.enemies.map(enemy => enemy.name), ['Reed Lookout', 'Toll Enforcer']);
  assert.ok(opening.combatants.filter(actor => actor.side === 'ally').every(actor => actor.guarding));
  assert.equal(spec.openingDelays.length, 1);
  assert.equal(spec.openingDelays[0].actorId, spec.enemies[0].id);
  assert.ok(opening.log.some(entry => entry.includes('Reconnaissance delays')));
  const before = mission(start).resources.allies[scout.source.actorId];
  assert.equal(mission(run).resources.allies[scout.source.actorId].chakra, before.chakra - scout.fieldChakraCost);
  const won = fight(run, spec, opening);
  assert.equal(finalizeMission(won).ok, false);
  const charted = choose(won, 'Chart the reopened crossing').run;
  const returned = choose(reload(charted), 'Bring the chart to Tomoe').run;
  assert.equal(returned.missions.reedCrossingMap, undefined);
  const filed = finalizeMission(returned);
  assert.ok(filed.ok, filed.reason);
  assert.equal(filed.report.outcome, 'Success');
  assert.equal(filed.report.encountersCompleted, 1);
  assert.equal(filed.report.objectiveResult.primaryValue, 'Permanent chart');
  assert.equal(filed.report.reward.total, 450);
  const persisted = ensureMissionState(reload(filed.run));
  assert.deepEqual(persisted.missions.reedCrossingMap, { status: 'surveyed', filedDay: filed.report.completedDay });
  assert.equal(reedCrossingSurvey(persisted), null);
  assert.equal(finalizeMission(persisted).ok, false);
  assert.equal(acceptMission(persisted, filed.report.missionId).ok, false);
});

test('The high bank preserves Chakra, closes prepared formation and permanent chart, and can file a temporary detour', () => {
  const start = atFloodMarkers();
  const contact = checkForRoutineEncounter(choose(start, 'Follow the high bank').run);
  assert.equal(contact.triggered, true);
  assert.equal(beginRoutineEncounter(contact.run, 'prepared-ambush').ok, false);
  const { run, spec } = beginRoutineEncounter(contact.run, 'standard');
  assert.deepEqual(mission(run).resources, mission(start).resources);
  const won = fight(run, spec, createMissionCombat(run, spec));
  assert.equal(resolveFieldChoice(won, 'm41b-objective-reed-chart').ok, false);
  const detour = choose(won, 'Mark a temporary detour').run;
  const filed = finalizeMission(choose(detour, 'Bring the chart to Tomoe').run);
  assert.equal(filed.report.outcome, 'Success');
  assert.equal(filed.report.reward.total, 400);
  assert.deepEqual(filed.run.missions.reedCrossingMap, { status: 'detour', filedDay: filed.report.completedDay });
});

test('A defeated footbridge party files no map and the contract reposts on the next day', () => {
  const { run, spec } = engage(atFloodMarkers(), 'Follow the high bank', 'standard');
  const defeated = applyRoutineEncounterCombatResult(run, {
    id: 'reed-defeat', missionEncounterKind: 'routine', missionEncounterId: spec.id,
    completed: true, winner: 'enemy'
  });
  const filed = finalizeMission(defeated);
  assert.ok(filed.ok, filed.reason);
  assert.equal(filed.report.outcome, 'Failed');
  assert.equal(filed.report.reward.total, 0);
  assert.equal(filed.run.missions.reedCrossingMap, undefined);
  assert.notEqual(reedCrossingSurvey(filed.run)?.id, mission(run).id);
});
