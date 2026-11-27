import assert from 'node:assert/strict';
import test from 'node:test';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getCurrentActor, getTimelineEntries } from '../src/combat.js';
import { chartedMoves, chartedSurveyedTiles, chartedTileKey } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { getInterruptReposition } from '../src/interruptReposition.js';
import { getTurnOrderCastReach } from '../src/turnOrderCastReach.js';

const casterId = 'practice-trickster';
const punch = 'straight-punch';
const wind = 'wind-blade';
const pull = 'vacuum-pull';
const opening = {row:6, col:1};
const fixture = () => makeCombatMenuPractice({interrupt:true}).battle;
const read = battle => getTurnOrderCastReach(battle, getTimelineEntries(battle)
  .find(entry => entry.type === 'cast' && entry.actor.id === casterId));
const replace = (battle, id, update) => ({...battle, combatants:battle.combatants.map(unit =>
  unit.id === id ? update(unit) : unit)});
const terrain = (battle, key, feature) => ({...battle, chartedBattlefield:{...battle.chartedBattlefield,
  tiles:{...battle.chartedBattlefield.tiles, [key]:feature}}});
const position = (battle, id, point) => ({...battle, chartedBattlefield:{...battle.chartedBattlefield,
  positions:{...battle.chartedBattlefield.positions, [id]:point}}});

test('only a surveyed reachable move that opens the short interrupt is marked, without mutating or rolling', () => {
  const battle = fixture();
  const preview = read(battle);
  const before = structuredClone(battle);
  const roll = Math.random;
  Math.random = () => assert.fail('A repositioning forecast cannot roll combat');
  try {
    const result = getInterruptReposition(battle, preview, punch);
    const actor = getCurrentActor(battle);
    const route = chartedMoves(battle, actor.id).get('6,1');
    const surveyed = chartedSurveyedTiles(battle, 'ally');
    assert.deepEqual([...result.tiles.keys()], ['6,1']);
    assert.ok(route.path.every(point => surveyed.has(chartedTileKey(point))));
    const candidate = result.tiles.get('6,1');
    assert.equal(candidate.steps, route.path.length);
    assert.deepEqual(candidate.to, opening);
    assert.equal(candidate.option.status, 'ready');
    assert.equal(candidate.option.hitChance, 93);
    assert.deepEqual(candidate.option.route.origin, opening);
    assert.equal(getInterruptReposition(battle, preview, wind), null);
    assert.equal(getInterruptReposition(battle, preview, pull), null);
    assert.equal(getInterruptReposition(battle, {...preview, source:'Analyze'}, punch), null);
  } finally {
    Math.random = roll;
  }
  assert.deepEqual(battle, before);
});

test('blocked Wind Blade suggests both open routes around known cover, starting before any unsaved draft', () => {
  const battle = terrain(fixture(), '7,2', 'rock');
  const actor = getCurrentActor(battle);
  const preview = read(battle);
  assert.equal(preview.interrupt.rows.find(option => option.id === wind).status, 'blocked');
  const moveDraft = createChartedMoveDraft(battle, {row:9, col:1});
  assert.ok(moveDraft);
  const original = getInterruptReposition(battle, preview, wind);
  const stillComparable = getInterruptReposition(battle, preview, wind, {moveDraft});
  assert.deepEqual([...original.tiles.keys()], ['9,1','10,1']);
  assert.deepEqual(stillComparable, original);
  for (const [key, candidate] of original.tiles) {
    assert.equal(candidate.steps, chartedMoves(battle, actor.id).get(key).path.length);
    assert.equal(candidate.option.route.blocker, undefined);
    assert.ok(!candidate.option.route.path.has('7,2'));
  }
  const confirmed = getInterruptReposition(battle, preview, wind, {moveDraft:{...moveDraft, confirmed:true}});
  assert.equal(confirmed.tiles.size, 0);
  assert.match(confirmed.reason, /Undo the confirmed move/);
  const spent = {...battle, chartedBattlefield:{...battle.chartedBattlefield,
    spentMoves:{...battle.chartedBattlefield.spentMoves, [actor.id]:actor.conditionTurn || 0}}};
  const spentPreview = getInterruptReposition(spent, preview, wind);
  assert.equal(spentPreview.tiles.size, 0);
  assert.match(spentPreview.reason, /movement is unavailable/);
});

test('known survivable hazards show the real landing cost, while lethal and hidden cases are safe', () => {
  const battle = terrain(fixture(), '6,1', 'fire');
  const actor = getCurrentActor(battle);
  const preview = read(battle);
  assert.deepEqual(getInterruptReposition(battle, preview, punch).tiles.get('6,1').hazard,
    {label:'Ground fire', damage:10});
  const critical = replace(battle, actor.id, unit => ({...unit, hp:10}));
  const result = getInterruptReposition(critical, preview, punch);
  assert.equal(result.tiles.size, 0);
  assert.match(result.reason, /No surveyed move/);

  const blind = replace(battle, casterId, unit => ({...unit, hidden:true}));
  assert.equal(getInterruptReposition(blind, preview, punch), null);
  const bruise = replace(position(battle, 'practice-bruiser', opening), 'practice-bruiser', unit =>
    ({...unit, hidden:true}));
  assert.deepEqual(getInterruptReposition(bruise, preview, punch), getInterruptReposition(battle, preview, punch));
});

test('a potential area aim appears only if it reaches the caster and releases in time', () => {
  const battle = fixture();
  const actor = getCurrentActor(battle);
  const distant = position(battle, actor.id, {row:11, col:2});
  const late = getInterruptReposition(distant, read(distant), pull);
  assert.equal(late.tiles.size, 0);
  const enoughTime = replace(distant, casterId, unit =>
    ({...unit, casting:{...unit.casting, remainingSteps:3}}));
  const result = getInterruptReposition(enoughTime, read(enoughTime), pull);
  assert.deepEqual([...result.tiles.keys()], ['9,2','10,1','8,2','9,1']);
  const candidate = result.tiles.get('9,2');
  assert.deepEqual(candidate.aim, {row:6, col:1});
  assert.ok(candidate.option.route.footprint.has('5,1'));
});
