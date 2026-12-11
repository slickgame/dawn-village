export const ROUTE_WAYPOINT_ICONS = Object.freeze({
  aid: 'first-aid',
  chest: 'loot',
  finale: 'cat-finale',
  midpoint: 'cat-survey',
  control: 'chakra-water-step',
  element: 'nature',
  hands: 'hands',
  herbFinale: 'harvest',
  herbSupplies: 'herb-supplies',
  herbSurvey: 'survey',
  key: 'key',
  relationship: 'squad',
  rest: 'recovery-resting-hearth',
  spar: 'spar',
  supplies: 'supplies',
  teach: 'instruction-mentor-student',
  throwing: 'throwing',
});

// This is an art catalogue, not the mission activity registry. The reserved
// Elite icon deliberately has no activity data or roll table entry.
export const ROUTE_A2_ART_KEYS = Object.freeze([
  'hands', 'teach', 'element', 'relationship', 'spar', 'control', 'aid', 'throwing',
  'rest', 'supplies', 'herbSupplies', 'chest', 'key', 'training', 'field-event',
  'skirmish', 'bypass', 'catSurvey', 'catFinale', 'herbSurvey', 'herbFinale',
  'checkpoint', 'finale', 'elite',
]);

const a2Root = '/images/field-dispatch/nodes/a2/';
const sourceRoot = '/images/field-dispatch/nodes/a2-source/';
const a2Keys = new Set(ROUTE_A2_ART_KEYS);
const artAliases = Object.freeze({
  encounter: 'field-event',
  direct: 'bypass',
  skip: 'bypass',
  travel: 'bypass',
  move: 'bypass',
  departure: 'checkpoint',
  objective: 'checkpoint',
  return: 'finale',
});

export function routeWaypointKey(event, { native = false } = {}) {
  // These saved names mean Cat events on native branches, but shared journey
  // milestones in the travel engine. The saved IDs and authored labels stay.
  if (event === 'midpoint') return native ? 'catSurvey' : 'checkpoint';
  if (event === 'finale' && native) return 'catFinale';
  return Object.hasOwn(artAliases, event) ? artAliases[event] : a2Keys.has(event) ? event : null;
}

export const SOURCE_MATCHED_ROUTE_ART = 'a2-source';
export const ROUTE_ART_QUERY = 'route-art';

export function isRoutePoolPreviewHost(hostname) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(hostname) ||
    /^dawn-village-playtest-[a-z0-9-]+-slickgames-projects\.vercel\.app$/.test(hostname);
}

export function isSourceMatchedRouteArt(location = globalThis.location) {
  return isRoutePoolPreviewHost(location?.hostname) &&
    new URLSearchParams(location.search).get(ROUTE_ART_QUERY) === SOURCE_MATCHED_ROUTE_ART;
}

export function routeWaypointArt(event, context) {
  const key = routeWaypointKey(event, context);
  if (!key) return null;
  // The live flag belongs to this URL only. It does not change a route key,
  // encounter table, mission receipt, save, or the non-preview art catalogue.
  const sourceMatched = context?.treatment === 'source'
    ? isRoutePoolPreviewHost(globalThis.location?.hostname)
    : context?.treatment !== 'a2' && isSourceMatchedRouteArt();
  return sourceMatched && key !== 'elite' ? sourceRoot + key + '.webp' : a2Root + key + '.svg';
}
