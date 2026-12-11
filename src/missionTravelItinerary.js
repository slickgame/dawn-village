import { addPractice, skillProfile } from './fieldChecks.js';
import { rngFromSeed } from './generator.js';
import { rollDrop } from './missionRewards.js';
import { ROUTE_RECOVERY_BALANCE } from './routeRecovery.js';
import { ACTIVITY_ROUTE_STAGES, createMissionTravelTopology, ROUTE_MIDPOINT, ROUTE_STAGES } from './missionRouteTopology.js';
import { isGuaranteedTravelStop, rollTravelRouteActivities, travelRouteActivityWeights, travelRouteNodeKind } from './missionRoutePools.js';
import { beginTravelFieldActivity, isTravelFieldActivityKind, travelFieldActivityUnavailable } from './travelFieldActivities.js';
import { AUTHORED_FIELD_ACTIVITY_KINDS, universalRouteActivity } from './universalRouteActivities.js';
import { isReedSkirmishEnabled, reedRouteSkirmishUnavailable, visitReedRouteSkirmish } from './reedRouteSkirmish.js';
import { applyReedSkirmishStartingCondition } from './reedSkirmishPlaytest.js';

const LEGACY_VERSION = 1;
const VERSION = 2;
const MIDPOINT = ROUTE_MIDPOINT;
const OUTBOUND = ACTIVITY_ROUTE_STAGES.filter(stage => stage < MIDPOINT);
const HOMEWARD = ACTIVITY_ROUTE_STAGES.filter(stage => stage > MIDPOINT);
const FIELD_SKILL = 'Reconnaissance';
const DRILL_PRACTICE = 10;
const artRoot = '/images/mission-debrief/cel-icons/';
const legs = ['outbound', 'return'];
const options = Object.freeze([
  { id: 'rest', kind: 'rest', category: 'Rest', label: 'Sheltered clearing', icon: 'gate',
    description: 'Rest the conscious squad. Restore up to 5% of maximum HP and Chakra and ease up to 5 fatigue.' },
  { id: 'training', kind: 'training', category: 'Training', label: 'Scouting drill', icon: 'spark',
    description: 'Practice reading tracks and landmarks. A conscious student earns 10 Reconnaissance practice.' },
  { id: 'supplies', kind: 'supplies', category: 'Supplies', label: 'Search for supplies', icon: 'bag',
    description: 'Check a roadside shelter. You might find supplies to carry on this mission.' },
  { id: 'encounter', kind: 'encounter', category: 'Chance encounter', label: 'Unknown encounter', icon: 'compass',
    description: 'Investigate a roadside disturbance. Something might be learned, found, or shared. The outcome is unknown.' },
]);
const authoredOptions = [...AUTHORED_FIELD_ACTIVITY_KINDS, 'field-event', 'skirmish'].map(kind => {
  const activity = universalRouteActivity(kind);
  return {id:kind,kind,category:activity.legendLabel,label:activity.title,description:activity.detail,art:activity.icon};
});
const optionsByKind = new Map([...options,...authoredOptions].map(option=>[option.kind,option]));
const formerDirect = {id:'direct', kind:'direct', category:'Travel record', label:'Travel record', available:false, art:artRoot+'map.webp'};
const contactEnded = ['defeat', 'withdrawn', 'combat'];
const bad = (run, reason) => ({ ok: false, run, reason });

function engineState(mission) {
  if (mission?.fieldState && mission.resources) return { key: 'resources', state: mission.resources, native: true };
  if (mission?.supply) return { key: 'supply', state: mission.supply, native: false };
  if (mission?.relay) return { key: 'relay', state: mission.relay, native: false };
  return null;
}

function partyRows(mission) {
  const engine = engineState(mission);
  if (!engine) return [];
  return engine.native
    ? Object.entries(engine.state.allies || {}).map(([id, actor]) => ({ id, ...actor }))
    : engine.state.actors || [];
}

function trainee(run, mission) {
  const eligible = partyRows(mission).filter(actor => actor.id !== 'player-jonin' && actor.hp > 0);
  return eligible.flatMap(actor => {
    const member = (run.squad || []).find(row => row.id === actor.id);
    if (!member || (actor.fieldSkills || skillProfile(member, run.seed))[FIELD_SKILL]?.tier === 'Master') return [];
    return [{ actor, member, name: member.name || member.visible?.name || actor.name || 'A student' }];
  })[0] || null;
}

function currentLeg(mission) {
  if (![LEGACY_VERSION, VERSION].includes(mission?.travelItinerary?.version) ||
    contactEnded.includes(mission.encounterState?.status) ||
    contactEnded.includes(mission.routineEncounters?.active?.status) || mission.fieldState?.routeComplete) return null;
  if (mission.fieldState) {
    const index = mission.fieldState.currentNodeIndex;
    if (mission.fieldState.nodes[index]?.type === 'return') return 'return';
    return index === 1 ? 'outbound' : null;
  }
  if (mission.supply) {
    if (mission.supply.stage === 'triage') return 'outbound';
    if (mission.supply.stage === 'return') return 'return';
  }
  if (mission.relay && !mission.relay.withdrawn) {
    if (mission.relay.stage === 'route') return 'outbound';
    if (mission.relay.stage === 'return') return 'return';
  }
  return null;
}

// Only called as part of a new deployment transaction. Existing in-flight
// saves are never enrolled retroactively, and Cat/Herb retain their own DAG.
export function initializeMissionTravel(run) {
  let mission = run?.missions?.activeMission;
  if (mission?.status !== 'deployed' || mission.cat || mission.herb || mission.travelItinerary || !engineState(mission)) return run;
  const prototype = isReedSkirmishEnabled(run);
  if (prototype) {
    run = applyReedSkirmishStartingCondition(run);
    mission = run.missions.activeMission;
  }
  // Each row rolls in its own seed namespace. The actual encounters, supplies
  // rolls and path generation do not consume these random draws.
  let priorSingle = false;
  const stageActivities = new Map(ACTIVITY_ROUTE_STAGES.map(stage => {
    if (stage === MIDPOINT+1) priorSingle = false;
    const rng = rngFromSeed(`travel-pool-v2:${run.seed || 'campaign'}:${mission.id}:${stage}`);
    const minimumGuaranteed = priorSingle || rng() < .45 ? 2 : 1;
    const drawn = rollTravelRouteActivities(travelRouteActivityWeights(mission, stage),rng,minimumGuaranteed);
    priorSingle = drawn.filter(isGuaranteedTravelStop).length === 1;
    return [stage,drawn];
  }));
  // Plan links around the drawn activities, so an unavailable partner,
  // lesson or gear requirement never cuts off the only route forward.
  // Persist that entire decision graph rather than redrawing it in play.
  if (prototype) {
    // The two explicit preview saves get the exact same fixed comparison.
    // The other eleven stages retain the ordinary seeded itinerary.
    stageActivities.set(1, ['skirmish', 'field-event', 'hands']);
  }
  const guaranteed = prototype
    ? kind => kind === 'field-event' || isGuaranteedTravelStop(kind)
    : isGuaranteedTravelStop;
  const nodes = createMissionTravelTopology(`travel:${run.seed || 'campaign'}:${mission.id}`, stageActivities, guaranteed)
    .map(node => prototype && node.kind === 'encounter' ? { ...node, kind: 'field-event' } : node);
  const travelItinerary = { version: VERSION, nodes, visited: [], receipts: {} };
  return {
    ...run, missions: { ...run.missions, activeMission: { ...mission, travelItinerary } }
  };
}

function choiceFor(run, mission, leg, kind, id = kind, reachable = true) {
  const def = optionsByKind.get(kind);
  if (!def) return null;
  const option = {
    ...def, id, art: def.art || artRoot + def.icon + '.webp',
    ...(kind === 'rest' && mission.travelItinerary.version === VERSION ? {
      category: 'Recovery', label: universalRouteActivity('rest').title,
      art: universalRouteActivity('rest').icon, description: universalRouteActivity('rest').detail
    } : {}),
    ...(mission.relay && kind === 'supplies' ? {
      label: 'Forage for supplies', description: 'Gather one route ration without using any relay equipment.'
    } : {})
  };
  const unavailableReason = !reachable ? 'This trail is not connected to your last stop.'
    : kind === 'training' && !trainee(run, mission) ? 'Requires a conscious student who can still gain practice.'
    : kind === 'supplies' && mission.relay && leg === 'return'
      ? 'The relay camp has already ended, so you cannot use another route ration.'
      : kind === 'skirmish' ? reedRouteSkirmishUnavailable(run)
        : travelFieldActivityUnavailable(run, option);
  return { ...option, reachable, available: !unavailableReason, ...(unavailableReason ? { unavailableReason } : {}) };
}

function choicesFor(run, mission, leg, receipt) {
  const choices = options.map(option => choiceFor(run, mission, leg, option.kind));
  // Old two-fork saves might already have a no-effect travel receipt. This is
  // a record only, never a selectable stop or a conversion into rewards.
  if (receipt?.kind === 'direct') choices.push(formerDirect);
  return choices;
}

function stageId(mission, stage) {
  return `${mission.id}:travel:stage:${stage}`;
}

function graphNodeId(mission, node) {
  return stageId(mission, node.stage)+':'+node.id;
}

function longTravelStop(run, mission, leg) {
  const route = mission.travelItinerary;
  if (!Array.isArray(route.nodes) || !Array.isArray(route.visited) || !route.receipts) return null;
  const visited = route.visited.map(id => route.nodes.find(node => node.id === id)).filter(Boolean);
  const complete = stage => visited.some(node => node.stage === stage && route.receipts[node.id]?.acknowledged);
  if (leg === 'return' && !OUTBOUND.every(complete)) return null;
  const legStages = leg === 'outbound' ? OUTBOUND : HOMEWARD;
  const stage = legStages.find(row => !complete(row));
  if (stage == null) return null;
  const row = route.nodes.filter(node => node.stage === stage);
  const selected = row.find(node => route.visited.includes(node.id));
  const previous = route.nodes.find(node => node.stage === stage - 1 &&
    (stage === MIDPOINT + 1 || (route.visited.includes(node.id) && route.receipts[node.id]?.acknowledged)));
  const available = new Set(previous?.next || (stage === 1 ? row.map(node => node.id) : []));
  const receipt = selected ? route.receipts[selected.id] : null;
  const activityNumber = ACTIVITY_ROUTE_STAGES.indexOf(stage) + 1;
  return {
    id: stageId(mission, stage), stage, leg, activityNumber, totalActivities: ACTIVITY_ROUTE_STAGES.length,
    totalStages: ROUTE_STAGES, title: `Stage ${stage} · Choose a travel stop`,
    description: 'Choose one connected stop in this row. Your lane determines which stops you can reach next.',
    receipt,
    options: row.map(node => {
      const kind = travelRouteNodeKind(mission,node,row);
      const option = kind === 'direct' ? {...formerDirect,id:node.id}
        : choiceFor(run, mission, leg, kind, node.id, available.has(node.id));
      if (!option) return null;
      return {...option,lane:node.lane};
    }).filter(Boolean)
  };
}

export function missionTravelStop(run) {
  const mission = run?.missions?.activeMission;
  const leg = currentLeg(mission);
  if (!leg || !partyRows(mission).some(actor => actor.hp > 0)) return null;
  if (mission.travelItinerary.version === VERSION) return longTravelStop(run, mission, leg);
  const stop = mission.travelItinerary.stops?.[leg];
  if (!stop || stop.receipt?.acknowledged) return null;
  return {
    ...stop, leg,
    title: leg === 'outbound' ? 'Choose an outbound stop' : 'Choose a return stop',
    description: 'Choose a stop. Every option rejoins the required mission route.',
    options: choicesFor(run, mission, leg, stop.receipt)
  };
}

function rest(run, mission) {
  const engine = engineState(mission);
  const { resourceFraction, fatigue } = ROUTE_RECOVERY_BALANCE;
  const rows = engine.native ? Object.values(engine.state.allies || {}) : engine.state.actors;
  const people = new Set(partyRows(mission).filter(actor => actor.hp > 0).map(actor => actor.id));
  const recovery = { hp: 0, chakra: 0, fatigue: 0 };
  for (const actor of rows) {
    if (!(actor.hp > 0)) continue; // rest never revives a knocked-out unit
    for (const [resource, max, ratio] of [['hp','maxHp','hpRatio'], ['chakra','maxChakra','chakraRatio']]) {
      if (!Number.isFinite(actor[max]) || actor[max] <= 0 || !Number.isFinite(actor[resource])) continue;
      const gain = Math.max(0, Math.min(actor[max] - actor[resource], Math.ceil(actor[max] * resourceFraction)));
      actor[resource] += gain;
      if (engine.native) actor[ratio] = Math.min(1, actor[resource] / actor[max]);
      recovery[resource] += gain;
    }
  }
  const ease = owner => {
    if (!owner || !Number.isFinite(owner.fatigue) || owner.fatigue <= 0) return owner;
    const decrease = Math.min(owner.fatigue, fatigue);
    recovery.fatigue += decrease;
    return { ...owner, fatigue: owner.fatigue - decrease };
  };
  if (people.has('player-jonin') && run.jonin) run.jonin = ease(run.jonin);
  if (run.squad) run.squad = run.squad.map(member => people.has(member.id)
    ? { ...member, development: ease(member.development) }
    : member);
  const effects = [
    recovery.hp && `+${recovery.hp} HP`,
    recovery.chakra && `+${recovery.chakra} Chakra`,
    recovery.fatigue && `−${recovery.fatigue} fatigue`
  ].filter(Boolean);
  return { recovery, description: effects.length ? `Squad totals: ${effects.join(' · ')}.` : 'The squad is already rested. No resources changed.' };
}

function training(run, mission) {
  const person = trainee(run, mission);
  if (!person) return { description: 'No student could gain practice at this stop.' };
  const engine = engineState(mission);
  if (engine.native) {
    run.squad = run.squad.map(member => member.id === person.member.id
      ? { ...member, fieldSkills: addPractice(skillProfile(member, run.seed), { [FIELD_SKILL]:DRILL_PRACTICE }) }
      : member);
  } else {
    const gains = engine.state.gains ||= {};
    const skills = gains[person.actor.id] ||= {};
    skills[FIELD_SKILL] = (skills[FIELD_SKILL] || 0) + DRILL_PRACTICE;
  }
  return { practice: { actorId:person.actor.id, skill:FIELD_SKILL, amount:DRILL_PRACTICE },
    description: `${person.name} gained ${DRILL_PRACTICE} Reconnaissance practice.` };
}

function supply(mission, leg, method, nodeId) {
  if (mission.relay) {
    mission.relay.rations = (mission.relay.rations || 0) + 1;
    return { description: 'Added 1 field ration to the relay supplies.', rations: 1 };
  }
  const engine = engineState(mission);
  const drop = rollDrop(mission.id, 'travel:'+leg+':'+(nodeId ? nodeId+':' : '')+method, 'field');
  if (drop.rarity === 'None') return { description: 'The shelter held no usable supplies.' };
  const inventory = engine.state.inventory ||= {};
  for (const [item, quantity] of Object.entries(drop.items)) inventory[item] = (inventory[item] || 0) + quantity;
  const collected = { ...drop, status:'collected' };
  if (engine.key === 'supply') engine.state.loot = [...(engine.state.loot || []), collected];
  return { description: `Added ${drop.label} to the squad’s carried supplies.`, drop: collected };
}

function encounter(run, mission, leg, nodeId) {
  // A real seeded roadside event, not an extra battle or a change to a
  // mandatory combat map. Inspecting this node does not reveal its outcome.
  const draw = rngFromSeed(mission.id+':travel-encounter:'+leg+(nodeId ? ':'+nodeId : ''))();
  const relayAfterCamp = Boolean(mission.relay && leg === 'return');
  if ((draw < 1/3 || (draw < 2/3 && relayAfterCamp)) && trainee(run, mission)) {
    const outcome = training(run, mission);
    return { ...outcome, title:'Passing mapmaker', description:'A passing mapmaker shares a quick lesson. '+outcome.description };
  }
  if (draw < 2/3 && !relayAfterCamp) {
    const outcome = supply(mission, leg, 'encounter', nodeId);
    return { ...outcome, title:'Shelter keeper', description:'A shelter keeper points out a place to check. '+outcome.description };
  }
  const outcome = rest(run, mission);
  return { ...outcome, title:'Passing rain', description:'A brief shower gives the squad a chance to shelter. '+outcome.description };
}

export function resolveMissionTravelStop(run, stopId, optionId) {
  const stop = missionTravelStop(run);
  const itineraryNow = run?.missions?.activeMission?.travelItinerary;
  if (!stop || stop.id !== stopId || stop.receipt || itineraryNow?.fieldActivity || itineraryNow?.reedSkirmish) {
    return bad(run, 'That travel stop has already changed.');
  }
  const option = stop.options.find(row => row.id === optionId);
  if (!option?.available) return bad(run, option?.unavailableReason || 'Choose an available travel activity.');
  if (option.kind === 'skirmish') return visitReedRouteSkirmish(run, option, stop);
  if (run.missions.activeMission.travelItinerary.version === VERSION && isTravelFieldActivityKind(option.kind)) {
    return beginTravelFieldActivity(run, option, stop);
  }
  const mission = structuredClone(run.missions.activeMission);
  const next = { ...run, missions: { ...run.missions, activeMission: mission } };
  const itinerary = mission.travelItinerary;
  const long = itinerary.version === VERSION;
  const nodeId = long ? optionId : undefined;
  const outcome = option.kind === 'rest' ? rest(next, mission)
    : option.kind === 'training' ? training(next, mission)
    : option.kind === 'supplies' ? supply(mission, stop.leg, 'search', nodeId)
    : option.kind === 'encounter' || option.kind === 'field-event' ? encounter(next, mission, stop.leg, nodeId) : null;
  if (!outcome) return bad(run, 'This stop is no longer available.');
  const receipt = {
    optionId, kind:option.kind, label:option.label, title:option.label,
    ...outcome, acknowledged:false
  };
  if (long) {
    itinerary.visited.push(optionId);
    itinerary.receipts[optionId] = receipt;
  } else itinerary.stops[stop.leg].receipt = receipt;
  const line = `${receipt.title}. ${receipt.description}`;
  const journal = mission.fieldState || mission.supply || mission.relay;
  journal.log = [...(journal.log || []), line];
  return { ok:true, run:next, receipt };
}

export function continueMissionTravel(run, stopId) {
  const stop = missionTravelStop(run);
  const itineraryNow = run?.missions?.activeMission?.travelItinerary;
  if (!stop || stop.id !== stopId || !stop.receipt || itineraryNow?.fieldActivity || itineraryNow?.reedSkirmish) {
    return bad(run, 'Resolve the activity before continuing.');
  }
  const mission = structuredClone(run.missions.activeMission);
  const itinerary = mission.travelItinerary;
  if (itinerary.version === VERSION) itinerary.receipts[stop.receipt.optionId].acknowledged = true;
  else itinerary.stops[stop.leg].receipt.acknowledged = true;
  return { ok:true, run:{ ...run, missions:{ ...run.missions, activeMission:mission } } };
}

export function missionTravelLoot(mission) {
  const route = mission?.travelItinerary;
  if (!mission?.fieldState || !route) return [];
  if (route.version === VERSION) return (route.visited || [])
    .map(id => route.receipts?.[id]?.drop).filter(Boolean);
  if (route.version !== LEGACY_VERSION) return [];
  return legs.map(leg => route.stops?.[leg]?.receipt?.drop).filter(Boolean);
}

const PATH_LABEL = { current:'You are here', reached:'Completed', blocked:'Locked', available:'Available', ahead:'Ahead' };

function longTravelItineraryStages(run, mission) {
  const route = mission.travelItinerary, field = mission.fieldState;
  if (!Array.isArray(route.nodes) || !Array.isArray(route.visited) || !route.receipts) return [];
  const byId = new Map(route.nodes.map(node => [node.id, node]));
  const active = missionTravelStop(run);
  const phase = (mission.supply || mission.relay)?.stage;
  const fieldNode = field?.nodes[field.currentNodeIndex];
  const outboundDone = OUTBOUND.every(stage => route.visited.some(id =>
    byId.get(id)?.stage === stage && route.receipts[id]?.acknowledged));
  const returnDone = HOMEWARD.every(stage => route.visited.some(id =>
    byId.get(id)?.stage === stage && route.receipts[id]?.acknowledged));
  const atReturn = fieldNode?.type === 'return' || phase === 'return' || returnDone;
  const midway = field?.nodes.find(node => node.type === 'objective')?.label ||
    (mission.supply ? 'Recover the cargo' : mission.relay ? 'Restore the relay' : mission.destination || 'Mission objective');
  const finale = field?.nodes.find(node => node.type === 'return')?.label || 'Return to Dawn';
  const liveOptions = new Map(active?.options.map(option => [option.id, option]) || []);
  return Array.from({ length: ROUTE_STAGES }, (_, index) => {
    const stage = index + 1;
    const checkpoint = stage === MIDPOINT || stage === ROUTE_STAGES;
    const nodes = route.nodes.filter(node => node.stage === stage);
    const taken = nodes.find(node => route.visited.includes(node.id));
    return {
      id: stageId(mission, stage), stage,
      label: checkpoint ? `Stage ${stage} · Required stop` : `Stage ${stage}`,
      nodes: nodes.map(node => {
        const edges = node.next.map(id => byId.get(id)).filter(Boolean).map(next => graphNodeId(mission, next));
        if (checkpoint) {
          const state = stage === MIDPOINT ? atReturn ? 'reached' : outboundDone ? 'current' : 'ahead'
            : field?.routeComplete ? 'reached' : returnDone ? 'current' : 'ahead';
          return {id:graphNodeId(mission,node), stage, lane:1, kind:node.kind, label:stage === MIDPOINT ? midway : finale,
            statusLabel: state === 'ahead' ? 'Required' : PATH_LABEL[state], state, selectable:false, next:edges};
        }
        const live = liveOptions.get(node.id);
        const activity = travelRouteNodeKind(mission,node,nodes);
        const kind = live || (activity === 'direct' ? formerDirect : optionsByKind.get(activity));
        const receipt = route.receipts[node.id];
        const missed = !!taken && taken.id !== node.id;
        const state = receipt ? receipt.acknowledged ? 'reached' : 'current' : missed ? 'blocked'
          : live ? live.available ? 'available' : 'blocked' : 'ahead';
        return {
          id:graphNodeId(mission,node), choiceId:node.id, stage, lane:node.lane, kind:activity,
          category:kind?.category, label:kind?.label || 'Travel activity', art:kind?.art || (kind?.icon ? artRoot + kind.icon + '.webp' : undefined),
          state, statusLabel:missed ? 'Not taken' : `${kind?.category || 'Travel activity'} · ${live && !live.reachable ? 'Unreachable' : live && !live.available && !receipt ? 'Unavailable' : PATH_LABEL[state]}`,
          ...(live?.unavailableReason ? {hint:live.unavailableReason} : {}),
          selectable:!!live && !active.receipt, next:edges
        };
      })
    };
  });
}

// The original two-fork saves keep their previous map and effects in flight.
export function missionTravelItineraryStages(run) {
  const mission = run?.missions?.activeMission;
  if (mission?.travelItinerary?.version === VERSION) return longTravelItineraryStages(run, mission);
  if (mission?.travelItinerary?.version !== LEGACY_VERSION || !legs.every(leg => mission.travelItinerary.stops?.[leg]?.id)) return [];
  const field = mission.fieldState;
  const phases = field?.nodes || [];
  const phase = (mission.supply || mission.relay)?.stage;
  const phaseIndex = field?.currentNodeIndex ?? -1;
  const active = missionTravelStop(run);
  const stages = [];
  function single(id, label, state) {
    stages.push({ id, label:'', nodes:[{ id, label, state, selectable:false, next:[] }] });
  }
  function fork(leg) {
    const stop = mission.travelItinerary.stops[leg];
    const isActive = active?.leg === leg;
    const receipt = stop.receipt;
    single(stop.id, leg === 'outbound' ? 'Outbound trail' : 'Homeward trail', receipt ? 'reached' : isActive ? 'current' : 'ahead');
    const activityState = option => receipt ? receipt.optionId === option.id ? receipt.acknowledged ? 'reached' : 'current' : 'blocked'
      : isActive ? option.available ? 'available' : 'blocked' : 'ahead';
    const status = { current:'You are here', reached:'Completed', blocked:'Locked', available:'Available', ahead:'Ahead' };
    stages.push({id:stop.id+':activities', label:'Travel activities', nodes:choicesFor(run, mission, leg, receipt).map(option => ({
      id:stop.id+':'+option.id, choiceId:option.id, kind:option.kind, category:option.category, label:option.label, art:option.art,
      state:activityState(option),
      statusLabel:receipt && receipt.optionId !== option.id ? 'Not taken' : option.category+' · '+status[activityState(option)],
      ...(isActive && option.unavailableReason ? {hint:option.unavailableReason} : {}),
      selectable:isActive && !receipt,
      next:[],
    }))});
  }
  if (field) {
    let insertedReturn = false;
    phases.forEach(({id, label, type}, i) => {
      if (i === 1) fork('outbound');
      if (type === 'return') { fork('return'); insertedReturn = true; }
      single('mission:'+id, label, i < phaseIndex ? 'reached' : i === phaseIndex && !active ? 'current' : 'ahead');
    });
    if (!insertedReturn) fork('return');
  } else {
    single('travel:departure', 'Leave Dawn', 'reached');
    fork('outbound');
    single('mission:objective', mission.supply ? 'Recover the cargo' : 'Restore the relay',
      phase === 'return' ? 'reached' : active ? 'ahead' : 'current');
    if (!mission.relay?.withdrawn && mission.encounterState?.status !== 'defeat') fork('return');
  }
  single('travel:report', 'Mission report', 'ahead');
  stages.forEach((stage, index) => {
    const next = stages[index+1];
    if (!next) return;
    for (const node of stage.nodes) {
      if (node.statusLabel !== 'Not taken') node.next = next.nodes.filter(target => target.statusLabel !== 'Not taken').map(target => target.id);
    }
  });
  return stages;
}
