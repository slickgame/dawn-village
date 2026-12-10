import test from 'node:test';
import assert from 'node:assert/strict';
import * as timeline from '../src/combatTimeline.js';
import { prepareSubstitution } from '../src/academyDefenses.js';
import { summonActorId, createSummonMissionState, beginSummonEncounter } from '../src/summoning.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { orderGauge } from '../src/combatConditions.js';
import { saveCombatCheckpoint, loadCombatCheckpoint, clearCombatCheckpoint } from '../src/combatCheckpoint.js';

// Exercises the actual timeline and checkpoint APIs; does not simulate browser UI.
function openWindow(s, id, nextAt = 100) {
  const readyAt = {}; let n = nextAt;
  for (const a of s.combatants) readyAt[a.id] = a.id === id ? 0 : n++;
  return orderGauge({ ...s, gauge: { ...s.gauge, clock: 0, readyAt } });
}
function called(id) {
  const run = ensureIntegratedRun({ seed: 'v80-boundaries', day: 1,
    jonin: { name: 'Sensei', primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Summoning', affinity: 'Wind', knownTechniques: ['Guard'], summoning: { knownSummonIds: [id] } },
    squad: generateSquad('v80-boundaries') });
  let s = timeline.createCombat(run);
  s = { ...s, summonState: beginSummonEncounter(createSummonMissionState([id]), [id]) };
  s = timeline.playerCallSummon(openWindow(s, 'player-jonin'), id);
  return { run, state: openWindow(s, summonActorId(id)) };
}
const unit = (s, id) => s.combatants.find(a => a.id === id);
const summon = s => s.combatants.find(a => a.kind === 'summon');
function patch(s, id, changes) { return { ...s, combatants: s.combatants.map(a => a.id === id ? { ...a, ...changes } : a) }; }
function fixedRandom(fn) { const old = Math.random; Math.random = () => 0.1; try { return fn(); } finally { Math.random = old; } }
function memoryStorage(fn) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'), values = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  } });
  try { return fn(); } finally { if (old) Object.defineProperty(globalThis, 'localStorage', old); else delete globalThis.localStorage; }
}

for (const [summonId, actionId] of [
  ['SUM-002', 'gamae-rescue-tongue'], ['SUM-002', 'gamae-tongue-lash'],
  ['SUM-008', 'seki-venom-fang'], ['SUM-008', 'seki-coiling-advance']
]) test(`real checkpoint preserves ${actionId} resources, gauge, cooldowns and next actor`, () => memoryStorage(() => {
  const { run, state: before } = called(summonId), a = summon(before);
  const ally = before.combatants.find(t => t.side === 'ally' && t.kind !== 'summon');
  const enemy = before.combatants.find(t => t.side === 'enemy');
  const targetId = actionId === 'gamae-rescue-tongue' ? ally.id : actionId === 'seki-coiling-advance' ? a.id : enemy.id;
  const battle = fixedRandom(() => timeline.playerAct(before, actionId, targetId));
  assert.equal(unit(battle, a.id).conditionTurn, a.conditionTurn + 1);
  const telemetry = { checkpointTest: actionId, committed: true };
  assert.equal(saveCombatCheckpoint(run, { battle, telemetry }), true);
  const loaded = loadCombatCheckpoint(run);
  assert.deepEqual(loaded.battle, JSON.parse(JSON.stringify(battle)));
  assert.deepEqual(loaded.telemetry, telemetry);
  assert.deepEqual(loaded.battle.gauge, battle.gauge);
  assert.equal(timeline.getCurrentActor(loaded.battle)?.id, timeline.getCurrentActor(battle)?.id);
  assert.equal(loadCombatCheckpoint({ ...run, seed: 'different-campaign' }), null);
  assert.equal(clearCombatCheckpoint(run), true);
}));

test('Coiling Advance respects prepared Substitution, pays once and has no damage rider after escape', () => {
  let { state: s } = called('SUM-008'); const a = summon(s), enemy = s.combatants.find(t => t.side === 'enemy');
  s = patch(s, enemy.id, prepareSubstitution(enemy));
  const out = fixedRandom(() => timeline.playerAct(s, 'seki-coiling-advance', a.id));
  assert.equal(unit(out, enemy.id).hp, enemy.hp);
  assert.equal(unit(out, enemy.id).substitutionPrepared, null);
  assert.equal(unit(out, a.id).chakra, a.chakra - 2);
  assert.equal(unit(out, a.id).conditionTurn, a.conditionTurn + 1);
  assert.equal(out.gauge.turns[a.id], (s.gauge.turns[a.id] || 0) + 1);
});

test('enemy Coiling Advance uses the actual timeline with one payment and one finish', () => {
  let { state: s } = called('SUM-008'); const a = summon(s);
  s = patch(s, a.id, { side: 'enemy', actions: a.actions.filter(row => row.id === 'seki-coiling-advance') });
  s = openWindow(s, a.id, 1);
  const out = fixedRandom(() => timeline.advanceEnemies(s));
  assert.equal(unit(out, a.id).formationBand, 'Front');
  assert.equal(unit(out, a.id).chakra, a.chakra - 2);
  assert.equal(unit(out, a.id).conditionTurn, a.conditionTurn + 1);
  assert.equal(unit(out, a.id).cooldowns['seki-coiling-advance'], 1);
  assert.equal(out.gauge.turns[a.id], (s.gauge.turns[a.id] || 0) + 1);
  assert.ok(s.combatants.some(t => t.side === 'ally' && unit(out, t.id).hp < t.hp));
});

test('enemy Rescue Tongue rescues its own ally instead of moving the opposing target', () => {
  let { state: s } = called('SUM-002'); const a = summon(s), friend = s.combatants.find(t => t.side === 'enemy');
  s = patch(s, a.id, { side: 'enemy', actions: a.actions.filter(row => row.id === 'gamae-rescue-tongue') });
  s = patch(s, friend.id, { formationBand: 'Mid' });
  s = openWindow(s, a.id, 1);
  const out = fixedRandom(() => timeline.advanceEnemies(s));
  assert.equal(unit(out, friend.id).formationBand, 'Back');
  assert.equal(unit(out, a.id).chakra, a.chakra);
  assert.equal(unit(out, a.id).conditionTurn, a.conditionTurn + 1);
  for (const target of s.combatants.filter(t => t.side === 'ally')) {
    assert.equal(unit(out, target.id).formationBand, target.formationBand);
    assert.equal(unit(out, target.id).hp, target.hp);
  }
});
