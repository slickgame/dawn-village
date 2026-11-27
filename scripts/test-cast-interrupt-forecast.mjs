import assert from 'node:assert/strict';
import test from 'node:test';
import { getActionPreview, getCurrentActor, getTimelineEntries } from '../src/combat.js';
import { castReadInterruptChance } from '../src/advancedSensory.js';
import { applyCondition } from '../src/combatConditions.js';
import { interruptionChanceForCast } from '../src/handSignTimeline.js';
import { getFieldArchiveReach } from '../src/fieldArchiveReach.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';
import { getCastInterruptForecast } from '../src/castInterruptForecast.js';
import { createChartedMoveDraft, previewChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getTurnOrderCastReach } from '../src/turnOrderCastReach.js';

const casterId = 'practice-trickster';
const wind = 'wind-blade';
const pull = 'vacuum-pull';
const punch = 'straight-punch';
const row = (report, id) => report.rows.find(option => option.id === id);

function setup() {
  const {battle} = makeCombatMenuPractice({interrupt:true});
  const entry = getTimelineEntries(battle).find(event => event.type === 'cast' && event.actor.id === casterId);
  return {battle, entry, caster:entry.actor, actor:getCurrentActor(battle)};
}

function replace(battle, id, update) {
  return {...battle, combatants:battle.combatants.map(unit => unit.id === id ? update(unit) : unit)};
}

test('both Cast Read entries show one-turn answers and reuse real damage and hit odds without rolling', () => {
  const {battle, entry, caster, actor} = setup();
  const original = structuredClone(battle);
  const roll = Math.random;
  try {
    Math.random = () => { throw Error('An interrupt preview must never roll'); };
    const forecast = getTurnOrderCastReach(battle, entry).interrupt;
    assert.equal(forecast.actorName, actor.name);
    assert.equal(forecast.projected, false);
    const allocation = getActionPreview(battle, actor.id, wind, caster.id);
    const estimate = damage => castReadInterruptChance(interruptionChanceForCast(caster, caster.casting, damage), actor, caster);
    const blade = row(forecast, wind);
    assert.equal(blade.status, 'ready');
    assert.equal(blade.hitChance, allocation.hitChance);
    assert.equal(blade.minChance, estimate(allocation.minDamage));
    assert.equal(blade.maxChance, estimate(allocation.maxDamage));
    assert.equal(row(forecast, pull).status, 'late');
    assert.equal(row(forecast, punch).status, 'range');

    const point = battle.chartedBattlefield.positions[caster.id];
    const subject = fieldInspectionSubjects(battle, point).find(subject => subject.title === caster.name);
    assert.deepEqual(getFieldArchiveReach(battle, point, subject.id, 'Cast Read:Wind Cutter').interrupt, forecast);
    assert.equal(getFieldArchiveReach(battle, point, subject.id, 'Analyze:Wind Cutter').interrupt, undefined);
  } finally {
    Math.random = roll;
  }
  assert.deepEqual(battle, original);
});

test('area wind-ups that tie use actual combatant order, and earlier ones suggest a scouted aim', () => {
  const {battle, entry, actor} = setup();
  const remaining = steps => replace(battle, casterId, unit => ({...unit, casting:{...unit.casting, remainingSteps:steps}}));
  const tied = remaining(2);
  assert.equal(tied.combatants.find(unit => unit.id === casterId || unit.id === actor.id).id, actor.id);
  const answer = row(getTurnOrderCastReach(tied, entry).interrupt, pull);
  assert.equal(answer.status, 'ready');
  assert.deepEqual(answer.aim, {row:5, col:1});
  const enemyFirst = state => ({...state, combatants:state.combatants.slice().reverse()});
  assert.equal(row(getTurnOrderCastReach(enemyFirst(tied), entry).interrupt, pull).status, 'late');
  assert.equal(row(getTurnOrderCastReach(enemyFirst(remaining(3)), entry).interrupt, pull).status, 'ready');
});

test('read-only technique routes distinguish a shot, a late tile aim, and limited melee reach', () => {
  const {battle, entry} = setup();
  const forecast = getTurnOrderCastReach(battle, entry).interrupt;
  const blade = row(forecast, wind);
  assert.equal(blade.route.kind, 'direct');
  assert.deepEqual(blade.route.origin, {row:8, col:2});
  assert.deepEqual(blade.route.target, {row:5, col:1});
  assert.deepEqual([...blade.route.path], ['8,2', '7,2', '6,1', '5,1']);
  assert.equal(blade.route.footprint.size, 0);

  const vacuum = row(forecast, pull);
  assert.equal(vacuum.status, 'late');
  assert.equal(vacuum.route.kind, 'area');
  assert.deepEqual(vacuum.route.aim, {row:5, col:1});
  assert.deepEqual(vacuum.route.footprint, new Set(['4,1', '5,1', '6,1']));
  assert.deepEqual([...vacuum.route.path], [...blade.route.path]);

  const short = row(forecast, punch);
  assert.equal(short.status, 'range');
  assert.deepEqual([...short.route.path], ['8,2', '7,2']);
  assert.deepEqual(short.route.target, blade.route.target);
});

test('solid cover, fully absorbed hits, and unavailable moves cannot be counted as interruption options', () => {
  const {battle, entry, actor} = setup();
  const board = battle.chartedBattlefield;
  const rock = {...battle, chartedBattlefield:{...board, tiles:{...board.tiles, '7,2':'rock'}}};
  const blocked = row(getTurnOrderCastReach(rock, entry).interrupt, wind);
  assert.equal(blocked.status, 'blocked');
  assert.match(blocked.reason, /Rock intercepts at C8/);
  assert.deepEqual(blocked.route.blocker, {row:7, col:2});
  assert.deepEqual([...blocked.route.path], ['8,2', '7,2']);
  assert.deepEqual(blocked.route.target, {row:5, col:1});
  const shield = replace(battle, casterId, unit => applyCondition(unit, 'barrier', 'chakra', {integrity:300, turns:2}));
  const absorbed = row(getTurnOrderCastReach(shield, entry).interrupt, wind);
  assert.equal(absorbed.status, 'unavailable');
  assert.match(absorbed.reason, /No estimated HP damage/);
  const exhausted = replace(battle, actor.id, unit => ({...unit, chakra:0}));
  const unavailable = row(getTurnOrderCastReach(exhausted, entry).interrupt, wind);
  assert.equal(unavailable.status, 'unavailable');
  assert.match(unavailable.reason, /chakra/);
  assert.equal(unavailable.route, undefined);
});

test('the public ray stops before fog and suppresses even known cover beyond it', () => {
  const {battle, entry, actor} = setup();
  const board = battle.chartedBattlefield;
  const withoutSurvey = (tiles, survey) => ({
    ...battle,
    // Match the draft's frozen pre-move sightings to give the squad a public
    // contact on the caster while the space between them is unsurveyed.
    chartedMovePreview:{actorId:actor.id, sight:new Set(survey), contacts:new Set([casterId])},
    chartedBattlefield:{...board, surveyed:{...board.surveyed, ally:survey}, tiles:{...board.tiles, ...tiles}}
  });
  const survey = ['8,2', '6,1', '5,1'];
  const clear = row(getTurnOrderCastReach(withoutSurvey({'7,2':'open', '6,1':'wall'}, survey), entry).interrupt, wind);
  const hiddenRock = row(getTurnOrderCastReach(withoutSurvey({'7,2':'rock', '6,1':'wall'}, survey), entry).interrupt, wind);
  assert.deepEqual(clear, hiddenRock);
  assert.equal(clear.reason, 'Line to the caster cannot be confirmed');
  assert.equal(clear.route.gap, true);
  assert.equal(clear.route.blocker, undefined);
  assert.deepEqual([...clear.route.path], ['8,2']);

  const cornerSurvey = [...survey, '7,2', '6,2'];
  const corner = row(getTurnOrderCastReach(withoutSurvey({'6,2':'wall', '7,1':'open'}, cornerSurvey), entry).interrupt, wind);
  assert.equal(corner.route.gap, true);
  assert.equal(corner.route.blocker, undefined);
  assert.deepEqual([...corner.route.path], ['8,2', '7,2']);
});

test('a move draft updates the read-only interruption forecast without altering either state', () => {
  const {battle, entry} = setup();
  const origin = structuredClone(battle);
  const move = createChartedMoveDraft(battle, {row:6, col:1});
  assert.ok(move);
  const drafted = previewChartedMoveDraft(battle, move);
  const draftSnapshot = structuredClone(drafted);
  const forecast = getTurnOrderCastReach(drafted, entry).interrupt;
  assert.equal(forecast.projected, true);
  assert.equal(row(forecast, punch).status, 'ready');
  assert.deepEqual([...row(forecast, punch).route.path], ['6,1', '5,1']);
  assert.equal(row(getTurnOrderCastReach(battle, entry).interrupt, punch).status, 'range');
  assert.deepEqual(drafted, draftSnapshot);
  assert.deepEqual(battle, origin);
});

test('unread, hidden, or non-allied turns do not produce an interruption report', () => {
  const {battle, entry, actor} = setup();
  const unread = replace(battle, casterId, unit => ({...unit, advancedSensory:{}}));
  assert.equal(getCastInterruptForecast(unread, unread.combatants.find(unit => unit.id === casterId)), null);
  const hidden = replace(battle, casterId, unit => ({...unit, hidden:true}));
  assert.equal(getTurnOrderCastReach(hidden, entry), null);
  const locked = replace(battle, actor.id, unit => ({...unit, actionLocked:true}));
  assert.equal(getTurnOrderCastReach(locked, entry).interrupt, undefined);
});
