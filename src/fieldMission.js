import { rngFromSeed } from './generator.js';
import {
  FERRY_ESCORT_ARCHETYPE, REED_CROSSING_ARCHETYPE, isCourierExtractionArchetype, ferryLandingCleared, fieldUtilityTagsForTechnique,
  fieldUtilityTagsForSpecialty, reedFootbridgeCleared
} from './missionGeneration.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { missionDepartureReason, missionIncludesShinobi } from './missionDeployment.js';

const REED_CROSSING_SCENARIOS = {
  departure: {
    id: 'reed-departure', title: 'The cartographer’s instructions',
    text: 'The flood carried off the river road’s route posts. Tomoe unrolls last year’s chart at the south gate.',
    speaker: 'Tomoe', dialogue: 'Three families come across here on market mornings. Before they can use it again, I need a path someone with a full basket can follow.',
    baseline: { label: 'Take the old chart', detail: 'Head down to the flood markers.', time: 0, intel: 0, readiness: 0 }, utility: []
  },
  'flood-markers': {
    id: 'reed-flood-markers', title: 'Two ways to the footbridge',
    text: 'The high bank is dry but curves out of sight of the bridge. Along the waterline, broken posts mark the old path.',
    baseline: { label: 'Follow the high bank', detail: 'Reach the bridge by the longer dry path and preserve Chakra for the fight.', time: 2, intel: 0, readiness: 0 },
    utility: [
      { tag: 'scouting', label: 'Scout the flood markers', detail: 'Find safe footing for the permanent chart and spot the toll poachers in time for a prepared opening.', time: 1, intel: 4, readiness: 2 },
      { tag: 'sensing', label: 'Sweep the river bend', detail: 'Locate the concealed poachers and survey the ford from cover before they spot the squad.', time: 1, intel: 4, readiness: 2 },
      { tag: 'tracking', label: 'Read the flood line', detail: 'Follow marks left along firm ground and locate the poachers’ lookout.', time: 1, intel: 4, readiness: 2 }
    ]
  },
  objective: {
    id: 'reed-crossing-chart', title: 'Mark the crossing',
    text: 'The footbridge is clear. Transfer the new route notes to Tomoe’s chart before heading back.',
    baseline: { label: 'Pack the chart', detail: 'Secure the route record and turn for Dawn.', time: 0, intel: 0, readiness: 0 }, utility: []
  },
  return: {
    id: 'reed-return', title: 'Return to the Map Room',
    text: 'The squad carries the route record back to Dawn so the ferry families can see the new way through.',
    speaker: 'Tomoe', dialogue: 'Leave the finished chart on my table. I’ll copy the route before the families set out again.',
    baseline: { label: 'Bring the chart to Tomoe', detail: 'Complete the route and prepare the report for filing.', time: 0, intel: 0, readiness: 0 }, utility: []
  }
};

function ferryScenario(mission, node) {
  const surveyed = mission.reedChartStatus === 'surveyed';
  if (node.type === 'departure') return {
    id: 'ferry-departure', title: 'Mina opens the crossing',
    text: 'The first market passengers arrive with baskets, empty carts, and a long wait behind them.',
    speaker: 'Mina Sazanami', dialogue: 'I can steer the ferry by the creak of its ropes. Today I need you to get everyone to the mooring.',
    baseline: { label: 'Walk with Mina', detail: 'Lead the passengers out through Dawn South Gate.', time: 0, intel: 0, readiness: 0 },
    utility: []
  };
  if (node.id === 'ferry-approach') return {
    id: 'ferry-approach', title: surveyed ? 'Along the charted waterline' : 'Above the flooded path',
    text: surveyed
      ? 'Tomoe’s verified marks lead through the reeds to the lower landing. Brown water hides the old mooring stones.'
      : 'Tomoe’s detour leads along the dry ridge toward Mina’s spare dock. From the overlook the squad can see where the river turns.',
    baseline: {
      label: surveyed ? 'Follow the waterline markers' : 'Keep to the high-bank trail',
      detail: surveyed
        ? 'Reach the lower landing using the verified chart. Keep your Chakra for combat.'
        : 'Take the longer dry approach to the high-bank landing and preserve Chakra.',
      time: surveyed ? 1 : 2, intel: 0, readiness: 0
    },
    utility: [{
      tag: 'current-reading', label: 'Read the current',
      detail: 'Locate a sheltered mooring and spot the rope thieves early. Unlock Prepared Opening and a sheltered passenger handoff.',
      time: 0, intel: 4, readiness: 2
    }]
  };
  if (node.type === 'objective') return {
    id: 'ferry-landing-objective', title: 'Bring the passengers aboard',
    text: 'The squad returns to the waiting families. Mina lowers the gangplank and signals that the ferry is ready.',
    speaker: 'Mina Sazanami', dialogue: 'One at a time, with room for the baskets. Once everyone is settled, we shove off.',
    baseline: { label: 'Finish the escort', detail: 'Leave the crossing in Mina’s hands and return to Dawn.', time: 0, intel: 0, readiness: 0 },
    utility: []
  };
  return {
    id: 'ferry-return', title: 'Record the first crossing',
    text: 'The first ferry leaves with every passenger on board. The squad brings Mina’s account back to Tomoe.',
    baseline: { label: 'Return to Tomoe', detail: 'Complete the escort and prepare the village report.', time: 1, intel: 0, readiness: 0 },
    utility: []
  };
}

const EVENT_SCENARIOS = [
  {
    id: 'concealed-trail',
    title: 'Something Off the Main Trail',
    text: 'Broken brush and shallow prints suggest recent movement away from the marked road.',
    baseline: { label: 'Stay on the posted route', detail: 'Keep the squad together and avoid chasing uncertain signs.', time: 1, intel: 0, readiness: 0 },
    utility: [
      { tag: 'tracking', label: 'Read the trail', detail: 'Use tracking skill to identify how many people passed and where they went.', time: 1, intel: 2, readiness: 1 },
      { tag: 'sensing', label: 'Sweep for chakra', detail: 'Search beyond line of sight before anyone leaves formation.', time: 0, intel: 3, readiness: 1 },
      { tag: 'scouting', label: 'Scout ahead', detail: 'Use a clone, summon, or trained scout to check the side trail.', time: 1, intel: 2, readiness: 2 }
    ]
  },
  {
    id: 'washed-crossing',
    title: 'Washed-Out Crossing',
    text: 'Recent water damage has cut away part of the route and left unstable footing near the crossing.',
    baseline: { label: 'Take the long way around', detail: 'Lose time but avoid gambling on unstable terrain.', time: 2, intel: 0, readiness: 0 },
    utility: [
      { tag: 'traversal', label: 'Cross with movement techniques', detail: 'Use mobility ninjutsu to move the squad across the unstable section.', time: 0, intel: 0, readiness: 1 },
      { tag: 'terrain', label: 'Stabilize the ground', detail: 'Use Earth Release to create a safer temporary route.', time: 1, intel: 0, readiness: 2 },
      { tag: 'crossing', label: 'Control the waterline', detail: 'Use Water Release to make the crossing safer and more predictable.', time: 1, intel: 0, readiness: 1 }
    ]
  },
  {
    id: 'smoke-road',
    title: 'Smoke Across the Road',
    text: 'A low bank of smoke hangs over the route. It may be harmless brush burning, or it may be concealing movement.',
    baseline: { label: 'Advance cautiously through it', detail: 'Slow the formation and keep weapons ready.', time: 1, intel: 0, readiness: 1 },
    utility: [
      { tag: 'smoke-clearing', label: 'Disperse the smoke', detail: 'Use Wind Release to clear sightlines before advancing.', time: 0, intel: 1, readiness: 2 },
      { tag: 'sensing', label: 'Check the smoke for chakra', detail: 'Search for concealed signatures before entering.', time: 0, intel: 3, readiness: 2 },
      { tag: 'scouting', label: 'Send a decoy through first', detail: 'Use a clone or scout to test the obscured road.', time: 0, intel: 2, readiness: 2 }
    ]
  },
  {
    id: 'locked-waystation',
    title: 'Abandoned Waystation',
    text: 'A shuttered roadside station could contain supplies or intelligence, but the main entrance has been secured from inside.',
    baseline: { label: 'Ignore it and continue', detail: 'Stay focused on the assigned objective.', time: 0, intel: 0, readiness: 0 },
    utility: [
      { tag: 'infiltration', label: 'Enter without forcing the door', detail: 'Use deception, concealment, or transformation to inspect the site quietly.', time: 1, intel: 3, readiness: 1 },
      { tag: 'breaching', label: 'Create a controlled entry', detail: 'Use tools or Earth Release to open a safe access point.', time: 1, intel: 1, readiness: 1 },
      { tag: 'sensing', label: 'Check for occupants first', detail: 'Sweep the structure before anyone approaches.', time: 0, intel: 2, readiness: 2 }
    ]
  },
  {
    id: 'injured-traveler',
    title: 'Injured Traveler',
    text: 'A wounded traveler is found just off the route. Their story is confused, and they may have seen what lies ahead.',
    baseline: { label: 'Provide basic aid and move on', detail: 'Use ordinary field first aid without delaying the mission too long.', time: 1, intel: 1, readiness: 0 },
    utility: [
      { tag: 'medical', label: 'Stabilize and examine the injuries', detail: 'Medical skill may reveal what caused the wounds and preserve a witness.', time: 1, intel: 3, readiness: 1 },
      { tag: 'sensing', label: 'Check the area before approaching', detail: 'Make sure the traveler is not bait for an ambush.', time: 0, intel: 2, readiness: 2 },
      { tag: 'tracking', label: 'Trace where they came from', detail: 'Use the surrounding signs to reconstruct the encounter.', time: 1, intel: 2, readiness: 1 }
    ]
  }
];

const OBJECTIVE_SCENARIOS = {
  escort: {
    title: 'Final Approach',
    text: 'The client is close to the destination, but the last stretch offers several places for an ambush.',
    baseline: { label: 'Keep a tight escort formation', detail: 'Move the client directly to the destination.', time: 1, intel: 0, readiness: 1 },
    utility: [
      { tag: 'sensing', label: 'Sweep the final approach', detail: 'Search for hostile chakra before exposing the client.', time: 0, intel: 3, readiness: 3 },
      { tag: 'scouting', label: 'Check the destination first', detail: 'Send a scout or clone ahead while the client waits under guard.', time: 1, intel: 2, readiness: 2 }
    ]
  },
  investigation: {
    title: 'Primary Search Area',
    text: 'The squad reaches the location named in the mission report. The answer is here, but it may not be obvious.',
    baseline: { label: 'Search methodically', detail: 'Conduct a conventional physical search of the area.', time: 2, intel: 2, readiness: 0 },
    utility: [
      { tag: 'sensing', label: 'Search for chakra traces', detail: 'Look for recent signatures or concealed people.', time: 0, intel: 4, readiness: 1 },
      { tag: 'tracking', label: 'Reconstruct movement through the site', detail: 'Follow physical evidence rather than searching blindly.', time: 1, intel: 3, readiness: 1 },
      { tag: 'infiltration', label: 'Observe before revealing the squad', detail: 'Use concealment or deception to learn who is present.', time: 1, intel: 3, readiness: 2 }
    ]
  },
  rescue: {
    title: 'Rescue Site',
    text: 'Signs point to the missing civilians nearby. Reaching them safely matters more than moving quickly.',
    baseline: { label: 'Call out and search together', detail: 'Keep the squad concentrated while looking for survivors.', time: 2, intel: 1, readiness: 0 },
    utility: [
      { tag: 'sensing', label: 'Locate living chakra signatures', detail: 'Use sensory skill to narrow the search area.', time: 0, intel: 4, readiness: 1 },
      { tag: 'medical', label: 'Prepare for immediate stabilization', detail: 'Approach ready to treat injured survivors as soon as they are found.', time: 1, intel: 1, readiness: 2 },
      { tag: 'tracking', label: 'Follow the missing party’s trail', detail: 'Use physical signs to reach the civilians efficiently.', time: 1, intel: 3, readiness: 1 }
    ]
  },
  suppression: {
    title: 'Bandit Position',
    text: 'The suspected bandit position lies ahead. The squad can charge in, or spend time learning the layout.',
    baseline: { label: 'Approach in combat formation', detail: 'Prepare for a direct confrontation.', time: 1, intel: 0, readiness: 2 },
    utility: [
      { tag: 'sensing', label: 'Count chakra signatures', detail: 'Estimate opposition before committing the Genin.', time: 0, intel: 4, readiness: 3 },
      { tag: 'infiltration', label: 'Observe the camp unseen', detail: 'Use deception or concealment to identify positions and exits.', time: 1, intel: 3, readiness: 3 },
      { tag: 'scouting', label: 'Scout the perimeter', detail: 'Use a clone, summon, or scout to map the camp.', time: 1, intel: 3, readiness: 2 }
    ]
  },
  patrol: {
    title: 'Patrol Turnaround',
    text: 'The squad reaches the far end of the assigned patrol zone and must decide how thoroughly to clear the area before returning.',
    baseline: { label: 'Complete the standard patrol check', detail: 'Inspect markers and begin the return leg.', time: 1, intel: 1, readiness: 0 },
    utility: [
      { tag: 'sensing', label: 'Run a final chakra sweep', detail: 'Search beyond the visible patrol line before turning back.', time: 0, intel: 3, readiness: 2 },
      { tag: 'tracking', label: 'Check for recent crossings', detail: 'Look for movement that never touched the main road.', time: 1, intel: 2, readiness: 1 }
    ]
  },
  delivery: {
    title: 'Delivery Approach',
    text: 'The destination is close, but the route narrows before the handoff point.',
    baseline: { label: 'Proceed directly to the handoff', detail: 'Keep the package moving and finish the assignment.', time: 1, intel: 0, readiness: 1 },
    utility: [
      { tag: 'sensing', label: 'Check the handoff point first', detail: 'Search for unexpected chakra before approaching.', time: 0, intel: 3, readiness: 2 },
      { tag: 'scouting', label: 'Confirm the recipient', detail: 'Use a scout or clone to verify the handoff site.', time: 1, intel: 2, readiness: 2 }
    ]
  }
};

function unique(list) {
  return [...new Set((list || []).filter(Boolean))];
}

function techniqueSources(run) {
  const sources = [];
  const jonin = !missionIncludesShinobi(run, 'player-jonin') || campaignFighterUnavailable(run?.jonin) ? null : run?.jonin;
  for (const label of jonin?.knownTechniques || []) {
    for (const tag of fieldUtilityTagsForTechnique(label)) sources.push({ tag, actorId: 'player-jonin', actorName: 'Player Jonin', source: label, kind: 'technique' });
  }
  for (const tag of fieldUtilityTagsForSpecialty(jonin?.specialty)) {
    sources.push({ tag, actorId: 'player-jonin', actorName: 'Player Jonin', source: jonin.specialty, kind: 'specialty' });
  }
  for (const student of (run?.squad || []).filter(member => missionIncludesShinobi(run, member.id) && !campaignFighterUnavailable(member))) {
    for (const label of student?.visible?.techniques || []) {
      for (const tag of fieldUtilityTagsForTechnique(label)) sources.push({ tag, actorId: student.id, actorName: student.name, source: label, kind: 'technique' });
    }
  }
  const mission = run?.missions?.activeMission;
  const reader = mission?.archetype === FERRY_ESCORT_ARCHETYPE ? mission.assignedCurrentReader : null;
  if (reader && missionIncludesShinobi(run, reader.actorId)) {
    const member = reader.actorId === 'player-jonin' ? run.jonin : (run.squad || []).find(student => student.id === reader.actorId);
    if (member && !campaignFighterUnavailable(member)) sources.push({ ...reader, tag: 'current-reading', source: 'Current Reading', kind: 'technique' });
  }
  return sources;
}

export function fieldUtilitySourcesForRun(run) {
  const sources = techniqueSources(run);
  const byTag = {};
  for (const source of sources) {
    if (!byTag[source.tag]) byTag[source.tag] = [];
    byTag[source.tag].push(source);
  }
  return { sources, byTag, tags: unique(sources.map(source => source.tag)) };
}

function scenarioForNode(mission, node, index) {
  if (mission.archetype === REED_CROSSING_ARCHETYPE) return REED_CROSSING_SCENARIOS[node.id];
  if (mission.archetype === FERRY_ESCORT_ARCHETYPE) return ferryScenario(mission, node);
  if (isCourierExtractionArchetype(mission.archetype) && node.type === 'objective') return {
    id: 'lantern-handoff', title: 'Lantern Handoff', text: 'The road wardens receive the courier inside the lantern line.',
    baseline: { label: 'Hand off the courier', detail: 'Confirm the courier is safe with the road wardens, then prepare the return to Dawn.', time: 0, intel: 0, readiness: 0 }, utility: []
  };
  if (node.type === 'departure') return {
    id: 'departure', title: 'Depart Dawn Village', text: 'The squad clears the village gate and begins the assignment.',
    baseline: { label: 'Begin mission', detail: 'Move onto the assigned route.', time: 0, intel: 0, readiness: 0 }, utility: []
  };
  if (node.type === 'travel') return {
    id: `travel-${index}`, title: node.label || 'Travel Segment', text: `The squad moves through ${mission.route.terrain.toLowerCase()} terrain. Careful navigation can trade time for information.`,
    baseline: { label: 'Maintain normal pace', detail: 'Travel in standard formation.', time: 1, intel: 0, readiness: 0 },
    utility: [
      { tag: 'sensing', label: 'Sensory sweep while moving', detail: 'Check beyond sightlines for nearby chakra or pursuit.', time: 0, intel: 2, readiness: 1 },
      { tag: 'scouting', label: 'Scout the next stretch', detail: 'Use a clone, summon, or scout before the main group advances.', time: 1, intel: 2, readiness: 1 },
      { tag: 'routefinding', label: 'Navigate by field awareness', detail: 'Use sensory/navigation specialization to avoid poor approaches.', time: 0, intel: 1, readiness: 1 },
      { tag: 'traversal', label: 'Use movement ninjutsu', detail: 'Use field mobility to clear difficult terrain efficiently.', time: 0, intel: 0, readiness: 1 }
    ]
  };
  if (node.type === 'objective') return OBJECTIVE_SCENARIOS[mission.archetype] || OBJECTIVE_SCENARIOS.patrol;
  if (node.type === 'return') return {
    id: 'return', title: 'Return Route', text: 'With the objective behind them, the squad turns back toward Dawn.',
    baseline: { label: 'Return to Dawn', detail: 'Finish the field route.', time: 1, intel: 0, readiness: 0 }, utility: []
  };
  const rng = rngFromSeed(`${mission.hidden?.generationSeed || mission.id}|field-node|${index}`);
  return EVENT_SCENARIOS[Math.floor(rng() * EVENT_SCENARIOS.length)];
}

export function materializeFieldNodes(mission) {
  return mission.route.nodes.map((node, index) => ({
    ...node,
    index,
    resolved: false,
    scenario: scenarioForNode(mission, node, index),
    outcome: null
  }));
}

export function startMissionField(runInput) {
  const active = runInput?.missions?.activeMission;
  if (!active) return { run: runInput, ok: false, reason: 'No accepted mission.' };
  if (active.fieldState) return { run: runInput, ok: true, mission: active };
  const readiness = missionDepartureReason(runInput);
  if (readiness) return { run: runInput, ok: false, reason: readiness };
  const mission = {
    ...active,
    status: 'deployed',
    fieldState: {
      currentNodeIndex: 0,
      nodes: materializeFieldNodes(active),
      intel: 0,
      readiness: 0,
      timeSpent: 0,
      warnings: [],
      log: [`Day ${runInput.day}: squad departed Dawn Village.`],
      objectiveReached: false,
      routeComplete: false
    }
  };
  return {
    ok: true,
    mission,
    run: { ...runInput, missions: { ...runInput.missions, activeMission: mission } }
  };
}

export function currentFieldNode(run) {
  const mission = run?.missions?.activeMission;
  const state = mission?.fieldState;
  if (!mission || !state) return null;
  return state.nodes[state.currentNodeIndex] || null;
}

export function fieldChoicesForCurrentNode(run) {
  const mission = run?.missions?.activeMission;
  const node = currentFieldNode(run);
  if (!mission || !node) return [];
  const utility = fieldUtilitySourcesForRun(run);
  const baseline = { id: `${node.scenario.id}-baseline`, ...node.scenario.baseline, requirement: null, available: true, source: null };
  const utilityChoices = (node.scenario.utility || []).map((choice, index) => {
    const source = utility.byTag[choice.tag]?.[0] || null;
    return {
      id: `${node.scenario.id}-${choice.tag}-${index}`,
      ...choice,
      requirement: choice.tag,
      available: !!source,
      source
    };
  });
  return [baseline, ...utilityChoices];
}

function warningFromChoice(mission, nodeIndex, choice) {
  const escalation = mission.hidden?.escalation;
  if (!escalation?.active) return null;
  if (nodeIndex < 1) return null;
  if (!['sensing', 'tracking', 'scouting', 'ambush-warning'].includes(choice.requirement)) return null;
  if (choice.requirement === 'sensing' || choice.requirement === 'ambush-warning') {
    return 'A hostile chakra presence feels too disciplined and too strong for the mission briefing. The squad has advance warning.';
  }
  return 'The signs ahead do not match ordinary criminals. Someone more capable may be operating in the area.';
}

function resolveOutcome(mission, node, choice) {
  const rng = rngFromSeed(`${mission.hidden?.generationSeed || mission.id}|resolve|${node.index}|${choice.id}`);
  const utilityUsed = !!choice.requirement;
  const variance = utilityUsed ? 0 : rng() < 0.18 ? -1 : 0;
  const intel = Math.max(0, Number(choice.intel || 0) + variance);
  const readiness = Math.max(0, Number(choice.readiness || 0) + (utilityUsed ? 0 : rng() < 0.2 ? -1 : 0));
  const warning = warningFromChoice(mission, node.index, choice);
  return {
    choiceId: choice.id,
    label: choice.label,
    requirement: choice.requirement || null,
    source: choice.source || null,
    intel,
    readiness,
    time: Number(choice.time || 0),
    warning,
    narrative: utilityUsed
      ? `${choice.source.actorName} uses ${choice.source.source} to support the squad in the field. ${choice.detail}`
      : `${choice.label}. ${choice.detail}`
  };
}

export function resolveFieldChoice(runInput, choiceId) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.fieldState;
  const node = currentFieldNode(runInput);
  if (!mission || !state || !node) return { run: runInput, ok: false, reason: 'No active field node.' };
  if (node.resolved) return { run: runInput, ok: false, reason: 'This field node is already resolved.' };
  if (mission.archetype === REED_CROSSING_ARCHETYPE && node.type === 'objective' &&
      (!reedFootbridgeCleared(mission) || !mission.objectiveState?.resolved)) {
    return { run: runInput, ok: false, reason: 'Clear the footbridge and choose the route to put on Tomoe’s chart.' };
  }
  if (mission.archetype === FERRY_ESCORT_ARCHETYPE && node.type === 'objective' &&
      (!ferryLandingCleared(mission) || !mission.objectiveState?.resolved)) {
    return { run: runInput, ok: false, reason: 'Secure the landing and select how to board the passengers.' };
  }
  if (isCourierExtractionArchetype(mission.archetype) && node.type === 'objective' && !mission.objectiveState?.extraction) {
    return { run: runInput, ok: false, reason: 'Escort the courier to the lantern exit before reporting a handoff.' };
  }
  const choice = fieldChoicesForCurrentNode(runInput).find(item => item.id === choiceId);
  if (!choice) return { run: runInput, ok: false, reason: 'Unknown field choice.' };
  if (!choice.available) return { run: runInput, ok: false, reason: `The squad lacks documented ${choice.requirement} capability.` };

  const outcome = resolveOutcome(mission, node, choice);
  const nodes = state.nodes.map(item => item.index === node.index ? { ...item, resolved: true, outcome } : item);
  const nextIndex = Math.min(nodes.length - 1, node.index + 1);
  const objectiveReached = state.objectiveReached || node.type === 'objective';
  const routeComplete = node.type === 'return';
  const warnings = outcome.warning ? [...state.warnings, outcome.warning] : state.warnings;
  const log = [...state.log, outcome.narrative, ...(outcome.warning ? [`WARNING: ${outcome.warning}`] : [])].slice(-24);
  const nextMission = {
    ...mission,
    status: routeComplete ? 'field-complete' : objectiveReached ? 'objective-reached' : 'in-field',
    fieldState: {
      ...state,
      currentNodeIndex: routeComplete ? node.index : nextIndex,
      nodes,
      intel: state.intel + outcome.intel,
      readiness: state.readiness + outcome.readiness,
      timeSpent: state.timeSpent + outcome.time,
      warnings,
      log,
      objectiveReached,
      routeComplete
    }
  };
  return {
    ok: true,
    outcome,
    mission: nextMission,
    run: { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } }
  };
}

