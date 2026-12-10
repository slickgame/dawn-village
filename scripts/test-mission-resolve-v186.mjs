import assert from 'node:assert/strict';
import test from 'node:test';
import { createCombat, resolveSingleAction } from '../src/combatBaseCore.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { generateSquad } from '../src/generator.js';
import { creationTechnique, finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { finalizeMission, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { applyRoutineEncounterCombatResult, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { TECHNIQUE_LIBRARY } from '../src/techniques.js';

const geninId = 'resisting-genin';
const enemyId = 'mission-trickster';
const joninId = 'player-jonin';
const missionId = 'resolve-patrol';
const fighter = (battle, id) => battle.combatants.find(actor => actor.id === id);
const reload = state => JSON.parse(JSON.stringify(state));
const combatResources = { hp: 1000, maxHp: 1000, hpRatio: 1, chakra: 100, maxChakra: 100, chakraRatio: 1, supplies: {} };

function setupFight({ mission = true, rank = 'D', resolve = 57.875 } = {}) {
  const squad = generateSquad('v186-resolve-fixture').slice(0, 2);
  squad[0] = {
    ...squad[0], id: geninId, rank: 'Genin',
    hidden: {
      ...squad[0].hidden,
      attributes: { ...squad[0].hidden.attributes, Resolve: resolve },
      attributePotential: { ...squad[0].hidden.attributePotential, Resolve: 0 }
    },
    visible: { ...squad[0].visible, attributes: { ...squad[0].visible.attributes, Resolve: 'Average' } }
  };
  const spec = {
    id: 'resolve-patrol:first', missionId, kind: 'routine', enemyCount: 1,
    enemies: [{ id: enemyId, role: 'Trickster', affinity: 'Lightning' }]
  };
  const run = {
    seed: 'v186-resolve-fixture', day: 3, ryo: 0, squad,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' }),
    missions: { activeMission: null, history: [] }
  };
  if (mission) {
    run.missions.activeMission = {
      id: missionId, title: 'Lantern Road Patrol', rank, reward: 100,
      resources: { allies: Object.fromEntries([joninId, ...squad.map(row => row.id)].map(id => [id, combatResources])) },
      fieldState: { routeComplete: true, nodes: [] },
      objectiveState: { resolved: true, result: 'Success' },
      routineEncounters: { plan: [], resolvedIds: [], history: [], active: { id: spec.id, status: 'combat', spec } }
    };
  }

  const battle = mission ? createMissionCombat(run, spec) : createCombat(run);
  const enemy = mission ? fighter(battle, enemyId) : battle.combatants.find(actor => actor.role === 'Trickster');
  assert.ok(enemy?.actions.some(action => action.id === 'false-sound'));
  enemy.actions = [...enemy.actions, ...['false-pursuit', 'fear-echo', 'false-footing'].map(creationTechnique)];
  for (const actor of battle.combatants) {
    actor.hp = actor.maxHp = 1000;
    actor.chakra = actor.maxChakra = 100;
    actor.formationBand = 'Front';
    actor.stats = { ...actor.stats, Agility: 50, Control: 50, Perception: 50, Resolve: 50 };
    actor.disciplines = { ...actor.disciplines, Genjutsu: 50 };
  }
  return { run, spec, battle, enemy: enemy.id, telemetry: createCombatTelemetry(run, battle) };
}

function act(setup, technique, rolls, { actorId = setup.enemy, targetId = geninId } = {}) {
  const original = Math.random;
  let index = 0;
  Math.random = () => {
    assert.ok(index < rolls.length, `Unexpected random roll in ${technique}`);
    return rolls[index++];
  };
  try {
    const battle = resolveSingleAction(setup.battle, actorId, technique, targetId);
    assert.equal(index, rolls.length, `${technique} consumed an unexpected number of random rolls`);
    assert.notEqual(battle, setup.battle);
    return battle;
  } finally {
    Math.random = original;
  }
}

function finish(telemetry, battle) {
  return finalizeCombatTelemetry(telemetry, { ...battle, winner: 'ally' });
}

function collectSecondEncounter(run, setup, firstReport) {
  const between = continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(run, firstReport));
  const spec = { ...setup.spec, id: 'resolve-patrol:second' };
  between.missions.activeMission.routineEncounters.active = { id: spec.id, status: 'combat', spec };
  const battle = createMissionCombat(between, spec);
  const telemetry = createCombatTelemetry(between, battle);
  const resisted = act({ ...setup, battle }, 'false-sound', [.1, .5, .99]);
  const report = finish(telemetry, resisted);
  const after = updateMissionResourcesFromCombatReport(between, report);
  return continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(after, report));
}

test('a landed Trickster False Sound credits its real defender only when the separate effect roll is resisted', () => {
  const setup = setupFight();
  const resisted = act(setup, 'false-sound', [.1, .5, .99]);
  assert.equal(fighter(resisted, geninId).conditions?.['accuracy-down'], undefined);
  assert.equal(fighter(resisted, geninId).illusionExposure['false-sound'], 1);
  assert.equal(fighter(setup.battle, geninId).missionAttributeEvidence, undefined);
  assert.deepEqual(finish(setup.telemetry, resisted).attributeEvidence, { [geninId]: { Resolve: true } });

  const applied = act(setup, 'false-sound', [.1, .5, .1]);
  assert.equal(fighter(applied, geninId).conditions['accuracy-down'].source, 'illusion');
  assert.equal(finish(setup.telemetry, applied).attributeEvidence, undefined);

  const missed = act(setup, 'false-sound', [.999]);
  assert.match(missed.log.at(-1), /attack misses/);
  assert.equal(finish(setup.telemetry, missed).attributeEvidence, undefined);
});

test('a real advanced contest is retained across checkpoints and rejects mismatched and sandbox reports', () => {
  const setup = setupFight();
  const resisted = act(setup, 'false-pursuit', [.99]);
  assert.match(resisted.log.at(-1), /resists False Pursuit/);
  const checkpoint = reload({ battle: resisted, telemetry: setup.telemetry });
  assert.deepEqual(finish(checkpoint.telemetry, checkpoint.battle).attributeEvidence, { [geninId]: { Resolve: true } });
  assert.equal(finish({ ...checkpoint.telemetry, missionEncounterId: 'different-contact' }, checkpoint.battle).attributeEvidence, undefined);
  assert.equal(finish({ ...checkpoint.telemetry, missionId: 'different-mission' }, checkpoint.battle).attributeEvidence, undefined);

  const sandbox = setupFight({ mission: false });
  const sandboxResisted = act(sandbox, 'false-pursuit', [.99]);
  assert.match(sandboxResisted.log.at(-1), /resists False Pursuit/);
  assert.equal(finish(sandbox.telemetry, sandboxResisted).attributeEvidence, undefined);
});

test('decoys, automatic immunity and active Genjutsu Release produce no Resolve evidence', () => {
  const decoy = setupFight();
  fighter(decoy.battle, geninId).cloneDecoy = { expiresAt: 5, baseChance: 50 };
  const diverted = act(decoy, 'false-sound', [.1]);
  assert.equal(fighter(diverted, geninId).cloneDecoy, null);
  assert.equal(finish(decoy.telemetry, diverted).attributeEvidence, undefined);

  for (const [actionId, key] of [['fear-echo', 'fearless'], ['false-footing', 'airborne']]) {
    const immunity = setupFight();
    fighter(immunity.battle, geninId)[key] = true;
    const attempted = act(immunity, actionId, [.99]);
    assert.match(attempted.log.at(-1), /resists/);
    assert.equal(finish(immunity.telemetry, attempted).attributeEvidence, undefined, actionId);
  }

  const illusions = setupFight();
  fighter(illusions.battle, geninId).actions = [TECHNIQUE_LIBRARY['Genjutsu Release']];
  const affected = act(illusions, 'false-sound', [.1, .5, .1]);
  const released = act({ ...illusions, battle: affected }, 'genjutsu-release', [0], { actorId: geninId });
  assert.equal(fighter(released, geninId).conditions['accuracy-down'], undefined);
  assert.match(released.log.at(-1), /removes Accuracy Down/);
  assert.equal(finish(illusions.telemetry, released).attributeEvidence, undefined);
});

test('Substitution short-circuits the effect roll and unrelated resisted effects give no Resolve', () => {
  const substitution = setupFight();
  const enemy = fighter(substitution.battle, substitution.enemy);
  // Existing Genjutsu have no direct damage. Give the conventional rider fixture
  // damage so the same attack resolver exercises its earlier Substitution exit.
  enemy.actions = enemy.actions.map(action => action.id === 'false-sound'
    ? { ...action, basePower: 10, noCritical: true } : action);
  fighter(substitution.battle, geninId).substitutionPrepared = { mode: 'next', expiresAt: 5 };
  const escaped = act(substitution, 'false-sound', [.1, .5]);
  assert.equal(fighter(escaped, geninId).substitutionPrepared, null);
  assert.equal(fighter(escaped, geninId).hp, 1000);
  assert.match(escaped.log.join('\n'), /Substitution cancels/);
  assert.equal(finish(substitution.telemetry, escaped).attributeEvidence, undefined);

  const lightning = setupFight();
  const landed = act(lightning, 'spark-needle', [.1, .1, .5, .99]);
  assert.ok(fighter(landed, geninId).hp < 1000);
  assert.equal(fighter(landed, geninId).conditions?.paralysis, undefined);
  assert.equal(finish(lightning.telemetry, landed).attributeEvidence, undefined);
});

test('repeated matched Resolve evidence caps once at filing and survives save and reward replay', () => {
  const setup = setupFight();
  const resisted = act(setup, 'false-pursuit', [.99]);
  const checkpoint = reload({ battle: resisted, telemetry: setup.telemetry });
  const firstReport = finish(checkpoint.telemetry, checkpoint.battle);
  let collected = updateMissionResourcesFromCombatReport(setup.run, firstReport);
  assert.equal(collected.squad[0].hidden.attributes.Resolve, 57.875);
  collected = reload(collected);
  assert.equal(updateMissionResourcesFromCombatReport(collected, firstReport), collected);

  const repeated = collectSecondEncounter(collected, setup, firstReport);
  assert.equal(repeated.missions.activeMission.routineEncounters.history.length, 2);

  const filed = finalizeMission(reload(repeated));
  assert.ok(filed.ok, filed.reason);
  assert.equal(filed.run.squad[0].hidden.attributes.Resolve, 58);
  assert.equal(filed.run.squad[0].visible.attributes.Resolve, 'Good');
  assert.equal(filed.run.squad[1].hidden.attributes.Resolve, setup.run.squad[1].hidden.attributes.Resolve);
  assert.deepEqual(filed.report.attributeGains.map(({ actorId, attribute, gain, ceiling }) =>
    ({ actorId, attribute, gain, ceiling })), [{ actorId: geninId, attribute: 'Resolve', gain: .125, ceiling: 58 }]);
  const saved = reload(filed.run);
  assert.deepEqual(saved.missions.history.at(-1).attributeGains, filed.report.attributeGains);
  assert.equal(settleMissionRewards(saved), saved);
  assert.equal(finalizeMission(saved).ok, false);
});

test('the posted mission rank determines the Resolve award and a failed mission pays no Resolve', () => {
  for (const [rank, outcome, gain] of [['D', 'Success', .25], ['C', 'Success', .5], ['D', 'Failed', 0]]) {
    const setup = setupFight({ rank, resolve: 56 });
    const resisted = act(setup, 'false-pursuit', [.99]);
    const firstReport = finish(setup.telemetry, resisted);
    const collected = updateMissionResourcesFromCombatReport(setup.run, firstReport);
    const repeated = collectSecondEncounter(collected, setup, firstReport);
    repeated.missions.activeMission.objectiveState.result = outcome;
    const filed = finalizeMission(reload(repeated));
    assert.ok(filed.ok, filed.reason);
    assert.equal(filed.run.squad[0].hidden.attributes.Resolve, 56 + gain, `${rank}/${outcome}`);
    assert.equal(filed.report.attributeGains?.[0]?.gain, gain || undefined);
  }
});
