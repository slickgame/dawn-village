import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAMPAIGN_SAVE_PREFIX,
  LEGACY_CAMPAIGN_ID,
  LEGACY_CAMPAIGN_KEY,
  createCampaign,
  listCampaigns,
  markCampaignPlayed,
  readCampaign,
  saveCampaign,
} from '../src/campaignSaves.js';
import {
  clearCombatCheckpoint,
  combatCheckpointStatus,
  loadCombatCheckpoint,
  saveCombatCheckpoint,
} from '../src/combatCheckpoint.js';

function memoryStorage(entries = {}) {
  const stored = new Map(Object.entries(entries));
  return {
    get length() { return stored.size; },
    key: index => [...stored.keys()][index] ?? null,
    getItem: key => stored.get(key) ?? null,
    setItem: (key, value) => { stored.set(key, value); },
    removeItem: key => { stored.delete(key); },
  };
}

function assignment(name, day = 1) {
  return {
    screen: 'squad',
    run: { seed: 'same-seed-in-every-fixture', day, jonin: { name }, squad: [{ name: 'Mina' }] },
  };
}

test('preexisting saves remain readable and separate even when campaign seeds match', () => {
  const old = assignment('Toma', 9);
  const raw = JSON.stringify({ ...old, customLegacyReceipt: { retained: true } });
  const storage = memoryStorage({ [LEGACY_CAMPAIGN_KEY]: raw });
  assert.deepEqual(listCampaigns(storage).map(record => [record.id, record.run]), [[LEGACY_CAMPAIGN_ID, old.run]]);
  const first = createCampaign(assignment('Reika'), storage);
  const second = createCampaign(assignment('Reika'), storage);
  assert.ok(first && second);
  assert.notEqual(first, second);
  assert.equal(storage.getItem(LEGACY_CAMPAIGN_KEY), raw);
  assert.deepEqual(listCampaigns(storage).map(record => record.id), [second, first, LEGACY_CAMPAIGN_ID]);
  assert.equal(readCampaign(first, storage).run.seed, old.run.seed);

  assert.ok(markCampaignPlayed(LEGACY_CAMPAIGN_ID, storage));
  assert.equal(listCampaigns(storage)[0].id, LEGACY_CAMPAIGN_ID);
  assert.equal(readCampaign(LEGACY_CAMPAIGN_ID, storage).savedAt, null);
  assert.deepEqual(readCampaign(LEGACY_CAMPAIGN_ID, storage).run, old.run);
  assert.deepEqual(JSON.parse(storage.getItem(LEGACY_CAMPAIGN_KEY)).customLegacyReceipt, { retained: true });
  assert.equal(storage.getItem('dawn-village-pre-integration-v6-save'), raw);
});

test('autosaving one session preserves the other campaign and reads the last opened entry', () => {
  const storage = memoryStorage();
  const first = createCampaign({ ...assignment('Toma'), screen: 'reveal' }, storage);
  const second = createCampaign(assignment('Reika', 6), storage);
  const firstKey = `${CAMPAIGN_SAVE_PREFIX}${first}`;
  const snapshot = storage.getItem(firstKey);
  const updated = assignment('Reika', 8);
  assert.ok(saveCampaign(second, { ...updated, report: { completedDay: 8 } }, storage));
  assert.equal(storage.getItem(firstKey), snapshot);
  assert.equal(readCampaign(first, storage).screen, 'reveal');
  assert.equal(readCampaign(second, storage).run.day, 8);
  assert.deepEqual(readCampaign(second, storage).report, { completedDay: 8 });
  const previousSaveDate = readCampaign(first, storage).savedAt;
  assert.ok(markCampaignPlayed(first, storage));
  assert.equal(listCampaigns(storage)[0].id, first);
  assert.equal(readCampaign(first, storage).savedAt, previousSaveDate);
  assert.equal(saveCampaign('missing', updated, storage), false);
});

test('malformed and unwritable storage cannot destroy an existing campaign', () => {
  const damagedKey = `${CAMPAIGN_SAVE_PREFIX}damaged`;
  const damagedLegacy = '{truncated';
  const storage = memoryStorage({ [LEGACY_CAMPAIGN_KEY]: damagedLegacy, [damagedKey]: '{also-damaged' });
  const id = createCampaign(assignment('Reika'), storage);
  assert.deepEqual(listCampaigns(storage).map(record => record.id), [id]);
  assert.equal(storage.getItem(LEGACY_CAMPAIGN_KEY), damagedLegacy);
  assert.equal(storage.getItem(damagedKey), '{also-damaged');
  const raw = storage.getItem(`${CAMPAIGN_SAVE_PREFIX}${id}`);

  storage.setItem = () => { throw new Error('Quota exceeded'); };
  assert.equal(createCampaign(assignment('Toma'), storage), null);
  assert.equal(saveCampaign(id, assignment('Reika', 20), storage), false);
  assert.equal(markCampaignPlayed(id, storage), false);
  assert.equal(storage.getItem(`${CAMPAIGN_SAVE_PREFIX}${id}`), raw);
  assert.equal(readCampaign(id, storage).run.day, 1);
});

test('each save retains and clears only its own combat checkpoint', () => {
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = memoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  try {
    const run = assignment('Toma').run;
    const first = createCampaign({ screen: 'squad', run }, storage);
    const second = createCampaign({ screen: 'squad', run }, storage);
    assert.ok(saveCombatCheckpoint(run, { battle: { round: 1 } }));
    assert.ok(saveCombatCheckpoint(run, { battle: { round: 6 } }, first));
    assert.ok(saveCombatCheckpoint(run, { battle: { round: 9 } }, second));
    assert.equal(combatCheckpointStatus(run, LEGACY_CAMPAIGN_ID).round, 1);
    assert.equal(loadCombatCheckpoint(run, first).battle.round, 6);
    assert.equal(combatCheckpointStatus(run, second).round, 9);
    assert.ok(clearCombatCheckpoint(run, first));
    assert.equal(loadCombatCheckpoint(run, first), null);
    assert.equal(loadCombatCheckpoint(run, LEGACY_CAMPAIGN_ID).battle.round, 1);
    assert.equal(loadCombatCheckpoint(run, second).battle.round, 9);
  } finally {
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
    else delete globalThis.localStorage;
  }
});
