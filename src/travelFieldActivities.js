import { createCombat } from './combatFixes.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { skillProfile } from './fieldChecks.js';
import { enterRouteNode, routeActivityAdaptation, routeStatus } from './missionRoute.js';
import { travelRouteNodeKind } from './missionRoutePools.js';
import { ROUTE_MIDPOINT, ROUTE_STAGES } from './missionRouteTopology.js';
import { getJoninKnownTechniqueLabels } from './techniqueLearning.js';
import { isAuthoredFieldActivityKind, universalRouteActivity } from './universalRouteActivities.js';

// The numeric village model and the specialized mission engines all own their
// resource state. Only this view exposes those resources to the shared scenes.
const bad = (run, reason) => ({ ok: false, run, reason });
const activeMission = run => run?.missions?.activeMission;
export const isTravelFieldActivityKind = kind => kind === 'rest' || isAuthoredFieldActivityKind(kind);

function engine(mission) {
  if (!mission || mission.cat || mission.herb) return null;
  if (mission.fieldState && mission.resources?.allies) return { key: 'resources', state: mission.resources, journal: 'fieldState' };
  if (mission.supply?.actors) return { key: 'supply', state: mission.supply, journal: 'supply' };
  if (mission.relay?.actors) return { key: 'relay', state: mission.relay, journal: 'relay' };
  return null;
}

function asCampaign(run, mission) {
  return { ...run, missions: { ...run.missions, activeMission: mission } };
}

function fieldActors(run, source) {
  const owners = new Map([...(run.squad || []).map(member => [member.id, member]), ['player-jonin', run.jonin]]);
  // Generic mission resources are intentionally compact. Restore names, stats,
  // and techniques from the same read-only roster builder used on deployment.
  // Combat's roster is not the source of truth for participation or current HP.
  const party = source.key === 'resources'
    ? Object.entries(source.state.allies).map(([id, actor]) => ({ ...actor, id }))
    : source.state.actors;
  const needCombatRoster = source.key === 'resources' || party.some(actor => !actor.stats || !actor.name);
  const frames = needCombatRoster ? new Map(createCombat(run).combatants.filter(actor => actor.side === 'ally')
    .map(actor => [actor.id, actor])) : new Map();
  const byId = new Map(party.map(actor => [actor.id, actor]));
  const slots = activeMission(run).deployment?.slots;
  const ids = Array.isArray(slots) ? slots : [...byId.keys()];
  return ids.flatMap(id => {
    const saved = byId.get(id), owner = owners.get(id);
    if (!saved || !owner) return [];
    const frame = frames.get(id) || {};
    const jonin = id === 'player-jonin';
    const labels = jonin ? getJoninKnownTechniqueLabels(owner) : owner.visible?.techniques || [];
    const skills = jonin ? owner.fieldSkills || {} : skillProfile(owner, run.seed);
    return [{
      ...frame, ...saved, id,
      name: saved.name || frame.name || owner.name || owner.visible?.name || 'Shinobi',
      hp: campaignFighterUnavailable(owner) ? 0 : saved.hp,
      stats: saved.stats || frame.stats || {},
      techniques: [...new Set([...(saved.techniques || []), ...(frame.actions || []).map(action => action.label), ...labels])],
      fieldSkills: { ...skills, ...(saved.fieldSkills || {}) }
    }];
  });
}

function chartNodes(mission) {
  return mission.travelItinerary.nodes.map(node => ({ ...node, event: travelRouteNodeKind(mission, node) }));
}

function chartVisits(itinerary, stage) {
  // The route engine counts its midpoint anchor as a stage. The mission travel
  // engine records only regular activities, and keeps its checkpoint separately.
  const visits = itinerary.visited.slice();
  if (stage > ROUTE_MIDPOINT) {
    const midpoint = itinerary.nodes.find(node => node.stage === ROUTE_MIDPOINT)?.id;
    if (midpoint && !visits.includes(midpoint)) visits.splice(ROUTE_MIDPOINT - 1, 0, midpoint);
  }
  return visits;
}

const PACK_KEYS = ['carriedPacks', 'sealedPacks', 'storageAccessVersion', 'storageProfiles', 'carriedCacheGear'];
function projection(run, pending, source) {
  const mission = activeMission(run), itinerary = mission.travelItinerary;
  const phase = pending.outcome ? 'resolved' : 'active';
  const routeMap = {
    ...pending.progress, kind: 'travel', nodes: chartNodes(mission),
    visited: chartVisits(itinerary, pending.stage), active: phase === 'active' ? pending.id : null,
    outcome: pending.outcome || null, minimumRecoveryStage: ROUTE_STAGES + 1
  };
  const equipment = Object.fromEntries(PACK_KEYS.filter(key => source.state[key] !== undefined)
    .map(key => [key, source.state[key]]));
  // Legacy shared field activity code looks up either Herb or Cat. The alias is
  // confined to the transient rendering and resolver view, never a saved run.
  const view = {
    stage: 'route', step: routeMap.visited.length, routeMap, log: [], searchPlan: { clues: [] },
    actors: fieldActors(run, source), inventory: source.state.inventory || {}, ...equipment,
    travelActivityToken: pending.token, fieldGearPassivesUsed: source.state.fieldGearPassivesUsed
  };
  // Keep the original travel balance for compact mission resources. The read-only
  // combat frame is not a departure gear snapshot, so do not activate a passive
  // unless the source actor actually carried saved field gear eligibility.
  for (const actor of view.actors) actor.fieldGearIds ??= [];
  return asCampaign(run, { ...mission, status: 'deployed', cat: structuredClone(view) });
}

function routeProgress(route) {
  const { kind, nodes, visited, active, outcome, minimumRecoveryStage, ...progress } = route;
  return structuredClone(progress);
}

export function travelFieldActivityView(run) {
  const mission = activeMission(run), itinerary = mission?.travelItinerary;
  const pending = itinerary?.fieldActivity, source = engine(mission);
  if (!pending || !source || !itinerary.nodes?.some(node =>
    node.id === pending.id && travelRouteNodeKind(mission,node) === pending.kind)) return null;
  return projection(run, pending, source);
}

function fieldActivitySeed(mission, node, kind = node.kind) {
  const { moment, ...progress } = mission.travelItinerary.fieldActivityProgress || {};
  return { id: node.id, stage: node.stage, kind,
    token: `${mission.id}:${node.id}:${kind}`, progress, outcome: null };
}

export function travelFieldActivityUnavailable(run, option) {
  // Even a fully rested squad or a squad with only one awake member may enter
  // this stop. Optional Trail Knots have their own partner check in Recovery.
  if (option?.kind === 'rest') return null;
  if (!isTravelFieldActivityKind(option?.kind)) return null;
  const mission = activeMission(run), itinerary = mission?.travelItinerary, source = engine(mission);
  const node = itinerary?.nodes?.find(entry => entry.id === option.id && entry.kind === option.kind);
  if (!source || !node) return 'This field activity is no longer on the route.';
  const view = projection(run, fieldActivitySeed(mission, node), source);
  return routeActivityAdaptation(view, { ...node, event: node.kind });
}

export function beginTravelFieldActivity(run, option, stop) {
  const mission = activeMission(run), itinerary = mission?.travelItinerary, source = engine(mission);
  if (!['deployed', 'in-field', 'objective-reached'].includes(mission?.status) || !source || !itinerary?.nodes || !itinerary.visited || !itinerary.receipts || itinerary.fieldActivity) {
    return bad(run, 'The selected field activity is no longer available.');
  }
  const node = itinerary.nodes.find(entry => entry.id === option?.id);
  const kind = node && travelRouteNodeKind(mission,node);
  if (!node || !isTravelFieldActivityKind(kind) || kind !== option.kind ||
      node.stage === ROUTE_MIDPOINT || node.stage === ROUTE_STAGES || (stop && stop.stage !== node.stage) ||
      itinerary.receipts[node.id] || option.available === false) {
    return bad(run, 'Choose a reachable field activity.');
  }
  const pending = fieldActivitySeed(mission, node, kind);
  const view = projection(run, pending, source);
  const route = activeMission(view).cat.routeMap;
  const offered = route.nodes.find(entry => entry.id === node.id);
  if (routeStatus(route, offered) !== 'Reachable') return bad(run, 'Choose a reachable field activity.');
  route.active = null;
  const unavailable = routeActivityAdaptation(view, offered);
  if (unavailable) return bad(run, unavailable);
  const entered = enterRouteNode(view, node.id);
  if (!entered.ok) return bad(run, entered.reason);
  pending.progress = routeProgress(activeMission(entered.run).cat.routeMap);
  return { ok: true, run: asCampaign(run, { ...mission, travelItinerary: { ...itinerary, fieldActivity: pending } }) };
}

const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function carryResources(mission, source, before, field) {
  const state = mission[source.key];
  const beforeById = new Map(before.actors.map(actor => [actor.id, actor]));
  function actorChanges(actor) {
    const old = beforeById.get(actor?.id);
    if (!old) return {};
    return Object.fromEntries(['hp', 'chakra', 'supplies', 'fieldSkills', 'techniques']
      .filter(key => !equal(old[key], actor[key]))
      .map(key => [key, structuredClone(actor[key])]));
  }
  if (source.key === 'resources') {
    for (const actor of field.actors) {
      const row = state.allies[actor.id];
      if (!row) continue;
      // Copy runtime values only, retaining the native mission's actor layout,
      // reserves, equipment, integrity and any checkpoint-specific evidence.
      const change = actorChanges(actor);
      if (change.hp !== undefined) Object.assign(row, { hp: change.hp, hpRatio: change.hp / row.maxHp });
      if (change.chakra !== undefined) Object.assign(row, { chakra: change.chakra, chakraRatio: change.chakra / row.maxChakra });
      if (change.supplies) row.supplies = change.supplies;
      if (row.fieldSkills && change.fieldSkills) row.fieldSkills = change.fieldSkills;
    }
  } else {
    state.actors = state.actors.map(saved => {
      const actor = field.actors.find(row => row.id === saved.id);
      return { ...saved, ...actorChanges(actor) };
    });
  }
  if (source.state.inventory && !equal(before.inventory, field.inventory)) state.inventory = structuredClone(field.inventory);
  for (const key of PACK_KEYS) if (source.state[key] !== undefined && !equal(before[key], field[key])) state[key] = structuredClone(field[key]);
  if (!equal(before.fieldGearPassivesUsed, field.fieldGearPassivesUsed)) {
    state.fieldGearPassivesUsed = structuredClone(field.fieldGearPassivesUsed);
  }
}

export function commitTravelFieldActivity(run, projectedNext) {
  const mission = activeMission(run), itinerary = mission?.travelItinerary;
  const pending = itinerary?.fieldActivity, source = engine(mission), projectedMission = activeMission(projectedNext);
  const field = projectedMission?.cat, route = field?.routeMap;
  if (!pending || !source || !route || projectedMission.id !== mission.id ||
      field.travelActivityToken !== pending.token || route.active !== null || route.visited.at(-1) !== pending.id) {
    return bad(run, 'This field activity has already changed.');
  }
  const saved = structuredClone(mission), travel = saved.travelItinerary;
  const already = travel.receipts[pending.id];
  if (pending.outcome) {
    // Continue only acknowledges the existing receipt. Never copy calculator
    // results a second time, even after reloading the outcome screen.
    if (route.outcome !== null || !already || already.acknowledged) return bad(run, 'This field outcome has already changed.');
    already.acknowledged = true;
    delete travel.fieldActivity;
    return { ok: true, run: asCampaign(run, saved), receipt: already };
  }
  if (already || travel.visited.includes(pending.id) || !route.outcome?.text ||
      !equal(route.visited, [...chartVisits(itinerary, pending.stage), pending.id])) {
    return bad(run, 'Resolve the selected activity before continuing.');
  }
  const outcome = structuredClone(route.outcome), progress = routeProgress(route);
  const label = universalRouteActivity(pending.kind).title;
  const receipt = { optionId: pending.id, kind: pending.kind, label, title: label,
    description: outcome.text, acknowledged: false,
    ...(pending.kind === 'rest' && { recovery: recoveryTotals(outcome.recovery) }) };
  carryResources(saved, source, activeMission(projection(run, pending, source)).cat, field);
  travel.visited.push(pending.id);
  travel.receipts[pending.id] = receipt;
  travel.fieldActivity = { ...pending, progress, outcome };
  travel.fieldActivityProgress = progress;
  const journal = saved[source.journal];
  journal.log = [...(journal.log || []), `${label}. ${outcome.text}`];
  // Native practice and relationship resolvers own campaign character growth,
  // records and expertise. Keep those real mutations but replace their view's
  // active-mission alias with the original mission engine and its new receipt.
  return { ok: true, run: asCampaign(projectedNext, saved), receipt };
}

// Keep the aggregate receipt format used by older route summaries and reports.
// The on-screen Recovery ledger reads the saved per-member native outcome.
function recoveryTotals(rows = []) {
  const totals = {hp:0,chakra:0,fatigue:0};
  for (const row of rows) for (const {resource,delta} of row.metrics) {
    if (Object.hasOwn(totals, resource)) totals[resource] += resource === 'fatigue' ? -delta : delta;
  }
  return totals;
}
