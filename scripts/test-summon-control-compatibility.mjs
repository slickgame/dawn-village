import test from 'node:test';
import assert from 'node:assert/strict';
import { previewSummonControl, resolveSummonControl } from '../src/summonControl.js';
import { endConditionTurn, meterSpeed } from '../src/combatConditions.js';
import { formationMovementBlocked, formationPlanForAction, shiftFormationActor } from '../src/formation.js';
import { createSummonMissionState, beginSummonEncounter, callSummonIntoBattle, dismissSummonFromBattle, summonActorFromState } from '../src/summoning.js';

// Compatibility tests use real catalogue, formation, condition-tick and actor
// persistence APIs. They do not claim live command routing or balance coverage.
function fixture(id = 'SUM-002') {
  const summon = summonActorFromState(id);
  const enemy = { id: 'enemy', side: 'enemy', hp: 80, maxHp: 80, chakra: 20, stats: { Agility: 30, Perception: 20 }, formationBand: 'Mid', conditions: {}, conditionTurn: 0 };
  return { combatants: [summon, enemy], gauge: { clock: 0, readyAt: { [summon.id]: 0, enemy: 5 } }, order: [summon.id, enemy.id], turnIndex: 0, winner: null, log: [] };
}
function context(s) {
  return { activeActorId: s.combatants[0].id, mainActionEligible: true, deliverySucceeded: true, applicationChance: 100, applicationRoll: 0, bindStrength: 40, targetMeterSpeed: meterSpeed(s.combatants[1]) };
}

test('v79 control rules accept real authored Gamae and Seki actors', () => {
  const g = fixture(), ga = g.combatants[0];
  assert.equal(ga.maxHp, 70); assert.equal(ga.maxChakra, 18);
  assert.equal(previewSummonControl(g, ga.id, 'gamae-tongue-snare', 'enemy').legal, true);
  const s = fixture('SUM-008'), seki = s.combatants[0]; seki.formationBand = 'Front';
  assert.equal(seki.maxHp, 68); assert.equal(seki.maxChakra, 18);
  assert.equal(previewSummonControl(s, seki.id, 'seki-constricting-coil', 'enemy').legal, true);
});
test('new Bind is honored by the production formation helper without disabling ranged actions', () => {
  const s = fixture(), g = s.combatants[0];
  const out = resolveSummonControl(s, g.id, 'gamae-tongue-snare', 'enemy', context(s));
  const bound = out.state.combatants[1];
  assert.equal(formationMovementBlocked(bound), true);
  assert.equal(shiftFormationActor(out.state, bound.id, 'Front').ok, false);
  const ranged = { targetType: 'enemy', formula: 'ninjutsu', tags: ['Ranged'] };
  const contact = { targetType: 'enemy', formula: 'taijutsu', tags: ['Contact'] };
  assert.equal(formationPlanForAction(out.state, bound, ranged, g).legal, true);
  assert.equal(formationPlanForAction(out.state, bound, contact, g).legal, false);
  bound.formationBand = 'Front';
  assert.equal(formationPlanForAction(out.state, bound, contact, g).legal, true);
});
test('one production finish tick leaves authored cooldown and advances the commitment token', () => {
  const s = fixture(), g = s.combatants[0];
  const out = resolveSummonControl(s, g.id, 'gamae-tongue-snare', 'enemy', context(s));
  const ended = endConditionTurn(g, out.state.combatants[0]).actor;
  assert.equal(ended.conditionTurn, g.conditionTurn + 1);
  assert.equal(ended.cooldowns['gamae-tongue-snare'], 2);
  assert.equal(ended.summonPerTurnFlags.controlCommittedAt, 'control:0');
  const target = out.state.combatants[1];
  assert.equal(endConditionTurn(target, target).actor.conditions.bind, undefined);
});
test('Delay uses the live target meter-speed helper without moving the battle clock', () => {
  const s = fixture(); s.combatants[1].formationBand = 'Front';
  const out = resolveSummonControl(s, s.combatants[0].id, 'gamae-tongue-pull', 'enemy', context(s));
  assert.equal(out.state.gauge.clock, s.gauge.clock);
  assert.equal(out.state.gauge.readyAt.enemy, 5 + 10 / meterSpeed(s.combatants[1]));
});
test('paid control state survives real actor dismiss and later paid recall', () => {
  const owner = { id: 'player-jonin', side: 'ally', hp: 100, maxHp: 100, chakra: 100, maxChakra: 100 };
  const enemy = fixture().combatants[1];
  let battle = { combatants: [owner, enemy], order: [owner.id, enemy.id], turnIndex: 0, winner: null, log: [], gauge: { clock: 0, readyAt: { [owner.id]: 0, enemy: 5 }, turns: {} }, summonState: beginSummonEncounter(createSummonMissionState(['SUM-002']), ['SUM-002']) };
  const called = callSummonIntoBattle(battle, 'SUM-002', { ownerTurnToken: 'owner:1' });
  assert.equal(called.ok, true); battle = called.state;
  const g = battle.combatants.find(a => a.summonId === 'SUM-002');
  const ctx = { activeActorId: g.id, mainActionEligible: true, deliverySucceeded: true, applicationChance: 100, applicationRoll: 0, bindStrength: 40 };
  const controlled = resolveSummonControl(battle, g.id, 'gamae-tongue-snare', enemy.id, ctx);
  assert.equal(controlled.ok, true);
  const before = controlled.state.combatants.find(a => a.id === g.id);
  const dismissed = dismissSummonFromBattle(controlled.state, { ownerTurnToken: 'owner:1' });
  assert.equal(dismissed.ok, true);
  const loaded = JSON.parse(JSON.stringify(dismissed.state));
  const recalled = callSummonIntoBattle(loaded, 'SUM-002', { ownerTurnToken: 'owner:2' });
  assert.equal(recalled.ok, true);
  const after = recalled.state.combatants.find(a => a.id === g.id);
  assert.equal(after.chakra, before.chakra);
  assert.equal(after.hp, before.hp);
  assert.deepEqual(after.cooldowns, before.cooldowns);
  assert.deepEqual(after.summonPerTurnFlags, before.summonPerTurnFlags);
  assert.equal(recalled.state.combatants.find(a => a.id === owner.id).chakra, 80);
  assert.equal(resolveSummonControl(recalled.state, g.id, 'gamae-tongue-pull', enemy.id, { ...ctx, targetMeterSpeed: meterSpeed(enemy) }).ok, false);
});
test('unmigrated peers retain Hold and staged Gamae/Seki retain a fallback without unlocking contracts', () => {
  for (const id of ['SUM-003', 'SUM-009', 'SUM-014']) {
    assert.deepEqual(summonActorFromState(id).actions.map(a => a.id), ['summon-hold']);
  }
  for (const id of ['SUM-002', 'SUM-008']) {
    const actor = summonActorFromState(id);
    assert.ok(actor.actions.some(a => a.id === 'summon-hold'));
    assert.ok(actor.actions.length > 1);
  }
});

