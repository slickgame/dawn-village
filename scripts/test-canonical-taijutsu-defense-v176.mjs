import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition, endConditionTurn, expireOwnTurnStartConditions, hasCondition} from '../src/combatConditions.js';
import {upgradeCombatRules} from '../src/combatRulesMigration.js';
import {createCombat, getActionPreview, getAvailableActions, playerAct} from '../src/combatTimeline.js';
import {CANONICAL_TAIJUTSU_DEFENSE, LOW_SWEEP} from '../src/canonicalTaijutsuDefense.js';
import {accessChannel, creationTechnique, finalizeCreator, freshCreator, techniqueReason} from '../src/joninCreation.js';
import {TECHNIQUE_LIBRARY as techniques, techniqueByLabel} from '../src/techniques.js';

const [breaker, step, counter] = CANONICAL_TAIJUTSU_DEFENSE;
const player = 'player-jonin';
const defender = 'defender';
const reserve = 'reserve';
const fighter = (state, id) => state.combatants.find(actor => actor.id === id);

function fixed(fn, value = .2) {
  const original = Math.random;
  Math.random = () => value;
  try {
    return fn();
  } finally {
    Math.random = original;
  }
}

function fixture() {
  const state = createCombat({
    jonin: {name: 'Tester', primary: 'Taijutsu', secondary: 'Ninjutsu', knownTechniques: []},
    squad: [],
  });
  const lead = fighter(state, player);
  const opponent = state.combatants.find(actor => actor.side === 'enemy');
  const make = (actor, fields) => ({
    ...actor, hp: 1000, maxHp: 1000, chakra: 100, maxChakra: 100, conditions: {},
    formationBand: 'Front', conditionTurn: 0, guarding: false, guardSource: null, cooldowns: {},
    stats: {...actor.stats, Strength: 80, Control: 50, Vitality: 60, Resolve: 50, Agility: 50, Perception: 50},
    disciplines: {...actor.disciplines, Taijutsu: 60}, ...fields,
  });
  const loadout = [techniques['Straight Punch'], LOW_SWEEP, techniques['Guard Break'], breaker, step, counter, techniques.Guard, techniques.Wait];
  state.combatants = [
    make(lead, {actions: structuredClone(loadout)}),
    make(opponent, {id: defender, name: 'Defender', actions: structuredClone(loadout)}),
    make(lead, {id: reserve, name: 'Reserve', actions: [techniques.Wait]}),
  ];
  state.winner = null;
  state.order = [player, reserve, defender];
  state.turnIndex = 0;
  state.gauge = {clock: 0, readyAt: {[player]: 0, [reserve]: .3, [defender]: 1}, turns: {}};
  return state;
}

const attack = (state, id, value) => fixed(() => resolveSingleAction(state, player, id, defender), value);

function armGuard(actor, source = 'guard') {
  actor.guarding = true;
  actor.guardSource = source;
}

test('all four source rows round trip from the creator into a real combat loadout', () => {
  const ids = [LOW_SWEEP.id, breaker.id, step.id, counter.id];
  const profile = {...freshCreator(), name: 'Tester', selectedTechniqueIds: ids};
  const jonin = finalizeCreator(profile);
  const state = createCombat({jonin: JSON.parse(JSON.stringify(jonin)), squad: []});
  const actions = fighter(state, player).actions;
  assert.equal(jonin.creationPointsSpent, 7);
  assert.deepEqual(ids.map(id => actions.find(action => action.id === id)?.sourceId), ['TAI-002', 'TAI-004', 'TAI-005', 'TAI-016']);
  assert.equal(techniqueByLabel('Low Sweep').id, LOW_SWEEP.id);

  const aptitude = {...freshCreator(), secondary: 'Genjutsu'};
  const lowSweep = creationTechnique(LOW_SWEEP.id);
  assert.equal(accessChannel(aptitude, lowSweep), 'Mobility');
  assert.equal(techniqueReason(aptitude, lowSweep), '');
  assert.match(techniqueReason({...aptitude, attributes: {...aptitude.attributes, Agility: 70}}, lowSweep), /Agility 75/);
  assert.match(techniqueReason({...profile, attributes: {...profile.attributes, Strength: 65}}, creationTechnique(breaker.id)), /Strength 70/);
});

test('Low Sweep preserves the established command ID and makes its separate damaging-hit Trip check', () => {
  const state = fixture();
  const preview = getActionPreview(state, player, LOW_SWEEP.id, defender);
  assert.match(preview.interactionLabel, /Trip check 55%/);
  assert.equal(LOW_SWEEP.id, 'sweeping-kick');
  assert.equal(LOW_SWEEP.sourceId, 'TAI-002');
  const hit = attack(state, LOW_SWEEP.id);
  assert.equal(fighter(hit, defender).conditions['off-balance'].remaining, 1);
  assert.equal(fighter(hit, defender).externalDelay.points, 15);
  assert.ok(hit.gauge.readyAt[defender] > state.gauge.readyAt[defender]);
  const miss = attack(state, LOW_SWEEP.id, .999);
  assert.equal(fighter(miss, defender).hp, 1000);
  assert.equal(fighter(miss, defender).externalDelay, undefined);
});

test('Trip respects Footing, control immunity, and full barriers', () => {
  for (const mode of ['footing', 'immune', 'barrier']) {
    const state = fixture();
    const target = fighter(state, defender);
    if (mode === 'footing') target.footingProtection = {armedAt: 0};
    if (mode === 'immune') target.controlImmune = true;
    if (mode === 'barrier') Object.assign(target, applyCondition(target, 'barrier', 'chakra', {integrity: 999}));
    const result = fighter(attack(state, LOW_SWEEP.id), defender);
    assert.equal(hasCondition(result, 'off-balance'), false, mode);
    assert.equal(result.externalDelay, undefined, mode);
    if (mode === 'footing') assert.equal(result.footingProtection, null);
  }
});

test('Low Sweep checkpoint refresh preserves the command and its inherited numeric balance', () => {
  const state = fixture();
  const actor = fighter(state, player);
  const saved = actor.actions.find(action => action.id === LOW_SWEEP.id);
  delete saved.canonicalTrip;
  delete saved.sourceId;
  saved.debuff = {label: 'Off-Balance', baseChance: 55};
  actor.cooldowns[LOW_SWEEP.id] = 1;
  const restored = upgradeCombatRules(JSON.parse(JSON.stringify(state)));
  const changed = fighter(restored, player).actions.find(action => action.id === LOW_SWEEP.id);
  assert.equal(changed.sourceId, LOW_SWEEP.sourceId);
  assert.equal(changed.canonicalTrip, true);
  assert.equal(changed.debuff, undefined);
  assert.deepEqual([changed.basePower, changed.accuracyBase, changed.cooldown], [9, 92, 2]);
  assert.equal(fighter(restored, player).cooldowns[LOW_SWEEP.id], 1);
  assert.equal(upgradeCombatRules(restored), restored);
});

test('C-rank Guard Breaker exposes ordinary Guard while the separate D-rank Guard Break has no Defense Down', () => {
  const state = fixture();
  armGuard(fighter(state, defender));
  const c = attack(state, breaker.id);
  const d = attack(state, 'guard-break');
  const exposure = fighter(c, defender).conditions['defense-down'];
  assert.equal(exposure.power, .1);
  assert.equal(exposure.remaining, 1);
  assert.equal(exposure.physicalOnly, true);
  assert.equal(fighter(d, defender).conditions['defense-down'], undefined);
  assert.equal(fighter(d, defender).guarding, false);
  for (const protection of ['cover', 'jutsu', 'low-strength']) {
    const guarded = fixture();
    const target = fighter(guarded, defender);
    armGuard(target, protection === 'jutsu' ? 'earthen-guard' : 'guard');
    if (protection === 'cover') target.relationshipCover = {multiplier: .5};
    if (protection === 'low-strength') {
      fighter(guarded, player).stats.Strength = 25;
      fighter(guarded, player).disciplines.Taijutsu = 25;
    }
    assert.equal(fighter(attack(guarded, breaker.id), defender).conditions['defense-down'], undefined, protection);
  }
});

test('Guard Breaker miss adds ten scheduled recovery points and preserves Guard', () => {
  const state = fixture();
  const target = fighter(state, defender);
  armGuard(target);
  target.actions = target.actions.filter(action => action.id !== counter.id);
  const hit = fixed(() => playerAct(state, breaker.id, defender));
  const miss = fixed(() => playerAct(state, breaker.id, defender), .999);
  const hitTime = hit.gauge.readyAt[player];
  const missTime = miss.gauge.readyAt[player];
  assert.ok(missTime > hitTime);
  assert.ok(Math.abs((missTime - hitTime) / hitTime - .1) < 1e-9);
  assert.equal(fighter(miss, defender).guarding, true);
  assert.equal(fighter(miss, defender).conditions['defense-down'], undefined);
});

test('Counterstep is a self action with normal cooldown and expires when its user next starts a turn', () => {
  const state = fixture();
  const after = fixed(() => playerAct(state, step.id, player));
  assert.equal(after.gauge.turns[player], 1);
  const actor = fighter(after, player);
  assert.equal(actor.cooldowns[step.id], 2);
  assert.ok(hasCondition(actor, 'counterstep-ready'));
  assert.equal(hasCondition(expireOwnTurnStartConditions(actor), 'counterstep-ready'), false);
});

test('Counterstep halving answers one landed Contact attack without taking a turn', () => {
  const state = fixture();
  const plain = attack(state, 'straight-punch');
  const prepared = fixed(() => resolveSingleAction(state, defender, step.id, defender));
  const result = attack(prepared, 'straight-punch');
  assert.equal(1000 - fighter(result, defender).hp, Math.ceil((1000 - fighter(plain, defender).hp) / 2));
  assert.ok(fighter(result, player).hp < 1000);
  assert.equal(result.log.filter(line => line.includes('triggers Counterstep Reply')).length, 1);
  assert.equal(result.turnIndex, prepared.turnIndex + 1);
  assert.equal(hasCondition(fighter(result, defender), 'counterstep-ready'), false);
  const again = attack(result, 'straight-punch');
  assert.equal(fighter(again, player).hp, fighter(result, player).hp);
});

test('a miss, projectile, or already-reacting packet preserves Counterstep readiness', () => {
  const state = fixture();
  const actor = fighter(state, player);
  actor.actions.push({...techniques['Straight Punch'], id: 'test-projectile', tags: ['Ranged']});
  actor.actions.push({...techniques['Straight Punch'], id: 'test-counter', counterattack: true, noReactions: true});
  const prepared = fixed(() => resolveSingleAction(state, defender, step.id, defender));
  for (const [id, value] of [['straight-punch', .999], ['test-projectile', .2], ['test-counter', .2]]) {
    const result = attack(prepared, id, value);
    assert.ok(hasCondition(fighter(result, defender), 'counterstep-ready'), id);
    assert.equal(fighter(result, player).hp, 1000, id);
  }
});

test('a failed Counterstep timing contest consumes readiness without returning damage', () => {
  const state = fixture();
  const plain = attack(state, 'straight-punch', .85);
  const prepared = fixed(() => resolveSingleAction(state, defender, step.id, defender));
  const result = attack(prepared, 'straight-punch', .85);
  assert.equal(fighter(result, defender).hp, fighter(plain, defender).hp);
  assert.equal(fighter(result, player).hp, 1000);
  assert.equal(hasCondition(fighter(result, defender), 'counterstep-ready'), false);
});

test('Guard Counter answers a mitigated ordinary block with CD1 and no independent turn', () => {
  const state = fixture();
  armGuard(fighter(state, defender));
  const result = attack(state, 'straight-punch');
  assert.equal(result.turnIndex, state.turnIndex + 1);
  assert.equal(result.log.filter(line => line.includes('triggers Guard Counter')).length, 1);
  assert.ok(fighter(result, player).hp < 1000);
  const actor = fighter(result, defender);
  assert.equal(actor.cooldowns[counter.id], 2);
  assert.equal(endConditionTurn(actor, actor).actor.cooldowns[counter.id], 1);
  armGuard(actor);
  const duringCooldown = attack(result, 'straight-punch');
  assert.equal(fighter(duringCooldown, player).hp, fighter(result, player).hp);
  assert.equal(getAvailableActions(fighter(state, player), state).find(action => action.id === counter.id).disabled, true);
  assert.equal(playerAct(state, counter.id, defender), state);
});

test('Guard Counter responds to a genuine weapon parry and never counter-counters', () => {
  const state = fixture();
  const actor = fighter(state, player);
  actor.actions.push({...techniques['Straight Punch'], id: 'test-blade', formula: 'weapon', weaponSkill: 'Blade', tags: ['Sword', 'Contact']});
  armGuard(actor);
  const target = fighter(state, defender);
  target.equipment = ['Sword'];
  Object.assign(target, applyCondition(target, 'sword-deflection', 'physical'));
  const result = attack(state, 'test-blade');
  assert.equal(fighter(result, defender).hp, 1000);
  assert.ok(fighter(result, player).hp < 1000);
  assert.equal(result.log.filter(line => line.includes('triggers Guard Counter')).length, 1);
});

test('Guard Counter cannot retaliate through bypassed Guard, cover, or movement into contact', () => {
  for (const mode of ['bypass', 'cover', 'range']) {
    const state = fixture();
    const target = fighter(state, defender);
    armGuard(target);
    if (mode === 'cover') target.relationshipCover = {multiplier: .45};
    if (mode === 'range') target.formationBand = 'Mid';
    const result = attack(state, mode === 'bypass' ? 'guard-break' : 'straight-punch');
    assert.equal(fighter(result, player).hp, 1000, mode);
    assert.equal(fighter(result, defender).cooldowns[counter.id], undefined, mode);
  }
});

test('Guard Counter answers a multi-hit attack once and ignores deliberate Contact feints', () => {
  const state = fixture();
  const actor = fighter(state, player);
  actor.actions.push({...techniques['Straight Punch'], id: 'test-multi', hitCount: 3});
  actor.actions.push(techniques['Low Feint']);
  armGuard(fighter(state, defender));
  const multi = attack(state, 'test-multi');
  assert.equal(multi.log.filter(line => line.includes('triggers Guard Counter')).length, 1);
  const feint = attack(state, 'low-feint');
  assert.equal(fighter(feint, player).hp, 1000);
  assert.equal(fighter(feint, defender).cooldowns[counter.id], undefined);
});
