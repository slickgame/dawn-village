import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, createCombat, getCurrentActor, playerAct, playerUseItem } from '../src/combat.js';
import { STATIC_FIELD } from '../src/canonicalLightning.js';
import { applyCondition } from '../src/combatConditions.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { finalizeMission, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { applyRoutineEncounterCombatResult, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { TECHNIQUE_LIBRARY } from '../src/techniques.js';

const casterId = 'mission-caster';
const enemyId = 'mission-bruiser';
const joninId = 'player-jonin';
const missionId = 'chakra-patrol';
const ember = TECHNIQUE_LIBRARY['Ember Shot'];
const palm = TECHNIQUE_LIBRARY['Healing Palm'];
const lookup = (battle, id) => battle.combatants.find(actor => actor.id === id);
const caster = battle => lookup(battle, casterId);
const enemy = battle => lookup(battle, enemyId);
const jonin = battle => lookup(battle, joninId);
const reload = value => JSON.parse(JSON.stringify(value));
const resources = { hp: 1000, maxHp: 1000, hpRatio: 1, chakra: 100, maxChakra: 100, chakraRatio: 1, supplies: {} };

function setup({ mission = true, rank = 'D', chakra = 56 } = {}) {
  const student = generateSquad('v189-chakra-fixture')[0];
  const squad = [{
    ...student, id: casterId, rank: 'Genin', affinity: 'Fire',
    hidden: {
      ...student.hidden,
      attributes: { ...student.hidden.attributes, Chakra: chakra },
      attributePotential: { ...student.hidden.attributePotential, Chakra: 0 }
    },
    visible: { ...student.visible, attributes: { ...student.visible.attributes, Chakra: 'Average' } },
    development: { ...student.development, handSignSpeed: 20 }
  }];
  const run = {
    seed: 'v189-chakra-fixture', day: 3, ryo: 0, squad,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' }),
    missions: { activeMission: null, history: [] }
  };
  if (!mission) return buildContact(run);
  run.missions.activeMission = {
    id: missionId, title: 'Lantern Road Patrol', rank, reward: 100,
    resources: { allies: { [joninId]: resources, [casterId]: resources } },
    fieldState: { routeComplete: true, nodes: [] },
    objectiveState: { resolved: true, result: 'Success' },
    routineEncounters: { plan: [], resolvedIds: [], history: [], active: null }
  };
  return buildContact(run, 'first');
}

function buildContact(run, contact) {
  let battle;
  if (contact) {
    const spec = {
      id: missionId + ':' + contact, missionId, kind: 'routine', enemyCount: 1,
      enemies: [{ id: enemyId, role: 'Bruiser', name: 'Patrol Bruiser' }]
    };
    const routine = run.missions.activeMission.routineEncounters;
    routine.active = { id: spec.id, status: 'combat', spec };
    battle = createMissionCombat(run, spec);
  } else {
    battle = createCombat(run);
  }

  const foe = contact ? enemy(battle) : battle.combatants.find(actor => actor.role === 'Bruiser');
  foe.id = enemyId;
  battle.combatants = [caster(battle), jonin(battle), foe];
  for (const actor of battle.combatants) {
    actor.hp = actor.maxHp = 1000;
    actor.chakra = actor.maxChakra = 100;
    actor.formationBand = 'Front';
    actor.stats = { ...actor.stats, Strength: 50, Agility: 50, Control: 50, Perception: 50, Resolve: 50 };
    actor.disciplines = { ...actor.disciplines, Taijutsu: 50, Ninjutsu: 50, Medical: 50 };
    actor.conditions = {};
    actor.cooldowns = {};
  }

  caster(battle).actions = [ember];
  caster(battle).coreTrait = null;
  jonin(battle).actions = [TECHNIQUE_LIBRARY.Guard];
  foe.actions = [TECHNIQUE_LIBRARY['Straight Punch']];
  battle.order = [casterId, joninId, enemyId];
  battle.turnIndex = 0;
  battle.gauge = { clock: 0, readyAt: { [casterId]: 0, [joninId]: .01, [enemyId]: 10 }, turns: {} };
  return { run, battle, telemetry: createCombatTelemetry(run, battle) };
}

function withRolls(rolls, act) {
  const original = Math.random;
  let index = 0;
  Math.random = () => rolls[Math.min(index++, rolls.length - 1)];
  try {
    return act();
  } finally {
    Math.random = original;
  }
}

function use(battle, action = ember, targetId = enemyId, rolls = [.99, .5]) {
  caster(battle).actions = [action];
  return withRolls(rolls, () => playerAct(battle, action.id, targetId));
}

function release(battle, roll = .5) {
  let resolved = battle;
  for (let turn = 0; turn < 4 && caster(resolved).casting; turn++) {
    assert.equal(getCurrentActor(resolved).id, joninId);
    resolved = withRolls([roll], () => playerAct(resolved, 'guard'));
  }
  assert.equal(caster(resolved).casting, null);
  return resolved;
}

function reportFor(telemetry, battle) {
  return finalizeCombatTelemetry(telemetry, { ...battle, winner: 'ally' });
}

function assertMark(telemetry, battle, expected, actorId = casterId) {
  assert.equal(reportFor(telemetry, battle).attributeEvidence?.[actorId]?.Chakra, expected);
}

function closeContact(run, report) {
  return continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(run, report));
}

test('an instant paid jutsu that removes hostile HP marks its caster', () => {
  const { battle, telemetry } = setup();
  const result = use(battle);
  assert.equal(caster(result).casting, null);
  assert.ok(caster(result).chakra < caster(battle).chakra);
  assert.ok(enemy(result).hp < enemy(battle).hp);
  assertMark(telemetry, result, true);
  assertMark(telemetry, result, undefined, joninId);
  assertMark(telemetry, result, undefined, enemyId);
});

test('a Chakra-paid Taijutsu hit earns a mark and ordinary Taijutsu damage earns none', () => {
  const driven = TECHNIQUE_LIBRARY['Chakra-Driven Palm'];
  const straight = TECHNIQUE_LIBRARY['Straight Punch'];
  for (const [action, expected] of [[driven, true], [straight, undefined]]) {
    const { battle, telemetry } = setup();
    const actor = caster(battle);
    actor.focus = { primary: 'Taijutsu', secondary: 'Ninjutsu' };
    actor.disciplines.Taijutsu = 80;
    actor.stats.Control = 80;
    const result = use(battle, action, enemyId, [.25]);
    assert.equal(caster(result).chakra, actor.chakra - action.cost);
    assert.ok(enemy(result).hp < enemy(battle).hp);
    assertMark(telemetry, result, expected);
  }
});

test('an instant medical jutsu needs actual ally HP restoration even when it pays Chakra', () => {
  const injured = setup();
  jonin(injured.battle).hp -= 3;
  const healed = use(injured.battle, { ...palm, handSigns: 0 }, joninId);
  assert.equal(jonin(healed).hp, jonin(injured.battle).maxHp);
  assert.ok(caster(healed).chakra < caster(injured.battle).chakra);
  assertMark(injured.telemetry, healed, true);
  assertMark(injured.telemetry, healed, undefined, joninId);

  const healthy = setup();
  const zero = use(healthy.battle, { ...palm, handSigns: 0 }, joninId);
  assert.equal(jonin(zero).hp, jonin(healthy.battle).hp);
  assert.ok(caster(zero).chakra < caster(healthy.battle).chakra);
  assertMark(healthy.telemetry, zero, undefined);
});

test('a genuine multi-hit paid jutsu records one Chakra mark', () => {
  const { battle, telemetry } = setup();
  const volley = TECHNIQUE_LIBRARY['Phoenix Ember Volley'];
  caster(battle).focus = { primary: 'Ninjutsu', secondary: 'Taijutsu' };
  caster(battle).actions = [ember, volley];
  const result = withRolls([.99, .5], () => playerAct(battle, volley.id, enemyId));
  assert.ok(caster(result).chakra < caster(battle).chakra);
  assert.equal(result.log.filter(line => /Phoenix Ember Volley.*damage/.test(line)).length, 3, result.log.join('\n'));
  assert.deepEqual(reportFor(telemetry, result).attributeEvidence, { [casterId]: { Chakra: true } });
});

test('paid delayed damage and healing earn the mark on release after a reload', () => {
  for (const [action, targetId] of [[ember, enemyId], [palm, joninId]]) {
    const { battle, telemetry } = setup();
    jonin(battle).hp -= 30;
    const pending = use(battle, { ...action, handSigns: 4 }, targetId);
    const paid = caster(pending).casting?.reservedChakra;
    assert.ok(paid > 0, action.label);
    assert.equal(caster(pending).chakra, caster(battle).chakra - paid);
    assert.equal(lookup(pending, targetId).hp, lookup(battle, targetId).hp);
    assertMark(telemetry, pending, undefined);

    const saved = reload({ battle: pending, telemetry });
    const result = release(saved.battle);
    const hpChange = lookup(result, targetId).hp - lookup(pending, targetId).hp;
    assert.ok(targetId === enemyId ? hpChange < 0 : hpChange > 0, action.label);
    assert.equal(caster(result).chakra, caster(pending).chakra);
    assertMark(saved.telemetry, result, true);
  }
});

test('paid hits stopped by personal defenses and paid misses earn no Chakra mark', () => {
  for (const mode of ['barrier', 'substitution', 'miss']) {
    for (const handSigns of [0, 4]) {
      const { battle, telemetry } = setup();
      if (mode === 'barrier') Object.assign(enemy(battle), applyCondition(enemy(battle), 'barrier', 'support', { turns: 2, integrity: 999 }));
      if (mode === 'substitution') enemy(battle).substitutionPrepared = { mode: 'next', expiresAt: 2 };
      const roll = mode === 'miss' ? .999 : .5;
      const pending = use(battle, { ...ember, handSigns }, enemyId, [.99, roll]);
      const result = handSigns ? release(pending, roll) : pending;
      assert.ok(caster(result).chakra < caster(battle).chakra, mode);
      assert.equal(enemy(result).hp, enemy(battle).hp, mode);
      assertMark(telemetry, result, undefined);
    }
  }
});

test('Ground Shift needs positive enemy HP damage and can qualify on delayed release', () => {
  const shift = TECHNIQUE_LIBRARY['Ground Shift'];
  for (const side of ['enemy', 'ally']) {
    const { battle, telemetry } = setup();
    const recipient = side === 'enemy' ? enemy(battle) : jonin(battle);
    recipient.formationBand = 'Mid';
    Object.assign(caster(battle), {
      affinity: 'Earth',
      terrainBandChoice: 'Mid',
      terrainSideChoice: side,
      terrainDirectionChoice: 'Back'
    });
    const pending = use(battle, shift);
    const reserved = caster(pending).casting?.reservedChakra;
    assert.ok(reserved > 0);
    assert.equal(caster(pending).chakra, caster(battle).chakra - reserved);
    assertMark(telemetry, pending, undefined);
    const resolved = release(pending, .25);
    assert.equal(lookup(resolved, recipient.id).formationBand, 'Back');
    const damage = recipient.hp - lookup(resolved, recipient.id).hp;
    if (side === 'enemy') {
      assert.ok(damage > 0);
      assertMark(telemetry, resolved, true);
    } else {
      assert.equal(damage, 0);
      assertMark(telemetry, resolved, undefined);
    }
  }
});

test('Static Field placement only earns Chakra for enemy HP lost to the newly placed field', () => {
  for (const mode of ['both-sides', 'friendly-only', 'stronger-prior-field']) {
    const { battle, telemetry } = setup();
    const actor = caster(battle);
    Object.assign(actor, { affinity: 'Lightning', staticFieldBandChoice: 'Mid' });
    jonin(battle).formationBand = 'Mid';
    enemy(battle).formationBand = mode === 'friendly-only' ? 'Back' : 'Mid';
    if (mode === 'stronger-prior-field') {
      jonin(battle).elementalFields = [{
        id: 'prior-field', kind: 'static-field', band: 'Mid', power: 99, precision: 50,
        ownerId: joninId, ownerSide: 'ally', expiresAt: 10
      }];
    }
    const result = use(battle, STATIC_FIELD);
    assert.equal(caster(result).casting, null);
    assert.ok(caster(result).chakra < actor.chakra);
    assert.ok(caster(result).elementalFields.some(field => field.kind === 'static-field'));
    assert.ok(jonin(result).hp < jonin(battle).hp);
    if (mode === 'friendly-only') {
      assert.equal(enemy(result).hp, enemy(battle).hp);
    } else {
      assert.ok(enemy(result).hp < enemy(battle).hp);
      assert.equal(enemy(result).interruptSource.actorId, mode === 'both-sides' ? casterId : joninId);
    }
    assertMark(telemetry, result, mode === 'both-sides' ? true : undefined);
  }
});

test('failed execution, loss of the committed target, and interruption leave no Chakra mark', () => {
  const { battle, telemetry } = setup();
  const failed = use(battle, ember, enemyId, [.01]);
  assert.ok(failed.log.some(line => /breaks down during execution/.test(line)));
  assert.ok(caster(failed).chakra < caster(battle).chakra);
  assertMark(telemetry, failed, undefined);

  const delayed = { ...ember, handSigns: 4 };
  const broken = use(battle, delayed, enemyId, [.01]);
  assert.equal(caster(broken).casting?.proficiencyFailureApplied, true);
  const released = release(broken);
  assert.ok(released.log.some(line => /breaks down at execution/.test(line)));
  assertMark(telemetry, released, undefined);

  const pending = use(battle, delayed);
  const departed = reload(pending);
  caster(departed).casting.targetId = 'departed-enemy';
  const dissipated = release(departed);
  assert.ok(dissipated.log.some(line => /committed target is no longer valid/.test(line)));
  assertMark(telemetry, dissipated, undefined);

  const contested = reload(pending);
  contested.order = [enemyId, joninId, casterId];
  contested.turnIndex = 0;
  contested.gauge.readyAt[enemyId] = .005;
  const interrupted = withRolls([.1, .1, .1, .1, .5, .5, 0], () => advanceEnemies(contested));
  assert.equal(caster(interrupted).casting, null);
  assert.ok(interrupted.log.some(line => /Ember Shot is interrupted/.test(line)));
  assertMark(telemetry, interrupted, undefined);
});

test('cost-free and unaffordable techniques and healing items earn no Chakra mark', () => {
  for (const handSigns of [0, 4]) {
    const { battle, telemetry } = setup();
    const pending = use(battle, { ...ember, handSigns, cost: 0, originalCost: 0 });
    const result = handSigns ? release(pending) : pending;
    assert.equal(caster(result).chakra, caster(battle).chakra);
    assert.ok(enemy(result).hp < enemy(battle).hp);
    assertMark(telemetry, result, undefined);
  }

  const poor = setup();
  caster(poor.battle).chakra = 2;
  const unaffordable = use(poor.battle);
  assert.equal(caster(unaffordable).chakra, 2);
  assert.equal(enemy(unaffordable).hp, enemy(poor.battle).hp);
  assertMark(poor.telemetry, unaffordable, undefined);

  const medical = setup();
  medical.battle.inventory = { ...medical.battle.inventory, 'field-medicine': 1 };
  jonin(medical.battle).hp -= 10;
  const bandaged = playerUseItem(medical.battle, 'field-medicine', joninId);
  assert.equal(bandaged.inventory['field-medicine'], 0);
  assert.equal(jonin(bandaged).hp, jonin(medical.battle).maxHp);
  assertMark(medical.telemetry, bandaged, undefined);

  const tool = setup();
  tool.battle.inventory = { ...tool.battle.inventory, 'explosive-tag': 1 };
  const blasted = withRolls([.5], () => playerUseItem(tool.battle, 'explosive-tag', enemyId));
  assert.equal(blasted.inventory['explosive-tag'], 0);
  assert.ok(enemy(blasted).hp < enemy(tool.battle).hp);
  assertMark(tool.telemetry, blasted, undefined);
});

test('only deployed actors in matched mission combat can carry Chakra evidence into the report', () => {
  const practice = setup({ mission: false });
  const sandbox = use(practice.battle);
  assert.ok(enemy(sandbox).hp < enemy(practice.battle).hp);
  assertMark(practice.telemetry, sandbox, undefined);

  const { battle, telemetry } = setup();
  const result = use(battle);
  assertMark(telemetry, result, true);
  assertMark({ ...telemetry, missionEncounterId: 'different-contact' }, result, undefined);
  assertMark({ ...telemetry, missionId: 'different-mission' }, result, undefined);
  const startingAllies = { ...telemetry.startingAllies };
  delete startingAllies[casterId];
  assertMark({ ...telemetry, startingAllies }, result, undefined);
});

test('qualifying twice in one mission pays rank-adjusted Chakra once on filing', () => {
  for (const [rank, before, gain] of [['D', 56, .25], ['C', 56, .5], ['D', 57.875, .125], ['C', 58, 0]]) {
    const first = setup({ rank, chakra: before });
    const report = reportFor(first.telemetry, use(first.battle));
    const collected = reload(updateMissionResourcesFromCombatReport(first.run, report));
    assert.equal(collected.squad[0].hidden.attributes.Chakra, before);
    assert.deepEqual(collected.missions.activeMission.resources.attributeEvidence, { [casterId]: { Chakra: true } });
    assert.equal(updateMissionResourcesFromCombatReport(collected, report), collected);

    const second = buildContact(closeContact(collected, report), 'second');
    const secondReport = reportFor(second.telemetry, use(second.battle));
    assert.notEqual(secondReport.id, report.id);
    assert.equal(secondReport.attributeEvidence?.[casterId]?.Chakra, true);
    const twice = reload(updateMissionResourcesFromCombatReport(second.run, secondReport));
    assert.equal(twice.missions.activeMission.resources.encountersCompleted, 2);
    assert.deepEqual(twice.missions.activeMission.resources.attributeEvidence, { [casterId]: { Chakra: true } });
    assert.equal(updateMissionResourcesFromCombatReport(twice, report), twice);

    const filed = finalizeMission(closeContact(twice, secondReport));
    assert.ok(filed.ok, filed.reason);
    assert.equal(filed.run.squad[0].hidden.attributes.Chakra, before + gain);
    const gains = (filed.report.attributeGains || []).map(({ actorId, attribute, gain }) => ({ actorId, attribute, gain }));
    assert.deepEqual(gains, gain ? [{ actorId: casterId, attribute: 'Chakra', gain }] : []);
    const again = reload(filed.run);
    assert.equal(settleMissionRewards(again), again);
    assert.equal(finalizeMission(again).ok, false);
  }
});
