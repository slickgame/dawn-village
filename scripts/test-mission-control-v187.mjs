import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, createCombat, getCurrentActor, playerAct, playerCancelTerrainFollowup, playerTerrainFollowup } from '../src/combat.js';
import { applyCastInterruptions } from '../src/combatTimelineCore.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { finalizeMission, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { applyRoutineEncounterCombatResult, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { TECHNIQUE_LIBRARY } from '../src/techniques.js';
import { followupKnowledgeKey, followupPairKey } from '../src/terrainFollowups.js';

const casterId = 'mission-caster';
const enemyId = 'mission-bruiser';
const joninId = 'player-jonin';
const missionId = 'control-patrol';
const fighter = (battle, id) => battle.combatants.find(actor => actor.id === id);
const caster = battle => fighter(battle, casterId);
const reload = state => JSON.parse(JSON.stringify(state));
const resources = { hp: 1000, maxHp: 1000, hpRatio: 1, chakra: 100, maxChakra: 100, chakraRatio: 1, supplies: {} };

function fixture({ mission = true, control = 56, rank = 'D', cost = 10, signs = 4 } = {}) {
  const student = generateSquad('v187-control-fixture')[0];
  const squad = [{
    ...student, id: casterId, rank: 'Genin', affinity: 'Fire',
    hidden: {
      ...student.hidden,
      attributes: { ...student.hidden.attributes, Control: control },
      attributePotential: { ...student.hidden.attributePotential, Control: 0 }
    },
    visible: { ...student.visible, attributes: { ...student.visible.attributes, Control: 'Average' } },
    development: { ...student.development, handSignSpeed: 20 }
  }];
  const spec = {
    id: `${missionId}:first`, missionId, kind: 'routine', enemyCount: 1,
    enemies: [{ id: enemyId, role: 'Bruiser', name: 'Patrol Bruiser' }]
  };
  const run = {
    seed: 'v187-control-fixture', day: 3, ryo: 0, squad,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' }),
    missions: { activeMission: null, history: [] }
  };
  if (mission) {
    run.missions.activeMission = {
      id: missionId, title: 'Lantern Road Patrol', rank, reward: 100,
      resources: { allies: { [joninId]: resources, [casterId]: resources } },
      fieldState: { routeComplete: true, nodes: [] },
      objectiveState: { resolved: true, result: 'Success' },
      routineEncounters: { plan: [], resolvedIds: [], history: [], active: { id: spec.id, status: 'combat', spec } }
    };
  }

  const battle = mission ? createMissionCombat(run, spec) : createCombat(run);
  const genin = caster(battle);
  const jonin = fighter(battle, joninId);
  const enemy = mission ? fighter(battle, enemyId) : battle.combatants.find(actor => actor.role === 'Bruiser');
  enemy.id = enemyId;
  battle.combatants = [genin, jonin, enemy];
  for (const actor of battle.combatants) {
    actor.hp = actor.maxHp = 1000;
    actor.chakra = actor.maxChakra = 100;
    actor.formationBand = 'Front';
    actor.stats = { ...actor.stats, Strength: 50, Agility: 50, Control: 50, Perception: 50, Resolve: 50 };
    actor.disciplines = { ...actor.disciplines, Taijutsu: 50, Ninjutsu: 50 };
    actor.conditions = {};
    actor.cooldowns = {};
  }
  genin.hp = 900;
  genin.actions = [{ ...TECHNIQUE_LIBRARY['Ember Shot'], handSigns: signs, cost, originalCost: cost }];
  genin.coreTrait = null;
  jonin.actions = [TECHNIQUE_LIBRARY.Guard];
  enemy.actions = [TECHNIQUE_LIBRARY['Straight Punch']];
  battle.order = [casterId, joninId, enemyId];
  battle.turnIndex = 0;
  battle.gauge = { clock: 0, readyAt: { [casterId]: 0, [joninId]: .01, [enemyId]: 10 }, turns: {} };
  return { run, battle, telemetry: createCombatTelemetry(run, battle) };
}

function withRolls(rolls, act) {
  const original = Math.random;
  let index = 0;
  Math.random = () => {
    assert.ok(index < rolls.length, 'Unexpected random roll');
    return rolls[index++];
  };
  try {
    const result = act();
    assert.equal(index, rolls.length, 'Unused random rolls');
    return result;
  } finally {
    Math.random = original;
  }
}

function withStableRoll(roll, act) {
  const original = Math.random;
  Math.random = () => roll;
  try {
    return act();
  } finally {
    Math.random = original;
  }
}

function start(battle, roll = .99) {
  return withStableRoll(roll, () => playerAct(battle, 'ember-shot', enemyId));
}

function scheduleEnemy(battle) {
  const next = reload(battle);
  next.order = [enemyId, joninId, casterId];
  next.turnIndex = 0;
  next.gauge.readyAt[enemyId] = .005;
  return next;
}

function finish(telemetry, battle) {
  return finalizeCombatTelemetry(telemetry, { ...battle, winner: 'ally' });
}

function enemyPunch(battle, { interrupt = false, miss = false } = {}) {
  const rolls = miss ? [.1, .1, .1, .999] : [.1, .1, .1, .1, .5, .5, interrupt ? 0 : .99];
  return withRolls(rolls, () => advanceEnemies(scheduleEnemy(battle)));
}

function finishByGuard(battle, rolls = [.99]) {
  assert.equal(getCurrentActor(battle).id, joninId);
  return withRolls(rolls, () => playerAct(battle, 'guard'));
}

function file(run, combat) {
  const collected = updateMissionResourcesFromCombatReport(run, combat);
  const closed = continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(collected, combat));
  return finalizeMission(reload(closed));
}

test('Control is earned on release of a paid multi-sign cast after holding a hostile interrupt', () => {
  const setup = fixture();
  const pending = start(setup.battle);
  assert.equal(caster(pending).casting.remainingSteps, 2);
  assert.equal(caster(pending).casting.handSigns, 4);
  assert.equal(caster(pending).reservedChakra, 10);
  assert.equal(caster(pending).chakra, 90);
  const held = enemyPunch(pending);
  assert.ok(caster(held).hp < caster(pending).hp);
  assert.ok(held.log.some(line => /holds the hand signs/.test(line)));
  assert.equal(caster(held).casting.remainingSteps, 1);
  assert.equal(finish(setup.telemetry, held).attributeEvidence?.[casterId]?.Control, undefined);
  assert.equal(caster(pending).casting.remainingSteps, 2);

  const checkpoint = reload({ battle: held, telemetry: setup.telemetry });
  const completed = finishByGuard(checkpoint.battle);
  assert.equal(caster(completed).casting, null);
  assert.equal(caster(completed).chakra, 90);
  assert.equal(fighter(completed, enemyId).hp, 1000);
  assert.ok(completed.log.some(line => /Ember Shot.*misses/.test(line)));
  assert.ok(completed.log.some(line => /Ember Shot finishes casting/.test(line)));
  const report = finish(checkpoint.telemetry, completed);
  assert.deepEqual(report.attributeEvidence, { [casterId]: { Control: true } });
  assert.equal(finish({ ...checkpoint.telemetry, missionEncounterId: 'different-contact' }, completed).attributeEvidence, undefined);
  assert.equal(finish({ ...checkpoint.telemetry, missionId: 'different-mission' }, completed).attributeEvidence, undefined);
});

test('a miss or a successful interruption during the hand signs earns no Control evidence', () => {
  const setup = fixture();
  const pending = start(setup.battle);
  const missed = enemyPunch(pending, { miss: true });
  assert.equal(caster(missed).hp, caster(pending).hp);
  assert.ok(missed.log.some(line => /Straight Punch.*misses/.test(line)));
  assert.equal(finish(setup.telemetry, finishByGuard(missed)).attributeEvidence, undefined);

  const interrupted = enemyPunch(pending, { interrupt: true });
  assert.equal(caster(interrupted).casting, null);
  assert.ok(caster(interrupted).chakra > 90 && caster(interrupted).chakra < 100);
  assert.ok(interrupted.log.some(line => /Ember Shot is interrupted/.test(line)));
  assert.equal(finish(setup.telemetry, interrupted).attributeEvidence, undefined);
});

test('execution failure or a departed target clears the qualifying cast without Control evidence', () => {
  const setup = fixture();
  const failedCast = start(setup.battle, .01);
  assert.ok(caster(failedCast).casting.proficiencyFailureApplied);
  const failed = finishByGuard(enemyPunch(failedCast), []);
  assert.equal(caster(failed).casting, null);
  assert.ok(failed.log.some(line => /breaks down at execution/.test(line)));
  assert.equal(finish(setup.telemetry, failed).attributeEvidence, undefined);

  const held = enemyPunch(start(setup.battle));
  const departed = reload(held);
  caster(departed).casting.targetId = 'departed-enemy';
  const invalid = finishByGuard(departed, []);
  assert.equal(caster(invalid).casting, null);
  assert.ok(invalid.log.some(line => /committed target is no longer valid/.test(line)));
  assert.equal(finish(setup.telemetry, invalid).attributeEvidence, undefined);
});

test('only a paid cast with several hand signs in mission combat can carry Control evidence', () => {
  const unpaid = fixture({ cost: 0 });
  const unpaidCast = start(unpaid.battle);
  assert.equal(caster(unpaidCast).casting.reservedChakra, 0);
  assert.equal(finish(unpaid.telemetry, finishByGuard(enemyPunch(unpaidCast))).attributeEvidence, undefined);

  const single = fixture({ signs: 1 });
  const immediate = start(single.battle);
  assert.equal(caster(immediate).casting, null);
  assert.equal(finish(single.telemetry, immediate).attributeEvidence, undefined);

  const sandbox = fixture({ mission: false });
  const completed = finishByGuard(enemyPunch(start(sandbox.battle)));
  assert.ok(completed.log.some(line => /Ember Shot finishes casting/.test(line)));
  assert.equal(finish(sandbox.telemetry, completed).attributeEvidence, undefined);
});

test('the matched mission report pays rank-adjusted Control once and respects the rank ceiling', () => {
  for (const [rank, before, gain] of [['D', 56, .25], ['C', 56, .5], ['D', 57.875, .125]]) {
    const setup = fixture({ rank, control: before });
    const completed = finishByGuard(enemyPunch(start(setup.battle)));
    const report = finish(setup.telemetry, completed);
    const collected = updateMissionResourcesFromCombatReport(setup.run, report);
    assert.equal(collected.squad[0].hidden.attributes.Control, before);
    const saved = reload(collected);
    assert.equal(updateMissionResourcesFromCombatReport(saved, report), saved);

    const filed = file(saved, report);
    assert.ok(filed.ok, filed.reason);
    assert.equal(filed.run.squad[0].hidden.attributes.Control, before + gain);
    assert.deepEqual(filed.report.attributeGains.map(({ actorId, attribute, gain }) => ({ actorId, attribute, gain })),
      [{ actorId: casterId, attribute: 'Control', gain }]);
    const replay = reload(filed.run);
    assert.equal(settleMissionRewards(replay), replay);
    assert.equal(finalizeMission(replay).ok, false);
  }
});

function equipShatteredFocus(battle) {
  const enemy = fighter(battle, enemyId);
  enemy.disciplines.Genjutsu = 85;
  enemy.actions = [TECHNIQUE_LIBRARY['Shattered Focus'], TECHNIQUE_LIBRARY['Sensory Static']];
}

test('resisting hostile Shattered Focus on an active cast can award Resolve and Control', () => {
  const setup = fixture();
  equipShatteredFocus(setup.battle);
  const held = withRolls([.99], () => advanceEnemies(scheduleEnemy(start(setup.battle))));
  assert.equal(caster(held).hp, 900);
  assert.equal(caster(held).casting.remainingSteps, 1);
  assert.ok(held.log.some(line => /resists Shattered Focus and holds their preparation/.test(line)));
  assert.deepEqual(finish(setup.telemetry, held).attributeEvidence, { [casterId]: { Resolve: true } });
  const completed = withStableRoll(.99, () => playerAct(reload(held), 'guard'));
  assert.deepEqual(finish(setup.telemetry, completed).attributeEvidence, { [casterId]: { Resolve: true, Control: true } });
});

test('surviving non-hostile damage during hand signs does not award Control', () => {
  const setup = fixture();
  const pending = start(setup.battle);
  const damaged = reload(pending);
  caster(damaged).hp -= 24;
  caster(damaged).interruptSource = { actorId: joninId, side: 'ally', revision: 1 };
  const held = withRolls([.99], () => applyCastInterruptions(pending, damaged));
  assert.ok(held.log.some(line => /holds the hand signs/.test(line)));
  let completed = held;
  for (let i = 0; i < 4 && caster(completed).casting; i++) {
    completed = withStableRoll(.99, () => playerAct(completed, 'guard'));
  }
  assert.equal(caster(completed).casting, null);
  assert.ok(completed.log.some(line => /Ember Shot finishes casting/.test(line)));
  assert.equal(finish(setup.telemetry, completed).attributeEvidence, undefined);
});

test('a paid terrain combination needs a confirmed settlement after held pressure', () => {
  const setup = fixture();
  equipShatteredFocus(setup.battle);
  const water = fighter(setup.battle, joninId);
  water.actions.push(TECHNIQUE_LIBRARY['Slick Ground']);
  water.elementalFields = [{ id: 'slick', kind: 'slick', band: 'Front', ownerId: joninId, ownerSide: 'ally', expiresAt: 10 }];
  caster(setup.battle).actions = [{ ...TECHNIQUE_LIBRARY['Chain Arc'], handSigns: 4 }];
  caster(setup.battle).formationBand = 'Mid';
  setup.battle.comboKnowledge = { [followupKnowledgeKey('CJ-002', casterId, joninId)]: { learned: true, drill: 50 } };
  setup.battle.pairChemistry = { [followupPairKey(casterId, joninId)]: 65 };
  const request = { recipeId: 'CJ-002', actorId: casterId, fieldId: 'slick', targetIds: [enemyId] };
  const pending = withStableRoll(.1, () => playerTerrainFollowup(setup.battle, request));
  const id = caster(pending).casting.terrainFollowupId;
  const held = withStableRoll(.99, () => advanceEnemies(scheduleEnemy(pending)));
  assert.equal(caster(held).casting.remainingSteps, 1);
  assert.ok(held.log.some(line => /resists Shattered Focus and holds their preparation/.test(line)));
  const completed = withStableRoll(.99, () => playerAct(reload(held), 'guard'));
  assert.equal(completed.terrainFollowupReceipts[id].status, 'succeeded');
  assert.equal(finish(setup.telemetry, completed).attributeEvidence?.[casterId]?.Control, true);

  const cancelled = playerCancelTerrainFollowup(reload(held), casterId);
  assert.equal(cancelled.terrainFollowupReceipts[id].status, 'interrupted');
  assert.equal(finish(setup.telemetry, cancelled).attributeEvidence?.[casterId]?.Control, undefined);
  const expiredField = reload(held);
  fighter(expiredField, joninId).elementalFields[0].expiresAt = 0;
  const failed = withStableRoll(.99, () => playerAct(expiredField, 'guard'));
  assert.equal(failed.terrainFollowupReceipts[id].status, 'failed');
  assert.equal(finish(setup.telemetry, failed).attributeEvidence?.[casterId]?.Control, undefined);
});
