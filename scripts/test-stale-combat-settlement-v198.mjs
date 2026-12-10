import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canApplyCombatReport,
  clearCombatCheckpoint,
  loadCombatCheckpoint,
  saveCombatCheckpoint,
} from '../src/combatCheckpoint.js';

const battleId = { id: 'contact-a', missionId: 'route-a', kind: 'routine' };
const report = {
  id: 'original-report', completed: true,
  missionId: battleId.missionId, missionEncounterId: battleId.id, missionEncounterKind: battleId.kind,
};

function campaign({ spec = battleId, status = 'combat', missionId = battleId.missionId, routine = true } = {}) {
  const state = { status, spec };
  return { seed: 'settlement-seed', day: 8, missions: { activeMission: {
    id: missionId,
    ...(routine ? { routineEncounters: { active: state } } : { encounterState: state }),
  } } };
}

test('settlements accept a completed report for the active routine or authored encounter', () => {
  assert.equal(canApplyCombatReport(campaign(), report), true);
  for (const kind of ['mutant-cat', 'herb-v28', 'supply-v24']) {
    const spec = { ...battleId, kind };
    assert.equal(canApplyCombatReport(campaign({ spec, routine: false }), { ...report, missionEncounterKind: kind }), true);
  }
  const dangerousSpec = { id: battleId.id, missionId: battleId.missionId, dangerous: true };
  assert.equal(canApplyCombatReport(campaign({ spec: dangerousSpec, routine: false }), { ...report, missionEncounterKind: 'dangerous' }), true);
});

test('another report ID cannot settle an encounter that has closed or been replaced', () => {
  const stale = { ...report, id: 'second-tab-report' };
  for (const status of ['revealed', 'victory', 'defeat', 'cleared', 'withdrawn']) {
    assert.equal(canApplyCombatReport(campaign({ status }), stale), false);
  }
  assert.equal(canApplyCombatReport(campaign({ spec: { ...battleId, id: 'contact-b' } }), stale), false);
  assert.equal(canApplyCombatReport(campaign({ missionId: 'route-b' }), stale), false);
  assert.equal(canApplyCombatReport({ seed: 'settlement-seed', day: 8 }, stale), false);
  assert.equal(canApplyCombatReport(null, stale), false);
});

test('incomplete, mismatched and partial mission reports are rejected while sandbox reports work', () => {
  for (const fields of [{ completed: false }, { id: '' }, { missionEncounterKind: 'herb-v28' }, { missionEncounterId: null }, { missionId: null }]) {
    assert.equal(canApplyCombatReport(campaign(), { ...report, ...fields }), false);
  }
  assert.equal(canApplyCombatReport(campaign(), { id: 'practice', completed: true }), true);
});

test('a stale tab cannot overwrite or clear the next encounter checkpoint', () => {
  const stored = new Map();
  const originalLocalStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
    removeItem: key => stored.delete(key),
  };
  try {
    const next = { ...battleId, id: 'contact-b' };
    const currentRun = campaign({ spec: next });
    const snapshot = { battle: { missionEncounter: next }, telemetry: { id: 'next-report' } };
    assert.equal(saveCombatCheckpoint(currentRun, snapshot), true);
    assert.equal(saveCombatCheckpoint(currentRun, { battle: { missionEncounter: battleId }, telemetry: report }), false);
    assert.equal(saveCombatCheckpoint(campaign({ status: 'victory' }), { battle: { missionEncounter: battleId }, telemetry: report }), false);
    assert.equal(clearCombatCheckpoint(campaign()), false);
    assert.deepEqual(loadCombatCheckpoint(currentRun).battle, snapshot.battle);
    assert.deepEqual(loadCombatCheckpoint(currentRun).telemetry, snapshot.telemetry);
  } finally {
    globalThis.localStorage = originalLocalStorage;
  }
});
