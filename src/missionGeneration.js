import { rngFromSeed } from './generator.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { currentReadingAssignment } from './currentReading.js';
import { ROADBLOCK_ESCAPE_PREVIEW_RULES, ROADBLOCK_ESCAPE_TITLE, ROADBLOCK_NO_CONSUMABLES } from './roadblockEscapePreviewRules.js';

export const MISSION_RANKS = ['D', 'C', 'B', 'A', 'S'];
export const REED_CROSSING_ARCHETYPE = 'reed-survey';
export const FERRY_ESCORT_ARCHETYPE = 'ferry-escort';
export const LANTERN_RUN_ARCHETYPE = 'lantern-run';
export const ROADBLOCK_ESCAPE_ARCHETYPE = 'roadblock-escape';

export function isCourierExtractionArchetype(archetype) {
  return archetype === LANTERN_RUN_ARCHETYPE || archetype === ROADBLOCK_ESCAPE_ARCHETYPE;
}

export const MISSION_ARCHETYPES = {
  escort: {
    label: 'Escort',
    objectiveTemplates: [
      'Escort {client} safely to {destination}.',
      'Protect {client} while they travel to {destination}.',
      'Guide {client} and their cargo through {routeName}.'
    ],
    utility: ['sensing', 'scouting', 'routefinding', 'defense'],
    civilianRisk: 'High',
    escalationModifier: 0.018
  },
  patrol: {
    label: 'Patrol',
    objectiveTemplates: [
      'Patrol {routeName} and investigate recent disturbances.',
      'Check Dawn patrol markers along {routeName}.',
      'Confirm the road to {destination} remains safe for civilian traffic.'
    ],
    utility: ['sensing', 'tracking', 'scouting'],
    civilianRisk: 'Low',
    escalationModifier: 0.008
  },
  delivery: {
    label: 'Delivery',
    objectiveTemplates: [
      'Deliver sealed supplies to {destination}.',
      'Carry a priority package through {routeName} to {destination}.',
      'Transport medicine to {destination} before the local stock runs out.'
    ],
    utility: ['routefinding', 'traversal', 'weather'],
    civilianRisk: 'Moderate',
    escalationModifier: 0.004
  },
  investigation: {
    label: 'Investigation',
    objectiveTemplates: [
      'Investigate reports of unusual activity near {destination}.',
      'Determine why travelers have stopped using {routeName}.',
      'Search {destination} for the source of repeated distress signals.'
    ],
    utility: ['sensing', 'tracking', 'scouting', 'infiltration'],
    civilianRisk: 'Moderate',
    escalationModifier: 0.022
  },
  rescue: {
    label: 'Rescue',
    objectiveTemplates: [
      'Locate missing civilians last seen near {destination}.',
      'Find an overdue survey party along {routeName}.',
      'Reach {destination} and extract anyone still stranded there.'
    ],
    utility: ['sensing', 'tracking', 'medical', 'traversal'],
    civilianRisk: 'High',
    escalationModifier: 0.016
  },
  suppression: {
    label: 'Bandit Suppression',
    objectiveTemplates: [
      'Drive a petty bandit group away from {destination}.',
      'Clear repeated robberies from {routeName}.',
      'Break up an armed roadblock threatening traffic near {destination}.'
    ],
    utility: ['sensing', 'scouting', 'infiltration', 'control'],
    civilianRisk: 'Moderate',
    escalationModifier: 0.026
  }
};

const CLIENTS = [
  'a bridge surveyor', 'a medicine merchant', 'a crop broker', 'two archive clerks',
  'a traveling carpenter', 'a courier inspector', 'a village engineer', 'a family of traders',
  'a river guide', 'a livestock buyer', 'a Dawn records officer', 'a shrine caretaker'
];

const ROUTES = [
  { id: 'east-forest', name: 'Eastern Forest Road', terrain: 'Woodland', destination: 'Hoshino Crossing', waypoints: ['Dawn East Gate', 'Pine Marker', 'Old River Bridge', 'Hoshino Crossing'], hazards: ['poor sightlines', 'muddy side trails', 'old animal paths'] },
  { id: 'river-road', name: 'South River Road', terrain: 'Riverland', destination: 'Mizube Ferry', waypoints: ['South Gate', 'Reed Flats', 'Broken Weir', 'Mizube Ferry'], hazards: ['swift water', 'fog banks', 'washed-out banks'] },
  { id: 'stone-pass', name: 'Stone Lantern Pass', terrain: 'Rocky Hills', destination: 'Kasen Hamlet', waypoints: ['West Gate', 'Lantern Ridge', 'Split Boulder', 'Kasen Hamlet'], hazards: ['loose stone', 'narrow approaches', 'high exposed ground'] },
  { id: 'cedar-trail', name: 'Cedar Shrine Trail', terrain: 'Deep Forest', destination: 'Amahara Shrine', waypoints: ['North Gate', 'Cedar Steps', 'Moss Hollow', 'Amahara Shrine'], hazards: ['dense canopy', 'animal tracks', 'limited long-range visibility'] },
  { id: 'marsh-track', name: 'Low Marsh Track', terrain: 'Wetlands', destination: 'Kawa Outpost', waypoints: ['Southwatch', 'Willow Causeway', 'Floodplain', 'Kawa Outpost'], hazards: ['soft ground', 'standing water', 'concealing reeds'] },
  { id: 'merchant-road', name: 'Old Merchant Road', terrain: 'Open Road', destination: 'Tsukino Market', waypoints: ['Dawn Trade Gate', 'Mile Shrine', 'Abandoned Tollhouse', 'Tsukino Market'], hazards: ['long sightlines', 'civilian traffic', 'multiple side roads'] }
];

const BRIEFING_NOTES = [
  'Local reports are consistent, but Dawn has limited patrol coverage in the area.',
  'No shinobi involvement has been reported by the client.',
  'The route has seen ordinary civilian traffic within the last week.',
  'The requesting party may be minimizing the danger to secure a cheaper mission rank.',
  'The last reliable report is several days old.',
  'Dawn intelligence has only partial coverage beyond the main road.'
];

const ESCALATION_REASONS = [
  'The client concealed prior threats from trained shinobi.',
  'A missing-nin cell recently entered the route after the mission was posted.',
  'The apparent bandits are being directed by a far more capable shinobi.',
  'The squad crosses into an unrelated conflict between professional ninja.',
  'The mission objective is connected to a target valuable enough to attract elite opposition.',
  'Dawn intelligence is outdated and the local threat has escalated sharply.'
];

const RISK_BY_RANK = {
  D: { label: 'Routine', expectedOpposition: 'Wildlife, criminals, hazards', baseReward: 650, distance: [1, 3] },
  C: { label: 'Guarded', expectedOpposition: 'Armed criminals; shinobi possible', baseReward: 1400, distance: [2, 4] },
  B: { label: 'Serious', expectedOpposition: 'Professional shinobi expected', baseReward: 3200, distance: [3, 5] },
  A: { label: 'Severe', expectedOpposition: 'Elite shinobi / strategic threat', baseReward: 7200, distance: [4, 7] },
  S: { label: 'Extreme', expectedOpposition: 'Village-level strategic threat', baseReward: 16000, distance: [5, 9] }
};

const LANTERN_ROAD_PATROL_BASE_PAY = 300;

const FIELD_UTILITY_BY_TECHNIQUE = {
  Transformation: ['infiltration', 'deception'],
  'Clone Technique': ['scouting', 'trap-testing', 'deception'],
  'Substitution': ['escape', 'defense'],
  'Chakra Focus': ['chakra-management'],
  'Cinder Veil': ['concealment', 'signal', 'fire-control'],
  'Water Bullet': ['water', 'fire-control'],
  'Flowing Guard': ['water', 'crossing'],
  'Wind Cutter': ['debris', 'smoke-clearing', 'signal'],
  'Gale Step': ['traversal', 'mobility'],
  'Stone Spear': ['terrain', 'breaching'],
  'Earthen Guard': ['terrain', 'shelter', 'fortification'],
  'Spark Needle': ['mechanisms', 'disruption'],
  'Flash Step': ['traversal', 'mobility'],
  'False Sound': ['deception', 'distraction'],
  'Distracting Image': ['deception', 'infiltration'],
  'Minor Veil': ['concealment', 'infiltration'],
  'Distant Voice': ['deception', 'scouting'],
  'Looping Corridor': ['control', 'infiltration'],
  'Chakra Pulse: Scan': ['sensing', 'ambush-warning'],
  'Chakra Suppression: Signature Control': ['concealment', 'scouting'],
  'Concealment Veil: Squad': ['concealment', 'infiltration']
};

const SPECIALTY_UTILITY = {
  'Sensory Arts': ['sensing', 'tracking', 'ambush-warning', 'routefinding'],
  'Medical Arts': ['medical', 'stabilization'],
  'Ninja Tools': ['traps', 'breaching', 'climbing'],
  'Sealing Arts': ['sealing', 'containment', 'trap-disarm'],
  'Summoning': ['scouting', 'tracking', 'transport'],
  Generalist: ['adaptability']
};

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function integer(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function unique(list) {
  return [...new Set((list || []).filter(Boolean))];
}

function fillTemplate(template, values) {
  return template
    .replaceAll('{client}', values.client)
    .replaceAll('{destination}', values.destination)
    .replaceAll('{routeName}', values.routeName);
}

function rankForSlot(rng, slot) {
  if (slot === 3) return rng() < 0.72 ? 'C' : 'D';
  return rng() < 0.9 ? 'D' : 'C';
}

function briefingConfidence(rng, rank) {
  const roll = rng();
  if (rank === 'C' && roll < 0.18) return 'Limited';
  if (roll < 0.12) return 'Limited';
  if (roll < 0.52) return 'Partial';
  return 'Routine';
}

function publicThreatRead(rank, confidence) {
  if (rank === 'D') return confidence === 'Limited' ? 'Low · intelligence incomplete' : 'Low';
  if (rank === 'C') return confidence === 'Limited' ? 'Moderate · intelligence incomplete' : 'Moderate';
  return RISK_BY_RANK[rank]?.label || 'Unknown';
}

function escalateRank(rank, severity) {
  const index = MISSION_RANKS.indexOf(rank);
  if (index < 0) return rank;
  return MISSION_RANKS[Math.min(MISSION_RANKS.length - 1, index + severity)];
}

function makeRouteShell(route, rng, archetype) {
  const middle = route.waypoints.slice(1, -1);
  const nodes = [
    { id: 'departure', type: 'departure', label: route.waypoints[0], status: 'known' },
    { id: 'travel-1', type: 'travel', label: middle[0] || route.name, status: 'known' },
    { id: 'field-1', type: archetype === 'investigation' ? 'investigation' : rng() < 0.5 ? 'event' : 'travel', label: 'Field Node', status: 'unresolved' },
    { id: 'travel-2', type: 'travel', label: middle[1] || 'Approach', status: 'known' },
    { id: 'objective', type: 'objective', label: route.destination, status: 'known' },
    { id: 'return', type: 'return', label: 'Return to Dawn', status: 'known' }
  ];
  return { routeId: route.id, routeName: route.name, terrain: route.terrain, hazards: [...route.hazards], nodes };
}

function generateEscalation(rng, rank, archetype) {
  const baseChance = rank === 'D' ? 0.055 : rank === 'C' ? 0.075 : 0.04;
  const modifier = MISSION_ARCHETYPES[archetype]?.escalationModifier || 0;
  const chance = Math.min(0.14, baseChance + modifier);
  const roll = rng();
  const active = roll < chance;
  const severity = active ? (rng() < 0.78 ? 1 : 2) : 0;
  return {
    active,
    roll: Number(roll.toFixed(5)),
    chance: Number(chance.toFixed(4)),
    severity,
    trueThreatRank: active ? escalateRank(rank, severity) : rank,
    reason: active ? pick(rng, ESCALATION_REASONS) : null,
    revealNodeIndex: active ? integer(rng, 2, 4) : null,
    eliteEncounterSeed: active ? Math.floor(rng() * 1_000_000_000) : null
  };
}

export function fieldUtilityTagsForTechnique(label) {
  return [...(FIELD_UTILITY_BY_TECHNIQUE[label] || [])];
}

export function fieldUtilitySpecialtyName(specialty) {
  return specialty === 'Medical' ? 'Medical Arts' : specialty;
}

export function fieldUtilityTagsForSpecialty(specialty) {
  const name = fieldUtilitySpecialtyName(specialty);
  return Object.hasOwn(SPECIALTY_UTILITY, name) ? [...SPECIALTY_UTILITY[name]] : [];
}

export function fieldUtilityProfileForRun(run) {
  const jonin = campaignFighterUnavailable(run?.jonin) ? null : run?.jonin;
  const joninKnown = jonin?.knownTechniques || [];
  const squadKnown = (run?.squad || []).filter(student => !campaignFighterUnavailable(student))
    .flatMap(student => student?.visible?.techniques || []);
  const techniqueTags = unique([...joninKnown, ...squadKnown].flatMap(fieldUtilityTagsForTechnique));
  const specialtyTags = fieldUtilityTagsForSpecialty(jonin?.specialty);
  const currentReading = currentReadingAssignment(run);
  const tags = unique([...techniqueTags, ...specialtyTags, ...(currentReading ? ['current-reading'] : [])]);
  return {
    tags,
    sensory: tags.includes('sensing') || tags.includes('ambush-warning'),
    sources: {
      joninSpecialty: jonin?.specialty || null,
      taggedTechniques: unique([
        ...[...joninKnown, ...squadKnown].filter(label => fieldUtilityTagsForTechnique(label).length),
        ...(currentReading ? ['Current Reading'] : [])
      ])
    }
  };
}

export function generateMission(run, slot = 0, boardCycle = 0) {
  const seed = `${run?.seed || 'dawn'}|m40a|day:${run?.day || 1}|cycle:${boardCycle}|slot:${slot}`;
  const rng = rngFromSeed(seed);
  const rank = rankForSlot(rng, slot);
  const archetypeKey = pick(rng, Object.keys(MISSION_ARCHETYPES));
  const archetype = MISSION_ARCHETYPES[archetypeKey];
  const route = pick(rng, ROUTES);
  const client = pick(rng, CLIENTS);
  const confidence = briefingConfidence(rng, rank);
  const risk = RISK_BY_RANK[rank];
  const distanceDays = integer(rng, risk.distance[0], risk.distance[1]);
  const reward = Math.round((risk.baseReward * (0.88 + rng() * 0.34)) / 25) * 25;
  const escalation = generateEscalation(rng, rank, archetypeKey);
  const objective = fillTemplate(pick(rng, archetype.objectiveTemplates), {
    client,
    destination: route.destination,
    routeName: route.name
  });
  const id = `mission-${run?.day || 1}-${boardCycle}-${slot}-${Math.floor(rng() * 99999)}`;

  return {
    id,
    generatedDay: run?.day || 1,
    rank,
    archetype: archetypeKey,
    archetypeLabel: archetype.label,
    title: `${route.destination}: ${archetype.label}`,
    objective,
    client,
    destination: route.destination,
    distanceDays,
    reward,
    terrain: route.terrain,
    civilianRisk: archetype.civilianRisk,
    expectedOpposition: risk.expectedOpposition,
    publicRisk: publicThreatRead(rank, confidence),
    briefingConfidence: confidence,
    briefingNotes: unique([pick(rng, BRIEFING_NOTES), pick(rng, BRIEFING_NOTES)]),
    requestedUtility: [...archetype.utility],
    route: makeRouteShell(route, rng, archetypeKey),
    status: 'available',
    hidden: {
      escalation,
      generationSeed: seed
    }
  };
}

export function lanternRoadPatrol(run) {
  const day = run?.day || 1;
  const id = `lantern-road-patrol-${run?.seed || 'dawn'}-${day}`;
  const route = ROUTES.find(candidate => candidate.id === 'east-forest');
  return {
    id, generatedDay:day, rank:'D', archetype:'patrol', archetypeLabel:'Patrol',
    title:'Lantern Road Patrol', client:'Dawn road wardens', destination:route.destination,
    objective:'Check the lookout near Pine Marker and clear the roadblock before filing the route report.',
    terrain:route.terrain, distanceDays:1, reward:LANTERN_ROAD_PATROL_BASE_PAY,
    civilianRisk:'Low', expectedOpposition:'Roadside lookout and a bandit roadblock', publicRisk:'Low',
    briefingConfidence:'Confirmed',
    briefingNotes:['A side trail off Pine Marker could let the squad pass the lookout.', 'The roadblock at the crossing must be secured.'],
    requestedUtility:['sensing','scouting','deception','control'],
    route:makeRouteShell(route,rngFromSeed(id),'patrol'),
    status:'available', hidden:{generationSeed:id,escalation:{active:false}},
    routineEncounters:{
      plan:[
        {id:`${id}:lookout`,nodeIndex:2,mandatory:false,reason:'route-contact',seed:17901},
        {id:`${id}:roadblock`,nodeIndex:4,mandatory:true,reason:'mission-objective',seed:17902}
      ],
      history:[], resolvedIds:[], active:null
    }
  };
}

export function lanternRunContract(run, { preview = false } = {}) {
  return courierExtractionContract(run, { preview, roadblockEscape: false });
}

export function roadblockEscapeContract(run, { preview = false } = {}) {
  if (run?.roadblockEscapePreview !== ROADBLOCK_ESCAPE_PREVIEW_RULES) return null;
  return courierExtractionContract(run, { preview, roadblockEscape: true });
}

function courierExtractionContract(run, { preview, roadblockEscape }) {
  const ledger = run?.missions;
  const patrolFiled = ledger?.lanternRoadPatrolCleared || (ledger?.history || []).some(report =>
    report.outcome === 'Success' && report.missionId?.startsWith('lantern-road-patrol-'));
  const archetype = roadblockEscape ? ROADBLOCK_ESCAPE_ARCHETYPE : LANTERN_RUN_ARCHETYPE;
  const record = roadblockEscape ? ledger?.roadblockEscapeRecord : ledger?.lanternRunRecord;
  const escortFiled = record || (ledger?.history || []).some(report =>
    report.outcome === 'Success' && report.missionId?.startsWith(`${archetype}-`));
  if (!run || !preview && (!patrolFiled || escortFiled)) return null;
  const day = run.day || 1;
  const id = `${archetype}-${run.seed || 'dawn'}-${day}`;
  const terrain = 'Woodland';
  return {
    id, generatedDay: day, rank: 'D', archetype, archetypeLabel: 'Courier Extraction',
    title: roadblockEscape ? ROADBLOCK_ESCAPE_TITLE : 'Lantern Run', client: 'Dawn road wardens', destination: 'Hoshino Crossing',
    ...(roadblockEscape ? {
      roadblockEscapePreview: ROADBLOCK_ESCAPE_PREVIEW_RULES,
      additionalObjectives: [ROADBLOCK_NO_CONSUMABLES]
    } : {}),
    objective: 'Secure the stranded courier at Hoshino Crossing and bring them south to the lantern exit.',
    terrain, distanceDays: 1, reward: 425, civilianRisk: 'One adult courier stranded north of the lantern line',
    expectedOpposition: 'Roadblock stragglers', publicRisk: 'Low', briefingConfidence: 'Confirmed',
    briefingNotes: [
      'The courier was last seen near the old roadblock. The wardens are waiting at the lantern line to the south.',
      'Getting the courier to the lantern is the objective. Defeating all hostiles by itself does not complete the rescue.',
      ...(roadblockEscape ? ['Break the cracked rock to open a shorter lane, or take the west detour without breaching.'] : [])
    ],
    requestedUtility: ['medical', 'defense', 'scouting'],
    route: { routeId: 'lantern-run-escort', routeName: 'Hoshino lantern line', terrain,
      hazards: ['Exposed road', 'Old roadblock'], nodes: [
        { id: 'departure', type: 'departure', label: 'Dawn East Gate', status: 'known' },
        { id: 'objective', type: 'objective', label: 'Hoshino Crossing', status: 'known' },
        { id: 'return', type: 'return', label: 'Dawn East Gate', status: 'known' }
      ] },
    status: 'available', hidden: { generationSeed: id, escalation: { active: false } },
    routineEncounters: {
      plan: [{ id: `${id}:escort`, nodeIndex: 1, mandatory: true, reason: archetype, seed: 27019 }],
      history: [], resolvedIds: [], active: null
    }
  };
}

export function reedCrossingSurvey(run) {
  if (!run || run.missions?.reedCrossingMap) return null;
  const day = run.day || 1;
  const id = `reed-crossing-survey-${run.seed || 'dawn'}-${day}`;
  const terrain = 'Riverland';
  return {
    id, generatedDay: day, rank: 'D', archetype: REED_CROSSING_ARCHETYPE, archetypeLabel: 'Route Survey',
    title: 'Reed Crossing Survey', client: 'Tomoe, village cartographer', destination: 'Reed Crossing',
    objective: 'Clear the footbridge and bring Tomoe a safe route for the ferry families.',
    terrain, distanceDays: 1, reward: 400,
    civilianRisk: 'Ferry families are waiting for a marked path', expectedOpposition: 'Two toll poachers', publicRisk: 'Low',
    briefingConfidence: 'Confirmed',
    briefingNotes: [
      'The high bank is passable without spending Chakra. Surveying the flood marks can reveal the poachers before contact.',
      'Tomoe can post a temporary detour, or publish a permanent chart if the squad surveys the crossing.'
    ],
    requestedUtility: ['scouting', 'sensing', 'tracking'],
    route: {
      routeId: 'reed-crossing', routeName: 'Reed Crossing', terrain,
      hazards: ['Flood-damaged route posts', 'Standing water under the footbridge'],
      nodes: [
        { id: 'departure', type: 'departure', label: 'Dawn South Gate', status: 'known' },
        { id: 'flood-markers', type: 'event', label: 'Flood Markers', status: 'unresolved' },
        { id: 'objective', type: 'objective', label: 'Reed Footbridge', status: 'known' },
        { id: 'return', type: 'return', label: 'Dawn Map Room', status: 'known' }
      ]
    },
    status: 'available', hidden: { generationSeed: id, escalation: { active: false } },
    routineEncounters: {
      plan: [{ id: `${id}:footbridge`, nodeIndex: 2, mandatory: true, reason: 'reed-footbridge', seed: 20501 }],
      history: [], resolvedIds: [], active: null
    }
  };
}

export function reedFootbridgeCleared(mission) {
  return (mission?.routineEncounters?.history || []).some(contact =>
    contact.id === `${mission.id}:footbridge` && contact.result === 'victory');
}

export function ferryEscort(run) {
  const chart = run?.missions?.reedCrossingMap;
  if (!['surveyed', 'detour'].includes(chart?.status) || run.missions.ferryEscortRecord) return null;
  const surveyed = chart.status === 'surveyed';
  const day = run.day || 1;
  const id = `ferry-at-first-light-${run.seed || 'dawn'}-${day}`;
  const approach = surveyed ? 'Surveyed Waterline' : 'High-Bank Detour';
  const landing = surveyed ? 'Lower Ferry Landing' : 'High-Bank Landing';
  const terrain = surveyed ? 'Riverland' : 'Rocky Hills';
  return {
    id, generatedDay: day, rank: 'D', archetype: FERRY_ESCORT_ARCHETYPE, archetypeLabel: 'Ferry Escort',
    title: 'Ferry at First Light', client: 'Mina Sazanami, ferry keeper', destination: landing,
    objective: 'Escort the first market passengers to Mina and help her reopen the ferry.',
    terrain, distanceDays: 1, reward: 450, reedChartStatus: chart.status,
    civilianRisk: 'Adult market passengers are waiting on the bank', expectedOpposition: 'Two rope thieves', publicRisk: 'Low',
    briefingConfidence: 'Confirmed',
    briefingNotes: [
      surveyed
        ? 'The verified chart opens a shorter shoreline approach, but part of the landing is flooded.'
        : 'Tomoe’s temporary detour climbs to a dry landing and takes longer. The lower waterline remains closed.',
      'An assigned Current Reading user can check the river from the approach, pick a sheltered mooring, and spot the thieves.'
    ],
    requestedUtility: ['current-reading'],
    route: {
      routeId: surveyed ? 'ferry-waterline' : 'ferry-high-bank', routeName: approach, terrain,
      hazards: surveyed ? ['Flooded shore at the landing', 'Obscured mooring posts'] : ['Steep footpath', 'Dry exposed landing'],
      nodes: [
        { id: 'departure', type: 'departure', label: 'Dawn South Gate', status: 'known' },
        { id: 'ferry-approach', type: 'event', label: approach, status: 'unresolved' },
        { id: 'objective', type: 'objective', label: landing, status: 'known' },
        { id: 'return', type: 'return', label: 'Dawn Map Room', status: 'known' }
      ]
    },
    status: 'available', hidden: { generationSeed: id, escalation: { active: false } },
    routineEncounters: {
      plan: [{ id: `${id}:landing`, nodeIndex: 2, mandatory: true, reason: 'ferry-landing', seed: surveyed ? 20601 : 20602 }],
      history: [], resolvedIds: [], active: null
    }
  };
}

export function ferryLandingCleared(mission) {
  return (mission?.routineEncounters?.history || []).some(contact =>
    contact.id === `${mission.id}:landing` && contact.result === 'victory');
}

export function ensureMissionState(runInput) {
  if (!runInput) return runInput;
  const existing = runInput.missions || {};
  const boardCycle = Number(existing.boardCycle || 0);
  const stale = !Array.isArray(existing.board) || existing.board.length < 4 || Number(existing.generatedDay || -1) !== Number(runInput.day || 1);
  const board = stale
    ? [0, 1, 2, 3].map(slot => generateMission(runInput, slot, boardCycle))
    : existing.board;
  return {
    ...runInput,
    missions: {
      boardCycle,
      generatedDay: runInput.day || 1,
      board,
      activeMission: existing.activeMission || null,
      history: [...(existing.history || [])],
      ...(existing.lanternRoadPatrolCleared ? { lanternRoadPatrolCleared: true } : {}),
      ...(existing.lanternRunRecord ? { lanternRunRecord: existing.lanternRunRecord } : {}),
      ...(existing.roadblockEscapeRecord ? { roadblockEscapeRecord: existing.roadblockEscapeRecord } : {}),
      ...(existing.reedCrossingMap ? { reedCrossingMap: existing.reedCrossingMap } : {}),
      ...(existing.ferryEscortRecord ? { ferryEscortRecord: existing.ferryEscortRecord } : {})
    }
  };
}

export function refreshMissionBoard(runInput) {
  const run = ensureMissionState(runInput);
  if (run.missions.activeMission) return run;
  const boardCycle = Number(run.missions.boardCycle || 0) + 1;
  return {
    ...run,
    missions: {
      ...run.missions,
      boardCycle,
      generatedDay: run.day || 1,
      board: [0, 1, 2, 3].map(slot => generateMission(run, slot, boardCycle))
    }
  };
}

export function acceptMission(runInput, missionId) {
  const run = ensureMissionState(runInput);
  const mission = run.missions.board.find(item => item.id === missionId) ||
    [lanternRoadPatrol(run), lanternRunContract(run), roadblockEscapeContract(run), reedCrossingSurvey(run), ferryEscort(run)].find(offer => offer && offer.id === missionId);
  if (!mission) return { run, ok: false, reason: 'Mission is no longer available.' };
  if (run.missions.activeMission) return { run, ok: false, reason: 'A mission is already active.' };
  const accepted = {
    ...mission,
    status: 'accepted',
    acceptedDay: run.day || 1,
    ...(mission.archetype === FERRY_ESCORT_ARCHETYPE ? { assignedCurrentReader: currentReadingAssignment(run) } : {}),
    fieldUtilityAtAcceptance: fieldUtilityProfileForRun(run)
  };
  return {
    ok: true,
    mission: accepted,
    run: {
      ...run,
      missions: {
        ...run.missions,
        activeMission: accepted,
        board: run.missions.board.map(item => item.id === missionId ? { ...item, status: 'accepted' } : item)
      }
    }
  };
}

export function releaseAcceptedMission(runInput) {
  const run = ensureMissionState(runInput);
  const active = run.missions.activeMission;
  if (!active || active.status !== 'accepted') return run;
  return {
    ...run,
    missions: {
      ...run.missions,
      activeMission: null,
      board: run.missions.board.map(item => item.id === active.id ? { ...item, status: 'available' } : item)
    }
  };
}

