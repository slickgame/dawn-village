import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getActionPreview, getChartedActionPreview, getChartedMovePreview, getCurrentActor, getItemPreview, playerAct,
  playerMoveOnChart, playerQueuedFusion, playerTargetChartedArea, playerTerrainFollowup
} from '../src/combat.js';
import { saveCombatCheckpoint, loadCombatCheckpoint } from '../src/combatCheckpoint.js';
import {
  chartedDistance, chartedMovePlan, chartedMoveRange, chartedMoves, chartedPosition, chartedVisible,
  DOJO_BATTLEFIELD_ID, refreshChartedSurvey
} from '../src/chartedBattlefield.js';
import { chartedApproach, chartedPlayerLog } from '../src/chartedCombat.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { lanternRoadPatrol } from '../src/missionGeneration.js';
import { buildRoutineEncounterSpec } from '../src/routineEncounter.js';
import { getAvailableTacticActions, getTacticPreview, resolveTacticAction } from '../src/tacticsCombat.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft, validChartedMoveDraft } from '../src/chartedMoveDraft.js';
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

function withLandedRoll(callback, roll = 0) {
  const original = Math.random;
  Math.random = () => roll;
  try {
    return callback();
  } finally {
    Math.random = original;
  }
}

function settleVacuumPull(battle, casterId, tile, roll) {
  return withLandedRoll(() => {
    let result = playerTargetChartedArea(battle, 'vacuum-pull', tile);
    for (let step = 0; step < 4 && result.combatants.find(unit => unit.id === casterId).casting; step++) {
      result = playerAct(result, 'wait', getCurrentActor(result).id);
    }
    return result;
  }, roll);
}

test('the authored Lantern Road Patrol roadblock enables Charted Advance and saves its movement', () => {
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

test('Sparring Dojo uses the mission setup and forecasts the edge and ally blocker at the same opening target', () => {
  const { run, spec } = patrol();
  const sparringRun = { ...run, squad: run.squad.slice(0, 1) };
  const sparring = createMissionCombat(sparringRun, { ...spec, chartedMapId: DOJO_BATTLEFIELD_ID });
  const [caster, partner] = sparring.combatants.filter(unit => unit.side === 'ally');
  const opponents = sparring.combatants.filter(unit => unit.side === 'enemy');
  assert.equal(sparring.combatants.length, 4);
  assert.equal(sparring.chartedBattlefield.chartedNorthRow, 0);
  assert.equal(opponents.length, 2);
  assert.ok(opponents.every(unit => !unit.hidden && chartedVisible(sparring, 'ally', unit)));
  const target = opponents[0];
  const targetPosition = { row: 0, col: 1 };
  const blockerPosition = { row: 2, col: 1 };
  assert.deepEqual(chartedPosition(sparring, target.id), targetPosition);
  assert.deepEqual(chartedPosition(sparring, partner.id), blockerPosition);
  const poised = onTurn(sparring, { row: 3, col: 1 }, ['gale-front', 'vacuum-pull']);
  const [push] = getChartedActionPreview(poised, caster.id, 'gale-front', targetPosition).displacements;
  assert.deepEqual(push.blocker, { kind: 'edge', point: null });
  assert.deepEqual(push.to, targetPosition);
  const [pull] = getChartedActionPreview(poised, caster.id, 'vacuum-pull', targetPosition).displacements;
  assert.deepEqual(pull.blocker, { kind: 'occupied', point: blockerPosition });
  assert.deepEqual(pull.to, { row: 1, col: 1 });
  assert.equal(createMissionCombat(sparringRun, { ...spec, chartedMapId: 'unknown-preset' }).chartedBattlefield, undefined);
});

test('Dojo movement variants keep the same opening and enforce their range in preview, travel, AI and restored state', () => {
  const { run, spec, battle } = patrol();
  const sparringRun = { ...run, squad: run.squad.slice(0, 1) };
  const open = range => createMissionCombat(sparringRun, {
    ...spec, chartedMapId: DOJO_BATTLEFIELD_ID, chartedMoveRange: range
  });
  const start = { row: 3, col: 1 };
  const three = onTurn(open(3), start, []);
  const two = JSON.parse(JSON.stringify(onTurn(open(2), start, [])));
  assert.deepEqual(two.chartedBattlefield, { ...three.chartedBattlefield, moveRange: 2 });
  assert.deepEqual(two.gauge, three.gauge);
  assert.equal(chartedMoveRange(two), 2);
  assert.equal(chartedMoveRange(three), 3);
  assert.equal(chartedMoveRange(open()), 2);
  assert.equal(chartedMoveRange(open('2')), 2);
  assert.equal(chartedMoveRange(battle), 3);

  const actor = getCurrentActor(two);
  const nearby = { row: 3, col: 3 };
  const flank = { row: 2, col: 3 };
  const twoMoves = chartedMoves(two, actor.id);
  const threeMoves = chartedMoves(three, actor.id);
  const twoTileDestinations = ['1,1', '2,0', '3,0', '3,2', '3,3', '4,0', '4,1', '4,2', '5,1'];
  assert.deepEqual([...twoMoves.keys()].sort(), twoTileDestinations);
  assert.deepEqual([...threeMoves.keys()].sort(), [...twoTileDestinations, '1,0', '1,2', '2,3', '4,3', '5,0', '5,2'].sort());
  // B3 is occupied by a teammate. Passing through it opens B2 (two tiles)
  // and C2 (three tiles), but B3 never becomes a landing destination.
  assert.deepEqual(twoMoves.get('1,1').path, [{ row: 2, col: 1 }, { row: 1, col: 1 }]);
  assert.deepEqual(threeMoves.get('1,2').path, [{ row: 2, col: 1 }, { row: 1, col: 1 }, { row: 1, col: 2 }]);
  assert.equal(threeMoves.has('2,1'), false);
  assert.equal(chartedMovePlan(two, actor.id, flank, { stepLimit: 3 }).legal, false);
  assert.equal(getChartedMovePreview(two, actor.id, flank).legal, false);
  assert.equal(playerMoveOnChart(two, flank, { actorId: actor.id }).ok, false);
  assert.deepEqual(getChartedMovePreview(three, actor.id, flank).path, [{ row: 3, col: 2 }, nearby, flank]);
  const moved = playerMoveOnChart(two, nearby, { actorId: actor.id });
  assert.equal(moved.ok, true);
  assert.deepEqual(chartedPosition(moved.state, actor.id), nearby);
  assert.equal(chartedMoveRange(moved.state), 2);

  const foe = two.combatants.find(unit => unit.side === 'enemy');
  const foeStart = { row: 5, col: 3 };
  for (const [state, range] of [[two, 2], [three, 3]]) {
    const shifted = refreshChartedSurvey({ ...state, chartedBattlefield: {
      ...state.chartedBattlefield, positions: { ...state.chartedBattlefield.positions, [foe.id]: foeStart }
    } });
    const destination = chartedApproach(shifted, foe);
    assert.equal(chartedDistance(foeStart, destination), range);
    assert.equal(chartedDistance(destination, start), 4 - range);
  }
});

test('a drafted move can be confirmed, previewed and discarded without spending actual movement or scouting', () => {
  const { battle } = patrol();
  const start = onTurn(battle, { row: 8, col: 1 }, ['wind-blade']);
  const actor = getCurrentActor(start);
  const before = JSON.stringify(start);
  const draft = createChartedMoveDraft(start, { row: 5, col: 1 });
  assert.ok(draft && !draft.confirmed);
  assert.equal(resolveChartedMoveDraft(start, draft).state, start);
  const confirmed = { ...draft, confirmed: true };
  const projected = previewChartedMoveDraft(start, confirmed);
  assert.deepEqual(chartedPosition(projected, actor.id), draft.to);
  assert.deepEqual(chartedPosition(previewChartedMoveDraft(start, null), actor.id), draft.from);
  assert.equal(JSON.stringify(start), before);
  assert.equal(projected.gauge, start.gauge);
  assert.equal(projected.chartedBattlefield.spentMoves, start.chartedBattlefield.spentMoves);
  assert.equal(projected.chartedBattlefield.chartedNorthRow, start.chartedBattlefield.chartedNorthRow);
  for (const target of start.combatants.filter(unit => unit.side === 'enemy')) {
    assert.equal(chartedVisible(projected, 'ally', target), chartedVisible(start, 'ally', target));
  }
  const committed = resolveChartedMoveDraft(start, confirmed);
  assert.ok(committed.ready);
  assert.deepEqual(chartedPosition(committed.state, actor.id), draft.to);
  assert.equal(getCurrentActor(committed.state).id, actor.id);
  assert.equal(chartedMoves(committed.state, actor.id).size, 0);
  assert.equal(validChartedMoveDraft(committed.state, confirmed), null);
  const afterAction = playerAct(committed.state, 'guard', null);
  assert.equal(validChartedMoveDraft(afterAction, confirmed), null);
});

test('hidden obstructions and snares resolve once on movement commitment and stop the queued action', () => {
  const { battle } = patrol();
  const blocked = onTurn(battle, { row: 5, col: 1 }, [], { position: { row: 4, col: 1 }, hidden: true });
  const scout = blocked.combatants.find(unit => unit.side === 'enemy' && unit.hidden);
  const route = createChartedMoveDraft(blocked, { row: 3, col: 1 });
  assert.ok(route);
  const forecast = previewChartedMoveDraft(blocked, route);
  assert.equal(chartedVisible(forecast, 'ally', scout), false);
  const stopped = resolveChartedMoveDraft(blocked, { ...route, confirmed: true });
  assert.equal(stopped.stopped, 'obstruction');
  assert.equal(stopped.ready, false);
  assert.deepEqual(stopped.to, route.from);
  assert.equal(chartedMoves(stopped.state, route.actorId).size, 0);

  const trap = onTurn(battle, { row: 6, col: 3 }, []);
  const snared = createChartedMoveDraft(trap, { row: 5, col: 3 });
  assert.ok(snared);
  const hp = getCurrentActor(trap).hp;
  assert.equal(getCurrentActor(previewChartedMoveDraft(trap, snared)).hp, hp);
  const triggered = resolveChartedMoveDraft(trap, { ...snared, confirmed: true });
  assert.equal(triggered.stopped, 'snare');
  assert.equal(triggered.ready, false);
  assert.equal(getCurrentActor(triggered.state).hp, hp - 12);
  assert.equal(validChartedMoveDraft(triggered.state, snared), null);
});

test('rear mist is opt-in on field maps, spends an action and does not grant permanent Hidden', () => {
  const { run, spec } = patrol();
  const opts = { ...spec, chartedRearMist: true };
  const start = onTurn(createMissionCombat(run, opts), { row: 10, col: 0 }, ['wind-blade']);
  const actor = getCurrentActor(start);
  assert.equal(actor.hidden, undefined);
  assert.ok(getAvailableTacticActions(start, actor).some(action => action.id === 'mist-hide' && !action.disabled));
  const exposed = { ...start, combatants: start.combatants.map(unit => unit.id === actor.id ? { ...unit, revealed: true } : unit) };
  assert.equal(resolveTacticAction(exposed, run, 'mist-hide').state, exposed);
  const hidden = resolveTacticAction(start, run, 'mist-hide').state;
  const holder = hidden.combatants.find(unit => unit.id === actor.id);
  assert.equal(holder.hidden, true);
  assert.equal(holder.ambushOpening, undefined);
  assert.equal(hidden.gauge.turns[actor.id], 1);
  const next = onTurn(hidden, { row: 10, col: 0 }, [], { position: { row: 8, col: 1 }, hidden: false });
  const exit = playerMoveOnChart(next, { row: 11, col: 0 }, { actorId: actor.id });
  assert.equal(exit.ok, true);
  assert.equal(getCurrentActor(exit.state).hidden, false);
  const target = next.combatants.find(unit => unit.side === 'enemy' && unit.role === 'Scout');
  assert.ok(getActionPreview(next, actor.id, 'wind-blade', target.id));
  const attack = withLandedRoll(() => playerAct(next, 'wind-blade', target.id));
  assert.equal(attack.combatants.find(unit => unit.id === actor.id).terrainMistHidden, false);

  const omitted = onTurn(createMissionCombat(run, spec), { row: 10, col: 0 }, []);
  assert.ok(!getAvailableTacticActions(omitted, getCurrentActor(omitted)).some(action => action.id === 'mist-hide'));
  const dojo = createMissionCombat(run, { ...opts, chartedMapId: DOJO_BATTLEFIELD_ID });
  assert.equal(dojo.chartedBattlefield.rearMist, undefined);
  assert.ok(!Object.values(dojo.chartedBattlefield.tiles).includes('mist'));
  const tournament = createMissionCombat(run, { ...opts, kind: 'tournament' });
  assert.equal(tournament.chartedBattlefield.rearMist, undefined);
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

test('Vacuum Pull previews known landing space and resolves both visible and hidden bridge obstructions', () => {
  const { battle } = patrol();
  const casterPosition = { row: 4, col: 2 };
  const targetPosition = { row: 1, col: 2 };
  const firstStep = { row: 2, col: 2 };
  const lastStep = { row: 3, col: 2 };
  let clearForecast;
  for (const blocker of [null, 'visible', 'hidden']) {
    const base = onTurn(battle, casterPosition, ['vacuum-pull'], {
      position: { row: 0, col: 3 }, hidden: true
    });
    const caster = getCurrentActor(base);
    const scout = base.combatants.find(unit => unit.side === 'enemy' && unit.role === 'Scout');
    const target = base.combatants.find(unit => unit.side === 'enemy' && unit.id !== scout.id);
    const alliedBlocker = base.combatants.find(unit => unit.side === 'ally' && unit.id !== caster.id);
    const blockerId = blocker === 'visible' ? alliedBlocker.id : blocker === 'hidden' ? scout.id : null;
    const poised = refreshChartedSurvey({
      ...base, chartedBattlefield: {
        ...base.chartedBattlefield, positions: {
          ...base.chartedBattlefield.positions, [target.id]: targetPosition,
          ...(blockerId ? { [blockerId]: lastStep } : {})
        }
      }
    });
    const forecast = getChartedActionPreview(poised, caster.id, 'vacuum-pull', targetPosition);
    assert.equal(forecast.legal, true);
    assert.equal(forecast.action.handSigns, 4);
    assert.equal(forecast.action.maxTargets, 2);
    assert.equal(forecast.action.pullChance, 60);
    assert.equal(forecast.displacements.length, 1);
    const [plan] = forecast.displacements;
    assert.equal(plan.direction, 'pull');
    assert.equal(plan.actorId, target.id);
    assert.deepEqual(plan.path, blocker === 'visible' ? [firstStep] : [firstStep, lastStep]);
    assert.deepEqual(plan.blocker, blocker === 'visible' ? { kind: 'occupied', point: lastStep } : undefined);
    if (!blocker) clearForecast = forecast.displacements;
    if (blocker === 'hidden') assert.deepEqual(forecast.displacements, clearForecast);

    const result = settleVacuumPull(poised, caster.id, targetPosition);
    assert.deepEqual(chartedPosition(result, target.id), blocker ? firstStep : lastStep);
    assert.ok(result.combatants.find(unit => unit.id === target.id).hp < target.hp);
    assert.ok(result.combatants.find(unit => unit.id === caster.id).chakra < caster.chakra);
    assert.equal(result.combatants.find(unit => unit.id === target.id).formationBand, target.formationBand);
    const log = chartedPlayerLog(result);
    assert.equal(log.some(line => line.includes('Vacuum Pull stops short.')), Boolean(blocker));
    if (blocker === 'hidden') {
      assert.equal(chartedVisible(result, caster.side, scout), false);
      assert.equal(log.some(line => line.includes(scout.name) || line.includes('C4')), false);
    }
  }
});

test('Vacuum Pull only delays an adjacent target when the pull contest succeeds', () => {
  const { battle } = patrol();
  const targetPosition = { row: 3, col: 2 };
  const poised = onTurn(battle, { row: 4, col: 2 }, ['vacuum-pull'], {
    position: targetPosition, hidden: false
  });
  // Move the other foe outside the area so this checks only the adjacent target.
  const caster = getCurrentActor(poised);
  const target = poised.combatants.find(unit => unit.side === 'enemy' && unit.role === 'Scout');
  const other = poised.combatants.find(unit => unit.side === 'enemy' && unit.id !== target.id);
  poised.chartedBattlefield.positions[other.id] = { row: 0, col: 3 };
  const forecast = getChartedActionPreview(poised, caster.id, 'vacuum-pull', targetPosition);
  assert.deepEqual(forecast.displacements[0].blocker, { kind: 'adjacent', point: null });
  assert.deepEqual(forecast.displacements[0].path, []);

  const stopped = settleVacuumPull(poised, caster.id, targetPosition);
  assert.deepEqual(chartedPosition(stopped, target.id), targetPosition);
  assert.ok(stopped.log.some(line => line.includes('Vacuum Pull applies Delay 10.')));

  const resistant = { ...poised, combatants: poised.combatants.map(unit =>
    unit.id === target.id ? { ...unit, forcedMovementResistance: 1000 } : unit) };
  const resisted = settleVacuumPull(resistant, caster.id, targetPosition, 0.4);
  assert.deepEqual(chartedPosition(resisted, target.id), targetPosition);
  assert.ok(resisted.combatants.find(unit => unit.id === target.id).hp < target.hp);
  assert.ok(resisted.log.some(line => line.includes('resists Vacuum Pull.')));
  assert.equal(resisted.log.some(line => line.includes('Vacuum Pull applies Delay')), false);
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

test('a guarding Hidden scout stays anonymous unless Chakra Pulse confirms a shot for the next ally', () => {
  const { battle } = patrol();
  const start = onTurn(battle, { row: 5, col: 1 }, []);
  const caster = getCurrentActor(start);
  const scout = start.combatants.find(unit => unit.side === 'enemy' && unit.hidden);
  const partner = start.combatants.find(unit => unit.id !== caster.id && unit.side === 'ally');
  const guard = scout.actions.find(action => action.id === 'guard');
  assert.ok(guard);
  const prepare = withPulse => ({
    ...start,
    combatants: start.combatants.map(unit => {
      if (unit.id === scout.id) return { ...unit, formationMovementBlocked: true, actions: [guard] };
      if (unit.id === caster.id && withPulse) return { ...unit, actions: [...unit.actions, techniqueById('chakra-pulse-scan')] };
      if (unit.id === partner.id && !unit.actions.some(action => action.id === 'wind-blade')) {
        return { ...unit, actions: [...unit.actions, techniqueById('wind-blade')] };
      }
      return unit;
    }),
    gauge: { ...start.gauge, readyAt: {
      ...start.gauge.readyAt, [caster.id]: 1, [scout.id]: 1.25, [partner.id]: 1.5
    } },
  });
  const fight = (withPulse, roll) => withLandedRoll(() => playerAct(
    prepare(withPulse), withPulse ? 'chakra-pulse-scan' : 'guard', null
  ), roll);

  for (const [withPulse, roll, detected] of [[false, 0, false], [true, 0.99, false], [true, 0, true]]) {
    const after = fight(withPulse, roll);
    const holder = after.combatants.find(unit => unit.id === scout.id);
    assert.equal(after.gauge.turns[scout.id], 1);
    assert.equal(holder.hidden, true);
    assert.deepEqual(chartedPosition(after, scout.id), { row: 3, col: 1 });
    assert.equal(chartedVisible(after, 'ally', holder), detected);
    assert.equal(chartedPlayerLog(after).some(line => line.includes(holder.name)), detected);
    assert.equal(getCurrentActor(after).id, partner.id);
    const advanced = playerMoveOnChart(after, { row: 8, col: 1 }, { actorId: partner.id });
    assert.equal(advanced.ok, true);
    assert.equal(Boolean(getActionPreview(advanced.state, partner.id, 'wind-blade', scout.id)), detected);
  }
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
