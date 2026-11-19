import assert from 'node:assert/strict';
import test from 'node:test';
import { createCombat, resolveSingleAction } from '../src/combatBaseCore.js';
import { CANONICAL_TAIJUTSU_DEFENSE } from '../src/canonicalTaijutsuDefense.js';
import { applyCondition } from '../src/combatConditions.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { TECHNIQUE_LIBRARY } from '../src/techniques.js';

const leaderId = 'player-jonin';
const counterstep = CANONICAL_TAIJUTSU_DEFENSE.find(action => action.id === 'counterstep');
const fighter = (battle, id) => battle.combatants.find(actor => actor.id === id);

function withRoll(value, resolve) {
  const previous = Math.random;
  Math.random = () => value;
  try {
    return resolve();
  } finally {
    Math.random = previous;
  }
}

function setup({mission = true} = {}) {
  const run = {
    day: 3,
    jonin: {name: 'Test Leader', primary: 'Taijutsu', secondary: 'Ninjutsu', knownTechniques: []},
    squad: [],
  };
  const encounter = {id: 'patrol-spar', missionId: 'patrol', enemyCount: 1};
  const battle = mission ? createMissionCombat(run, encounter) : createCombat(run);
  const enemyId = battle.combatants.find(actor => actor.side === 'enemy').id;
  for (const actor of [fighter(battle, leaderId), fighter(battle, enemyId)]) {
    actor.hp = actor.maxHp = 1000;
    actor.chakra = actor.maxChakra = 100;
    actor.formationBand = 'Front';
    actor.stats = {...actor.stats, Agility: 50, Perception: 50};
    actor.disciplines = {...actor.disciplines, Taijutsu: 50};
    actor.actions = [TECHNIQUE_LIBRARY['Straight Punch'], TECHNIQUE_LIBRARY['Water Splash'], counterstep];
  }
  return {battle, enemyId, telemetry: createCombatTelemetry(run, battle)};
}

function report(telemetry, resolvedBattle) {
  return finalizeCombatTelemetry(telemetry, {...resolvedBattle, winner: 'ally'});
}

test('positive mission Contact damage records one Strength mark and survives checkpoints', () => {
  const {battle, enemyId, telemetry} = setup();
  const attacked = withRoll(.2, () => resolveSingleAction(battle, leaderId, 'straight-punch', enemyId));
  assert.ok(fighter(attacked, enemyId).hp < fighter(battle, enemyId).hp);
  assert.equal(fighter(battle, leaderId).missionAttributeEvidence, undefined);

  const checkpoint = JSON.parse(JSON.stringify({battle: attacked, telemetry}));
  const repeated = withRoll(.2, () => resolveSingleAction(checkpoint.battle, leaderId, 'straight-punch', enemyId));
  assert.deepEqual(report(checkpoint.telemetry, repeated).attributeEvidence, {[leaderId]: {Strength: true}});
  assert.equal(report({...telemetry, missionEncounterId: 'other-encounter'}, repeated).attributeEvidence, undefined);
});

test('misses, decoys, full absorption, and noncontact damage grant no mission Strength', () => {
  for (const mode of ['miss', 'clone', 'barrier', 'noncontact']) {
    const {battle, enemyId, telemetry} = setup();
    const target = fighter(battle, enemyId);
    if (mode === 'clone') target.cloneDecoy = {expiresAt: 3};
    if (mode === 'barrier') Object.assign(target, applyCondition(target, 'barrier', 'chakra', {integrity: 999}));
    const action = mode === 'noncontact' ? 'water-splash' : 'straight-punch';
    const attacked = withRoll(mode === 'miss' ? .999 : .2, () => resolveSingleAction(battle, leaderId, action, enemyId));
    assert.notEqual(attacked, battle, mode);
    if (mode === 'noncontact') assert.ok(fighter(attacked, enemyId).hp < target.hp);
    else assert.equal(fighter(attacked, enemyId).hp, target.hp, mode);
    const expectedEvidence = mode === 'noncontact' ? {[leaderId]: {Chakra: true}} : undefined;
    assert.deepEqual(report(telemetry, attacked).attributeEvidence, expectedEvidence, mode);
  }
});

test('Counterstep earns Agility only when it reduces a landed hostile Contact strike', () => {
  const {battle, enemyId, telemetry} = setup();
  const plain = withRoll(.2, () => resolveSingleAction(battle, enemyId, 'straight-punch', leaderId));
  const prepared = resolveSingleAction(battle, leaderId, counterstep.id, leaderId);
  const sidestepped = withRoll(.2, () => resolveSingleAction(prepared, enemyId, 'straight-punch', leaderId));
  assert.ok(fighter(sidestepped, leaderId).hp > fighter(plain, leaderId).hp);
  assert.deepEqual(report(telemetry, sidestepped).attributeEvidence, {[leaderId]: {Agility: true}});

  for (const roll of [.8, .999]) {
    const failed = withRoll(roll, () => resolveSingleAction(prepared, enemyId, 'straight-punch', leaderId));
    assert.equal(report(telemetry, failed).attributeEvidence, undefined, String(roll));
  }
});

test('standalone combat grants no attribute evidence through the same real contact hit', () => {
  const {battle, enemyId, telemetry} = setup({mission: false});
  const attacked = withRoll(.2, () => resolveSingleAction(battle, leaderId, 'straight-punch', enemyId));
  assert.ok(fighter(attacked, enemyId).hp < fighter(battle, enemyId).hp);
  assert.equal(fighter(attacked, leaderId).missionAttributeEvidence, undefined);
  assert.equal(report(telemetry, attacked).attributeEvidence, undefined);
});
