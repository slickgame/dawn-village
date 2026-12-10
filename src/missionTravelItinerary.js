import { addPractice, skillProfile } from './fieldChecks.js';
import { rngFromSeed } from './generator.js';
import { rollDrop } from './missionRewards.js';
import { ROUTE_RECOVERY_BALANCE } from './routeRecovery.js';

const VERSION = 1;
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
  { id: 'direct', kind: 'direct', category: 'Direct route', label: 'Keep moving', icon: 'scroll',
    description: 'Continue to the next required stop without taking a side activity.' },
]);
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
  if (mission?.travelItinerary?.version !== VERSION || contactEnded.includes(mission.encounterState?.status) ||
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
  const mission = run?.missions?.activeMission;
  if (mission?.status !== 'deployed' || mission.travelItinerary || !engineState(mission)) return run;
  const travelItinerary = {
    version: VERSION,
    stops: Object.fromEntries(legs.map(leg => [leg, { id: mission.id+':travel:'+leg, receipt: null }]))
  };
  return {
    ...run, missions: { ...run.missions, activeMission: { ...mission, travelItinerary } }
  };
}

function choicesFor(run, mission, leg) {
  const hasTrainee = Boolean(trainee(run, mission));
  return options.map(({ icon, ...option }) => {
    const unavailableReason = option.id === 'training' && !hasTrainee
      ? 'Requires a conscious student who can still gain practice.'
      : option.id === 'supplies' && mission.relay && leg === 'return'
        ? 'The relay camp has already ended, so you cannot use another route ration.' : null;
    return {
      ...option, art: artRoot + icon + '.webp',
      ...(mission.relay && option.id === 'supplies' ? {
        label: 'Forage for supplies', description: 'Gather one route ration without using any relay equipment.'
      } : {}),
      available: !unavailableReason,
      ...(unavailableReason ? { unavailableReason } : {})
    };
  });
}

export function missionTravelStop(run) {
  const mission = run?.missions?.activeMission;
  const leg = currentLeg(mission);
  const stop = leg && mission.travelItinerary.stops?.[leg];
  if (!stop || stop.receipt?.acknowledged || !partyRows(mission).some(actor => actor.hp > 0)) return null;
  return {
    ...stop, leg,
    title: leg === 'outbound' ? 'Choose an outbound stop' : 'Choose a return stop',
    description: 'Visit one activity or keep moving. Every option rejoins the required mission route.',
    options: choicesFor(run, mission, leg)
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

function supply(mission, leg, method) {
  if (mission.relay) {
    mission.relay.rations = (mission.relay.rations || 0) + 1;
    return { description: 'Added 1 field ration to the relay supplies.', rations: 1 };
  }
  const engine = engineState(mission);
  const drop = rollDrop(mission.id, 'travel:'+leg+':'+method, 'field');
  if (drop.rarity === 'None') return { description: 'The shelter held no usable supplies.' };
  const inventory = engine.state.inventory ||= {};
  for (const [item, quantity] of Object.entries(drop.items)) inventory[item] = (inventory[item] || 0) + quantity;
  const collected = { ...drop, status:'collected' };
  if (engine.key === 'supply') engine.state.loot = [...(engine.state.loot || []), collected];
  return { description: `Added ${drop.label} to the squad’s carried supplies.`, drop: collected };
}

function encounter(run, mission, leg) {
  // A real seeded roadside event, not an extra battle or a change to a
  // mandatory combat map. Inspecting this node does not reveal its outcome.
  const draw = rngFromSeed(mission.id+':travel-encounter:'+leg)();
  const relayAfterCamp = Boolean(mission.relay && leg === 'return');
  if ((draw < 1/3 || (draw < 2/3 && relayAfterCamp)) && trainee(run, mission)) {
    const outcome = training(run, mission);
    return { ...outcome, title:'Passing mapmaker', description:'A passing mapmaker shares a quick lesson. '+outcome.description };
  }
  if (draw < 2/3 && !relayAfterCamp) {
    const outcome = supply(mission, leg, 'encounter');
    return { ...outcome, title:'Shelter keeper', description:'A shelter keeper points out a place to check. '+outcome.description };
  }
  const outcome = rest(run, mission);
  return { ...outcome, title:'Passing rain', description:'A brief shower gives the squad a chance to shelter. '+outcome.description };
}

export function resolveMissionTravelStop(run, stopId, optionId) {
  const stop = missionTravelStop(run);
  if (!stop || stop.id !== stopId || stop.receipt) return bad(run, 'That travel stop has already changed.');
  const option = stop.options.find(row => row.id === optionId);
  if (!option?.available) return bad(run, option?.unavailableReason || 'Choose an available travel activity.');
  const mission = structuredClone(run.missions.activeMission);
  const next = { ...run, missions: { ...run.missions, activeMission: mission } };
  const outcome = optionId === 'rest' ? rest(next, mission)
    : optionId === 'training' ? training(next, mission)
    : optionId === 'supplies' ? supply(mission, stop.leg, 'search')
    : optionId === 'encounter' ? encounter(next, mission, stop.leg)
    : { description: 'The squad continues without a side stop.' };
  const receipt = {
    optionId, kind:option.kind, label:option.label, title:option.label,
    ...outcome, acknowledged:false
  };
  mission.travelItinerary.stops[stop.leg].receipt = receipt;
  const line = `${receipt.title}. ${receipt.description}`;
  const journal = mission.fieldState || mission.supply || mission.relay;
  journal.log = [...(journal.log || []), line];
  return { ok:true, run:next, receipt };
}

export function continueMissionTravel(run, stopId) {
  const stop = missionTravelStop(run);
  if (!stop || stop.id !== stopId || !stop.receipt) return bad(run, 'Resolve the activity before continuing.');
  const mission = structuredClone(run.missions.activeMission);
  mission.travelItinerary.stops[stop.leg].receipt.acknowledged = true;
  return { ok:true, run:{ ...run, missions:{ ...run.missions, activeMission:mission } } };
}

export function missionTravelLoot(mission) {
  if (!mission?.fieldState || mission.travelItinerary?.version !== VERSION) return [];
  return legs.flatMap(leg => {
    const drop = mission.travelItinerary.stops?.[leg]?.receipt?.drop;
    return drop ? [drop] : [];
  });
}

// Mandatory mission beats are still engine-owned. The map inserts actual
// mutually exclusive stops, then draws their edges back into those beats.
export function missionTravelItineraryStages(run) {
  const mission = run?.missions?.activeMission;
  if (mission?.travelItinerary?.version !== VERSION || !legs.every(leg => mission.travelItinerary.stops?.[leg]?.id)) return [];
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
    stages.push({id:stop.id+':activities', label:'Travel activities', nodes:choicesFor(run, mission, leg).map(option => ({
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
