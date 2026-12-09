import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceEnemies, getItemPreview, playerMoveOnChart, playerUseItem } from '../src/combat.js';
import { orderGauge } from '../src/combatConditions.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { refreshChartedSurvey } from '../src/chartedBattlefield.js';
import { interactChartedObject } from '../src/chartedObjects.js';
import { createChartedMoveDraft, previewChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { getLanternEscort, LANTERN_COURIER_ID, LANTERN_EXIT_ID, lanternCourierProtectionHint, lanternObjectiveEvidence, recordLanternSupplyCommit } from '../src/lanternEscort.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { lanternRunContract } from '../src/missionGeneration.js';
import { buildRoutineEncounterSpec } from '../src/routineEncounter.js';

const leader = 'player-jonin';
const courier = { row: 6, col: 3 };
const besideCourier = { row: 7, col: 3 };
const snare = { row: 8, col: 3 };
const exit = { row: 14, col: 1 };

function fixture(objectiveRewards = true) {
  const seed = 'lantern-campaign-0';
  const run = { seed, day: 1, jonin: finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire', primary: 'Ninjutsu', secondary: 'Taijutsu' }),
    squad: generateSquad(seed) };
  const mission = lanternRunContract(run, { preview: true });
  const authored = buildRoutineEncounterSpec(mission, mission.routineEncounters.plan[0]);
  const spec = { ...authored, lanternEscort: { ...authored.lanternEscort, objectiveRewards } };
  return { run, battle: turn(createMissionCombat(run, spec), leader, besideCourier) };
}

function turn(battle, actorId, point = null) {
  const readyAt = Object.fromEntries(battle.combatants.map((actor, index) =>
    [actor.id, battle.gauge.clock + (actor.id === actorId ? 0 : actor.side === 'ally' ? 0.05 + index * 0.01 : 80 + index)]));
  return refreshChartedSurvey(orderGauge({ ...battle, gauge: { ...battle.gauge, readyAt },
    ...(point ? { chartedBattlefield: { ...battle.chartedBattlefield,
      positions: { ...battle.chartedBattlefield.positions, [actorId]: point } } } : {}) }));
}

function secure(battle) {
  const result = interactChartedObject(battle, leader, courier, LANTERN_COURIER_ID);
  assert.equal(result.ok, true, result.reason);
  return result.state;
}

function extract(battle) {
  const result = interactChartedObject(turn(battle, leader, exit), leader, exit, LANTERN_EXIT_ID);
  assert.equal(result.ok, true, result.reason);
  return result.state;
}

test('clean successful extraction reports independent evidence without requiring defeat-all', () => {
  const { run, battle } = fixture();
  const finished = extract(secure(battle));
  const report = finalizeCombatTelemetry(createCombatTelemetry(run, battle), finished);
  assert.equal(report.outcomeReason, 'courier-extracted');
  assert.deepEqual(report.lanternObjectiveEvidence, { squadSurvived: true, noConsumablesUsed: true,
    allEnemiesDefeated: false, courierUnharmed: true });
  const cleanSweep = { ...finished, combatants: finished.combatants.map(actor => actor.side === 'enemy' ? { ...actor, hp: 0 } : actor) };
  assert.equal(lanternObjectiveEvidence(cleanSweep).allEnemiesDefeated, true);
  const missing = { ...cleanSweep, combatants: cleanSweep.combatants.filter(actor => actor.id !== battle.combatants.find(a => a.side === 'enemy').id) };
  assert.equal(lanternObjectiveEvidence(missing).allEnemiesDefeated, null);
  const knockedOut = { ...finished, combatants: finished.combatants.map(actor => actor.kind === 'genin' ? { ...actor, hp: 0 } : actor) };
  assert.equal(lanternObjectiveEvidence(knockedOut).squadSurvived, true);
  const fatality = { ...knockedOut, combatants: knockedOut.combatants.map(actor => actor.kind === 'genin' ? { ...actor, lifeState: 'dead' } : actor) };
  assert.equal(lanternObjectiveEvidence(fatality).squadSurvived, false);
});

test('carrier takes a committed snare hit, making one persistent courier injury without stopping extraction', () => {
  const { run, battle } = fixture();
  const carrying = turn(secure(battle), leader);
  assert.match(lanternCourierProtectionHint(carrying), /HP loss harms the courier/);
  const armed = { ...carrying, chartedBattlefield: { ...carrying.chartedBattlefield,
    tiles: { ...carrying.chartedBattlefield.tiles, '8,3': 'snare' } } };
  const draft = createChartedMoveDraft(armed, snare);
  assert.ok(draft);
  previewChartedMoveDraft(armed, draft);
  assert.equal(lanternObjectiveEvidence(armed).courierUnharmed, true);
  const moved = playerMoveOnChart(armed, snare);
  assert.equal(moved.stopped, 'snare');
  assert.equal(getLanternEscort(moved.state).status, 'carried');
  assert.equal(lanternObjectiveEvidence(moved.state).courierUnharmed, false);
  assert.match(lanternCourierProtectionHint(moved.state), /Gold bonus lost/);
  const restored = advanceEnemies(JSON.parse(JSON.stringify(moved.state)));
  assert.equal(restored.chartedBattlefield.lanternObjectivePilot.courierDamage, 1);
  assert.equal(restored.log.filter(line => /courier takes 1 collateral damage/.test(line)).length, 1);
  const report = finalizeCombatTelemetry(createCombatTelemetry(run, battle), extract(restored));
  assert.equal(report.winner, 'ally');
  assert.equal(report.lanternObjectiveEvidence.courierUnharmed, false);
});

test('missed consumable is charged, invalid targeting and preview are not', () => {
  const { battle } = fixture();
  const target = battle.combatants.find(actor => actor.side === 'enemy');
  const poised = turn({ ...battle,
    combatants: battle.combatants.map(actor => actor.id === target.id ? { ...actor, hidden: false, conditions: {} } : actor),
    chartedBattlefield: { ...battle.chartedBattlefield,
      positions: { ...battle.chartedBattlefield.positions, [target.id]: snare } } }, leader);
  assert.ok(getItemPreview(poised, leader, 'explosive-tag', target.id));
  const cancelled = playerUseItem(poised, 'explosive-tag', 'missing-target');
  assert.equal(lanternObjectiveEvidence(cancelled).noConsumablesUsed, true);
  const savedRandom = Math.random;
  Math.random = () => 0.999;
  try {
    const spent = playerUseItem(poised, 'explosive-tag', target.id);
    assert.match(spent.log.join('\n'), /Explosive Tag misses/);
    assert.equal(spent.inventory['explosive-tag'], poised.inventory['explosive-tag'] - 1);
    assert.equal(lanternObjectiveEvidence(spent).noConsumablesUsed, false);
    assert.equal(lanternObjectiveEvidence({ ...spent, inventory: poised.inventory }).noConsumablesUsed, false);
  } finally { Math.random = savedRandom; }
});

test('readying sealed supplies and spending only projectiles do not count', () => {
  const { battle } = fixture();
  const state = { ...battle, inventory: { 'first-aid-kit': 1, 'packed-senbon': 4 }, storageAccess: { containers: {
    [leader]: { items: { 'first-aid-kit': 1 } }
  } } };
  const ready = { ...state, inventory: { 'first-aid-kit': 2, 'packed-senbon': 1 }, storageAccess: { containers: {
    [leader]: { items: { 'first-aid-kit': 0 } }
  } } };
  const committed = recordLanternSupplyCommit(state, ready, leader);
  assert.equal(lanternObjectiveEvidence(committed).noConsumablesUsed, true);
  const used = recordLanternSupplyCommit(committed, { ...committed, inventory: { ...committed.inventory, 'first-aid-kit': 1 } }, leader);
  assert.equal(lanternObjectiveEvidence(used).noConsumablesUsed, false);
});

test('untracked legacy checkpoint can finish but reports unknown, not automatic bonuses', () => {
  const { run, battle } = fixture(false);
  const report = finalizeCombatTelemetry(createCombatTelemetry(run, battle), extract(secure(battle)));
  assert.deepEqual(report.lanternObjectiveEvidence, { squadSurvived: null, noConsumablesUsed: null,
    allEnemiesDefeated: null, courierUnharmed: null });
});
