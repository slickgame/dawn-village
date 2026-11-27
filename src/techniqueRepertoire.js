import { chartedActionRange } from './chartedBattlefield.js';

export const TECHNIQUES_PER_PAGE = 6;
const STARTER_SHORTCUTS = ['straight-punch', 'wind-blade', 'low-feint', 'healing-palm', 'kunai-throw'];

export function defaultTechniqueFavorites(rows) {
  const present = new Set(rows.map(row => row.id));
  return [...new Set([
    ...STARTER_SHORTCUTS.filter(id => present.has(id)), ...rows.map(row => row.id)
  ])].slice(0, 4);
}

export function toggleTechniqueFavorite(ids, id) {
  return ids.includes(id) ? ids.filter(entry => entry !== id) : [...ids, id];
}

export function techniqueRepertoirePage(rows, { favoriteIds = [], view = 'favorites', discipline = null, page = 0 } = {}) {
  const byId = new Map(rows.map(row => [row.id, row]));
  const filtered = view === 'favorites'
    ? favoriteIds.map(id => byId.get(id)).filter(Boolean)
    : discipline ? rows.filter(row => row.tab === discipline) : rows;
  const pageCount = Math.max(1, Math.ceil(filtered.length / TECHNIQUES_PER_PAGE));
  const pageIndex = Math.min(Math.max(0, Math.trunc(page) || 0), pageCount - 1);
  const start = pageIndex * TECHNIQUES_PER_PAGE;
  return { rows: filtered.slice(start, start + TECHNIQUES_PER_PAGE), total: filtered.length, pageCount, pageIndex };
}

export function techniqueTargetReadout(action) {
  if (!action) return null;
  if (action.chartedArea || action.targetType === 'enemy') {
    const range = chartedActionRange(action);
    return { label: action.chartedArea ? 'Aim range' : 'Range',
      value: range === 1 ? '1 tile' : range + ' tiles',
      kind: action.chartedArea ? 'area' : range === 1 ? 'adjacent' : 'ranged' };
  }
  if (action.effect === 'sensory-pulse') return { label: 'Scan radius', value: '5 tiles', kind: 'area' };
  return { label: 'Target', value: { self: 'Self', ally: 'Ally', any: 'Unit' }[action.targetType] || 'Special', kind: 'target' };
}

export function shortTechniqueReason(reason) {
  if (!reason) return 'Unavailable';
  if (/not yet mapped to this battlefield/i.test(reason)) return 'Not supported on this map';
  if (/not enough chakra|insufficient chakra/i.test(reason)) return 'Not enough chakra';
  return reason;
}

function preferenceKey(campaignKey, actorId) {
  return 'dawn-village-technique-favorites-v1:' + encodeURIComponent(campaignKey) + ':' + encodeURIComponent(actorId);
}

export function readTechniqueFavorites(storage, campaignKey, actorId) {
  if (!campaignKey || !actorId) return null;
  try {
    const value = JSON.parse(storage?.getItem(preferenceKey(campaignKey, actorId)) ?? 'null');
    return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string'))] : null;
  } catch { return null; }
}

export function writeTechniqueFavorites(storage, campaignKey, actorId, ids) {
  if (!campaignKey || !actorId) return;
  try { storage?.setItem(preferenceKey(campaignKey, actorId), JSON.stringify(ids)); }
  catch { /* Keep the current in-memory shortcuts if storage is unavailable. */ }
}

export function techniquePreferenceStorage() {
  try { return globalThis.localStorage; }
  catch { return null; }
}
