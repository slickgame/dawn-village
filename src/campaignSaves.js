export const LEGACY_CAMPAIGN_ID = 'legacy';
export const LEGACY_CAMPAIGN_KEY = 'dawn-village-m1-save';
export const CAMPAIGN_SAVE_PREFIX = 'dawn-village-campaign-v1:';

const LEGACY_BACKUP_KEY = 'dawn-village-pre-integration-v6-save';
const campaignIdPattern = /^[a-zA-Z0-9-]{1,80}$/;

function browserStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

function campaignKey(id) {
  if (id === LEGACY_CAMPAIGN_ID) return LEGACY_CAMPAIGN_KEY;
  return typeof id === 'string' && campaignIdPattern.test(id) ? `${CAMPAIGN_SAVE_PREFIX}${id}` : null;
}

function isCampaign(data) {
  const run = data?.run;
  return !!run?.jonin && typeof run.jonin === 'object' && !Array.isArray(run.jonin) &&
    (run.jonin.name == null || typeof run.jonin.name === 'string') && Array.isArray(run.squad) &&
    run.squad.every(member => member && typeof member === 'object' && !Array.isArray(member) &&
      (member.name == null || typeof member.name === 'string'));
}

function decodeCampaign(raw) {
  try {
    const data = JSON.parse(raw);
    return isCampaign(data) ? data : null;
  } catch {
    return null;
  }
}

function campaignRecord(id, data) {
  return {
    id,
    screen: data.screen,
    run: data.run,
    report: data.report,
    savedAt: readDate(data.campaignSave?.savedAt) ? data.campaignSave.savedAt : null,
    lastPlayedAt: readDate(data.campaignSave?.lastPlayedAt) ? data.campaignSave.lastPlayedAt : null,
  };
}

function readCampaignData(id, storage) {
  const key = campaignKey(id);
  if (!storage || !key) return null;
  try { return decodeCampaign(storage.getItem(key)); } catch { return null; }
}

export function readCampaign(id, storage = browserStorage()) {
  const data = readCampaignData(id, storage);
  return data ? campaignRecord(id, data) : null;
}

function readDate(value) {
  if (typeof value !== 'string') return 0;
  const time = Date.parse(value);
  return Number.isFinite(time) && time < 8.64e15 ? time : 0;
}

function lastPlayed(campaign) {
  return readDate(campaign.lastPlayedAt || campaign.savedAt || campaign.run.createdAt);
}

export function listCampaigns(storage = browserStorage()) {
  if (!storage) return [];
  const ids = new Set([LEGACY_CAMPAIGN_ID]);
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(CAMPAIGN_SAVE_PREFIX)) {
        const id = key.slice(CAMPAIGN_SAVE_PREFIX.length);
        if (campaignKey(id) === key) ids.add(id);
      }
    }
  } catch { /* A legacy save may still be directly readable. */ }
  return Array.from(ids, id => readCampaign(id, storage)).filter(Boolean)
    .sort((a, b) => lastPlayed(b) - lastPlayed(a) || a.id.localeCompare(b.id));
}

function timestamp(after = 0) {
  const now = Date.now();
  return new Date(Math.max(now, after + 1)).toISOString();
}

function nextPlayedTimestamp(storage) {
  const [recent] = listCampaigns(storage);
  return timestamp(recent ? lastPlayed(recent) : 0);
}

function newCampaignId() {
  // UUID is available on hosted HTTPS and localhost. Keep a fallback for file builds.
  return globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

export function createCampaign(data, storage = browserStorage()) {
  if (!storage || !isCampaign(data)) return null;
  try {
    const id = newCampaignId();
    const key = campaignKey(id);
    if (!key || storage.getItem(key) !== null) return null;
    const now = nextPlayedTimestamp(storage);
    storage.setItem(key, JSON.stringify({ ...data, campaignSave: { savedAt: now, lastPlayedAt: now } }));
    return id;
  } catch {
    return null;
  }
}

export function saveCampaign(id, update, storage = browserStorage()) {
  const previous = readCampaignData(id, storage);
  if (!previous) return false;
  const data = { ...previous, ...update };
  if (!isCampaign(data)) return false;
  try {
    const now = timestamp(readDate(previous.campaignSave?.lastPlayedAt));
    data.campaignSave = { ...previous.campaignSave, savedAt: now, lastPlayedAt: now };
    storage.setItem(campaignKey(id), JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function markCampaignPlayed(id, storage = browserStorage()) {
  const key = campaignKey(id);
  if (!key || !storage) return false;
  try {
    const raw = storage.getItem(key);
    const data = decodeCampaign(raw);
    if (!data) return false;
    data.campaignSave = { ...data.campaignSave, lastPlayedAt: nextPlayedTimestamp(storage) };
    storage.setItem(key, JSON.stringify(data));
    if (id === LEGACY_CAMPAIGN_ID) {
      try {
        if (!storage.getItem(LEGACY_BACKUP_KEY)) storage.setItem(LEGACY_BACKUP_KEY, raw);
      } catch { /* Optional legacy backup must not stop an existing campaign from opening. */ }
    }
    return true;
  } catch {
    return false;
  }
}
