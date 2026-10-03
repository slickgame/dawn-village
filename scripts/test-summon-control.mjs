import test from 'node:test';
import assert from 'node:assert/strict';
import { C_RANK_CONTROL_RULES as RULES, previewSummonControl as preview, resolveSummonControl as resolve } from '../src/summonControl.js';

const clone = value => structuredClone(value);
function fixture(id = 'SUM-002') {
  return { combatants: [
    { id: 'summon', summonId: id, kind: 'summon', name: 'Test Summon', side: 'ally', hp: 60, maxHp: 70, chakra: 18, maxChakra: 18, formationBand: 'Front', conditionTurn: 0, cooldowns: {}, conditions: {}, summonPerTurnFlags: { sentinel: true } },
    { id: 'ally', side: 'ally', hp: 30, maxHp: 88, chakra: 12, formationBand: 'Front', conditions: {} },
    { id: 'front', side: 'enemy', hp: 50, chakra: 15, formationBand: 'Front', conditions: {} },
    { id: 'back', side: 'enemy', hp: 50, chakra: 15, formationBand: 'Back', conditions: {} }
  ], gauge: { clock: 5, readyAt: { summon: 5, ally: 7, front: 8, back: 9 }, turns: {} }, order: ['summon', 'ally', 'front', 'back'], turnIndex: 0, winner: null, inventory: { kunai: 3 }, log: [] };
}
const actor = (s, id = 'summon') => s.combatants.find(a => a.id === id);
const context = (patch = {}) => ({ activeActorId: 'summon', mainActionEligible: true, deliverySucceeded: true, applicationChance: 75, applicationRoll: 0, bindStrength: 40, targetMeterSpeed: 20, ...patch });
const pull = (s, target = 'back', patch = {}) => resolve(s, 'summon', 'gamae-tongue-pull', target, context(patch));
const coil = (s, target = 'front', patch = {}) => resolve(s, 'summon', 'seki-constricting-coil', target, context(patch));
const advance = s => resolve(s, 'summon', 'seki-coiling-advance', null, context());

// These are deterministic mechanics/adapter-contract tests, not Monte Carlo
// balance results and not claims that production actor kits are migrated.
test('approved control costs, base applications and shared cooldowns are exact', () => {
  assert.equal(RULES['gamae-tongue-pull'].cost, 2);
  assert.equal(RULES['gamae-tongue-pull'].baseApplication, 75);
  assert.equal(RULES['gamae-rescue-tongue'].cost, 0);
  assert.equal(RULES['gamae-tongue-pull'].cooldownKey, RULES['gamae-rescue-tongue'].cooldownKey);
  assert.equal(RULES['gamae-tongue-snare'].baseApplication, 70);
  assert.equal(RULES['gamae-tongue-snare'].cost, 4);
  assert.equal(RULES['seki-constricting-coil'].baseApplication, 80);
  assert.equal(RULES['seki-coiling-advance'].strikePower, 6);
  assert.equal(RULES['seki-coiling-advance'].strikeAccuracy, 84);
});
test('preview is immutable and does not mislabel base application as final chance', () => {
  const s = fixture(), old = clone(s), p = preview(s, 'summon', 'gamae-tongue-pull', 'back');
  assert.equal(p.legal, true); assert.equal(p.baseApplication, 75);
  assert.equal(p.requiresResolvedContest, true); assert.equal(p.hitChance, undefined);
  assert.deepEqual(s, old);
});
test('Pull moves one enemy band and preserves its pending recovery and turn budget', () => {
  const s = fixture(); actor(s, 'back').pendingFormationRecovery = 10;
  actor(s, 'back').formationShiftBandsThisTurn = 2;
  const old = clone(s), out = pull(s);
  assert.equal(out.ok, true); assert.deepEqual(s, old);
  assert.equal(actor(out.state, 'back').formationBand, 'Mid');
  assert.equal(actor(out.state, 'back').pendingFormationRecovery, 10);
  assert.equal(actor(out.state, 'back').formationShiftBandsThisTurn, 2);
  assert.equal(actor(out.state).chakra, 16);
  assert.deepEqual(out.state.gauge, s.gauge);
  assert.deepEqual(out.state.inventory, s.inventory);
});
test('Pull can move a Bound target without curing its Bind', () => {
  const s = fixture(); actor(s, 'back').conditions.bind = { remaining: 1, strength: 50, source: 'physical' };
  const out = pull(s); assert.equal(actor(out.state, 'back').formationBand, 'Mid');
  assert.deepEqual(actor(out.state, 'back').conditions.bind, actor(s, 'back').conditions.bind);
});
test('successful Pull at Front applies exactly Delay 10 in production gauge units', () => {
  const s = fixture(), out = pull(s, 'front');
  assert.equal(out.delayPoints, 10); assert.equal(out.movement, null);
  assert.equal(out.state.gauge.readyAt.front, 8.5); assert.equal(out.state.gauge.clock, 5);
  assert.equal(actor(out.state, 'front').hp, 50);
});
test('Anchored negates one actual hostile shift and leaves the Delay fallback', () => {
  const s = fixture(); actor(s, 'back').conditions.anchored = { remaining: 2 };
  const out = pull(s); assert.equal(out.anchorConsumed, true);
  assert.equal(actor(out.state, 'back').formationBand, 'Back');
  assert.equal(actor(out.state, 'back').conditions.anchored, undefined);
  assert.equal(out.state.gauge.readyAt.back, 9.5);
});
test('an already-front target does not spend Anchored when no shift could occur', () => {
  const s = fixture(); actor(s, 'front').conditions.anchored = { remaining: 2 };
  const out = pull(s, 'front'); assert.equal(out.anchorConsumed, false);
  assert.deepEqual(actor(out.state, 'front').conditions.anchored, { remaining: 2 });
  assert.equal(out.delayPoints, 10);
});
test('a resisted application pays cost but neither shifts nor delays nor spends Anchored', () => {
  const s = fixture(); actor(s, 'back').conditions.anchored = { remaining: 2 };
  const out = pull(s, 'back', { applicationChance: 0 });
  assert.equal(out.applicationSucceeded, false); assert.equal(actor(out.state).chakra, 16);
  assert.equal(out.delayPoints, 0); assert.deepEqual(actor(out.state, 'back'), actor(s, 'back'));
});
test('failed delivery is not bypassed by a 100% application result', () => {
  const s = fixture(), out = pull(s, 'back', { deliverySucceeded: false, applicationChance: 100 });
  assert.equal(out.applicationSucceeded, false); assert.equal(out.delayPoints, 0);
  assert.deepEqual(actor(out.state, 'back'), actor(s, 'back'));
  assert.equal(actor(out.state).chakra, 16);
});
test('hostile boundary blocks use fallback without consuming an unused anchor', () => {
  const s = fixture(); s.formationBlockedBoundaries = [{ side: 'enemy', from: 'Mid', to: 'Back' }];
  actor(s, 'back').conditions.anchored = { remaining: 2 };
  const out = pull(s); assert.equal(out.delayPoints, 10); assert.equal(out.anchorConsumed, false);
  assert.equal(actor(out.state, 'back').formationBand, 'Back');
});
test('explicit forced-movement immunity leaves authored Delay legal', () => {
  const s = fixture(); actor(s, 'back').forcedMovementImmune = true;
  const out = pull(s); assert.equal(out.delayPoints, 10); assert.equal(out.movement, null);
});
test('Rescue Tongue shifts a willing ally once without changing its gauge or shift count', () => {
  const s = fixture(); actor(s, 'ally').pendingFormationRecovery = 20;
  const out = resolve(s, 'summon', 'gamae-rescue-tongue', 'ally', context());
  assert.equal(out.ok, true); assert.equal(actor(out.state, 'ally').formationBand, 'Mid');
  assert.equal(actor(out.state).chakra, 18); assert.equal(out.mainActionReserved, true);
  assert.equal(actor(out.state).cooldowns['gamae-tongue-reposition'], 2);
  assert.deepEqual(out.state.gauge, s.gauge);
  assert.equal(actor(out.state, 'ally').pendingFormationRecovery, 20);
});
for (const [name, mutate] of [
  ['unwilling', s => { actor(s, 'ally').willingToMove = false; }],
  ['incapacitated', s => { actor(s, 'ally').hp = 0; }],
  ['already in Back', s => { actor(s, 'ally').formationBand = 'Back'; }],
  ['Bound', s => { actor(s, 'ally').conditions.bind = { remaining: 1 }; }],
  ['blocked boundary', s => { s.formationBlockedBoundaries = [{ side: 'ally', from: 'Mid', to: 'Front' }]; }]
]) test(`rescue rejects ${name} recipient/path without payment`, () => {
  const s = fixture(); mutate(s); const out = resolve(s, 'summon', 'gamae-rescue-tongue', 'ally', context());
  assert.equal(out.ok, false); assert.equal(out.state, s);
});
test('Pull and Rescue share an actual cooldown, including after reload', () => {
  const s = clone(pull(fixture()).state);
  const out = resolve(s, 'summon', 'gamae-rescue-tongue', 'ally', context());
  assert.equal(out.ok, false); assert.equal(out.state, s);
});
test('one committed main action cannot be replayed as a different control move', () => {
  const s = clone(pull(fixture()).state);
  const out = resolve(s, 'summon', 'gamae-tongue-snare', 'front', context());
  assert.equal(out.ok, false); assert.match(out.reason, /already committed/);
});
test('a later completed own turn admits another independently eligible technique', () => {
  const s = clone(pull(fixture()).state); actor(s).conditionTurn++;
  const out = resolve(s, 'summon', 'gamae-tongue-snare', 'front', context());
  assert.equal(out.ok, true); assert.equal(actor(out.state, 'front').conditions.bind.remaining, 1);
});
test('Snare applies one-turn Bind without altering target HP, action meter or other statuses', () => {
  const s = fixture(); actor(s, 'back').conditions.poison = { remaining: 3, tickDamage: 3 };
  const out = resolve(s, 'summon', 'gamae-tongue-snare', 'back', context());
  assert.equal(actor(out.state, 'back').conditions.bind.remaining, 1);
  assert.equal(actor(out.state, 'back').hp, 50);
  assert.deepEqual(out.state.gauge, s.gauge);
  assert.deepEqual(actor(out.state, 'back').conditions.poison, actor(s, 'back').conditions.poison);
  assert.equal(actor(out.state).chakra, 14); assert.equal(actor(out.state).cooldowns['gamae-tongue-snare'], 3);
});
test('stronger/longer existing Bind is not overwritten by weaker control', () => {
  const s = fixture(); actor(s, 'back').conditions.bind = { remaining: 2, strength: 80, source: 'physical', revision: 1 };
  const out = resolve(s, 'summon', 'gamae-tongue-snare', 'back', context({ bindStrength: 40 }));
  assert.deepEqual(actor(out.state, 'back').conditions.bind, actor(s, 'back').conditions.bind);
});
test('Poison gives Seki exactly +10 authored application points, not damage or duration', () => {
  const s = fixture('SUM-008');
  assert.equal(preview(s, 'summon', 'seki-constricting-coil', 'front').baseApplication, 80);
  actor(s, 'front').conditions.poison = { remaining: 3 };
  const p = preview(s, 'summon', 'seki-constricting-coil', 'front');
  assert.equal(p.baseApplication, 90); assert.equal(p.damage, 0);
  const out = coil(s); assert.equal(actor(out.state, 'front').conditions.bind.remaining, 1);
});
test('Seki Contact restraint does not target a screened backline', () => {
  const s = fixture('SUM-008'); assert.equal(coil(s, 'back').ok, false);
  actor(s, 'front').hp = 0; assert.equal(coil(s, 'back').ok, true);
});
test('Seki Contact restraint requires the normal Front auto-advance adapter first', () => {
  const s = fixture('SUM-008'); actor(s).formationBand = 'Mid';
  assert.equal(coil(s).ok, false);
});
test('Back Coiling Advance moves only to Mid and grants no illegal Contact strike', () => {
  const s = fixture('SUM-008'); actor(s).formationBand = 'Back';
  const out = advance(s); assert.equal(actor(out.state).formationBand, 'Mid');
  assert.equal(out.followUp, null); assert.equal(out.paidChakra, 2);
  assert.equal(actor(out.state).pendingFormationRecovery, undefined);
  assert.equal(actor(out.state).formationShiftBandsThisTurn, 1);
});
test('Mid Coiling Advance returns a same-action legal strike continuation, not damage or a free turn', () => {
  const s = fixture('SUM-008'); actor(s).formationBand = 'Mid';
  const out = advance(s); assert.equal(actor(out.state).formationBand, 'Front');
  assert.deepEqual(out.followUp.legalTargetIds, ['front']);
  assert.equal(out.followUp.power, 6); assert.equal(out.followUp.accuracyBase, 84);
  assert.equal(out.followUp.additionalMainActions, 0); assert.equal(out.followUp.additionalChakra, 0);
  assert.equal(out.followUp.requiresOrdinaryHitResolution, true);
  assert.equal(actor(out.state, 'front').hp, 50); assert.deepEqual(out.state.gauge, s.gauge);
});
test('Coiling Advance already in Front does not consume another movement band', () => {
  const s = fixture('SUM-008'), out = advance(s);
  assert.equal(out.movement, null); assert.deepEqual(out.followUp.legalTargetIds, ['front']);
});
for (const [name, mutate] of [
  ['Bind', s => { actor(s).conditions.bind = { remaining: 1 }; }],
  ['boundary', s => { s.formationBlockedBoundaries = [{ side: 'ally', from: 'Front', to: 'Mid' }]; }],
  ['turn movement cap', s => { actor(s).formationShiftBandsThisTurn = 2; }]
]) test(`Coiling Advance respects ${name}`, () => {
  const s = fixture('SUM-008'); actor(s).formationBand = 'Mid'; mutate(s);
  assert.equal(advance(s).ok, false);
});
test('full snapshots preserve payment, cooldowns, control commitment and statuses on JSON reload', () => {
  const out = resolve(fixture(), 'summon', 'gamae-tongue-snare', 'back', context());
  assert.deepEqual(JSON.parse(JSON.stringify(out.state)), out.state);
  assert.equal(actor(out.state).summonPerTurnFlags.sentinel, true);
});
test('mirror player/NPC control resolution is side-symmetric', () => {
  const a = fixture(), b = clone(a); for (const x of b.combatants) x.side = x.side === 'ally' ? 'enemy' : 'ally';
  const x = pull(a), y = pull(b);
  assert.equal(x.paidChakra, y.paidChakra); assert.deepEqual(x.movement, y.movement);
  for (const target of y.state.combatants) target.side = target.side === 'ally' ? 'enemy' : 'ally';
  assert.deepEqual(x.state, y.state);
});
for (const [name, mutate] of [
  ['wrong summon', s => { actor(s).summonId = 'SUM-001'; }],
  ['insufficient Chakra', s => { actor(s).chakra = 1; }],
  ['enemy hidden', s => { actor(s, 'back').hidden = true; }],
  ['untargetable', s => { actor(s, 'back').targetable = false; }],
  ['sleeping caster', s => { actor(s).conditions.sleep = { remaining: 1 }; }],
  ['ended encounter', s => { s.winner = 'ally'; }],
  ['neutral target', s => { actor(s, 'back').side = 'neutral'; }]
]) test(`illegal ${name} does not modify state`, () => {
  const s = fixture(); mutate(s); const old = clone(s), out = pull(s);
  assert.equal(out.ok, false); assert.equal(out.state, s); assert.deepEqual(s, old);
});
test('no caller can omit active-action authorization or resolved delivery', () => {
  const s = fixture();
  assert.equal(pull(s, 'back', { activeActorId: 'ally' }).ok, false);
  assert.equal(pull(s, 'back', { mainActionEligible: false }).ok, false);
  assert.equal(pull(s, 'back', { deliverySucceeded: undefined }).ok, false);
});
test('invalid adapter numbers fail before mutating any resource', () => {
  const s = fixture(), old = clone(s);
  for (const patch of [{ applicationChance: NaN }, { applicationChance: 101 }, { applicationRoll: 1 }, { applicationRoll: -.1 }]) assert.throws(() => pull(s, 'back', patch), RangeError);
  assert.equal(pull(s, 'back', { targetMeterSpeed: 0 }).ok, false);
  assert.throws(() => resolve(s, 'summon', 'gamae-tongue-snare', 'front', context({ bindStrength: NaN })), RangeError);
  assert.deepEqual(s, old);
});
test('100% resolved application succeeds and exact probability boundary fails', () => {
  assert.equal(pull(fixture(), 'back', { applicationChance: 100, applicationRoll: .999 }).applicationSucceeded, true);
  assert.equal(pull(fixture(), 'back', { applicationChance: 75, applicationRoll: .75 }).applicationSucceeded, false);
});
