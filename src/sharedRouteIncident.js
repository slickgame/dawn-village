import {currentCampaignDay} from './campaignCalendar.js';
import {fieldLearners} from './fieldPractice.js';
import {campaignFighterUnavailable} from './hospitalCare.js';
import {missionIncludesShinobi} from './missionDeployment.js';
import {routeFieldState} from './routeFieldState.js';

const JONIN = 'player-jonin';
const sharedIncidents = {
 cat: {
  kind:'rice-pot-seal', title:'The sealed rice pot',
  text:'A loose paper seal sticks to the lid of an empty rice pot. For a moment it looks officially sealed. Then the breeze peels the paper off.',
  punchline:'classified lunch',
 },
 herb: {
  kind:'crow-marker', title:'The crow and the marker',
  text:'A crow picks up a blank trail marker and hops two stones down the bank. It drops the marker before flying off, and the squad puts it back.',
  punchline:'the patrol’s new quartermaster',
 },
};
export const routeIncidentDetails = kind => Object.values(sharedIncidents).find(incident => incident.kind === kind);
const incidentId = (missionId, nodeId) => missionId + ':shared-incident:' + nodeId;

function incidentState(run) {
 const mission = run?.missions?.activeMission;
 const field = routeFieldState(run);
 const route = field?.routeMap;
 const authored = sharedIncidents[route?.kind];
 return mission?.status === 'deployed' && mission.rank === 'D' &&
  field?.stage === 'route' && authored ? {mission,route,authored} : null;
}

function availableShinobi(run) {
 return fieldLearners(run).filter(actor => {
  const member = actor.id === JONIN ? run.jonin : run.squad.find(entry => entry.id === actor.id);
  return member && (actor.id === JONIN || !member.rank || member.rank === 'Genin') &&
   !campaignFighterUnavailable(member) && missionIncludesShinobi(run, actor.id);
 });
}

// The caller owns this cloned run and has already successfully applied normal Recovery.
export function recordRecoveryIncident(run, node) {
 const state = incidentState(run);
 if (!state) return null;
 const {mission,route,authored} = state;
 const stop = route.nodes.find(entry => entry.id === route.active);
 if (route.sharedIncident || route.outcome || !stop || stop.id !== node?.id ||
  stop.event !== 'rest' || stop.adapted || route.visited.includes(stop.id)) return null;
 const witnessIds = [...new Set(availableShinobi(run).map(actor => actor.id))].sort();
 if (witnessIds.length < 2) return null;
 const source = {
  id:incidentId(mission.id, stop.id), missionId:mission.id, nodeId:stop.id, stage:stop.stage,
  day:currentCampaignDay(run), kind:authored.kind, witnessIds,
 };
 route.sharedIncident = source;
 return source;
}

export function readRouteCallback(run, nodeId, opened = false) {
 const state = incidentState(run);
 if (!state) return null;
 const {mission,route,authored} = state;
 const source = route.sharedIncident;
 const node = route.nodes.find(entry => entry.id === nodeId);
 if (!source || source.response || source.missionId !== mission.id || source.kind !== authored.kind ||
  source.id !== incidentId(mission.id, source.nodeId) || !node || node.event !== 'relationship' ||
  !Number.isInteger(source.stage) || source.stage >= node.stage || !Number.isInteger(source.day) ||
  source.day < 1 || source.day > currentCampaignDay(run) || !Array.isArray(source.witnessIds) ||
  (opened ? source.offeredAt !== node.id || route.active !== node.id : Boolean(source.offeredAt))) return null;
 if (!route.visited.includes(source.nodeId) || !route.nodes.some(entry =>
  entry.id === source.nodeId && entry.event === 'rest' && !entry.adapted && entry.stage === source.stage)) return null;
 const available = availableShinobi(run);
 const present = new Map(available.map(actor => [actor.id,actor]));
 const witnesses = [...new Set(source.witnessIds)].sort().map(id => present.get(id)).filter(Boolean);
 if (witnesses.length < 2) return null;
 return {source,authored,witnesses,available};
}

// Break a live contest/joke tie only when this is the last connected squad
// moment. Any downstream branch counts, regardless of future cast or choices.
export function readLastConnectedCallback(run, nodeId, drillStage) {
 if (!Number.isInteger(drillStage)) return null;
 const callback = readRouteCallback(run, nodeId);
 if (!callback || callback.source.stage >= drillStage) return null;

 const route = routeFieldState(run).routeMap;
 const nodes = new Map(route.nodes.map(node => [node.id, node]));
 const current = nodes.get(nodeId);
 const pending = [...(current.next || [])];
 const visited = new Set([nodeId]);
 while (pending.length) {
  const id = pending.pop();
  if (visited.has(id)) continue;
  visited.add(id);
  const node = nodes.get(id);
  if (!node) continue;
  if (node.stage > current.stage && node.event === 'relationship') return null;
  pending.push(...(node.next || []));
 }
 return callback;
}

export function commitRouteCallback(run, nodeId, mode) {
 const route = routeFieldState(run)?.routeMap;
 const source = route?.sharedIncident;
 const moment = route?.moment;
 if (!source || source.response || source.offeredAt !== nodeId || route.active !== nodeId ||
  moment?.kind !== 'banter' || moment.sourceIncidentId !== source.id) return null;
 route.sharedIncident = {...source,response:mode,fromId:moment.fromId,towardId:moment.towardId};
 return {id:source.id,response:mode,fromId:moment.fromId,towardId:moment.towardId};
}
