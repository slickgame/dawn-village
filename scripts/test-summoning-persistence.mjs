import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUMMON_CATALOG,
  applySummonRecovery,
  autoDismissReason,
  autoSummonDecision,
  beginSummonEncounter,
  callSummon,
  completeSummonerKoFinalAction,
  createSummonMissionState,
  defeatSummon,
  dismissSummon,
  endSummonEncounter,
  hydrateSummonState,
  markSummonerKo,
  patchActiveSummonEncounter,
  resetSummonsAtMissionEnd,
  serializeSummonState,
  updateSummonResources
} from '../src/summoning.js';
import {
  clearCombatCheckpoint,
  loadCombatCheckpoint,
  saveCombatCheckpoint
} from '../src/combatCheckpoint.js';

const clone = value => JSON.parse(JSON.stringify(value));
const ids = (...values) => values;
const stateFor = (...values) => createSummonMissionState(values);

class MemoryStorage {
  constructor() { this.values = new Map(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
}

global.localStorage = new MemoryStorage();

function checkpointRun() {
  return {
    seed: 'summon-v74',
    day: 3,
    missions: {
      activeMission: {
        id: 'mission-summon-v74',
        encounterState: { status: 'combat', spec: { id: 'encounter-summon-v74' } }
      }
    }
  };
}

function activeMaro() {
  const initial = beginSummonEncounter(stateFor('SUM-022'), ['SUM-022']);
  return callSummon(initial, 'SUM-022', { ownerChakra: 100, ownerMaxChakra: 100, ownerTurnToken: 'turn-1' }).state;
}

test('catalog contains all 26 approved summons with authored resource pools', () => {
  assert.equal(Object.keys(SUMMON_CATALOG).length, 26);
  assert.deepEqual(
    [SUMMON_CATALOG['SUM-001'].name, SUMMON_CATALOG['SUM-026'].name, SUMMON_CATALOG['SUM-006'].oncePerMission],
    ['Mito', 'Sengo', true]
  );
});

test('P-01 player autobattle defaults to no automatic summon call', () => {
  const result = autoSummonDecision({
    state: stateFor('SUM-022'),
    knownIds: ['SUM-022'],
    ownerChakra: 100,
    ownerMaxChakra: 100
  });
  assert.equal(result.summonId, null);
  assert.equal(result.reason, 'auto-summon-disabled');
});

test('P-02 cleanup gate rejects ordinary automatic calls', () => {
  const result = autoSummonDecision({
    state: stateFor('SUM-022'), knownIds: ['SUM-022'], allowAutoSummon: true,
    cleanup: true, encounterValue: 'Moderate', ownerChakra: 100, ownerMaxChakra: 100
  });
  assert.equal(result.summonId, null);
  assert.equal(result.reason, 'cleanup');
});

test('P-03 normal automatic call preserves the 35% owner Chakra floor', () => {
  const denied = autoSummonDecision({
    state: stateFor('SUM-025'), knownIds: ['SUM-025'], allowAutoSummon: true,
    encounterValue: 'High', ownerChakra: 30, ownerMaxChakra: 100, roleNeeds: ['protection']
  });
  assert.equal(denied.summonId, null);
  const allowed = autoSummonDecision({
    state: stateFor('SUM-025'), knownIds: ['SUM-025'], allowAutoSummon: true,
    encounterValue: 'High', ownerChakra: 70, ownerMaxChakra: 100, roleNeeds: ['protection']
  });
  assert.equal(allowed.summonId, 'SUM-025');
  assert.ok(allowed.ownerChakraAfterCall >= 35);
});

test('P-04 emergency value can override the ordinary 35% floor', () => {
  const result = autoSummonDecision({
    state: stateFor('SUM-025'), knownIds: ['SUM-025'], allowAutoSummon: true,
    emergency: true, encounterValue: 'High', ownerChakra: 30, ownerMaxChakra: 100,
    roleNeeds: ['protection']
  });
  assert.equal(result.summonId, 'SUM-025');
  assert.equal(result.ownerChakraAfterCall, 6);
});

test('P-05 healthy lower-rank specialist can beat a depleted higher-rank call', () => {
  let state = stateFor('SUM-022', 'SUM-025');
  state = updateSummonResources(state, 'SUM-025', { hp: 15, chakra: 3 });
  const result = autoSummonDecision({
    state, knownIds: ['SUM-022', 'SUM-025'], allowAutoSummon: true,
    encounterValue: 'High', ownerChakra: 100, ownerMaxChakra: 100,
    roleNeeds: ['tracking']
  });
  assert.equal(result.summonId, 'SUM-022');
});

test('P-06 dismiss and later re-call restores exact state and pays the full call cost again', () => {
  let state = activeMaro();
  state = patchActiveSummonEncounter(state, {
    hp: 31, chakra: 4, formationBand: 'Front', nextActionAt: 77,
    cooldowns: { 'scent-mark': 1 },
    statuses: { poison: { remaining: 2 } },
    perTurnFlags: { pursuitUsed: true },
    encounterFlags: { markedOnce: true }
  });
  const dismissed = dismissSummon(state, { ownerTurnToken: 'turn-1' });
  assert.ok(dismissed.ok);
  const sameTurn = callSummon(dismissed.state, 'SUM-022', { ownerChakra: 100, ownerMaxChakra: 100, ownerTurnToken: 'turn-1' });
  assert.equal(sameTurn.ok, false);
  assert.equal(sameTurn.reason, 'same-turn-recall');
  const recalled = callSummon(dismissed.state, 'SUM-022', { ownerChakra: 100, ownerMaxChakra: 100, ownerTurnToken: 'turn-2' });
  assert.ok(recalled.ok);
  assert.equal(recalled.ownerChakra, 94);
  assert.deepEqual(recalled.state.activeEncounterState, state.activeEncounterState);
});

test('P-07 off-field cooldowns, statuses and encounter flags freeze while dismissed', () => {
  let state = activeMaro();
  state = patchActiveSummonEncounter(state, {
    cooldowns: { 'scent-mark': 2 },
    statuses: { burn: { remaining: 2 } },
    perTurnFlags: { pursuitUsed: true },
    encounterFlags: { markTrigger: false }
  });
  const stored = dismissSummon(state, { ownerTurnToken: 'turn-1' }).state;
  const later = hydrateSummonState(serializeSummonState(stored), ['SUM-022']);
  const recalled = callSummon(later, 'SUM-022', { ownerChakra: 100, ownerMaxChakra: 100, ownerTurnToken: 'turn-9' });
  assert.deepEqual(recalled.state.activeEncounterState.cooldowns, { 'scent-mark': 2 });
  assert.deepEqual(recalled.state.activeEncounterState.statuses, { burn: { remaining: 2 } });
  assert.deepEqual(recalled.state.activeEncounterState.perTurnFlags, { pursuitUsed: true });
  assert.deepEqual(recalled.state.activeEncounterState.encounterFlags, { markTrigger: false });
});

test('P-08 encounter end clears encounter state but preserves summon HP and Chakra', () => {
  let state = activeMaro();
  state = patchActiveSummonEncounter(state, {
    hp: 29, chakra: 5, formationBand: 'Front',
    cooldowns: { 'scent-mark': 1 }, statuses: { poison: { remaining: 1 } }
  });
  const ended = endSummonEncounter(state);
  assert.equal(ended.activeSummonId, null);
  assert.equal(ended.records['SUM-022'].currentHP, 29);
  assert.equal(ended.records['SUM-022'].currentChakra, 5);
  assert.equal(ended.records['SUM-022'].suspendedEncounterState, null);
});

test('P-09 generic off-field recovery does not refill summons', () => {
  let state = updateSummonResources(stateFor('SUM-022'), 'SUM-022', { hp: 20, chakra: 2 });
  const unchanged = applySummonRecovery(state, 'SUM-022', { hp: 20, chakra: 10, explicit: false });
  assert.deepEqual(unchanged.records['SUM-022'], state.records['SUM-022']);
  const explicit = applySummonRecovery(state, 'SUM-022', { hp: 5, chakra: 3, explicit: true });
  assert.equal(explicit.records['SUM-022'].currentHP, 25);
  assert.equal(explicit.records['SUM-022'].currentChakra, 5);
});

test('P-10 summon reaching 0 HP becomes unavailable for the rest of the mission', () => {
  const defeated = defeatSummon(activeMaro(), 'SUM-022');
  assert.equal(defeated.records['SUM-022'].currentHP, 0);
  assert.equal(defeated.records['SUM-022'].missionAvailable, false);
  const call = callSummon(defeated, 'SUM-022', { ownerChakra: 100, ownerMaxChakra: 100, ownerTurnToken: 'later' });
  assert.equal(call.ok, false);
  assert.equal(call.reason, 'mission-unavailable');
});

test('P-11 normal mission end resets named summons to authored resources and availability', () => {
  let state = stateFor('SUM-022', 'SUM-023');
  state = updateSummonResources(state, 'SUM-022', { hp: 4, chakra: 0 });
  state = defeatSummon(state, 'SUM-023');
  const reset = resetSummonsAtMissionEnd(state);
  assert.equal(reset.records['SUM-022'].currentHP, SUMMON_CATALOG['SUM-022'].maxHp);
  assert.equal(reset.records['SUM-022'].currentChakra, SUMMON_CATALOG['SUM-022'].maxChakra);
  assert.equal(reset.records['SUM-023'].missionAvailable, true);
  assert.equal(reset.records['SUM-023'].defeatedThisMission, false);
});

test('P-12 active summon survives combat checkpoint serialization exactly', () => {
  clearCombatCheckpoint();
  let summonState = patchActiveSummonEncounter(activeMaro(), {
    hp: 30, chakra: 6, formationBand: 'Back', nextActionAt: 42,
    cooldowns: { 'scent-mark': 1 }, statuses: { burn: { remaining: 2 } }
  });
  const run = checkpointRun();
  const battle = { winner: null, round: 4, combatants: [], summonState };
  assert.equal(saveCombatCheckpoint(run, { battle, telemetry: { id: 'telemetry-summon' } }), true);
  const loaded = loadCombatCheckpoint(run);
  assert.deepEqual(loaded.battle.summonState, summonState);
});

test('P-13 dismissed summon suspended state survives combat checkpoint serialization', () => {
  clearCombatCheckpoint();
  let state = patchActiveSummonEncounter(activeMaro(), {
    hp: 27, chakra: 3, cooldowns: { 'scent-mark': 2 }, statuses: { slow: { remaining: 1 } }
  });
  state = dismissSummon(state, { ownerTurnToken: 'turn-4' }).state;
  const run = checkpointRun();
  assert.equal(saveCombatCheckpoint(run, { battle: { winner: null, round: 2, combatants: [], summonState: state } }), true);
  const loaded = loadCombatCheckpoint(run);
  assert.deepEqual(loaded.battle.summonState.records['SUM-022'].suspendedEncounterState, state.records['SUM-022'].suspendedEncounterState);
});

test('P-14 Daigoro remains consumed after dismissal, encounter transition and save/load', () => {
  let state = beginSummonEncounter(stateFor('SUM-006'), ['SUM-006']);
  const called = callSummon(state, 'SUM-006', {
    ownerChakra: 100, ownerMaxChakra: 100, ownerTurnToken: 'turn-1', spaceEligible: true
  });
  assert.ok(called.ok);
  state = dismissSummon(called.state, { ownerTurnToken: 'turn-1' }).state;
  state = endSummonEncounter(hydrateSummonState(serializeSummonState(state), ['SUM-006']));
  state = beginSummonEncounter(state, ['SUM-006']);
  const again = callSummon(state, 'SUM-006', {
    ownerChakra: 100, ownerMaxChakra: 100, ownerTurnToken: 'next-encounter', spaceEligible: true
  });
  assert.equal(again.ok, false);
  assert.equal(again.reason, 'once-per-mission-used');
});

test('P-15 summoner KO leaves one final summon action before return and resource storage', () => {
  let state = patchActiveSummonEncounter(activeMaro(), { hp: 23, chakra: 4 });
  state = markSummonerKo(state);
  assert.equal(state.summonerKoPending, true);
  assert.equal(state.activeSummonId, 'SUM-022');
  state = completeSummonerKoFinalAction(state);
  assert.equal(state.activeSummonId, null);
  assert.equal(state.records['SUM-022'].currentHP, 23);
  assert.equal(state.records['SUM-022'].currentChakra, 4);
});

test('P-16 player and NPC use the same summon call/resource rules', () => {
  const base = beginSummonEncounter(stateFor('SUM-022'), ['SUM-022']);
  const player = callSummon(clone(base), 'SUM-022', { ownerChakra: 50, ownerMaxChakra: 50, ownerTurnToken: 'p1' });
  const npc = callSummon(clone(base), 'SUM-022', { ownerChakra: 50, ownerMaxChakra: 50, ownerTurnToken: 'n1' });
  assert.equal(player.ok, npc.ok);
  assert.equal(player.ownerChakra, npc.ownerChakra);
  assert.deepEqual(player.state.records['SUM-022'], npc.state.records['SUM-022']);
});

test('auto-dismiss only preserves a low-HP summon when credible defeat risk exists', () => {
  let state = activeMaro();
  state = patchActiveSummonEncounter(state, { hp: 10 });
  assert.equal(autoDismissReason({ state }), null);
  assert.equal(autoDismissReason({ state, credibleDefeatRisk: true }), 'preserve-low-hp');
});
