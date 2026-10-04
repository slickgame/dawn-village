import test from 'node:test';
import assert from 'node:assert/strict';
import * as timeline from '../src/combatTimeline.js';
import { resolveAuthoredSummonControl } from '../src/summonHostileCommands.js';
import { applyCondition, meterSpeed, orderGauge } from '../src/combatConditions.js';
import { formationPlanForAction } from '../src/formation.js';
import { beginSummonEncounter, createSummonMissionState, summonActorId, syncSummonStateFromBattle } from '../src/summoning.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { saveCombatCheckpoint, loadCombatCheckpoint } from '../src/combatCheckpoint.js';

// Explicit test adapters still exercise the bridge independently of v83's
// approved default profile. These values are not production balance constants.
const profile = (chance = 100, extra = {}) => ({ profileId: 'TEST-ONLY-v81',
  resolveContest: () => ({ applicationChance: chance, bindStrength: 40 }), roll: () => 0, ...extra });
const get = (s, id) => s.combatants.find(a => a.id === id);
function fixture(id = 'SUM-002') {
  const seed = 'hostile-controls-v81-' + id;
  const run = ensureIntegratedRun({ seed, day: 1, jonin: { name: 'Sensei', primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Summoning', affinity: 'Wind', knownTechniques: ['Guard'], summoning: { knownSummonIds: [id] } }, squad: generateSquad(seed) });
  let state = timeline.createCombat(run);
  state = { ...state, summonState: beginSummonEncounter(createSummonMissionState([id]), [id]) };
  let readyAt = Object.fromEntries(state.combatants.map((a, i) => [a.id, a.id === 'player-jonin' ? 0 : 1000 + i]));
  state = orderGauge({ ...state, gauge: { ...state.gauge, clock: 0, readyAt } });
  state = timeline.playerCallSummon(state, id);
  state.combatants = state.combatants.map(a => ({ ...a, formationBand: a.summonId ? 'Mid' : 'Front' }));
  const actorId = summonActorId(id), targetId = state.combatants.find(a => a.side === 'enemy').id;
  readyAt = Object.fromEntries(state.combatants.map((a, i) => [a.id, a.id === actorId ? 0 : 1000 + i]));
  state = orderGauge({ ...state, gauge: { ...state.gauge, clock: 0, readyAt } });
  return { state, actorId, targetId, run };
}
const preview = (f, id, adapters) => timeline.previewAuthoredSummonControl(f.state, f.actorId, id, f.targetId, adapters);
const act = (f, id, adapters) => timeline.playerActAuthoredSummonControl(f.state, id, f.targetId, adapters);

test('approved normal controls are available while the explicit test entry still requires its resolver', () => {
  for (const [summon, id] of [['SUM-002', 'gamae-tongue-pull'], ['SUM-002', 'gamae-tongue-snare'], ['SUM-008', 'seki-constricting-coil']]) {
    const f = fixture(summon);
    assert.equal(timeline.getAvailableActions(get(f.state, f.actorId), f.state).find(a => a.id === id).disabled, false);
    assert.ok(timeline.getActionPreview(f.state, f.actorId, id, f.targetId));
    assert.equal(preview(f, id).legal, false);
    assert.strictEqual(act(f, id), f.state);
  }
});
test('authored preview is immutable, zero damage and separates base from resolved application', () => {
  const f = fixture(), before = JSON.stringify(f.state);
  const p = preview(f, 'gamae-tongue-snare', profile(63, { resolveContest: data => {
    data.state.combatants[0].hp = 0; return { applicationChance: 63, bindStrength: 41 };
  } }));
  assert.equal(p.legal, true); assert.equal(p.baseApplication, 70); assert.equal(p.applicationChance, 63);
  assert.equal(p.minDamage, 0); assert.equal(p.maxDamage, 0); assert.equal(JSON.stringify(f.state), before);
});
for (const [name, adapters] of [
  ['missing profile ID', { resolveContest: () => ({ applicationChance: 70, bindStrength: 40 }) }],
  ['NaN chance', profile(NaN)], ['negative chance', profile(-1)], ['chance above 100', profile(101)],
  ['missing strength', profile(70, { resolveContest: () => ({ applicationChance: 70 }) })],
  ['infinite strength', profile(70, { resolveContest: () => ({ applicationChance: 70, bindStrength: Infinity }) })]
]) test(`invalid ${name} rejects before any resource, movement or timeline mutation`, () => {
  const f = fixture('SUM-008'), before = JSON.stringify(f.state);
  assert.strictEqual(act(f, 'seki-constricting-coil', adapters), f.state);
  assert.equal(JSON.stringify(f.state), before);
});
test('Pull shifts a Back target exactly one band with no damage or target recovery cost', () => {
  const f = fixture(), t = get(f.state, f.targetId); t.formationBand = 'Back';
  t.pendingFormationRecovery = 10; t.formationShiftBandsThisTurn = 1;
  const out = act(f, 'gamae-tongue-pull', profile());
  assert.equal(get(out, t.id).formationBand, 'Mid'); assert.equal(get(out, t.id).hp, t.hp);
  assert.equal(get(out, t.id).pendingFormationRecovery, 10); assert.equal(get(out, t.id).formationShiftBandsThisTurn, 1);
  assert.equal(get(out, f.actorId).chakra, get(f.state, f.actorId).chakra - 2);
  assert.equal(get(out, f.actorId).cooldowns['gamae-tongue-reposition'], 1);
});
test('Pull at Front applies immediate Delay 10 without moving the target', () => {
  const f = fixture(), t = get(f.state, f.targetId), at = f.state.gauge.readyAt[t.id];
  const out = act(f, 'gamae-tongue-pull', profile());
  assert.equal(get(out, t.id).formationBand, 'Front');
  assert.ok(Math.abs(out.gauge.readyAt[t.id] - at - 10 / meterSpeed(t)) < 1e-9);
  assert.equal(out.lastSummonControl.delayPoints, 10);
});
test('Anchored spends one actual attempted shift and retains the authored Delay fallback', () => {
  const f = fixture(), t = get(f.state, f.targetId); t.formationBand = 'Mid'; t.conditions = { anchored: { remaining: 2 } };
  const out = act(f, 'gamae-tongue-pull', profile());
  assert.equal(get(out, t.id).formationBand, 'Mid'); assert.equal(get(out, t.id).conditions.anchored, undefined);
  assert.equal(out.lastSummonControl.anchorConsumed, true); assert.equal(out.lastSummonControl.delayPoints, 10);
});
test('a resisted Pull spends the attempt but not Anchored, target meter, HP or position', () => {
  const f = fixture(), t = get(f.state, f.targetId); t.formationBand = 'Mid'; t.conditions = { anchored: { remaining: 2 } };
  const out = act(f, 'gamae-tongue-pull', profile(0));
  assert.equal(get(out, t.id).formationBand, 'Mid'); assert.deepEqual(get(out, t.id).conditions, t.conditions);
  assert.equal(out.gauge.readyAt[t.id], f.state.gauge.readyAt[t.id]); assert.equal(get(out, t.id).hp, t.hp);
  assert.equal(out.lastSummonControl.applicationSucceeded, false);
});
test('Snare records independent Bind strength and never consumes damage-only defenses', () => {
  const f = fixture(), t = get(f.state, f.targetId); t.formationBand = 'Back'; t.guarding = true;
  t.substitutionPrepared = { mode: 'next', expiresAt: 99 };
  const out = act(f, 'gamae-tongue-snare', profile(70));
  assert.equal(get(out, t.id).conditions.bind.strength, 40); assert.equal(get(out, t.id).conditions.bind.remaining, 1);
  assert.equal(get(out, t.id).hp, t.hp); assert.equal(get(out, t.id).guarding, true);
  assert.deepEqual(get(out, t.id).substitutionPrepared, t.substitutionPrepared);
  assert.equal(formationPlanForAction(out, get(out, t.id), { targetType: 'enemy', tags: ['Contact'] }, get(out, f.actorId)).legal, false);
  assert.equal(formationPlanForAction(out, get(out, t.id), { targetType: 'enemy', tags: ['Ranged'] }, get(out, f.actorId)).legal, true);
});
test('Clone diverts control once, without another application roll or false Bind', () => {
  const f = fixture(), t = get(f.state, f.targetId); t.cloneDecoy = { expiresAt: 99 }; let rolls = 0;
  const out = act(f, 'gamae-tongue-snare', profile(100, { roll: () => { rolls++; return 0; } }));
  assert.equal(rolls, 1); assert.equal(get(out, t.id).cloneDecoy, null); assert.equal(get(out, t.id).conditions?.bind, undefined);
  assert.equal(out.lastSummonControl.cloneDiverted, true); assert.equal(out.lastSummonControl.paidChakra, 4);
});
test('Seki pays the normal advance recovery exactly once before Contact control', () => {
  const f = fixture('SUM-008'), a = get(f.state, f.actorId), start = a.conditionTurn;
  const out = act(f, 'seki-constricting-coil', profile());
  assert.equal(get(out, a.id).formationBand, 'Front'); assert.equal(get(out, a.id).chakra, a.chakra - 3);
  assert.equal(get(out, a.id).conditionTurn, start + 1); assert.equal(get(out, a.id).cooldowns['seki-constricting-coil'], 2);
  assert.ok(Math.abs(out.gauge.readyAt[a.id] - 110 / meterSpeed(a)) < 1e-9);
});
for (const name of ['screened target', 'bound caster', 'boundary']) test(`Seki rejects ${name} without a paid attempt`, () => {
  const f = fixture('SUM-008');
  if (name === 'screened target') get(f.state, f.targetId).formationBand = 'Back';
  if (name === 'bound caster') get(f.state, f.actorId).conditions = { bind: { remaining: 1 } };
  if (name === 'boundary') f.state.formationBlockedBoundaries = [{ side: 'ally', from: 'Mid', to: 'Front' }];
  assert.strictEqual(act(f, 'seki-constricting-coil', profile()), f.state);
});
test('Poison changes the authored base by exactly ten points on the actual recipient', () => {
  const f = fixture('SUM-008'); get(f.state, f.targetId).conditions = { poison: { remaining: 3 } };
  let base;
  const p = preview(f, 'seki-constricting-coil', profile(100, { resolveContest: d => {
    base = d.baseApplication; return { applicationChance: 77, bindStrength: 40 };
  } }));
  assert.equal(base, 90); assert.equal(p.applicationChance, 77);
});
test('explicit Protect routing recalculates the contest against the receiver and consumes once', () => {
  const f = fixture('SUM-008'), t = get(f.state, f.targetId), protector = f.state.combatants.find(a => a.side === 'enemy' && a.id !== t.id);
  t.conditions = { protect: { remaining: 1, protectorId: protector.id } }; protector.conditions = { poison: { remaining: 3 } };
  let seen;
  const adapters = profile(100, { routeInterception: () => ({ targetId: protector.id, consumeProtectFromIds: [t.id] }),
    resolveContest: d => { seen = [d.target.id, d.baseApplication]; return { applicationChance: 100, bindStrength: 40 }; } });
  assert.equal(preview(f, 'seki-constricting-coil', adapters).resolvedTargetId, protector.id);
  const out = act(f, 'seki-constricting-coil', adapters);
  assert.deepEqual(seen, [protector.id, 90]); assert.equal(get(out, t.id).conditions.protect, undefined);
  assert.equal(get(out, t.id).conditions.bind, undefined); assert.equal(get(out, protector.id).conditions.bind.remaining, 1);
});
test('Protect without an authored router and barrier without a delivery rule both fail closed', () => {
  for (const defense of ['protect', 'barrier']) {
    const f = fixture(); get(f.state, f.targetId).conditions = { [defense]: { remaining: 1 } };
    assert.strictEqual(act(f, 'gamae-tongue-snare', profile()), f.state);
  }
});
test('authored blocked delivery pays once without touching a Clone or applying Bind', () => {
  const f = fixture(), t = get(f.state, f.targetId); t.barrier = { integrity: 18 }; t.cloneDecoy = { expiresAt: 99 };
  const out = act(f, 'gamae-tongue-snare', profile(100, { blocksDelivery: () => true }));
  assert.deepEqual(get(out, t.id).cloneDecoy, t.cloneDecoy); assert.deepEqual(get(out, t.id).barrier, t.barrier);
  assert.equal(get(out, t.id).conditions?.bind, undefined); assert.equal(out.lastSummonControl.deliverySucceeded, false);
  assert.equal(out.lastSummonControl.paidChakra, 4);
});
test('disguise redirection is resolved before the independent contest and Bind', () => {
  const f = fixture(), t = get(f.state, f.targetId), disguised = f.state.combatants.find(a => a.side === 'enemy' && a.id !== t.id);
  disguised.disguise = { mode: 'ally', modelId: t.id, observerId: f.actorId, fooled: true, expiresAt: 99 };
  const out = act(f, 'gamae-tongue-snare', profile());
  assert.equal(out.lastSummonControl.resolvedTargetId, disguised.id); assert.equal(get(out, t.id).conditions?.bind, undefined);
  assert.equal(get(out, disguised.id).conditions.bind.remaining, 1); assert.equal(get(out, disguised.id).disguise, null);
});
test('hostile control ticks caster DoT, pending casts and the main turn exactly once', () => {
  const f = fixture(), a = get(f.state, f.actorId), other = f.state.combatants.find(x => x.side === 'ally' && x.id !== a.id);
  Object.assign(a, applyCondition(a, 'poison', 'physical', { turns: 3, tickDamage: 3 }));
  other.casting = { actionId: 'unused-yet', remainingSteps: 3, totalSteps: 3 };
  const out = act(f, 'gamae-tongue-snare', profile());
  assert.equal(get(out, a.id).hp, a.hp - 3); assert.equal(get(out, a.id).conditions.poison.remaining, 2);
  assert.equal(get(out, other.id).casting.remainingSteps, 2);
  assert.equal(out.gauge.turns[a.id], Number(f.state.gauge.turns?.[a.id] || 0) + 1);
});
test('real checkpoint preserves authored-result metadata, resources, Bind and timeline without callbacks', () => {
  const f = fixture(), out = act(f, 'gamae-tongue-snare', profile());
  out.summonState = syncSummonStateFromBattle(out);
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'), map = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) } });
  try {
    assert.equal(saveCombatCheckpoint(f.run, { battle: out }), true);
    const loaded = loadCombatCheckpoint(f.run); assert.deepEqual(loaded.battle, JSON.parse(JSON.stringify(out)));
    assert.equal(loaded.battle.lastSummonControl.profileId, 'TEST-ONLY-v81');
    assert.equal(JSON.stringify(loaded).includes('resolveContest'), false);
    assert.equal(timeline.getAvailableActions(get(loaded.battle, f.actorId), loaded.battle).find(a => a.id === 'gamae-tongue-snare').disabled, true);
  } finally { if (previous) Object.defineProperty(globalThis, 'localStorage', previous); else delete globalThis.localStorage; }
});
test('pure resolution is side symmetric and never substitutes ally data for an NPC recipient', () => {
  const f = fixture(), mirror = structuredClone(f.state);
  mirror.combatants = mirror.combatants.map(a => ({ ...a, side: a.side === 'ally' ? 'enemy' : 'ally' }));
  const out = resolveAuthoredSummonControl(mirror, f.actorId, 'gamae-tongue-snare', f.targetId, profile());
  assert.equal(out.ok, true); assert.equal(get(out.state, f.targetId).conditions.bind.remaining, 1);
  assert.equal(get(out.state, f.actorId).side, 'enemy'); assert.equal(out.paidChakra, 4);
});
test('authored resolution cannot replay an already committed main action', () => {
  const f = fixture(), out = resolveAuthoredSummonControl(f.state, f.actorId, 'gamae-tongue-snare', f.targetId, profile());
  const repeated = resolveAuthoredSummonControl({ ...out.state, turnIndex: 0 }, f.actorId, 'gamae-tongue-pull', f.targetId, profile());
  assert.equal(repeated.ok, false); assert.equal(get(repeated.state, f.actorId).chakra, 14);
});
