import test from 'node:test';
import assert from 'node:assert/strict';
import * as timeline from '../src/combatTimeline.js';
import * as base from '../src/combatBase.js';
import * as coreBase from '../src/combatBaseCore.js';
import { C_CONTROL_GATES, C_RANK_SUMMON_ACTIONS, upgradeCState } from '../src/summonCCommands.js';
import { summonActorFromState, summonActorId, beginSummonEncounter, createSummonMissionState, callSummonIntoBattle, dismissSummonFromBattle } from '../src/summoning.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { orderGauge, applyCondition } from '../src/combatConditions.js';
import { prepareClone } from '../src/academyDefenses.js';

function window(state, id) {
  const readyAt = {}; let n = 100;
  for (const a of state.combatants) readyAt[a.id] = a.id === id ? 0 : n++;
  return orderGauge({ ...state, gauge: { ...state.gauge, clock: 0, readyAt } });
}
function called(id = 'SUM-002') {
  const run = ensureIntegratedRun({ seed: 'summon-c-v80', day: 1,
    jonin: { name: 'Sensei', primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Summoning', affinity: 'Wind', knownTechniques: ['Guard'], summoning: { knownSummonIds: [id] } },
    squad: generateSquad('summon-c-v80') });
  let s = timeline.createCombat(run);
  s = { ...s, summonState: beginSummonEncounter(createSummonMissionState([id]), [id]) };
  s = window(s, 'player-jonin'); s = timeline.playerCallSummon(s, id);
  return window(s, summonActorId(id));
}
const unit = (s, id) => s.combatants.find(a => a.id === id);
const summon = s => s.combatants.find(a => a.kind === 'summon');
const enemy = s => s.combatants.find(a => a.side === 'enemy');
const other = s => s.combatants.find(a => a.side === 'ally' && a.kind !== 'summon');
function patch(s, id, data) { return { ...s, combatants: s.combatants.map(a => a.id === id ? { ...a, ...data } : a) }; }
function roll(value, fn) { const original = Math.random; Math.random = () => value; try { return fn(); } finally { Math.random = original; } }
function act(s, id, target, rng = 0) { return roll(rng, () => timeline.playerAct(s, id, target)); }
function assertOneTurn(before, after) {
  const a = summon(before), b = unit(after, a.id);
  assert.equal(b.conditionTurn, (a.conditionTurn || 0) + 1);
  assert.equal(after.gauge.turns[a.id], (before.gauge.turns[a.id] || 0) + 1);
}

test('Gamae/Seki kits expose approved commands and retain Hold pending visual review', () => {
  const g = summonActorFromState('SUM-002'), s = summonActorFromState('SUM-008');
  assert.equal(g.maxHp, 70); assert.equal(g.maxChakra, 18);
  assert.equal(s.maxHp, 68); assert.equal(s.maxChakra, 18);
  assert.deepEqual(C_CONTROL_GATES, {});
  for (const a of [g, s]) {
    assert.deepEqual(a.actions.filter(x => x.id !== 'summon-hold').map(x => x.id), C_RANK_SUMMON_ACTIONS[a.summonId].map(x => x.id));
    assert.ok(a.actions.some(x => x.id === 'summon-hold'));
    assert.ok(base.getAvailableActions(a).every(row => !row.disabled));
  }
  assert.ok(summonActorFromState('SUM-013').actions.some(a => a.id === 'yura-regenerative-coat'));
});
test('unknown C-rank contracts remain inaccessible', () => {
  const s = called('SUM-002');
  assert.equal(callSummonIntoBattle(s, 'SUM-008').ok, false);
});
test('Rescue Tongue preview is immutable and states the exact band change', () => {
  let s = called(); const g = summon(s), t = other(s);
  s = patch(s, t.id, { formationBand: 'Mid' }); const before = structuredClone(s);
  const p = timeline.getActionPreview(s, g.id, 'gamae-rescue-tongue', t.id);
  assert.match(p.supportLabel, /Mid → Back/); assert.equal(p.minDamage, 0); assert.equal(p.action.cost, 0);
  assert.deepEqual(s, before);
});
test('Rescue Tongue moves only the ally and finishes exactly one caster action', () => {
  let s = called(); const g = summon(s), t = other(s);
  s = patch(s, t.id, { formationBand: 'Mid', formationShiftBandsThisTurn: 1, pendingFormationRecovery: 10 });
  const out = act(s, 'gamae-rescue-tongue', t.id);
  assert.equal(unit(out, t.id).formationBand, 'Back');
  assert.equal(unit(out, t.id).pendingFormationRecovery, 10);
  assert.equal(unit(out, t.id).formationShiftBandsThisTurn, 1);
  assert.equal(out.gauge.readyAt[t.id], s.gauge.readyAt[t.id]);
  assert.equal(unit(out, g.id).chakra, g.chakra);
  assert.equal(unit(out, g.id).cooldowns['gamae-tongue-reposition'], 1);
  assertOneTurn(s, out);
});
for (const [name, targetPatch, extra] of [
  ['unwilling', { willingToMove: false }, {}],
  ['incapacitated', { hp: 0 }, {}],
  ['already Back', { formationBand: 'Back' }, {}],
  ['Bound', { conditions: { bind: { remaining: 1 } } }, {}],
  ['blocked boundary', { formationBand: 'Mid' }, { formationBlockedBoundaries: [{ side: 'ally', from: 'Mid', to: 'Back' }] }]
]) test(`Rescue rejects ${name} before any action, resource or timeline mutation`, () => {
  let s = called(); const g = summon(s), t = other(s);
  s = { ...patch(s, t.id, targetPatch), ...extra };
  const snapshot = structuredClone(s);
  assert.equal(timeline.getActionPreview(s, g.id, 'gamae-rescue-tongue', t.id), null);
  assert.strictEqual(timeline.playerAct(s, 'gamae-rescue-tongue', t.id), s);
  assert.deepEqual(s, snapshot);
});
// Approval replaces the old release gate; missing recipient data must still
// reject atomically rather than manufacturing a size or resistance profile.
for (const [id, summonId] of Object.entries({ 'gamae-tongue-pull': 'SUM-002', 'gamae-tongue-snare': 'SUM-002', 'seki-constricting-coil': 'SUM-008' })) test(`${id} rejects a nonhuman target with unauthored size`, () => {
  const s = called(summonId), a = summon(s), t = enemy(s);
  t.kind = 'creature'; delete t.size; delete t.summonSize;
  assert.equal(timeline.getActionPreview(s, a.id, id, t.id), null);
  assert.strictEqual(timeline.playerAct(s, id, t.id), s);
  assert.strictEqual(base.playerAct(s, id, t.id), s);
});
test('Tongue Lash reaches a screened Back target without moving the frog or adding a rider', () => {
  let s = called(); const a = summon(s), enemies = s.combatants.filter(x => x.side === 'enemy'), t = enemies[1];
  s = patch(s, t.id, { formationBand: 'Back' });
  const p = timeline.getActionPreview(s, a.id, 'gamae-tongue-lash', t.id); assert.ok(p);
  const out = act(s, 'gamae-tongue-lash', t.id);
  assert.ok(unit(out, t.id).hp < t.hp); assert.equal(unit(out, a.id).formationBand, a.formationBand);
  assert.equal(unit(out, a.id).chakra, a.chakra); assertOneTurn(s, out);
});
test('Venom Fang uses the ordinary hit/Poison path and a one-turn cooldown', () => {
  let s = called('SUM-008'); const a = summon(s), t = enemy(s);
  s = patch(s, a.id, { formationBand: 'Front' });
  const out = act(s, 'seki-venom-fang', t.id), hit = unit(out, t.id);
  assert.ok(hit.hp < t.hp); assert.equal(hit.conditions.poison.remaining, 3); assert.equal(hit.conditions.poison.tier, 1);
  assert.equal(hit.conditions.poison.tickDamage, 3); assert.equal(unit(out, a.id).cooldowns['seki-venom-fang'], 1);
  assert.equal(unit(out, a.id).chakra, a.chakra); assertOneTurn(s, out);
});
test('Back Coiling Advance reaches only Mid, with no illegal strike or recovery charge', () => {
  let s = called('SUM-008'); const a = summon(s);
  s = patch(s, a.id, { formationBand: 'Back' });
  const p = timeline.getActionPreview(s, a.id, 'seki-coiling-advance', a.id);
  assert.match(p.supportLabel, /movement only/); assert.equal(p.minDamage, 0);
  const out = act(s, 'seki-coiling-advance', a.id);
  assert.equal(unit(out, a.id).formationBand, 'Mid'); assert.equal(unit(out, a.id).chakra, a.chakra - 2);
  assert.equal(unit(out, a.id).cooldowns['seki-coiling-advance'], 1);
  for (const t of s.combatants.filter(x => x.side === 'enemy')) assert.equal(unit(out, t.id).hp, t.hp);
  assertOneTurn(s, out);
});
test('Mid Coiling Advance previews and resolves the same legal strike with one payment and one finish', () => {
  const s = called('SUM-008'), a = summon(s);
  const p = timeline.getActionPreview(s, a.id, 'seki-coiling-advance', a.id);
  assert.ok(p.followUpTargetId); assert.ok(p.maxDamage > 0);
  const out = act(s, 'seki-coiling-advance', a.id);
  assert.equal(unit(out, a.id).formationBand, 'Front'); assert.equal(unit(out, a.id).chakra, a.chakra - 2);
  assert.ok(unit(out, p.followUpTargetId).hp < unit(s, p.followUpTargetId).hp);
  assert.equal(out.lastSummonControl.followUpTargetId, p.followUpTargetId);
  assert.ok(!unit(out, a.id).actions.some(x => x.id === 'seki-coiling-advance-hit'));
  assertOneTurn(s, out);
});
test('a missed Coiling Advance still pays only two Chakra and completes one action', () => {
  const s = called('SUM-008'), a = summon(s), p = timeline.getActionPreview(s, a.id, 'seki-coiling-advance', a.id);
  const out = act(s, 'seki-coiling-advance', a.id, 0.99999);
  assert.equal(unit(out, a.id).chakra, a.chakra - 2); assert.equal(unit(out, p.followUpTargetId).hp, unit(s, p.followUpTargetId).hp);
  assertOneTurn(s, out);
});
test('Coiling Advance does not bypass an Academy Clone', () => {
  let s = called('SUM-008'); const a = summon(s), t = enemy(s);
  s = patch(s, t.id, prepareClone(t));
  const out = act(s, 'seki-coiling-advance', a.id);
  assert.equal(unit(out, t.id).hp, t.hp); assert.equal(unit(out, a.id).chakra, a.chakra - 2);
  assertOneTurn(s, out);
});
test('Coiling Advance respects Guard through the unchanged ordinary resolver', () => {
  const s = called('SUM-008'), a = summon(s), t = enemy(s);
  const guarded = patch(s, t.id, { guarding: true, guardSource: 'guard' });
  const normal = act(s, 'seki-coiling-advance', a.id, 0.1), reduced = act(guarded, 'seki-coiling-advance', a.id, 0.1);
  assert.ok(t.hp - unit(reduced, t.id).hp < t.hp - unit(normal, t.id).hp);
});
for (const [name, data, extra] of [
  ['Bind', { conditions: { bind: { remaining: 1 } } }, {}],
  ['movement cap', { formationShiftBandsThisTurn: 2 }, {}],
  ['boundary', {}, { formationBlockedBoundaries: [{ side: 'ally', from: 'Mid', to: 'Front' }] }]
]) test(`Coiling Advance rejects ${name} before payment or finish`, () => {
  let s = called('SUM-008'); const a = summon(s); s = { ...patch(s, a.id, data), ...extra };
  assert.equal(timeline.getActionPreview(s, a.id, 'seki-coiling-advance', a.id), null);
  assert.strictEqual(timeline.playerAct(s, 'seki-coiling-advance', a.id), s);
});
test('legacy placeholder metadata upgrades without resetting saved resources or counters', () => {
  let s = called('SUM-008'); const a = summon(s), hold = a.actions.find(x => x.id === 'summon-hold');
  s = patch(s, a.id, { actions: [hold], summonKitVersion: undefined, hp: 27, chakra: 7, conditionTurn: 4,
    cooldowns: { retained: 2 }, summonPerTurnFlags: { oldFlag: true } });
  const upgraded = upgradeCState(JSON.parse(JSON.stringify(s))), b = summon(upgraded);
  assert.equal(b.hp, 27); assert.equal(b.chakra, 7); assert.equal(b.conditionTurn, 4);
  assert.deepEqual(b.cooldowns, { retained: 2 }); assert.deepEqual(b.summonPerTurnFlags, { oldFlag: true });
  assert.deepEqual(upgraded.gauge, s.gauge);
  const out = act(s, 'seki-coiling-advance', a.id); assert.equal(summon(out).chakra, 5);
  assert.ok(summon(out).actions.some(x => x.id === 'seki-venom-fang'));
});
test('a live paid advance survives dismiss, JSON reload and later full-cost recall', () => {
  let s = called('SUM-008'); const a = summon(s); s = act(s, 'seki-coiling-advance', a.id);
  const before = summon(s), ownerBefore = unit(s, 'player-jonin').chakra;
  const dismissed = dismissSummonFromBattle(s, { ownerTurnToken: 'v80:1' }); assert.equal(dismissed.ok, true);
  const recalled = callSummonIntoBattle(JSON.parse(JSON.stringify(dismissed.state)), 'SUM-008', { ownerTurnToken: 'v80:2' });
  assert.equal(recalled.ok, true); const after = summon(recalled.state);
  assert.equal(after.hp, before.hp); assert.equal(after.chakra, before.chakra);
  assert.deepEqual(after.cooldowns, before.cooldowns); assert.deepEqual(after.summonPerTurnFlags, before.summonPerTurnFlags);
  assert.equal(after.conditionTurn, before.conditionTurn); assert.equal(after.formationBand, before.formationBand);
  assert.equal(unit(recalled.state, 'player-jonin').chakra, ownerBefore - 10);
});
test('ordinary non-C previews delegate unchanged to the original resolver', () => {
  const s = called('SUM-001'), a = summon(s), t = enemy(s);
  assert.deepEqual(base.getActionPreview(s, a.id, 'mito-tongue-snap', t.id), coreBase.getActionPreview(s, a.id, 'mito-tongue-snap', t.id));
});

