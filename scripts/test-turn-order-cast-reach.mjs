import assert from 'node:assert/strict';
import test from 'node:test';
import { canPreviewTurnOrderCast, getTurnOrderCastReach } from '../src/turnOrderCastReach.js';
import { castReadReport } from '../src/advancedSensory.js';
import { chartedPosition } from '../src/chartedBattlefield.js';
import { getTimelineEntries } from '../src/combat.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getFieldArchiveReach } from '../src/fieldArchiveReach.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';

function setup() {
  const { battle } = makeCombatMenuPractice({ findings:true });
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
