import assert from 'node:assert/strict';
import test from 'node:test';
import { canPreviewTurnOrderCast, getTurnOrderCastReach } from '../src/turnOrderCastReach.js';
import { castReadReport } from '../src/advancedSensory.js';
import { chartedPosition, chartedTileKey } from '../src/chartedBattlefield.js';
import { chartedAreaPlan } from '../src/chartedCombat.js';
import { previewChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { getTimelineEntries } from '../src/combat.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getFieldArchiveReach } from '../src/fieldArchiveReach.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';

function setup(options = { findings:true }) {
  const { battle } = makeCombatMenuPractice(options);
  const entry = getTimelineEntries(battle).find(item => item.type === 'cast' && item.actor.id === 'practice-trickster');
  return { battle, entry };
}

function replaceCaster(battle, id, update) {
  return { ...battle, combatants:battle.combatants.map(unit => unit.id === id ? update(unit) : unit) };
}

function assertUnavailable(battle, entry) {
  assert.equal(canPreviewTurnOrderCast(battle, entry), false);
  assert.equal(getTurnOrderCastReach(battle, entry), null);
}

test('a pending enemy cast uses its caster and the same public map preview as the Cast Read report', () => {
  const { battle, entry } = setup();
  const initial = structuredClone(battle);
  assert.equal(canPreviewTurnOrderCast(battle, entry), true);
  const reach = getTurnOrderCastReach(battle, entry);
  const origin = chartedPosition(battle, entry.actor.id);
  assert.deepEqual(origin, { row:5, col:1 });
  assert.equal(reach.techniqueName, 'Wind Cutter');
  assert.equal(reach.range, 5);
  const subject = fieldInspectionSubjects(battle, origin).find(item => item.title === entry.actor.name);
  assert.deepEqual(reach, getFieldArchiveReach(battle, origin, subject.id, 'Cast Read:Wind Cutter'));
  assert.equal(reach.coverTiles.has('5,2'), true);
  assert.equal(reach.blockedTiles.has('5,3'), true);
  assert.equal(reach.tiles.has('4,2'), false);
  assert.deepEqual(battle, initial);
});

test('the shortcut requires a live named Cast Read even when the cast row shows a named technique', () => {
  const { battle, entry } = setup();
  const id = entry.actor.id;
  const noMark = replaceCaster(battle, id, unit => ({ ...unit, advancedSensory:{} }));
  assert.equal(entry.label, 'Wind Cutter');
  assert.equal(castReadReport(noMark, 'ally', noMark.combatants.find(unit => unit.id === id)), null);
  assertUnavailable(noMark, entry);

  const unidentified = replaceCaster(battle, id, unit => ({ ...unit, bingoEntry:null, identifiedTechniques:{} }));
  assert.equal(castReadReport(unidentified, 'ally', unidentified.combatants.find(unit => unit.id === id))?.name, null);
  assertUnavailable(unidentified, entry);
  assertUnavailable(battle, { ...entry, type:'actor' });
  assertUnavailable(battle, { ...entry, proposed:true });
  assertUnavailable(battle, { ...entry, existing:false });
  assertUnavailable(battle, { ...entry, label:'Unidentified technique' });
  assertUnavailable(battle, { ...entry, actor:{ ...entry.actor, side:'ally' } });
});

test('knowledge follows only the original live cast and a visible caster', () => {
  const { battle, entry } = setup();
  const id = entry.actor.id;
  const confirmed = replaceCaster(battle, id, unit => ({ ...unit, casting:{ ...unit.casting, remainingSteps:2 } }));
  assert.equal(canPreviewTurnOrderCast(confirmed, entry), true);
  const currentEntry = getTimelineEntries(confirmed).find(item => item.type === 'cast' && item.actor.id === id);
  assert.equal(canPreviewTurnOrderCast(confirmed, currentEntry), true);
  const expired = replaceCaster(battle, id, unit => ({ ...unit, casting:{ ...unit.casting, remainingSteps:0 } }));
  assertUnavailable(expired, entry);
  const recast = replaceCaster(battle, id, unit => ({ ...unit, castSequence:unit.castSequence + 1 }));
  assertUnavailable(recast, entry);
  const interrupted = replaceCaster(battle, id, unit => ({ ...unit, casting:null }));
  assertUnavailable(interrupted, entry);
  const hidden = replaceCaster(battle, id, unit => ({
    ...unit, hidden:true, conditions:{ ...unit.conditions, detected:{ remaining:2, markerSide:'ally' } }
  }));
  assertUnavailable(hidden, entry);
  const noRange = replaceCaster(battle, id, unit => ({
    ...unit, casting:{ ...unit.casting, rolledAction:{ ...unit.casting.rolledAction, area:true } }
  }));
  assertUnavailable(noRange, entry);
  assertUnavailable({ ...battle, winner:'ally' }, entry);
});

test('the same named pending cast and Cast Read show the committed unit but Analyze only shows its range', () => {
  const { battle, entry } = setup();
  const origin = chartedPosition(battle, entry.actor.id);
  const subject = fieldInspectionSubjects(battle, origin).find(item => item.title === entry.actor.name);
  const target = battle.combatants.find(unit => unit.id === entry.actor.casting.targetId);
  assert.equal(target.name, 'Ren');
  const read = getTurnOrderCastReach(battle, entry);
  assert.equal(read.castSteps, 1);
  assert.deepEqual(read.intent, {
    kind:'target', targetName:'Ren', aim:chartedPosition(battle,target.id), resolvesIn:1, status:'clear', footprint:new Set()
  });
  assert.deepEqual(read, getFieldArchiveReach(battle, origin, subject.id, 'Cast Read:Wind Cutter'));
  const known = getFieldArchiveReach(battle, origin, subject.id, 'Analyze:Wind Cutter');
  assert.equal(known.range, read.range);
  assert.equal(known.castSteps, undefined);
  assert.equal(known.intent, undefined);

  const drafted = previewChartedMoveDraft(battle, {
    actorId:target.id, to:{row:7,col:1}, path:[{row:7,col:1}]
  });
  const draftSnapshot = structuredClone(drafted);
  const projected = getTurnOrderCastReach(drafted, entry).intent;
  assert.deepEqual(projected.aim,{row:7,col:1});
  assert.equal(projected.targetName,'Ren');
  assert.equal(projected.projected, true);
  assert.deepEqual(drafted, draftSnapshot);
  assert.deepEqual(getTurnOrderCastReach(battle, entry), read);
});

test('a visible target and the cover taking its shot are distinct, while unknown lines yield no hidden blocker', () => {
  const { battle, entry } = setup();
  const targetId = entry.actor.casting.targetId;
  const recognised = replaceCaster(battle, targetId, unit => ({...unit, detectedBy:['enemy']}));
  const relocate = (state, to) => ({...state, chartedBattlefield:{
    ...state.chartedBattlefield, positions:{...state.chartedBattlefield.positions,[targetId]:to}
  }});
  const moved = relocate(recognised, {row:5,col:3});
  const intercepted = getTurnOrderCastReach(moved, entry).intent;
  assert.equal(intercepted.status,'intercepted');
  assert.deepEqual(intercepted.aim,{row:5,col:3});
  assert.deepEqual(intercepted.impact,{row:5,col:2});
  assert.equal(intercepted.interceptName,'Barrier');

  const barrier = replaceCaster(battle, entry.actor.id, unit => ({
    ...unit, casting:{...unit.casting,targetId:'cover:5,2'}
  }));
  assert.equal(getTurnOrderCastReach(barrier, entry).intent, undefined);

  const distant = relocate(recognised,{row:11,col:3});
  const outOfRange = getTurnOrderCastReach(distant, entry).intent;
  assert.equal(outOfRange.status,'out-of-range');
  assert.equal(outOfRange.impact,undefined);

  const limited = {...moved, chartedBattlefield:{
    ...moved.chartedBattlefield, surveyed:{...moved.chartedBattlefield.surveyed,ally:['5,1','5,3']}
  }, chartedMovePreview:{sight:new Set(['5,1']),contacts:new Set([entry.actor.id])}};
  const obscured = getTurnOrderCastReach(limited,entry).intent;
  assert.equal(obscured.status,'uncertain');
  assert.equal(obscured.impact,undefined);
  const clearInFog = {...limited, chartedBattlefield:{
    ...limited.chartedBattlefield, tiles:{...limited.chartedBattlefield.tiles,'5,2':'open'}
  }};
  assert.deepEqual(getTurnOrderCastReach(clearInFog,entry).intent, obscured);
});

test('concealed or invalid commitments reveal the clock but neither aim nor identity', () => {
  const { battle, entry } = setup();
  const hidden = replaceCaster(battle, entry.actor.casting.targetId, unit => ({...unit,hidden:true}));
  const read = getTurnOrderCastReach(hidden, entry);
  assert.equal(read.castSteps,1);
  assert.equal(read.intent,undefined);
  const invalid = replaceCaster(battle, entry.actor.casting.targetId, unit => ({...unit,hp:0}));
  assert.equal(getTurnOrderCastReach(invalid,entry).intent,undefined);
  const cleared = replaceCaster(battle, entry.actor.id, unit => ({
    ...unit, casting:{...unit.casting,targetId:null}
  }));
  assert.equal(getTurnOrderCastReach(cleared,entry).intent,undefined);
});

test('a real pending Vacuum Pull marks only the committed tile and its public engine footprint', () => {
  const { battle, entry } = setup({castArea:true});
  assert.equal(entry.label,'Vacuum Pull');
  const aim = entry.actor.casting.rolledAction.chartedCenter;
  const plan = chartedAreaPlan(battle,entry.actor,entry.actor.casting.rolledAction,aim);
  assert.equal(plan.legal,true);
  const overlay = getTurnOrderCastReach(battle,entry);
  assert.equal(overlay.castSteps,1);
  assert.deepEqual(overlay.intent, {
    kind:'area', aim:{row:8,col:2}, resolvesIn:1, status:'clear', footprint:new Set(plan.tiles.map(chartedTileKey))
  });
  assert.deepEqual(overlay.intent.footprint,new Set(['8,2','7,2','8,1']));

  const hiddenAim = {...battle, chartedBattlefield:{
    ...battle.chartedBattlefield, surveyed:{...battle.chartedBattlefield.surveyed,ally:['5,1']}
  }, chartedMovePreview:{sight:new Set(['5,1']),contacts:new Set([entry.actor.id])}};
  const obscured = getTurnOrderCastReach(hiddenAim,entry);
  assert.equal(obscured.castSteps,1);
  assert.equal(obscured.intent,undefined);
});
