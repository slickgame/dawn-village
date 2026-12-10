import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyChartedDisplacement, chartedArea, chartedCoverAt, chartedDisplacementPlan, chartedLineOfSight,
  chartedMovePlan, chartedMoveRange, chartedMoves, chartedPosition, chartedSurveyedTiles, chartedTargetPlan,
  chartedTile, chartedTileKey, chartedTilesInSight, chartedVisible, createChartedBattlefield,
  DOJO_BATTLEFIELD_ID, refreshChartedSurvey, resolveChartedMove
} from '../src/chartedBattlefield.js';

const at = (row, col) => ({ row, col });
const contact = { targetType: 'enemy', tags: ['Contact'], formula: 'taijutsu' };
const ranged = { targetType: 'enemy', tags: ['Ranged'] };
const actor = (id, side, options = {}) => ({ id, side, hp: 80, conditionTurn: 0, ...options });
const fixture = (actors = [actor('lead', 'ally'), actor('scout', 'enemy')]) => ({
  combatants: actors,
  chartedBattlefield: createChartedBattlefield(actors)
});

test('new Dojo battles default to two tiles while Hoshino, explicit overrides and legacy saves stay intact', () => {
  const combatants = [actor('lead', 'ally'), actor('scout', 'enemy')];
  const dojo = createChartedBattlefield(combatants, DOJO_BATTLEFIELD_ID);
  assert.equal(chartedMoveRange({ chartedBattlefield: dojo }), 2);
  assert.equal(chartedMoveRange({ chartedBattlefield: JSON.parse(JSON.stringify(dojo)) }), 2);
  assert.deepEqual(createChartedBattlefield(combatants, DOJO_BATTLEFIELD_ID, { moveRange: '3' }), dojo);
  const three = createChartedBattlefield(combatants, DOJO_BATTLEFIELD_ID, { moveRange: 3 });
  assert.deepEqual(three, { ...dojo, moveRange: 3 });
  const legacy = { ...dojo };
  delete legacy.moveRange;
  assert.equal(chartedMoveRange({ chartedBattlefield: legacy }), 3);
  const hoshino = createChartedBattlefield(combatants);
  assert.equal(chartedMoveRange({ chartedBattlefield: hoshino }), 3);
  assert.equal(Object.hasOwn(hoshino, 'moveRange'), false);
});

function position(battle, positions, options = {}) {
  return refreshChartedSurvey({
    ...battle,
    chartedBattlefield: {
      ...battle.chartedBattlefield, ...options,
      positions: { ...battle.chartedBattlefield.positions, ...positions }
    }
  });
}

test('Hoshino has authored 4×12 deployment zones and serializable coordinates', () => {
  const battle = fixture(Array.from({length: 6}, (_,i) => actor('unit' + i, i < 4 ? 'ally' : 'enemy')));
  const grid = battle.chartedBattlefield;
  assert.equal(grid.id, 'hoshino-crossing');
  assert.deepEqual([grid.cols, grid.rows, grid.enemyRows, grid.squadStartRow, grid.chartedNorthRow],
    [4, 12, 4, 8, 3]);
  assert.equal(new Set(Object.values(grid.positions).map(chartedTileKey)).size, 6);
  assert.deepEqual(Object.values(grid.positions).map(p => p.row), [8, 8, 9, 9, 3, 3]);
  assert.equal(chartedTile(battle, at(4, 0)), 'wall');
  assert.equal(chartedTile(battle, at(7, 1)), 'cover');
  assert.equal(chartedTile(battle, at(5, 3)), 'snare');
  assert.deepEqual(JSON.parse(JSON.stringify(grid)), grid);
});

test('Sparring Dojo starts fully charted, with a pillar separating movement and sight lines', () => {
  const combatants = [actor('lead', 'ally'), actor('partner', 'ally'),
    actor('opponent', 'enemy'), actor('wing', 'enemy')];
  const grid = createChartedBattlefield(combatants, DOJO_BATTLEFIELD_ID);
  const battle = { combatants, chartedBattlefield: grid };
  assert.deepEqual([grid.cols, grid.rows, grid.chartedNorthRow], [4, 6, 0]);
  assert.deepEqual(grid.tiles, { '2,2': 'wall' });
  assert.deepEqual(grid.positions, { lead: at(3, 1), partner: at(2, 1), opponent: at(0, 1), wing: at(0, 3) });
  assert.equal(chartedSurveyedTiles(battle, 'ally').size, 24);
  assert.equal(chartedSurveyedTiles(battle, 'enemy').size, 24);
  assert.equal(chartedLineOfSight(battle, at(3, 2), at(1, 2)), false);
  assert.equal(chartedLineOfSight(battle, at(3, 3), at(1, 3)), true);
  assert.deepEqual(chartedMovePlan(battle, 'lead', at(3, 3)).path, [at(3, 2), at(3, 3)]);
  assert.equal(chartedMovePlan(battle, 'lead', at(2, 3)).legal, false);
  assert.equal(chartedMovePlan(battle, 'lead', at(2, 2)).legal, false);
  assert.equal(createChartedBattlefield(combatants, 'unknown-preset'), null);
});

test('authored trees and rocks block movement, only trees block sight, and shallow water stays traversable', () => {
  const combatants = [actor('lead', 'ally'), actor('scout', 'enemy')];
  const tiles = { '7,0': 'water', '7,1': 'rock', '7,2': 'tree', '9,1': 'mist', '99,99': 'water' };
  const battle = { combatants, chartedBattlefield: createChartedBattlefield(combatants, undefined, { tiles }) };
  const shifted = position(battle, { lead: at(7, 0), scout: at(7, 1) });
  assert.equal(chartedTile(shifted, at(7, 0)), 'water');
  assert.equal(chartedCoverAt(shifted, at(7, 1)), true);
  assert.equal(chartedCoverAt(shifted, at(7, 0)), false);
  assert.equal(chartedTile(shifted, at(9, 1)), 'open');
  assert.equal(chartedLineOfSight(shifted, at(7, 0), at(7, 3)), false);
  assert.equal(chartedMovePlan(shifted, 'lead', at(7, 2)).legal, false);
  assert.deepEqual(chartedDisplacementPlan(shifted, 'lead', 'scout').blocker, { kind: 'tree', point: at(7, 2) });
  const path = position(battle, { lead: at(8, 0), scout: at(3, 2) });
  assert.equal(chartedMovePlan(path, 'lead', at(7, 0)).legal, true);
  assert.equal(chartedMovePlan(path, 'lead', at(7, 1)).legal, false);
  assert.equal(chartedLineOfSight(path, at(7,0), at(7,2)), true);
});

test('movement is orthogonal, avoids walls, and consumes one move per actor turn', () => {
  const original = fixture();
  const battle = position(original, {}, { tiles: {...original.chartedBattlefield.tiles, '7,1':'open'} });
  const snapshot = JSON.stringify(battle);
  const goal = at(5, 1);
  const preview = chartedMovePlan(battle, 'lead', goal);
  assert.deepEqual(preview.path, [at(7, 1), at(6, 1), goal]);
  const move = resolveChartedMove(battle, 'lead', goal);
  assert.equal(move.ok, true);
  assert.deepEqual(move.path, preview.path);
  assert.deepEqual(chartedPosition(move.battle, 'lead'), goal);
  assert.equal(chartedMoves(move.battle, 'lead').size, 0);
  assert.equal(JSON.stringify(battle), snapshot);
  const next = JSON.parse(JSON.stringify(move.battle));
  next.combatants[0].conditionTurn++;
  assert.equal(chartedMovePlan(next, 'lead', at(5, 2)).legal, false);
  assert.equal(chartedMovePlan(next, 'lead', at(4, 1)).legal, true);
});

test('the camera frontier and discovered terrain survive retreat while sight contracts', () => {
  const original = fixture();
  const battle = position(original, {}, { tiles: {...original.chartedBattlefield.tiles, '7,1':'open'} });
  const there = resolveChartedMove(battle, 'lead', at(5, 1)).battle;
  assert.equal(there.chartedBattlefield.chartedNorthRow, 0);
  assert.ok(chartedTilesInSight(there, 'ally').has('1,1'));
  const ready = { ...there, combatants: [{ ...there.combatants[0], conditionTurn: 1 }, there.combatants[1]] };
  const back = resolveChartedMove(ready, 'lead', at(8, 1)).battle;
  const restored = JSON.parse(JSON.stringify(back));
  assert.equal(restored.chartedBattlefield.chartedNorthRow, 0);
  assert.ok(chartedSurveyedTiles(restored, 'ally').has('1,1'));
  assert.ok(!chartedTilesInSight(restored, 'ally').has('1,1'));
  assert.equal(chartedVisible(restored, 'ally', restored.combatants[1]), false);
});

test('walls block line of sight while survey alone does not reveal enemy occupancy', () => {
  const battle = position(fixture(), { lead: at(7, 2), scout: at(3, 2) });
  const [lead, scout] = battle.combatants;
  assert.equal(chartedLineOfSight(battle, at(7, 2), at(3, 2)), false);
  assert.equal(chartedVisible(battle, 'ally', scout), false);
  assert.equal(chartedTargetPlan(battle, lead, ranged, scout).legal, false);
  const open = position(battle, { lead: at(5, 1), scout: at(3, 1) });
  assert.equal(chartedVisible(open, 'ally', scout), true);
  assert.equal(chartedTargetPlan(open, lead, ranged, scout).legal, true);
  assert.equal(chartedTargetPlan(open, lead, contact, scout).legal, false);
});

test('a Hidden unit only gets a direct target marker for the detecting squad', () => {
  const hidden = actor('scout', 'enemy', { hidden: true });
  const battle = position(fixture([actor('lead','ally'), hidden]), { lead: at(4, 1), scout: at(3, 1) });
  const [lead] = battle.combatants;
  assert.ok(chartedTilesInSight(battle, 'ally').has('3,1'));
  assert.equal(chartedVisible(battle, 'ally', hidden), false);
  assert.equal(chartedTargetPlan(battle, lead, contact, hidden).legal, false);
  const detected = { ...hidden, sensoryIntel: { ally: { detectedUntil: 1 } } };
  const known = { ...battle, combatants: [lead, detected] };
  assert.equal(chartedVisible(known, 'ally', detected), true);
  assert.equal(chartedTargetPlan(known, lead, contact, detected).legal, true);
  const faded = { ...detected, conditionTurn: 1 };
  assert.equal(chartedVisible({ ...known, combatants: [lead, faded] }, 'ally', faded), false);
});

test('unseen occupants do not leak from the path preview and can stop committed travel', () => {
  const battle = position(fixture([actor('lead','ally'), actor('scout','enemy',{ hidden:true })]), {
    lead: at(7, 1), scout: at(6, 1)
  });
  const goal = at(5, 1);
  assert.ok(chartedMovePlan(battle, 'lead', goal).legal);
  const blocked = resolveChartedMove(battle, 'lead', goal);
  assert.equal(blocked.ok, true);
  assert.equal(blocked.stopped, 'obstruction');
  assert.deepEqual(blocked.to, at(7, 1));
  assert.equal(chartedVisible(blocked.battle, 'ally', battle.combatants[1]), false);
});

test('an authored snare stops a move and matches the landing reported by forced displacement', () => {
  const battle = position(fixture(), { lead: at(7,3), scout: at(6,3) });
  const options = { steps: 2 };
  const shove = chartedDisplacementPlan(battle, 'lead', 'scout', options);
  const result = applyChartedDisplacement(battle, 'lead', 'scout', options);
  assert.deepEqual(shove.to, at(5, 3));
  assert.deepEqual(result.to, shove.to);
  assert.deepEqual(result.hazard, shove.hazard);
  assert.equal(result.stopped, 'snare');
  assert.deepEqual(chartedPosition(result.battle, 'scout'), at(5, 3));
  const foot = position(battle, { lead: at(6,3), scout: at(3,1) });
  assert.equal(chartedMovePlan(foot, 'lead', at(4,3)).legal, false);
  assert.deepEqual(resolveChartedMove(foot, 'lead', at(5,3)).hazard, at(5,3));
});

test('a wall blocks the push and the caster blocks a pull landing', () => {
  const battle = position(fixture(), { lead: at(7,2), scout: at(6,2) });
  const stop = chartedDisplacementPlan(battle, 'lead', 'scout');
  assert.equal(stop.stopped, 'obstruction');
  assert.deepEqual(stop.blocker, { kind: 'barrier', point: at(5,2) });
  assert.deepEqual(stop.to, at(6,2));
  assert.deepEqual(applyChartedDisplacement(battle, 'lead', 'scout').to, stop.to);
  const pull = chartedDisplacementPlan(battle, 'lead', 'scout', { direction:'pull' });
  assert.equal(pull.stopped, 'obstruction');
  assert.deepEqual(pull.blocker, { kind: 'adjacent', point: null });
  const anchored = position(fixture([actor('lead','ally'), actor('scout','enemy', {
    conditions: { anchored: { remaining: 1 } }
  })]), { lead: at(7,1), scout: at(6,1) });
  const forecast = chartedDisplacementPlan(anchored, 'lead', 'scout');
  const landed = applyChartedDisplacement(anchored, 'lead', 'scout');
  assert.deepEqual([forecast.to, forecast.stopped], [at(6,1), 'obstruction']);
  assert.deepEqual(forecast.blocker, { kind: 'braced', point: at(6,1) });
  assert.deepEqual([landed.to, landed.stopped], [forecast.to, forecast.stopped]);
  const edge = position(fixture(), { lead: at(1,1), scout: at(0,1) });
  assert.deepEqual(chartedDisplacementPlan(edge, 'lead', 'scout').blocker, { kind: 'edge', point: null });
});

test('push previews omit unseen occupants, while committed displacement checks them', () => {
  const battle = position(fixture([
    actor('lead','ally'), actor('guard','enemy'), actor('scout','enemy',{ hidden:true })
  ]), { lead: at(7,1), guard: at(6,1), scout: at(5,1) });
  const forecast = chartedDisplacementPlan(battle, 'lead', 'guard');
  assert.deepEqual(forecast.to, at(5,1));
  assert.equal(forecast.blocker, undefined);
  const committed = applyChartedDisplacement(battle, 'lead', 'guard');
  assert.deepEqual(committed.to, at(6,1));
  assert.deepEqual(committed.blocker, { kind: 'occupied', point: at(5,1) });
});

test('a pull approaches the caster on both axes and stops before the caster’s tile', () => {
  const battle = position(fixture(), { lead: at(7,1), scout: at(5,0) }, {tiles:{}});
  const options = { direction: 'pull', steps: 4 };
  const preview = chartedDisplacementPlan(battle, 'lead', 'scout', options);
  const committed = applyChartedDisplacement(battle, 'lead', 'scout', options);
  assert.deepEqual(preview.path, [at(6,0), at(7,0)]);
  assert.equal(preview.stopped, null);
  assert.deepEqual(committed.path, preview.path);
  assert.deepEqual(chartedPosition(committed.battle, 'scout'), at(7,0));
});

test('area cells form an orthogonal cross, include concealed occupants, and clip at board edges', () => {
  const battle = position(fixture([actor('lead','ally'), actor('scout','enemy',{ hidden:true })]), {
    lead: at(8,1), scout: at(6,1)
  });
  assert.deepEqual(chartedArea(battle, at(6,1)), [at(5,1), at(6,0), at(6,1), at(6,2), at(7,1)]);
  assert.deepEqual(chartedArea(battle, at(0,0)), [at(0,0), at(0,1), at(1,0)]);
  assert.equal(chartedTargetPlan(battle, battle.combatants[0], { ...ranged, area:true }, battle.combatants[1]).legal, true);
});
