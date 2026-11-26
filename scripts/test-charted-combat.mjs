import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getActionPreview, getChartedActionPreview, getCurrentActor, getItemPreview, playerAct,
  playerMoveOnChart, playerQueuedFusion, playerTargetChartedArea, playerTerrainFollowup
} from '../src/combat.js';
import { saveCombatCheckpoint, loadCombatCheckpoint } from '../src/combatCheckpoint.js';
import { chartedPosition, chartedVisible, refreshChartedSurvey } from '../src/chartedBattlefield.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { lanternRoadPatrol } from '../src/missionGeneration.js';
import { buildRoutineEncounterSpec } from '../src/routineEncounter.js';
import { getTacticPreview } from '../src/tacticsCombat.js';
import { techniqueById } from '../src/techniques.js';
import { followupKnowledgeKey, followupPairKey, previewTerrainFollowup } from '../src/terrainFollowups.js';

function patrol() {
  const seed = 'lantern-campaign-0';
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire', primary: 'Ninjutsu', secondary: 'Taijutsu' });
  const campaign = { seed, day: 1, jonin, squad: generateSquad(seed) };
  const mission = lanternRoadPatrol(campaign);
  const [lookout, roadblock] = mission.routineEncounters.plan;
  const spec = buildRoutineEncounterSpec(mission, roadblock);
  const run = {
    ...campaign,
    missions: {
      activeMission: { ...mission, routineEncounters: { ...mission.routineEncounters, active: { ...roadblock, status: 'combat', spec } } }
    }
  };
  return { mission, lookout, spec, run, battle: createMissionCombat(run, spec) };
}

function onTurn(battle, from, learned, scoutSettings = null) {
  const caster = battle.combatants.find(actor => actor.kind === 'jonin');
  const scout = battle.combatants.find(actor => actor.side === 'enemy' && actor.role === 'Scout');
  const now = battle.gauge.clock;
  const positions = {
    ...battle.chartedBattlefield.positions,
    [caster.id]: from,
    ...(scoutSettings ? { [scout.id]: scoutSettings.position } : {})
  };
  const combatants = battle.combatants.map(actor => {
    if (actor.id === caster.id) {
      return { ...actor, actions: [...actor.actions, ...learned.map(techniqueById)] };
    }
    if (actor.id === scout.id && scoutSettings) return { ...actor, hidden: scoutSettings.hidden, guarding: false };
    return actor;
  });
  const readyAt = Object.fromEntries(Object.entries(battle.gauge.readyAt).map(([id, time]) =>
    [id, id === caster.id ? now - 1 : time + 1000]));
  return refreshChartedSurvey({
    ...battle, combatants, gauge: { ...battle.gauge, readyAt },
    order: [caster.id, ...battle.order.filter(id => id !== caster.id)], turnIndex: 0,
    chartedBattlefield: { ...battle.chartedBattlefield, positions }
  });
}

function withLandedRoll(callback) {
  const original = Math.random;
  Math.random = () => 0;
  try {
    return callback();
  } finally {
    Math.random = original;
  }
}

test('only the authored Lantern Road Patrol roadblock enables Charted Advance and saves its movement', () => {
  const { mission, lookout, spec, run, battle } = patrol();
  const optional = buildRoutineEncounterSpec(mission, lookout);
  assert.equal(optional.chartedMapId, undefined);
  assert.equal(createMissionCombat(run, optional).chartedBattlefield, undefined);
  assert.equal(createMissionCombat(run, { ...spec, chartedMapId: undefined }).chartedBattlefield, undefined);
  assert.equal(spec.chartedMapId, 'hoshino-crossing');
  assert.equal(battle.chartedBattlefield.rows, 12);
  assert.equal(battle.chartedBattlefield.cols, 4);

  const poised = onTurn(battle, { row: 8, col: 1 }, []);
  const current = getCurrentActor(poised);
  const moved = playerMoveOnChart(poised, { row: 6, col: 1 }, { actorId: current.id });
  assert.equal(moved.ok, true);
  assert.equal(moved.state.chartedBattlefield.chartedNorthRow, 1);
  assert.deepEqual(moved.state.gauge, poised.gauge);
  assert.equal(moved.state.combatants.find(actor => actor.id === current.id).pendingFormationRecovery, 10);
  assert.equal(playerMoveOnChart(moved.state, { row: 5, col: 1 }, { actorId: current.id }).ok, false);

  const records = new Map();
  const previousStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: key => records.get(key),
    setItem: (key, value) => records.set(key, value)
  };
  try {
    assert.equal(saveCombatCheckpoint(run, { battle: moved.state }, 'charted-patrol-test'), true);
    const restored = loadCombatCheckpoint(run, 'charted-patrol-test').battle;
    assert.deepEqual(restored.chartedBattlefield, moved.state.chartedBattlefield);
    assert.deepEqual(restored.gauge, moved.state.gauge);
    assert.equal(playerMoveOnChart(restored, { row: 5, col: 1 }, { actorId: current.id }).ok, false);
  } finally {
    if (previousStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previousStorage;
  }
});

test('a hidden scout rejects direct targets but Flame Arc can resolve on its tile', () => {
  const { run, battle } = patrol();
  const poised = onTurn(battle, { row: 4, col: 1 }, ['flame-arc']);
  const actor = getCurrentActor(poised);
  const scout = poised.combatants.find(unit => unit.side === 'enemy' && unit.hidden);
  assert.equal(chartedVisible(poised, 'ally', scout), false);
  assert.equal(getActionPreview(poised, actor.id, 'straight-punch', scout.id), null);
  assert.equal(getTacticPreview(poised, run, actor.id, 'analyze', scout.id), null);
  assert.equal(getItemPreview(poised, actor.id, 'explosive-tag', scout.id), null);

  const clearSight = { ...poised, combatants: poised.combatants.map(unit =>
    unit.id === scout.id ? { ...unit, hidden: false } : unit) };
  assert.ok(getActionPreview(clearSight, actor.id, 'straight-punch', scout.id));
  const tile = { row: 4, col: 1 };
  const preview = getChartedActionPreview(poised, actor.id, 'flame-arc', tile);
  assert.equal(preview.legal, true);
  assert.ok(preview.tiles.some(point => point.row === 3 && point.col === 1));
  assert.equal(JSON.stringify(preview).includes(scout.id), false);

  const after = withLandedRoll(() => playerTargetChartedArea(poised, 'flame-arc', tile));
  assert.ok(after.combatants.find(unit => unit.id === scout.id).hp < scout.hp);
  assert.ok(after.combatants.find(unit => unit.id === actor.id).chakra < actor.chakra);
});

test('Shoulder Check respects a previewed wire snare and a blocked landing', () => {
  const { battle } = patrol();
  const cases = [
    { from: { row: 7, col: 3 }, target: { row: 6, col: 3 }, landing: { row: 5, col: 3 }, stop: 'snare', log: 'takes 12 damage' },
    { from: { row: 6, col: 0 }, target: { row: 5, col: 0 }, landing: { row: 5, col: 0 }, stop: 'obstruction', log: 'cannot be displaced' }
  ];
  for (const example of cases) {
    const poised = onTurn(battle, example.from, ['shoulder-check'], { position: example.target, hidden: false });
    const actor = getCurrentActor(poised);
    const scout = poised.combatants.find(unit => unit.side === 'enemy' && unit.role === 'Scout');
    const preview = getActionPreview(poised, actor.id, 'shoulder-check', scout.id);
    assert.equal(preview.displacement.stopped, example.stop);
    assert.deepEqual(preview.displacement.to, example.landing);
    const after = withLandedRoll(() => playerAct(poised, 'shoulder-check', scout.id));
    assert.deepEqual(chartedPosition(after, scout.id), example.landing);
    assert.ok(after.log.some(line => line.includes(example.log)));
  }
});

test('Gale Front previews a bridge landing, the bank barrier, and an anchoring seal', () => {
  const { battle } = patrol();
  const from = { row: 4, col: 2 };
  const open = { row: 3, col: 2 };
  const blocked = { row: 4, col: 1 };
  const cases = [
    { target: open, landing: { row: 2, col: 2 }, blocker: undefined },
    { target: blocked, landing: blocked, blocker: { kind: 'barrier', point: { row: 4, col: 0 } } },
    { target: open, landing: open, blocker: { kind: 'anchor', point: open }, anchor: true }
  ];
  for (const example of cases) {
    const poised = onTurn(battle, from, ['gale-front'], { position: example.target, hidden: false });
    const actor = getCurrentActor(poised);
    const scout = poised.combatants.find(unit => unit.side === 'enemy' && unit.role === 'Scout');
    if (example.anchor) scout.conditions = { ...scout.conditions, 'sealing-anchor': { remaining: 2 } };
    const preview = getChartedActionPreview(poised, actor.id, 'gale-front', example.target);
    assert.equal(preview.legal, true);
    const plan = preview.displacements.find(displacement => displacement.actorId === scout.id);
    assert.deepEqual(plan.to, example.landing);
    assert.deepEqual(plan.blocker, example.blocker);
  }
});

test('Chakra Pulse records a confirmed tile within the pilot scan radius', () => {
  const { battle } = patrol();
  const poised = onTurn(battle, { row: 8, col: 1 }, ['chakra-pulse-scan']);
  const actor = getCurrentActor(poised);
  const scout = poised.combatants.find(unit => unit.side === 'enemy' && unit.hidden);
  assert.equal(chartedVisible(poised, 'ally', scout), false);
  const after = withLandedRoll(() => playerAct(poised, 'chakra-pulse-scan', null));
  const report = after.combatants.find(unit => unit.id === actor.id).canonicalPulseReport;
  assert.equal(report.radius, 'within 5 tiles');
  assert.deepEqual(report.contacts.find(contact => contact.id === scout.id),
    { tier: 'Confirmed', id: scout.id, name: scout.name, tile: 'B4' });
  assert.equal(chartedVisible(after, 'ally', after.combatants.find(unit => unit.id === scout.id)), true);
});

test('a valid legacy terrain recipe cannot start in Charted Advance', () => {
  const { battle } = patrol();
  const poised = onTurn(battle, { row: 4, col: 1 }, ['chain-arc'], {
    position: { row: 3, col: 1 }, hidden: false
  });
  const actor = getCurrentActor(poised);
  const partner = poised.combatants.find(unit => unit.side === 'ally' && unit.id !== actor.id);
  const target = poised.combatants.find(unit => unit.side === 'enemy' && unit.role === 'Scout');
  const field = { id: 'legacy-slick', kind: 'slick', band: 'Front', ownerId: partner.id, ownerSide: 'ally', expiresAt: 1000 };
  const prepared = {
    ...poised,
    combatants: poised.combatants.map(unit => unit.id !== partner.id ? unit : {
      ...unit, actions: [...unit.actions, techniqueById('slick-ground')], elementalFields: [field]
    }),
    pairChemistry: { [followupPairKey(actor.id, partner.id)]: 50 },
    comboKnowledge: { [followupKnowledgeKey('CJ-002', actor.id, partner.id)]: { learned: true, drill: 50 } }
  };
  const request = { recipeId: 'CJ-002', actorId: actor.id, fieldId: field.id, targetIds: [target.id] };
  assert.equal(previewTerrainFollowup(prepared, request).ok, true);
  assert.strictEqual(playerTerrainFollowup(prepared, request), prepared);
  assert.strictEqual(playerQueuedFusion(prepared, 'prime', {
    recipeId: 'CJ-005', partnerId: partner.id, band: 'Front', targetIds: [target.id]
  }), prepared);
});
