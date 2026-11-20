import assert from 'node:assert/strict';
import test from 'node:test';
import { combinationTurnWindow, markCombinationTurns } from '../src/combinationTimeline.js';

const turn = id => ({ type: 'actor', actor: { id } });
const cast = id => ({ type: 'cast', actor: { id } });
const cyclone = { primerId: 'primer', partnerId: 'partner', label: 'Shrapnel Cyclone' };

test('a primed combination marks one completion turn and one expiry turn', () => {
  const entries = [cast('partner'), turn('partner'), turn('primer'), turn('partner'), turn('primer')];
  const notes = markCombinationTurns(entries, [cyclone]);
  assert.deepEqual(notes.map(entry => entry.comboRole), [
    undefined, 'Complete Shrapnel Cyclone', 'Shrapnel Cyclone primed · expires here', undefined, undefined,
  ]);
  assert.equal(notes[2].comboCue, 'Shrapnel Cyclone expires');
  assert.equal(entries[1].comboRole, undefined);
});

test('a partner turn after the primer deadline has no completion cue', () => {
  const entries = [turn('opponent'), turn('primer'), turn('partner'), turn('primer')];
  const notes = markCombinationTurns(entries, [cyclone]);
  assert.deepEqual(notes.map(entry => entry.comboRole), [
    undefined, 'Shrapnel Cyclone primed · expires here', undefined, undefined,
  ]);
});

test('the pre-prime forecast counts the next actual turns after the current action', () => {
  const entries = [cast('opponent'), turn('primer'), cast('partner'), turn('partner'), turn('primer')];
  assert.deepEqual(combinationTurnWindow(entries, 'primer', 'partner', 2), { expiryTurn: 4, partnerTurn: 3 });
  assert.deepEqual(combinationTurnWindow(entries.slice(0, 3), 'primer', 'partner', 2), { expiryTurn: -1, partnerTurn: -1 });
});
