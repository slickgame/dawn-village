import { rngFromSeed } from './generator.js';

const ARCHETYPES = {
  escort: {
    label: 'Escort', civilianRisk: 'High', utility: ['sensing', 'scouting', 'routefinding', 'defense'],
    objectives: ['Escort {client} safely to {destination}.', 'Protect {client} and their cargo until the handoff at {destination}.'],
    anchor: { title: 'Secure the Client', text: 'The Jonin confirms the client, cargo, route expectations, and emergency signals before leaving Dawn-controlled ground.' }
  },
  patrol: {
    label: 'Patrol', civilianRisk: 'Low', utility: ['sensing', 'tracking', 'scouting'],
    objectives: ['Patrol {routeName} and investigate anything that threatens civilian traffic.', 'Inspect Dawn patrol markers and confirm the road to {destination} remains secure.'],
    anchor: { title: 'Patrol Briefing', text: 'The squad reviews its patrol boundary and the last reliable reports before moving beyond the village markers.' }
  },
  delivery: {
    label: 'Delivery', civilianRisk: 'Moderate', utility: ['routefinding', 'traversal', 'weather'],
    objectives: ['Deliver priority supplies to {destination}.', 'Carry a sealed package through {routeName} and complete the handoff at {destination}.'],
    anchor: { title: 'Verify the Package', text: 'The squad confirms the seal, recipient, and handling requirements before the package leaves Dawn.' }
  },
  investigation: {
    label: 'Investigation', civilianRisk: 'Moderate', utility: ['sensing', 'tracking', 'scouting', 'infiltration'],
    objectives: ['Investigate unusual activity near {destination}.', 'Determine why reports from {routeName} no longer match ordinary civilian traffic.'],
    anchor: { title: 'Review the Evidence', text: 'Dawn provides the squad with witness statements, route sketches, and the few facts that can actually be trusted.' }
  },
  rescue: {
    label: 'Rescue', civilianRisk: 'High', utility: ['sensing', 'tracking', 'medical', 'traversal'],
    objectives: ['Locate missing civilians last seen near {destination}.', 'Reach {destination}, find the overdue party, and bring survivors back safely.'],
    anchor: { title: 'Establish the Search', text: 'The squad identifies the missing party’s last confirmed position, description, and likely direction of travel.' }
  },
  suppression: {
    label: 'Bandit Suppression', civilianRisk: 'Moderate', utility: ['sensing', 'scouting', 'infiltration', 'control'],
    objectives: ['Break up an armed criminal group operating near {destination}.', 'Clear the repeated roadblock threatening traffic on {routeName}.'],
    anchor: { title: 'Confirm Rules of Engagement', text: 'The Jonin reviews the reported bandit strength and the need to keep nearby civilians out of the fight.' }
  },
  capture: {
    label: 'Capture', civilianRisk: 'Moderate', utility: ['tracking', 'sensing', 'control', 'sealing'],
    objectives: ['Locate and capture a wanted smuggler believed to be moving toward {destination}.', 'Intercept a fugitive using {routeName} and return the target alive if possible.'],
    anchor: { title: 'Study the Target', text: 'The squad reviews the target description, known habits, and the difference between a clean capture and an unnecessary fight.' }
  },
  reconnaissance: {
    label: 'Reconnaissance', civilianRisk: 'Low', utility: ['sensing', 'scouting', 'infiltration', 'tracking'],
    objectives: ['Survey activity near {destination} without revealing Dawn’s interest.', 'Map movement through {routeName} and return with reliable intelligence.'],
    anchor: { title: 'Set Observation Priorities', text: 'The Jonin defines what the squad must learn and what contact should be avoided unless absolutely necessary.' }
  },
  protection: {
    label: 'Protection', civilianRisk: 'High', utility: ['defense', 'sensing', 'traps', 'fortification'],
    objectives: ['Protect a work crew operating near {destination}.', 'Secure a temporary Dawn worksite along {routeName} until the civilian task is complete.'],
    anchor: { title: 'Secure the Work Party', text: 'The squad meets the civilians, identifies safe fallback positions, and establishes who moves where if danger appears.' }
  },
  recovery: {
    label: 'Search & Recovery', civilianRisk: 'Moderate', utility: ['tracking', 'sensing', 'sealing', 'scouting'],
    objectives: ['Recover missing records believed lost near {destination}.', 'Search {routeName} for stolen supplies and return anything useful to Dawn.'],
    anchor: { title: 'Confirm the Recovery Target', text: 'The squad reviews what is missing, what can be abandoned, and what must not fall into hostile hands.' }
  }
};

const SCENARIOS = {
  social: [
    {
      id: 'merchant-dispute', title: 'Roadside Merchant Dispute',
      text: 'Two merchant groups have blocked part of the road while accusing each other of theft. Neither wants shinobi involved, but neither will move.',
      baseline: { label: 'Mediate the dispute', detail: 'Spend time separating the stories and clearing the road.', time: 1, intel: 1, readiness: 0 },
      utility: [
        { tag: 'deception', label: 'Test their stories', detail: 'Use controlled misdirection to expose which account breaks first.', time: 0, intel: 2, readiness: 1 },
        { tag: 'sensing', label: 'Check the surrounding area', detail: 'Make sure the argument is not covering for hidden accomplices.', time: 0, intel: 2, readiness: 1 }
      ]
    },
    {
      id: 'checkpoint', title: 'Unmarked Checkpoint',
      text: 'Armed locals have erected a makeshift checkpoint and insist they are protecting the road from thieves.',
      baseline: { label: 'Identify yourselves and negotiate passage', detail: 'Keep the exchange calm and verify their story before proceeding.', time: 1, intel: 1, readiness: 1 },
      utility: [
        { tag: 'infiltration', label: 'Observe before approaching', detail: 'Study the checkpoint unnoticed before deciding whether it is legitimate.', time: 1, intel: 3, readiness: 2 },
        { tag: 'sensing', label: 'Sweep behind the barricade', detail: 'Check whether additional chakra signatures are concealed nearby.', time: 0, intel: 3, readiness: 2 }
      ]
    },
    {
      id: 'frightened-witness', title: 'Frightened Traveler',
      text: 'A traveler hurries toward Dawn and insists there is trouble ahead, but panic has made the account inconsistent.',
      baseline: { label: 'Take a quick statement', detail: 'Record the useful details without losing too much time.', time: 1, intel: 2, readiness: 0 },
      utility: [
        { tag: 'medical', label: 'Calm and examine the traveler', detail: 'Treat minor injuries while determining what actually happened.', time: 1, intel: 3, readiness: 1 },
        { tag: 'tracking', label: 'Check where they came from', detail: 'Compare the story against physical signs on the road.', time: 1, intel: 3, readiness: 1 }
      ]
    }
  ],
  environment: [
    {
      id: 'storm-front', title: 'Fast-Moving Storm',
      text: 'A hard storm rolls across the route and begins turning visibility and footing against the squad.',
      baseline: { label: 'Slow the formation', detail: 'Accept the delay and move carefully until conditions improve.', time: 2, intel: 0, readiness: 1 },
      utility: [
        { tag: 'shelter', label: 'Shape temporary shelter', detail: 'Use field ninjutsu to create a safer place to wait out the worst weather.', time: 1, intel: 0, readiness: 2 },
        { tag: 'routefinding', label: 'Navigate through the weather', detail: 'Use field awareness to keep the squad on a reliable line.', time: 1, intel: 1, readiness: 2 }
      ]
    },
    {
      id: 'rockfall', title: 'Fresh Rockfall',
      text: 'A recent slide has buried the narrowest part of the road beneath unstable stone.',
      baseline: { label: 'Climb around the obstruction', detail: 'Take the slower route and keep the Genin away from loose rock.', time: 2, intel: 0, readiness: 0 },
      utility: [
        { tag: 'terrain', label: 'Stabilize the route', detail: 'Use Earth Release to secure the slope and create a controlled path.', time: 1, intel: 0, readiness: 2 },
        { tag: 'breaching', label: 'Clear a passage', detail: 'Use tools or controlled force to open a route without destabilizing the whole slope.', time: 1, intel: 0, readiness: 1 }
      ]
    },
    {
      id: 'flooded-cut', title: 'Flooded Trail Cut',
      text: 'Water has spilled across a low section of the route and erased the obvious safe footing.',
      baseline: { label: 'Probe a crossing slowly', detail: 'Test each step and move the squad one at a time.', time: 2, intel: 0, readiness: 1 },
      utility: [
        { tag: 'crossing', label: 'Control the crossing', detail: 'Use Water Release to make the flow more predictable.', time: 1, intel: 0, readiness: 2 },
        { tag: 'traversal', label: 'Move across with mobility techniques', detail: 'Use movement ninjutsu to bypass the worst footing.', time: 0, intel: 0, readiness: 1 }
      ]
    }
  ],
  investigation: [
    {
      id: 'abandoned-camp', title: 'Abandoned Camp',
      text: 'A recently abandoned camp sits just off the road. The occupants left quickly enough to leave useful details behind.',
      baseline: { label: 'Search the camp', detail: 'Conduct a careful physical search for anything relevant.', time: 1, intel: 2, readiness: 0 },
      utility: [
        { tag: 'tracking', label: 'Reconstruct the departure', detail: 'Read footprints and disturbed ground to determine where the occupants went.', time: 1, intel: 4, readiness: 1 },
        { tag: 'sensing', label: 'Check for lingering chakra', detail: 'Search for signatures, seals, or someone still hiding nearby.', time: 0, intel: 3, readiness: 2 }
      ]
    },
    {
      id: 'false-tracks', title: 'Tracks That Do Not Fit',
      text: 'The road shows overlapping footprints and wheel marks, but one set appears deliberately placed to draw attention.',
      baseline: { label: 'Mark the inconsistency and continue', detail: 'Keep the observation in mind without delaying the mission.', time: 0, intel: 1, readiness: 1 },
      utility: [
        { tag: 'tracking', label: 'Separate the trail layers', detail: 'Determine which tracks are genuine and where the false trail begins.', time: 1, intel: 4, readiness: 2 },
        { tag: 'scouting', label: 'Check both directions', detail: 'Use a scout or clone to compare the visible trail with nearby approaches.', time: 1, intel: 3, readiness: 2 }
      ]
    },
    {
      id: 'chakra-scorch', title: 'Unusual Damage',
      text: 'A tree line and section of road show damage that does not resemble ordinary tools, weather, or animal activity.',
      baseline: { label: 'Document the damage', detail: 'Record what the squad can see and keep moving.', time: 1, intel: 2, readiness: 1 },
      utility: [
        { tag: 'sensing', label: 'Read the chakra residue', detail: 'Use sensory skill to determine whether the damage is recent and shinobi-related.', time: 0, intel: 4, readiness: 2 },
        { tag: 'fire-control', label: 'Examine elemental traces', detail: 'Use elemental familiarity to distinguish deliberate technique use from natural damage.', time: 1, intel: 3, readiness: 1 }
      ]
    }
  ],
  opportunity: [
    {
      id: 'sheltered-rest', title: 'Sheltered Rest Point',
      text: 'The route opens onto a defensible rest point with clean water and good sightlines.',
      baseline: { label: 'Take a short rest', detail: 'Spend a little time checking gear and letting the squad recover its focus.', time: 1, intel: 0, readiness: 2 },
      utility: [
        { tag: 'sensing', label: 'Secure the perimeter first', detail: 'Confirm the rest point is genuinely safe before relaxing formation.', time: 0, intel: 1, readiness: 3 }
      ]
    },
    {
      id: 'discarded-supplies', title: 'Discarded Field Supplies',
      text: 'A torn pack and scattered basic supplies lie beside the route. They may have been dropped in haste.',
      baseline: { label: 'Inspect without taking anything', detail: 'Check for identifying marks or signs of danger.', time: 1, intel: 2, readiness: 0 },
      utility: [
        { tag: 'trap-disarm', label: 'Check for traps or seals', detail: 'Make sure the pack was not left as bait before touching it.', time: 1, intel: 2, readiness: 2 },
        { tag: 'sensing', label: 'Sweep the area', detail: 'Check for concealed observers before investigating further.', time: 0, intel: 2, readiness: 2 }
      ]
    },
    {
      id: 'high-ground', title: 'Useful High Ground',
      text: 'A nearby rise would provide a commanding view of the next stretch, but reaching it costs time.',
      baseline: { label: 'Stay on route', detail: 'Preserve time and continue on the posted path.', time: 0, intel: 0, readiness: 0 },
      utility: [
        { tag: 'scouting', label: 'Scout from above', detail: 'Use the high ground to map movement and likely ambush positions.', time: 1, intel: 3, readiness: 2 },
        { tag: 'sensing', label: 'Pair height with a chakra sweep', detail: 'Use the vantage point to improve awareness of the area ahead.', time: 1, intel: 4, readiness: 2 }
      ]
    }
  ]
};

const OPTIONAL_OBJECTIVES = [
  { id: 'intel', label: 'Return with useful intelligence', condition: 'intel', threshold: 6, bonusRate: 0.14 },
  { id: 'safe-squad', label: 'Bring every Genin back conscious', condition: 'safe-squad', threshold: 1, bonusRate: 0.12 },
  { id: 'field-skill', label: 'Apply specialized field skills', condition: 'utility', threshold: 2, bonusRate: 0.1 },
  { id: 'efficient', label: 'Avoid unnecessary route delay', condition: 'efficient', threshold: 4, bonusRate: 0.1 }
];

function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
function integer(rng, min, max) { return Math.floor(rng() * (max - min + 1)) + min; }
function unique(list) { return [...new Set((list || []).filter(Boolean))]; }
function fill(template, mission) {
  return template
    .replaceAll('{client}', mission.client || 'the client')
    .replaceAll('{destination}', mission.destination || 'the destination')
    .replaceAll('{routeName}', mission.route?.routeName || 'the assigned route');
}

function weightedPick(rng, rows) {
  const total = rows.reduce((sum, row) => sum + Math.max(0, Number(row.weight || 0)), 0);
  if (total <= 0) return rows[0]?.value || null;
  let roll = rng() * total;
  for (const row of rows) {
    roll -= Math.max(0, Number(row.weight || 0));
    if (roll <= 0) return row.value;
  }
  return rows[rows.length - 1]?.value || null;
}

function archetypeForMission(mission, rng) {
  const base = mission.archetype && ARCHETYPES[mission.archetype] ? mission.archetype : 'patrol';
  const rank = mission.rank || 'D';
  const expanded = rank === 'D'
    ? ['escort', 'patrol', 'delivery', 'investigation', 'rescue', 'suppression', 'reconnaissance', 'recovery', 'protection']
    : Object.keys(ARCHETYPES);
  if (rng() < 0.58) return base;
  return pick(rng, expanded);
}

function categoryWeights(mission, archetype) {
  const rank = mission.rank || 'D';
  const terrain = mission.terrain || mission.route?.terrain || '';
  const weights = {
    social: terrain === 'Open Road' ? 30 : 18,
    environment: ['Wetlands', 'Riverland', 'Rocky Hills', 'Deep Forest'].includes(terrain) ? 30 : 22,
    investigation: archetype === 'investigation' || archetype === 'reconnaissance' || archetype === 'recovery' ? 32 : 20,
    opportunity: 18,
    encounter: rank === 'C' ? 28 : 17
  };
  if (archetype === 'suppression' || archetype === 'capture') weights.encounter += 12;
  if (archetype === 'escort' || archetype === 'protection') weights.social += 6;
  return weights;
}

function nextCategory(rng, weights, encounterCount, maxEncounters) {
  const rows = Object.entries(weights).map(([value, weight]) => ({ value, weight: value === 'encounter' && encounterCount >= maxEncounters ? 0 : weight }));
  return weightedPick(rng, rows);
}

function selectScenario(rng, category, usedIds, recentIds) {
  const pool = SCENARIOS[category] || [];
  const fresh = pool.filter(item => !usedIds.has(item.id));
  const candidates = fresh.length ? fresh : pool;
  const weighted = candidates.map(item => ({ value: item, weight: recentIds.has(item.id) ? 0.25 : 1 }));
  return weightedPick(rng, weighted) || candidates[0] || null;
}

function randomNode(rng, mission, archetype, index, usedIds, recentIds, encounterCount, maxEncounters, labelPrefix = 'Route') {
  const weights = categoryWeights(mission, archetype);
  const category = nextCategory(rng, weights, encounterCount, maxEncounters);
  if (category === 'encounter') {
    return {
      node: { id: `ordinary-${index}`, type: 'encounter', label: `${labelPrefix} Contact`, status: 'unresolved', encounterSeed: Math.floor(rng() * 1_000_000_000), encounterProfile: rng() < 0.45 ? 'bandits' : rng() < 0.75 ? 'wildlife' : 'rogue-scouts' },
      encounter: true
    };
  }
  const scenario = selectScenario(rng, category, usedIds, recentIds);
  if (scenario) usedIds.add(scenario.id);
  return {
    node: {
      id: `${category}-${index}-${scenario?.id || 'field'}`,
      type: category,
      label: scenario?.title || `${labelPrefix} Event`,
      status: 'unresolved',
      scenarioId: scenario?.id || null,
      scenarioCategory: category
    },
    encounter: false
  };
}

function recentScenarioIds(run) {
  const ids = (run?.missions?.history || []).flatMap(report => report?.scenarioIds || []);
  return new Set(ids.slice(-18));
}

function buildRoute(mission, run, archetype, rng) {
  const recentIds = recentScenarioIds(run);
  const usedIds = new Set();
  const maxEncounters = mission.rank === 'C' ? 2 : 1;
  let encounterCount = 0;
  const nodes = [
    { id: 'departure', type: 'departure', label: mission.route?.nodes?.[0]?.label || 'Dawn Village', status: 'known' },
    { id: 'assignment-anchor', type: 'anchor', label: ARCHETYPES[archetype].anchor.title, status: 'known', scenarioId: `anchor-${archetype}` }
  ];

  const preCount = integer(rng, 1, 2);
  for (let i = 0; i < preCount; i += 1) {
    const built = randomNode(rng, mission, archetype, `pre-${i}`, usedIds, recentIds, encounterCount, maxEncounters);
    nodes.push(built.node);
    if (built.encounter) encounterCount += 1;
  }

  const useBranch = rng() < 0.58;
  if (useBranch) {
    const branchIndex = nodes.length;
    nodes.push({ id: 'route-branch', type: 'branch-choice', label: 'Route Decision', status: 'known' });
    const safe = randomNode(rng, mission, archetype, 'safe', usedIds, recentIds, encounterCount, maxEncounters, 'Safer Route');
    if (safe.encounter) encounterCount += 1;
    const risky = randomNode(rng, mission, archetype, 'risky', usedIds, recentIds, encounterCount, maxEncounters, 'Risky Route');
    if (risky.encounter) encounterCount += 1;
    nodes.push({ ...safe.node, id: `branch-safe-${safe.node.id}`, branchPath: 'safe', branchDecisionIndex: branchIndex });
    nodes.push({ ...risky.node, id: `branch-risky-${risky.node.id}`, branchPath: 'risky', branchDecisionIndex: branchIndex });
    nodes.push({ id: 'route-merge', type: 'travel', label: 'Routes Rejoin', status: 'known', branchMerge: true });
  }

  const postCount = integer(rng, 1, 2);
  for (let i = 0; i < postCount; i += 1) {
    const built = randomNode(rng, mission, archetype, `post-${i}`, usedIds, recentIds, encounterCount, maxEncounters);
    nodes.push(built.node);
    if (built.encounter) encounterCount += 1;
  }

  nodes.push({ id: 'objective', type: 'objective', label: mission.destination, status: 'known' });
  if (rng() < 0.36) {
    const built = randomNode(rng, mission, archetype, 'return-event', usedIds, recentIds, encounterCount, maxEncounters, 'Return Route');
    nodes.push(built.node);
  }
  nodes.push({ id: 'return', type: 'return', label: 'Return to Dawn', status: 'known' });

  return {
    ...mission.route,
    nodes,
    procedural: true,
    branchCount: useBranch ? 1 : 0,
    ordinaryEncounterSlots: nodes.filter(node => node.type === 'encounter').length,
    scenarioIds: nodes.map(node => node.scenarioId).filter(Boolean)
  };
}

function optionalObjectives(mission, rng) {
  const count = mission.rank === 'C' ? 2 : 1;
  const shuffled = [...OPTIONAL_OBJECTIVES].sort(() => rng() - 0.5).slice(0, count);
  return shuffled.map(item => ({
    ...item,
    bonus: Math.max(50, Math.round((Number(mission.reward || 0) * item.bonusRate) / 25) * 25)
  }));
}

export function scenarioForProceduralNode(mission, node) {
  if (!mission || !node) return null;
  if (node.type === 'anchor') {
    const archetype = mission.archetype || 'patrol';
    const anchor = ARCHETYPES[archetype]?.anchor || ARCHETYPES.patrol.anchor;
    return {
      id: `anchor-${archetype}`,
      title: anchor.title,
      text: anchor.text,
      baseline: { label: 'Confirm and proceed', detail: 'Complete the mission-specific preparation and move onto the route.', time: 0, intel: 0, readiness: 1 },
      utility: []
    };
  }
  if (node.type === 'encounter') {
    return {
      id: `ordinary-${node.encounterSeed}`,
      title: node.encounterProfile === 'wildlife' ? 'Hostile Wildlife Ahead' : node.encounterProfile === 'rogue-scouts' ? 'Suspicious Shinobi Movement' : 'Armed Roadside Threat',
      text: node.encounterProfile === 'wildlife'
        ? 'Aggressive wildlife is blocking the route. The squad can fight through it or use field awareness to avoid provoking a larger confrontation.'
        : node.encounterProfile === 'rogue-scouts'
          ? 'Low-level hostile shinobi are watching the road. They appear dangerous to civilians but still within the posted mission’s expected threat band.'
          : 'An armed group occupies the road ahead and appears willing to use force.',
      baseline: { label: 'Engage in formation', detail: 'Approach as a normal rank-appropriate combat encounter.', time: 0, intel: 0, readiness: 0, encounterAction: 'engage' },
      utility: [
        { tag: 'sensing', label: 'Read them before committing', detail: 'Identify positions and enter the encounter prepared.', time: 0, intel: 2, readiness: 2, encounterAction: 'prepared' },
        { tag: 'scouting', label: 'Find a better approach', detail: 'Scout the opposition and enter from a more favorable position.', time: 1, intel: 2, readiness: 2, encounterAction: 'prepared' },
        { tag: 'infiltration', label: 'Attempt to bypass contact', detail: 'Try to avoid an unnecessary fight without abandoning the mission.', time: 1, intel: 1, readiness: 0, encounterAction: 'avoid' },
        { tag: 'deception', label: 'Misdirect the threat', detail: 'Use deception to move the squad past without a direct clash.', time: 1, intel: 1, readiness: 0, encounterAction: 'avoid' }
      ]
    };
  }
  if (node.scenarioId) {
    for (const pool of Object.values(SCENARIOS)) {
      const found = pool.find(item => item.id === node.scenarioId);
      if (found) return found;
    }
  }
  return null;
}

export function routeBranchChoices(mission) {
  return [
    {
      id: 'branch-safe', label: 'Take the safer route', detail: 'Accept additional travel time for a more controlled approach.', available: true,
      requirement: null, source: null, time: 1, intel: 0, readiness: 1, branchPath: 'safe'
    },
    {
      id: 'branch-risky', label: 'Take the faster uncertain route', detail: 'Save time, but accept a less predictable field node before the routes rejoin.', available: true,
      requirement: null, source: null, time: 0, intel: 0, readiness: 0, branchPath: 'risky'
    }
  ];
}

export function decorateMissionForM41a(missionInput, run) {
  if (!missionInput || missionInput.m41aVersion === 1) return missionInput;
  const seed = `${missionInput.hidden?.generationSeed || missionInput.id}|m41a`;
  const rng = rngFromSeed(seed);
  const archetype = archetypeForMission(missionInput, rng);
  const config = ARCHETYPES[archetype];
  const mission = {
    ...missionInput,
    archetype,
    archetypeLabel: config.label,
    civilianRisk: config.civilianRisk,
    requestedUtility: unique(config.utility),
    objective: fill(pick(rng, config.objectives), missionInput)
  };
  const route = buildRoute(mission, run, archetype, rng);
  const objectives = optionalObjectives(mission, rng);
  return {
    ...mission,
    route,
    optionalObjectives: objectives,
    rewardPlan: {
      baseContract: Number(mission.reward || 0),
      optionalObjectives: objectives,
      ordinaryEncounterBonus: mission.rank === 'C' ? 150 : 75,
      dangerousCompensation: true
    },
    m41aVersion: 1,
    hidden: {
      ...mission.hidden,
      proceduralRouteSeed: seed,
      routeScenarioIds: [...route.scenarioIds]
    }
  };
}

export function proceduralArchetypeLabels() {
  return Object.fromEntries(Object.entries(ARCHETYPES).map(([id, value]) => [id, value.label]));
}
