import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, getCurrentActor, playerAct } from '../src/combat.js';
import { createCombat, resolveSingleAction } from '../src/combatBaseCore.js';
import { applyCondition } from '../src/combatConditions.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { lanternRoadPatrol } from '../src/missionGeneration.js';
import { finalizeMission, updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { settleMissionRewards } from '../src/missionRewards.js';
import { applyRoutineEncounterCombatResult, buildRoutineEncounterSpec, continueAfterRoutineEncounter } from '../src/routineEncounter.js';
import { TECHNIQUE_LIBRARY } from '../src/techniques.js';

const defenderId = 'mission-defender';
const joninId = 'player-jonin';
const missionId = 'vitality-patrol';
const guard = TECHNIQUE_LIBRARY.Guard;
const punch = TECHNIQUE_LIBRARY['Straight Punch'];
const guardBreak = TECHNIQUE_LIBRARY['Guard Break'];
const resources = { hp: 1000, maxHp: 1000, hpRatio: 1, chakra: 100, maxChakra: 100, chakraRatio: 1, supplies: {} };
const actor = (battle, id) => battle.combatants.find(candidate => candidate.id === id);
const defender = battle => actor(battle, defenderId);
const enemy = battle => battle.combatants.find(candidate => candidate.side === 'enemy');
const reload = value => JSON.parse(JSON.stringify(value));

function setup({ mission = true, rank = 'D', vitality = 56 } = {}) {
  const student = generateSquad('v190-vitality-fixture')[0];
  const run = {
    day: 3, ryo: 0, seed: 'v190-vitality-fixture',
    jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' }),
    squad: [{
      ...student, id: defenderId, rank: 'Genin',
      hidden: {
        ...student.hidden,
        attributes: { ...student.hidden.attributes, Vitality: vitality },
        attributePotential: { ...student.hidden.attributePotential, Vitality: 0 }
      }
    }],
    missions: { activeMission: null, history: [] }
  };
  if (mission) {
    run.missions.activeMission = {
      id: missionId, title: 'Lantern Road Patrol', rank, reward: 100,
      resources: { allies: { [joninId]: resources, [defenderId]: resources } },
      fieldState: { routeComplete: true, nodes: [] },
      objectiveState: { resolved: true, result: 'Success' },
      routineEncounters: { plan: [], resolvedIds: [], history: [], active: null }
    };
  }
  return buildContact(run, mission ? 'first' : null);
}

function buildContact(run, contact) {
  const spec = contact && {
    id: missionId + ':' + contact, missionId, kind: 'routine', enemyCount: 1,
    enemies: [{ id: 'patrol-bruiser', role: 'Bruiser', name: 'Patrol Bruiser' }]
  };
  if (spec) run.missions.activeMission.routineEncounters.active = { id: spec.id, status: 'combat', spec };
  const battle = spec ? createMissionCombat(run, spec) : createCombat(run);
  const leader = actor(battle, joninId);
  const foe = enemy(battle);
  battle.combatants = [defender(battle), leader, foe];
  for (const member of battle.combatants) {
    member.hp = member.maxHp = 1000;
    member.chakra = member.maxChakra = 100;
    member.formationBand = 'Front';
    member.stats = { ...member.stats, Strength: 50, Agility: 50, Perception: 50 };
    member.disciplines = { ...member.disciplines, Taijutsu: 50 };
    member.conditions = {};
    member.cooldowns = {};
    member.coreTrait = null;
  }
  defender(battle).actions = [guard];
  leader.actions = [guard];
  foe.actions = [punch];
  battle.order = [defenderId, joninId, foe.id];
  battle.turnIndex = 0;
  battle.gauge = { clock: 0, readyAt: { [defenderId]: 0, [joninId]: .01, [foe.id]: 10 }, turns: {} };
  return { run, battle, telemetry: createCombatTelemetry(run, battle) };
}

function withRoll(roll, simulate) {
  const original = Math.random;
  Math.random = () => roll;
  try {
    return simulate();
  } finally {
    Math.random = original;
  }
}

function chooseGuard(battle) {
  return withRoll(.2, () => playerAct(battle, guard.id));
}

function hit(battle, action = punch, roll = .2) {
  const attacker = enemy(battle);
  attacker.actions = [action];
  return withRoll(roll, () => resolveSingleAction(battle, attacker.id, action.id, defenderId));
}

function reportFor(telemetry, battle) {
  return finalizeCombatTelemetry(telemetry, { ...battle, winner: 'ally' });
}

function vitalityMark(telemetry, battle) {
  return reportFor(telemetry, battle).attributeEvidence?.[defenderId]?.Vitality;
}

function closeContact(run, report) {
  return continueAfterRoutineEncounter(applyRoutineEncounterCombatResult(run, report));
}

test('deliberate Guard mitigates a hostile hit in the normal turn flow and surviving grants Vitality', () => {
  const { battle, telemetry } = setup();
  const unguarded = hit(structuredClone(battle));
  battle.gauge.readyAt[enemy(battle).id] = .005;
  const guarded = chooseGuard(battle);
  assert.ok(guarded.log.some(line => line.includes('uses Guard')), guarded.log.join('\n'));
  assert.ok(defender(guarded).hp < defender(battle).hp);
  assert.ok(defender(guarded).hp > defender(unguarded).hp);
  assert.equal(defender(guarded).guarding, false);
  assert.equal(defender(battle).missionAttributeEvidence, undefined);
  assert.equal(vitalityMark(telemetry, guarded), true);
});

test('guarded defence and earned evidence survive a JSON combat checkpoint', () => {
  const { battle, telemetry } = setup();
  const ready = chooseGuard(battle);
  assert.equal(defender(ready).guardSource, guard.id);
  assert.equal(vitalityMark(telemetry, ready), undefined);
  const checkpoint = reload({ battle: ready, telemetry });
  const result = hit(checkpoint.battle);
  assert.ok(defender(result).hp < defender(ready).hp);
  const recovered = reload({ battle: result, telemetry: checkpoint.telemetry });
  assert.equal(vitalityMark(recovered.telemetry, recovered.battle), true);
  assert.equal(vitalityMark({ ...recovered.telemetry, missionEncounterId: 'other-contact' }, result), undefined);
  assert.equal(vitalityMark({ ...recovered.telemetry, missionId: 'other-mission' }, result), undefined);
});

test('a hit that knocks out the guarding defender gives no Vitality mark', () => {
  const { battle, telemetry } = setup();
  const guarded = chooseGuard(battle);
  defender(guarded).hp = 1;
  const knockedOut = hit(guarded);
  assert.equal(defender(knockedOut).hp, 0);
  assert.equal(vitalityMark(telemetry, knockedOut), undefined);
});

test('a genuine early Lantern Road Patrol Scout offers a chance to earn Vitality with Guard', () => {
  const seed = 'forecast-0';
  const run = {
    day: 1, seed, squad: generateSquad(seed).slice(0, 3),
    jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' })
  };
  const patrol = lanternRoadPatrol({ day: run.day, seed });
  const encounter = buildRoutineEncounterSpec(patrol, patrol.routineEncounters.plan[1]);
  const initial = createMissionCombat(run, encounter);
  const telemetry = createCombatTelemetry(run, initial);
  const open = withRoll(.4, () => advanceEnemies(initial));
  assert.equal(getCurrentActor(open)?.name, 'Mika');
  const before = withRoll(.4, () => playerAct(open, 'wait'));
  const target = getCurrentActor(before);
  assert.equal(target.name, 'Samira Senn');

  const guarded = withRoll(.4, () => playerAct(before, 'guard'));
  const waited = withRoll(.4, () => playerAct(before, 'wait'));
  assert.ok(guarded.log.some(line => line.includes('Kunai Throw') && line.includes(target.name)));
  assert.ok(actor(guarded, target.id).hp < target.hp);
  assert.ok(actor(guarded, target.id).hp > actor(waited, target.id).hp);
  assert.equal(reportFor(telemetry, guarded).attributeEvidence?.[target.id]?.Vitality, true);
  assert.equal(reportFor(telemetry, waited).attributeEvidence?.[target.id]?.Vitality, undefined);
});

test('the shared elemental packet credits only Guard that mitigated canonical Water Bullet', () => {
  const waterBullet = TECHNIQUE_LIBRARY['Water Bullet'];
  for (const action of [waterBullet, { ...waterBullet, bypassGuard: true }]) {
    const { battle, telemetry } = setup();
    const unguarded = hit(structuredClone(battle), action);
    const guarded = hit(chooseGuard(battle), action);
    assert.ok(defender(guarded).hp < defender(battle).hp);
    if (action.bypassGuard) {
      assert.equal(defender(guarded).hp, defender(unguarded).hp);
      assert.equal(vitalityMark(telemetry, guarded), undefined);
    } else {
      assert.ok(defender(guarded).hp > defender(unguarded).hp);
      assert.equal(vitalityMark(telemetry, guarded), true);
    }
  }
});

test('an entire multi-hit technique must be survived to earn Vitality', () => {
  const action = TECHNIQUE_LIBRARY['Breaker Combination'];
  const { battle, telemetry } = setup();
  const survived = hit(chooseGuard(battle), action);
  assert.equal(survived.log.filter(line => /Breaker Combination.*damage/.test(line)).length, 2);
  const secondGuard = chooseGuard(battle);
  const totalDamage = defender(battle).hp - defender(survived).hp;
  defender(secondGuard).hp = totalDamage;
  const knockedOut = hit(secondGuard, action);
  assert.equal(knockedOut.log.filter(line => /Breaker Combination.*damage/.test(line)).length, 2);
  assert.equal(defender(knockedOut).hp, 0);
  assert.equal(vitalityMark(telemetry, knockedOut), undefined);
  assert.equal(vitalityMark(telemetry, survived), true);
});

test('Guard Break and fully Guard-piercing attacks deal HP damage without earning a mark', () => {
  for (const action of [guardBreak, { ...punch, ordinaryMitigationIgnore: 1 }]) {
    const { battle, telemetry } = setup();
    const guarded = chooseGuard(battle);
    const bypassed = hit(guarded, action);
    assert.ok(defender(bypassed).hp < defender(guarded).hp);
    assert.equal(defender(bypassed).hp, defender(hit(battle, action)).hp);
    assert.equal(vitalityMark(telemetry, bypassed), undefined);
  }
});

test('misses, clones, Substitution and fully absorbed hits leave Vitality unmarked', () => {
  for (const mode of ['miss', 'clone', 'substitution', 'barrier']) {
    const { battle, telemetry } = setup();
    const guarded = chooseGuard(battle);
    if (mode === 'clone') defender(guarded).cloneDecoy = { expiresAt: 6 };
    if (mode === 'substitution') defender(guarded).substitutionPrepared = { mode: 'next' };
    if (mode === 'barrier') Object.assign(defender(guarded), applyCondition(defender(guarded), 'barrier', 'chakra', { integrity: 999 }));
    const avoided = hit(guarded, punch, mode === 'miss' ? .999 : .2);
    assert.equal(defender(avoided).hp, defender(guarded).hp, mode);
    assert.equal(vitalityMark(telemetry, avoided), undefined, mode);
  }
});

test('unguarded hits, legacy Guard, Brace Command, and relationship cover give no Vitality mark', () => {
  for (const preparedDefense of [
    {},
    { guarding: true, guardSource: guard.id },
    { guarding: true, guardSource: guard.id, braceCommandGuard: true },
    { guarding: true, guardSource: guard.id, relationshipCover: { multiplier: .4 } }
  ]) {
    const { battle, telemetry } = setup();
    Object.assign(defender(battle), preparedDefense);
    const result = hit(battle);
    assert.ok(defender(result).hp < defender(battle).hp);
    assert.equal(vitalityMark(telemetry, result), undefined);
  }
});

test('a Genin who uses Guard by instinct did not deliberately choose it', () => {
  const { battle, telemetry } = setup();
  defender(battle).coreTrait = 'Cautious';
  defender(battle).actions = [guard, TECHNIQUE_LIBRARY.Wait];
  const ready = withRoll(.01, () => playerAct(battle, 'wait'));
  assert.equal(defender(ready).guardSource, guard.id);
  assert.equal(ready.lastImpulse, defender(ready).name);
  const result = hit(ready);
  assert.ok(defender(result).hp < defender(ready).hp);
  assert.ok(defender(result).hp > defender(hit(battle)).hp);
  assert.equal(vitalityMark(telemetry, result), undefined);
});

test('Burn damage while picking Guard cannot earn Vitality', () => {
  const { battle, telemetry } = setup();
  const before = defender(battle);
  Object.assign(before, applyCondition(before, 'burn', 'chakra', { turns: 2 }));
  const result = chooseGuard(battle);
  assert.ok(defender(result).hp < before.hp);
  assert.ok(result.log.some(line => /takes \d+ Burn damage/.test(line)));
  assert.equal(defender(result).guarding, true);
  assert.equal(vitalityMark(telemetry, result), undefined);
});

test('a matching real mission and starting roster are required to report Vitality evidence', () => {
  const practice = setup({ mission: false });
  const sandbox = hit(chooseGuard(practice.battle));
  assert.ok(defender(sandbox).hp < defender(practice.battle).hp && defender(sandbox).hp > 0);
  assert.equal(vitalityMark(practice.telemetry, sandbox), undefined);

  const { battle, telemetry } = setup();
  const guarded = hit(chooseGuard(battle));
  const startingAllies = { ...telemetry.startingAllies };
  delete startingAllies[defenderId];
  assert.equal(vitalityMark({ ...telemetry, startingAllies }, guarded), undefined);
});

test('two qualifying encounters add one scaled and cap-limited gain only on mission filing', () => {
  for (const [rank, before, gain] of [['D', 56, .25], ['C', 56, .5], ['D', 57.875, .125], ['C', 58, 0]]) {
    const first = setup({ rank, vitality: before });
    const firstReport = reportFor(first.telemetry, hit(chooseGuard(first.battle)));
    const collected = reload(updateMissionResourcesFromCombatReport(first.run, firstReport));
    assert.equal(collected.squad[0].hidden.attributes.Vitality, before);
    assert.deepEqual(collected.missions.activeMission.resources.attributeEvidence, { [defenderId]: { Vitality: true } });
    assert.equal(updateMissionResourcesFromCombatReport(collected, firstReport), collected);

    const second = buildContact(closeContact(collected, firstReport), 'second');
    const secondReport = reportFor(second.telemetry, hit(chooseGuard(second.battle)));
    assert.notEqual(secondReport.id, firstReport.id);
    assert.equal(secondReport.attributeEvidence?.[defenderId]?.Vitality, true);
    const twice = reload(updateMissionResourcesFromCombatReport(second.run, secondReport));
    assert.equal(twice.missions.activeMission.resources.encountersCompleted, 2);
    assert.deepEqual(twice.missions.activeMission.resources.attributeEvidence, { [defenderId]: { Vitality: true } });
    assert.equal(updateMissionResourcesFromCombatReport(twice, firstReport), twice);

    const filed = finalizeMission(closeContact(twice, secondReport));
    assert.ok(filed.ok, filed.reason);
    assert.equal(filed.run.squad[0].hidden.attributes.Vitality, before + gain);
    const gains = (filed.report.attributeGains || []).map(({ actorId, attribute, gain }) => ({ actorId, attribute, gain }));
    assert.deepEqual(gains, gain ? [{ actorId: defenderId, attribute: 'Vitality', gain }] : []);
    const again = reload(filed.run);
    assert.equal(settleMissionRewards(again), again);
    assert.equal(finalizeMission(again).ok, false);
  }
});
