import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wallRows } from '../src/bandWalls.js';
import {
  chartedBlocksAt, chartedCoverObject, chartedLineOfSight, chartedMovePlan, chartedTile, chartedTileKey, chartedVisible,
  damageChartedCover,
} from '../src/chartedBattlefield.js';
import { chartedTargetCode } from '../src/chartedCombat.js';
import { getAvailableActions, getChartedActionPreview, getCurrentActor, playerAct, restartCombat } from '../src/combat.js';
import { makeEarthWallPractice } from '../src/earthWallPractice.js';

const leader = 'player-jonin';
const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const caster = battle => battle.combatants.find(unit => unit.id === leader);
const aim = (battle, site) => getChartedActionPreview(battle, leader, 'earth-wall', point(site));
const cast = (battle, site) => playerAct(battle, 'earth-wall', chartedTargetCode(point(site)));

test('real charted Earth Wall casts on surveyed soil and dry stone for one normal Chakra cost', () => {
  for (const [site, material, ground, from, to] of [
    ['E8', 'soil', 'open', 'F8', 'D8'],
    ['H6', 'stone', 'raised-ground', 'H8', 'H4'],
  ]) {
    const { battle } = makeEarthWallPractice();
    const tile = point(site);
    const before = structuredClone(battle);
    assert.equal(getCurrentActor(battle).id, leader);
    assert.equal(chartedTile(battle, tile), ground);
    assert.equal(chartedLineOfSight(battle, point(from), point(to)), true);
    assert.equal(chartedBlocksAt(battle, tile), false);
    if (site === 'E8') assert.equal(chartedMovePlan(battle, leader, tile).legal, true);

    const preview = aim(battle, site);
    assert.equal(preview.legal, true, preview.reason);
    assert.equal(preview.material, material);
    assert.equal(preview.range, 4);
    assert.deepEqual(preview.tiles, [tile]);
    assert.equal(preview.wallIntegrity, 40);
    assert.equal(preview.action.originalCost, 12);
    assert.ok(preview.action.cost > 0);
    assert.deepEqual(battle, before, 'Forecast must not create a wall or spend Chakra/time');

    const committed = cast(battle, site);
    assert.equal(caster(committed).chakra, caster(battle).chakra - preview.action.cost);
    assert.notEqual(getCurrentActor(committed).id, leader, 'A successful cast consumes the action');
    assert.equal(chartedTile(committed, tile), 'earth-wall');
    assert.equal(chartedCoverObject(committed, tile)?.hp, 40);
    assert.equal(chartedCoverObject(committed, tile)?.maxHp, 40);
    assert.equal(committed.chartedBattlefield.coverUnderlay[chartedTileKey(tile)], ground);
    assert.equal(chartedBlocksAt(committed, tile), true);
    assert.equal(chartedLineOfSight(committed, point(from), point(to)), false);
    assert.deepEqual(wallRows(committed), [], 'Grid placement does not also create a formation wall');
    if (site === 'E8') assert.equal(chartedMovePlan(committed, leader, tile).legal, false);

    const chipped = damageChartedCover(committed, tile, 17);
    assert.equal(chartedCoverObject(chipped, tile)?.hp, 23);
    const broken = damageChartedCover(chipped, tile, 23);
    assert.equal(chartedCoverObject(broken, tile), null);
    assert.equal(chartedTile(broken, tile), ground);
    assert.equal(chartedBlocksAt(broken, tile), false);
    assert.equal(chartedLineOfSight(broken, point(from), point(to)), true);
  }
});

test('invalid material, occupied, blocked, and out-of-range placements neither charge nor advance the turn', () => {
  const { battle } = makeEarthWallPractice();
  const before = structuredClone(battle);
  for (const [site, material, reason] of [
    ['C7', 'timber', /needs soil or stone.*timber/i],
    ['H7', 'water', /needs soil or stone.*water/i],
    ['G7', 'water', /needs soil or stone.*water/i],
    ['G6', 'stone', /occupied/i],
    ['F8', 'soil', /occupied/i],
    ['G9', 'stone', /obstacle, hazard, or field object/i],
    ['A8', 'soil', /beyond the 4-tile range/i],
  ]) {
    const preview = aim(battle, site);
    assert.equal(preview.legal, false, site);
    assert.equal(preview.material, material, site);
    assert.match(preview.reason, reason, site);
    assert.deepEqual(preview.tiles, []);
    const rejected = cast(battle, site);
    assert.deepEqual(rejected, before, `${site} cannot spend Chakra or time or add a wall`);
    assert.deepEqual(battle, before, `${site} reads and casts leave the original state intact`);
  }
});

test('private occupancy does not leak through forecast and stops the real wall placement without spending', () => {
  const { battle } = makeEarthWallPractice();
  const scout = battle.combatants.find(unit => unit.name === 'Reed Lookout');
  assert.ok(scout);
  const hidden = { ...scout, hidden: true };
  const occupied = { ...battle, combatants: battle.combatants.map(unit => unit.id === scout.id ? hidden : unit),
    chartedBattlefield: { ...battle.chartedBattlefield,
      positions: { ...battle.chartedBattlefield.positions, [scout.id]: point('E8') } } };
  const before = structuredClone(occupied);
  assert.equal(chartedVisible(occupied, 'ally', hidden), false);
  const preview = aim(occupied, 'E8');
  assert.equal(preview.legal, true);
  assert.deepEqual(preview, aim(battle, 'E8'), 'The forecast matches the apparently empty tile');
  const rejected = cast(occupied, 'E8');
  assert.deepEqual(rejected, before, 'The true occupied tile is never overwritten, revealed, or charged');
  assert.equal(chartedCoverObject(rejected, point('E8')), null);
});

test('stock Earth Wall stays a normal band technique and regular charted Reed does not opt in', () => {
  const { run } = makeEarthWallPractice();
  const regular = restartCombat(run);
  assert.equal(regular.chartedBattlefield.earthWallPrototype, undefined);
  const mapped = getAvailableActions(getCurrentActor(regular), regular).find(action => action.id === 'earth-wall');
  assert.equal(mapped?.effect, 'band-wall');
  assert.equal(mapped.disabled, true);
  assert.match(mapped.disabledReason, /formation rules are not yet mapped/i);
  assert.equal(aim(regular, 'E8').legal, false);
  assert.deepEqual(cast(regular, 'E8'), regular);

  const band = restartCombat({ ...run, missions: { ...run.missions, activeMission: null } });
  assert.equal(band.chartedBattlefield, undefined);
  const actor = getCurrentActor(band);
  assert.equal(actor.id, leader);
  const stock = getAvailableActions(actor, band).find(action => action.id === 'earth-wall');
  assert.equal(stock.disabled, false);
  assert.equal(stock.effect, 'band-wall');
  assert.equal(stock.targetType, 'self');
  assert.equal(stock.originalCost, 12);
  const committed = playerAct(band, 'earth-wall', leader);
  assert.equal(caster(committed).chakra, actor.chakra - stock.cost);
  const wall = wallRows(committed).find(entry => entry.sourceId === leader);
  assert.equal(wall?.element, 'Earth');
  assert.equal(wall.integrity, 40);
  assert.ok(wall.expiresAt > committed.gauge.clock);
});
