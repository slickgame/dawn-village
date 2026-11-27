import assert from 'node:assert/strict';
import test from 'node:test';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getCurrentActor, getTimelineEntries, playerAct } from '../src/combat.js';
import { meterSpeed } from '../src/combatConditions.js';
import { chartedMoves, chartedPosition, chartedSurveyedTiles, chartedTileKey } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { getFieldArchiveReach } from '../src/fieldArchiveReach.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';
import { getInterruptReposition, getInterruptRepositionReturn, stageInterruptReposition } from '../src/interruptReposition.js';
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
    assert.equal(candidate.recoveryAdded, 15);
    assert.deepEqual(candidate.from, {row:8, col:2});
    assert.deepEqual(candidate.path, [{row:7, col:2}, {row:6, col:2}, opening]);
    assert.deepEqual(candidate.path, route.path);
    assert.deepEqual(candidate.to, opening);
    assert.equal(candidate.option.status, 'ready');
    assert.equal(candidate.option.hitChance, 93);
    assert.deepEqual(candidate.option.route.origin, opening);
    assert.ok(!candidate.option.route.path.has(chartedTileKey(candidate.from)));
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
    const move = chartedMoves(battle, actor.id).get(key);
    assert.deepEqual(candidate.from, move.from);
    assert.deepEqual(candidate.path, move.path);
    assert.deepEqual(candidate.path.at(-1), move.to);
    assert.equal(candidate.steps, move.path.length);
    assert.equal(candidate.option.route.blocker, undefined);
    assert.ok(!candidate.option.route.path.has('7,2'));
  }
  const committed = resolveChartedMoveDraft(battle, {...moveDraft, confirmed:true});
  assert.equal(committed.ready, true);
  assert.deepEqual(committed.path, original.tiles.get('9,1').path);
  const confirmed = getInterruptReposition(battle, preview, wind, {moveDraft:{...moveDraft, confirmed:true}});
  assert.equal(confirmed.tiles.size, 0);
  assert.equal(confirmed.hazards.size, 0);
  assert.match(confirmed.reason, /Undo the confirmed move/);
  const spent = {...battle, chartedBattlefield:{...battle.chartedBattlefield,
    spentMoves:{...battle.chartedBattlefield.spentMoves, [actor.id]:actor.conditionTurn || 0}}};
  const spentPreview = getInterruptReposition(spent, preview, wind);
  assert.equal(spentPreview.tiles.size, 0);
  assert.match(spentPreview.reason, /movement is unavailable/);
});

test('known hazards warn with actual landing cost but never advertise an interrupt or odds', () => {
  const battle = terrain(fixture(), '6,1', 'fire');
  const actor = getCurrentActor(battle);
  const preview = read(battle);
  const plan = getInterruptReposition(battle, preview, punch);
  assert.equal(plan.tiles.size, 0);
  assert.deepEqual([...plan.hazards.keys()], ['6,1']);
  assert.match(plan.reason, /stop the move/);
  const warning = plan.hazards.get('6,1');
  assert.deepEqual(warning.hazard, {point:opening, label:'Ground fire', damage:10, kind:'fire'});
  assert.equal(warning.recoveryAdded, 15);
  assert.equal(warning.option, undefined);
  assert.equal(warning.aim, undefined);
  const draft = createChartedMoveDraft(battle, opening);
  const committed = resolveChartedMoveDraft(battle, {...draft, confirmed:true});
  assert.equal(committed.ok, true);
  assert.equal(committed.ready, false);
  assert.equal(committed.stopped, 'fire');
  assert.deepEqual(committed.path, warning.path);
  assert.deepEqual(committed.to, warning.to);
  assert.equal(getCurrentActor(committed.state).hp, actor.hp - warning.hazard.damage);
  assert.equal(getCurrentActor(committed.state).pendingFormationRecovery, warning.recoveryAdded);
  const critical = replace(battle, actor.id, unit => ({...unit, hp:10}));
  const result = getInterruptReposition(critical, preview, punch);
  assert.equal(result.tiles.size, 0);
  assert.deepEqual(result.hazards.get('6,1'), warning);

  const blind = replace(battle, casterId, unit => ({...unit, hidden:true}));
  assert.equal(getInterruptReposition(blind, preview, punch), null);
  const bruise = replace(position(battle, 'practice-bruiser', opening), 'practice-bruiser', unit =>
    ({...unit, hidden:true}));
  assert.deepEqual(getInterruptReposition(bruise, preview, punch), getInterruptReposition(battle, preview, punch));
});

test('a known wire snare is terminal, so the farther safe move uses the actual detour', () => {
  const battle = terrain(terrain(fixture(), '7,2', 'rock'), '9,1', 'snare');
  const result = getInterruptReposition(battle, read(battle), wind);
  assert.deepEqual([...result.tiles.keys()], ['10,1']);
  assert.deepEqual([...result.hazards.keys()], ['9,1']);
  const snag = result.hazards.get('9,1');
  assert.deepEqual(snag.path, [{row:9,col:2}, {row:9,col:1}]);
  assert.deepEqual(snag.hazard, {point:{row:9,col:1}, label:'Wire snare', damage:12, kind:'snare'});
  assert.equal(snag.recoveryAdded, 10);
  const safe = result.tiles.get('10,1');
  assert.deepEqual(safe.path, [{row:9,col:2}, {row:10,col:2}, {row:10,col:1}]);
  assert.equal(safe.recoveryAdded, 15);
  assert.equal(safe.hazard, undefined);
  const draft = createChartedMoveDraft(battle, safe.to);
  const committed = resolveChartedMoveDraft(battle, {...draft, confirmed:true});
  assert.equal(committed.ready, true);
  assert.deepEqual(committed.path, safe.path);
  assert.equal(getCurrentActor(committed.state).hp, getCurrentActor(battle).hp);
  assert.equal(getCurrentActor(committed.state).pendingFormationRecovery, safe.recoveryAdded);
});

test('forecast recovery is movement-only and is applied to the next gauge schedule when the turn ends', () => {
  const source = terrain(fixture(), '7,2', 'rock');
  const actor = getCurrentActor(source);
  const battle = replace(source, actor.id, unit => ({...unit, pendingFormationRecovery:7}));
  const moves = getInterruptReposition(battle, read(battle), wind).tiles;
  const original = structuredClone(battle);
  const readyNow = battle.gauge.readyAt[actor.id];
  const roll = Math.random;
  Math.random = () => 0.99;
  try {
    for (const [key, expected] of [['9,1',10], ['10,1',15]]) {
      const candidate = moves.get(key);
      const draft = createChartedMoveDraft(battle, candidate.to);
      assert.equal(candidate.recoveryAdded, expected);
      const forecast = previewChartedMoveDraft(battle, draft);
      assert.equal(getCurrentActor(forecast).pendingFormationRecovery, 7 + expected);
      assert.equal(forecast.gauge.readyAt[actor.id], readyNow);
      const committed = resolveChartedMoveDraft(battle, {...draft, confirmed:true});
      assert.equal(committed.ready, true);
      assert.equal(getCurrentActor(committed.state).pendingFormationRecovery, 7 + expected);
      assert.equal(committed.state.gauge.readyAt[actor.id], readyNow);
      const next = playerAct(committed.state, 'guard', actor.id);
      const acted = next.combatants.find(unit => unit.id === actor.id);
      assert.equal(acted.pendingFormationRecovery, undefined);
      assert.equal(next.gauge.readyAt[actor.id], readyNow + (100 + 7 + expected) / meterSpeed(acted));
    }
  } finally {
    Math.random = roll;
  }
  assert.deepEqual(battle, original);
});

test('an undisclosed obstruction cannot change forecast recovery, but only traveled tiles actually charge', () => {
  const battle = fixture();
  const bruise = replace(position(battle, 'practice-bruiser', {row:6,col:2}), 'practice-bruiser', unit =>
    ({...unit, hidden:true}));
  const publicPlan = getInterruptReposition(bruise, read(bruise), punch).tiles.get('6,1');
  assert.deepEqual(publicPlan, getInterruptReposition(battle, read(battle), punch).tiles.get('6,1'));
  assert.equal(publicPlan.recoveryAdded, 15);
  const draft = createChartedMoveDraft(bruise, publicPlan.to);
  const stopped = resolveChartedMoveDraft(bruise, {...draft, confirmed:true});
  assert.equal(stopped.ready, false);
  assert.equal(stopped.stopped, 'obstruction');
  assert.deepEqual(stopped.path, [{row:7,col:2}]);
  assert.equal(getCurrentActor(stopped.state).pendingFormationRecovery, 5);
});

test('a possible move past public sight cannot reveal the hidden route or hazard', () => {
  const battle = fixture();
  const actor = getCurrentActor(battle);
  const origin = {row:7,col:3};
  const shadow = '5,2';
  const grid = battle.chartedBattlefield;
  const solo = {...battle, chartedBattlefield:{...grid, surveyed:{...grid.surveyed, ally:[]},
    positions:{...grid.positions,[actor.id]:origin}, tiles:{'6,3':'wall'}},
    combatants:battle.combatants.map(unit => unit.side === 'ally' && unit.id !== actor.id
      ? {...unit, hp:0} : unit)};
  const hidden = terrain(solo, shadow, 'snare');
  assert.equal(chartedSurveyedTiles(hidden, 'ally').has(shadow), false);
  assert.equal(chartedMoves(hidden, actor.id).get(shadow).hazard, null);
  const muted = getInterruptReposition(hidden, read(hidden), punch);
  assert.deepEqual([...muted.tiles.keys()], ['6,1']);
  assert.equal(muted.hazards.size, 0);
  assert.deepEqual(muted, getInterruptReposition(solo, read(solo), punch));
  const revealed = {...hidden, chartedBattlefield:{...hidden.chartedBattlefield,
    surveyed:{...grid.surveyed, ally:[shadow]}}};
  const warning = getInterruptReposition(revealed, read(revealed), punch).hazards.get(shadow);
  assert.deepEqual(warning.from, origin);
  assert.deepEqual(warning.path.map(chartedTileKey), ['7,2','6,2',shadow]);
  assert.equal(warning.hazard.kind, 'snare');

  const scouted = terrain(revealed, shadow, 'open');
  const candidate = getInterruptReposition(scouted, read(scouted), punch).tiles.get(shadow);
  assert.ok(candidate);
  const unseen = stageInterruptReposition(hidden, read(hidden), punch, candidate);
  assert.equal(unseen.ok, false);
  assert.match(unseen.reason, /surveyed move/);
  assert.deepEqual(unseen, stageInterruptReposition(solo, read(solo), punch, candidate));
});

test('the combat command can veto the otherwise legal grid routes for a locked actor', () => {
  const battle = fixture();
  const actor = getCurrentActor(battle);
  const locked = replace(battle, actor.id, unit => ({...unit,
    conditions:{...unit.conditions, paralysis:{remaining:1, revision:1}}}));
  assert.ok(chartedMoves(locked, actor.id).size);
  const result = getInterruptReposition(locked, read(locked), punch);
  assert.equal(result.tiles.size, 0);
  assert.equal(result.hazards.size, 0);
  assert.match(result.reason, /movement is unavailable/);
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

test('staging creates precisely the standard unconfirmed draft, replacing or revisiting an unconfirmed move', () => {
  const battle = fixture();
  const preview = read(battle);
  const candidate = getInterruptReposition(battle, preview, punch).tiles.get('6,1');
  const moveDraft = createChartedMoveDraft(battle, {row:9,col:2});
  const before = structuredClone({battle, moveDraft});
  const roll = Math.random;
  Math.random = () => assert.fail('Staging a route cannot roll combat');
  try {
    const outcome = stageInterruptReposition(battle, preview, punch, candidate, {moveDraft});
    assert.equal(outcome.ok, true);
    assert.deepEqual(outcome.draft, createChartedMoveDraft(battle, opening));
    assert.deepEqual(outcome.draft.path, candidate.path);
    assert.equal(outcome.draft.confirmed, false);
    assert.deepEqual(stageInterruptReposition(battle, preview, punch, candidate, {moveDraft:outcome.draft}), outcome);
    assert.deepEqual(resolveChartedMoveDraft(battle, outcome.draft), {ok:false, ready:false, state:battle});
    assert.equal(stageInterruptReposition(previewChartedMoveDraft(battle, moveDraft), preview, punch, candidate).ok, false);
  } finally {
    Math.random = roll;
  }
  assert.deepEqual({battle, moveDraft}, before);
});

test('staging never overwrites a confirmed draft, silently reroutes, or stages a hazard', () => {
  const battle = terrain(fixture(), '7,2', 'rock');
  const preview = read(battle);
  const original = getInterruptReposition(battle, preview, wind);
  const b10 = original.tiles.get('9,1');
  const b11 = original.tiles.get('10,1');
  const existing = createChartedMoveDraft(battle, {row:10,col:2});
  const confirmed = {...existing, confirmed:true};
  const confirmedCopy = structuredClone(confirmed);
  assert.deepEqual(stageInterruptReposition(battle, preview, wind, b11, {moveDraft:confirmed}),
    {ok:false,reason:'Undo the confirmed move before staging another.'});
  assert.deepEqual(confirmed, confirmedCopy);

  const snagged = terrain(battle, '9,1', 'snare');
  const now = read(snagged);
  const updated = getInterruptReposition(snagged, now, wind);
  const existingCopy = structuredClone(existing);
  for (const stale of [b10, b11, {...b11, path:b11.path.slice(1)}]) {
    const rejected = stageInterruptReposition(snagged, now, wind, stale, {moveDraft:existing});
    assert.equal(rejected.ok, false);
    assert.match(rejected.reason, /surveyed move/);
    assert.equal(rejected.draft, undefined);
  }
  assert.deepEqual(existing, existingCopy);
  assert.equal(stageInterruptReposition(snagged, now, wind, updated.hazards.get('9,1')).ok, false);
  const accepted = stageInterruptReposition(snagged, now, wind, updated.tiles.get('10,1'));
  assert.equal(accepted.ok, true);
  assert.notDeepEqual(accepted.draft.path, b11.path);
  assert.deepEqual(accepted.draft.path, updated.tiles.get('10,1').path);
});

test('staging rechecks the current turn, live identified cast, selected technique, and release timing', () => {
  const battle = fixture();
  const actor = getCurrentActor(battle);
  const preview = read(battle);
  const candidate = getInterruptReposition(battle, preview, punch).tiles.get('6,1');
  const nextTurn = {...battle, gauge:{...battle.gauge, clock:battle.gauge.clock + 1}};
  assert.equal(getCurrentActor(nextTurn).id, actor.id);
  assert.match(stageInterruptReposition(nextTurn, read(nextTurn), punch, candidate).reason, /surveyed move/);
  assert.equal(stageInterruptReposition(battle, preview, wind, candidate).ok, false);
  assert.equal(stageInterruptReposition(battle, {...preview, techniqueName:'Wrong cast'}, punch, candidate).ok, false);

  const newCast = replace(battle, casterId, unit => ({...unit, castSequence:unit.castSequence + 1}));
  assert.ok(getInterruptReposition(newCast, read(newCast), punch).tiles.has('6,1'));
  assert.match(stageInterruptReposition(newCast, preview, punch, candidate).reason, /forecast is no longer current/);
  const released = replace(battle, casterId, unit => ({...unit, casting:null}));
  assert.match(stageInterruptReposition(released, preview, punch, candidate).reason, /forecast is no longer current/);

  const distant = position(battle, actor.id, {row:11,col:2});
  const enoughTime = replace(distant, casterId, unit => ({...unit, casting:{...unit.casting, remainingSteps:3}}));
  const area = getInterruptReposition(enoughTime, read(enoughTime), pull).tiles.get('9,2');
  assert.equal(stageInterruptReposition(enoughTime, read(enoughTime), pull, area).ok, true);
  assert.match(stageInterruptReposition(distant, read(distant), pull, area).reason, /before release/);
});

test('a forecast handoff restores exactly the selected technique and uses fresh range and odds after Undo', () => {
  const battle = terrain(fixture(), '7,2', 'rock');
  const preview = read(battle);
  const initialRow = preview.interrupt.rows.find(r => r.id === wind);
  const candidate = getInterruptReposition(battle, preview, wind).tiles.get('9,1');
  assert.equal(initialRow.status, 'blocked');
  const {draft, returnToken} = stageInterruptReposition(battle, preview, wind, candidate);
  assert.ok(returnToken);
  for (const oldData of ['candidate', 'draft', 'path', 'to', 'aim', 'option', 'reach', 'hitChance']) {
    assert.equal(returnToken[oldData], undefined);
  }
  assert.equal(getInterruptRepositionReturn(previewChartedMoveDraft(battle, draft), returnToken), null);

  // A change to public cover/steps on the same turn must not restore the old blocked route or its odds.
  const reopenedBattle = replace(terrain(battle, '7,2', 'open'), casterId, unit =>
    ({...unit, casting:{...unit.casting, remainingSteps:2}}));
  const before = structuredClone(reopenedBattle);
  const roll = Math.random;
  Math.random = () => assert.fail('Reopening a forecast cannot roll combat');
  try {
    const returned = getInterruptRepositionReturn(reopenedBattle, returnToken);
    assert.equal(returned.techniqueId, wind);
    assert.equal(returned.entry.actor.id, casterId);
    assert.equal(returned.entry.existing, true);
    assert.deepEqual(returned.reach, read(reopenedBattle));
    assert.notEqual(returned.reach, preview);
    assert.equal(returned.reach.castSteps, 2);
    const newRow = returned.reach.interrupt.rows.find(row => row.id === returned.techniqueId);
    assert.equal(newRow.status, 'ready');
    assert.notEqual(newRow.hitChance, initialRow.hitChance);
    assert.equal(getInterruptReposition(reopenedBattle, returned.reach, returned.techniqueId), null);
  } finally {
    Math.random = roll;
  }
  assert.deepEqual(reopenedBattle, before);
});

test('Archive Cast Read can return to the same named forecast even beyond the order window', () => {
  const battle = replace(fixture(), casterId, unit => ({...unit,
    casting:{...unit.casting, remainingSteps:40}}));
  assert.equal(read(battle), null);
  const origin = chartedPosition(battle, casterId);
  const subject = fieldInspectionSubjects(battle, origin).find(item => item.title === 'Roadside Trickster');
  const archive = getFieldArchiveReach(battle, origin, subject.id, 'Cast Read:Wind Cutter');
  const candidate = getInterruptReposition(battle, archive, punch).tiles.get('6,1');
  const {returnToken} = stageInterruptReposition(battle, archive, punch, candidate);
  const returned = getInterruptRepositionReturn(battle, returnToken);
  assert.equal(returned.techniqueId, punch);
  assert.deepEqual(returned.reach, archive);
  assert.notEqual(returned.reach, archive);
});

test('forecast return expires on changed turn, moved actor, hidden/unread/recast enemy, or nonhighlightable technique', () => {
  const battle = terrain(fixture(), '7,2', 'rock');
  const active = getCurrentActor(battle);
  const preview = read(battle);
  const candidate = getInterruptReposition(battle, preview, wind).tiles.get('9,1');
  const {returnToken} = stageInterruptReposition(battle, preview, wind, candidate);
  assert.ok(getInterruptRepositionReturn(battle, returnToken));
  const unavailable = replace(battle, active.id, unit => ({...unit, chakra:0}));
  const row = read(unavailable).interrupt.rows.find(opt => opt.id === wind);
  assert.ok(row && row.status === 'unavailable' && !row.route);
  for (const stale of [
    unavailable,
    {...battle, gauge:{...battle.gauge, clock:battle.gauge.clock + 1}},
    position(battle, active.id, candidate.to),
    {...battle, winner:'ally'},
    replace(battle, casterId, unit => ({...unit, casting:null})),
    replace(battle, casterId, unit => ({...unit, castSequence:unit.castSequence + 1})),
    replace(battle, casterId, unit => ({...unit, hidden:true})),
    replace(battle, casterId, unit => ({...unit, advancedSensory:{}})),
    replace(battle, casterId, unit => ({...unit, bingoEntry:null, identifiedTechniques:{}})),
    replace(battle, casterId, unit => ({...unit, casting:{...unit.casting, remainingSteps:0}}))
  ]) assert.equal(getInterruptRepositionReturn(stale, returnToken), null);
  assert.equal(getInterruptRepositionReturn(battle, {...returnToken, techniqueId:'no-longer-in-the-forecast'}), null);
});

test('legacy unsequenced casts require the same live casting object, not a matching replacement', () => {
  const battle = replace(fixture(), casterId, unit => ({...unit, castSequence:undefined}));
  const preview = read(battle);
  const candidate = getInterruptReposition(battle, preview, punch).tiles.get('6,1');
  const {returnToken} = stageInterruptReposition(battle, preview, punch, candidate);
  const sameCast = replace(battle, casterId, unit => ({...unit}));
  assert.equal(getInterruptRepositionReturn(sameCast, returnToken).techniqueId, punch);

  const substituted = replace(battle, casterId, unit => ({...unit, casting:{...unit.casting}}));
  assert.deepEqual(read(substituted), preview);
  assert.equal(stageInterruptReposition(substituted, read(substituted), punch, candidate).ok, false);
  assert.equal(getInterruptRepositionReturn(substituted, returnToken), null);
  assert.equal(getInterruptRepositionReturn(battle, JSON.parse(JSON.stringify(returnToken))), null);
});
