import * as base from './fieldMissionM4d.js';
import { routeBranchChoices, scenarioForProceduralNode } from './missionProcedural.js';
import { startOrdinaryEncounter, tryAvoidOrdinaryEncounter } from './ordinaryEncounter.js';

export const fieldUtilitySourcesForRun = base.fieldUtilitySourcesForRun;

function branchScenario() {
  return {
    id: 'route-branch',
    title: 'Choose the Next Approach',
    text: 'The route splits. One path is slower but easier to control; the other saves time while exposing the squad to a less predictable stretch of terrain.',
    baseline: { label: 'Choose route', detail: 'Commit the squad to one branch.', time: 0, intel: 0, readiness: 0 },
    utility: []
  };
}

function proceduralObjectiveScenario(mission) {
  if (mission.archetype === 'capture') return {
    id: 'objective-capture', title: 'Target Area',
    text: 'The target should be somewhere in the immediate area. The squad must locate and contain them without allowing a clean escape.',
    baseline: { label: 'Close the area methodically', detail: 'Advance in formation and search for the target.', time: 1, intel: 1, readiness: 1 },
    utility: [
      { tag: 'tracking', label: 'Follow the target’s movement', detail: 'Use physical evidence to narrow the escape route.', time: 1, intel: 3, readiness: 2 },
      { tag: 'sensing', label: 'Sweep for the target', detail: 'Search for chakra signatures before the squad reveals its position.', time: 0, intel: 3, readiness: 2 },
      { tag: 'infiltration', label: 'Observe before closing in', detail: 'Find the target without advertising the squad’s approach.', time: 1, intel: 2, readiness: 3 }
    ]
  };
  if (mission.archetype === 'reconnaissance') return {
    id: 'objective-recon', title: 'Observation Zone',
    text: 'The squad reaches the area Dawn needs surveyed. Learning what is happening matters more than announcing a shinobi presence.',
    baseline: { label: 'Observe from cover', detail: 'Record movement and visible activity without entering deeper than necessary.', time: 2, intel: 3, readiness: 0 },
    utility: [
      { tag: 'sensing', label: 'Map chakra activity', detail: 'Use sensory skill to estimate hidden movement beyond sightlines.', time: 0, intel: 4, readiness: 1 },
      { tag: 'scouting', label: 'Extend the observation net', detail: 'Use a clone, summon, or scout to watch multiple approaches.', time: 1, intel: 4, readiness: 1 },
      { tag: 'infiltration', label: 'Move closer unseen', detail: 'Trade a little time for more precise intelligence without open contact.', time: 1, intel: 4, readiness: 2 }
    ]
  };
  if (mission.archetype === 'protection') return {
    id: 'objective-protection', title: 'Worksite Security',
    text: 'The civilians begin the job that brought the squad here. The Jonin must make the area safe enough for them to finish.',
    baseline: { label: 'Establish a visible perimeter', detail: 'Place the Genin where they can watch the main approaches.', time: 1, intel: 0, readiness: 2 },
    utility: [
      { tag: 'sensing', label: 'Maintain an early-warning sweep', detail: 'Watch beyond the visible perimeter for approaching chakra.', time: 0, intel: 2, readiness: 3 },
      { tag: 'traps', label: 'Set controlled warning lines', detail: 'Use ninja tools to make hidden approaches harder to exploit.', time: 1, intel: 0, readiness: 3 },
      { tag: 'fortification', label: 'Reinforce safe positions', detail: 'Use terrain techniques to improve civilian cover and squad fallback points.', time: 1, intel: 0, readiness: 3 }
    ]
  };
  if (mission.archetype === 'recovery') return {
    id: 'objective-recovery', title: 'Recovery Area',
    text: 'The missing material should be nearby, but the area has been disturbed enough that a simple visual search may miss what matters.',
    baseline: { label: 'Search the area by hand', detail: 'Divide the site into sectors and conduct a conventional recovery search.', time: 2, intel: 2, readiness: 0 },
    utility: [
      { tag: 'tracking', label: 'Reconstruct who moved through here', detail: 'Use tracks and disturbed ground to find where the missing material went.', time: 1, intel: 4, readiness: 1 },
      { tag: 'sensing', label: 'Check for concealed chakra or seals', detail: 'Search for hidden people, traps, or chakra-bearing objects.', time: 0, intel: 4, readiness: 1 },
      { tag: 'sealing', label: 'Secure recovered material', detail: 'Use sealing skill to safely contain anything dangerous or sensitive.', time: 1, intel: 2, readiness: 2 }
    ]
  };
  return null;
}

function applyProceduralScenarios(runInput) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.fieldState;
  if (!mission || !state) return runInput;
  const nodes = state.nodes.map(node => {
    if (node.type === 'branch-choice') return { ...node, scenario: branchScenario() };
    if (node.type === 'objective') {
      const objectiveScenario = proceduralObjectiveScenario(mission);
      if (objectiveScenario) return { ...node, scenario: objectiveScenario };
    }
    const scenario = scenarioForProceduralNode(mission, node);
    return scenario ? { ...node, scenario } : node;
  });
  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      activeMission: {
        ...mission,
        fieldState: { ...state, nodes, routeBranch: state.routeBranch || null }
      }
    }
  };
}

export function startMissionField(runInput) {
  const result = base.startMissionField(runInput);
  if (!result.ok) return result;
  const run = applyProceduralScenarios(result.run);
  return { ...result, run, mission: run.missions.activeMission };
}

export function currentFieldNode(run) {
  const state = run?.missions?.activeMission?.fieldState;
  if (!state) return null;
  return state.nodes?.[state.currentNodeIndex] || null;
}

export function fieldChoicesForCurrentNode(run) {
  const node = currentFieldNode(run);
  if (!node) return [];
  if (node.type === 'branch-choice') return routeBranchChoices(run.missions.activeMission);
  return base.fieldChoicesForCurrentNode(run);
}

function resolveBranchChoice(runInput, node, choice) {
  const mission = runInput.missions.activeMission;
  const state = mission.fieldState;
  const nodes = state.nodes.map(item => {
    if (item.index === node.index) {
      return {
        ...item,
        resolved: true,
        outcome: {
          choiceId: choice.id,
          label: choice.label,
          requirement: null,
          source: null,
          intel: Number(choice.intel || 0),
          readiness: Number(choice.readiness || 0),
          time: Number(choice.time || 0),
          warning: null,
          narrative: `${choice.label}. ${choice.detail}`,
          branchPath: choice.branchPath
        }
      };
    }
    if (item.branchPath && item.branchPath !== choice.branchPath) return { ...item, skipped: true };
    return item;
  });
  const target = nodes.find(item => item.branchPath === choice.branchPath && !item.skipped);
  const nextIndex = target?.index ?? Math.min(nodes.length - 1, node.index + 1);
  const nextState = {
    ...state,
    currentNodeIndex: nextIndex,
    nodes,
    routeBranch: choice.branchPath,
    intel: Number(state.intel || 0) + Number(choice.intel || 0),
    readiness: Number(state.readiness || 0) + Number(choice.readiness || 0),
    timeSpent: Number(state.timeSpent || 0) + Number(choice.time || 0),
    log: [...(state.log || []), `${choice.label}. ${choice.detail}`].slice(-30)
  };
  const nextMission = { ...mission, status: 'in-field', fieldState: nextState };
  return {
    ok: true,
    outcome: nodes.find(item => item.index === node.index)?.outcome,
    mission: nextMission,
    run: { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } }
  };
}

function skipAlternateBranchAfterNode(runInput, resolvedNode) {
  if (!resolvedNode?.branchPath) return runInput;
  const mission = runInput?.missions?.activeMission;
  const state = mission?.fieldState;
  if (!mission || !state) return runInput;
  const merge = state.nodes.find(item => item.branchMerge && item.index > resolvedNode.index);
  if (!merge) return runInput;
  const current = state.nodes[state.currentNodeIndex];
  if (current?.branchPath && current.branchPath !== resolvedNode.branchPath) {
    return {
      ...runInput,
      missions: {
        ...runInput.missions,
        activeMission: {
          ...mission,
          fieldState: { ...state, currentNodeIndex: merge.index }
        }
      }
    };
  }
  return runInput;
}

function appendEncounterAvoidance(runInput, node, avoided, chance) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.fieldState;
  if (!mission || !state) return runInput;
  const line = avoided
    ? `The squad bypasses the ${node.label.toLowerCase()} without a fight. (${chance}% route-read chance)`
    : `The attempt to bypass the ${node.label.toLowerCase()} fails. The opposition closes the distance.`;
  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      activeMission: {
        ...mission,
        fieldState: { ...state, log: [...(state.log || []), line].slice(-30) }
      }
    }
  };
}

export function resolveFieldChoice(runInput, choiceId) {
  const node = currentFieldNode(runInput);
  if (!node) return { run: runInput, ok: false, reason: 'No active field node.' };
  const choices = fieldChoicesForCurrentNode(runInput);
  const choice = choices.find(item => item.id === choiceId);
  if (!choice) return { run: runInput, ok: false, reason: 'Unknown field choice.' };
  if (!choice.available) return { run: runInput, ok: false, reason: choice.unavailableReason || 'That field option is unavailable.' };

  if (node.type === 'branch-choice') return resolveBranchChoice(runInput, node, choice);

  const result = base.resolveFieldChoice(runInput, choiceId);
  if (!result.ok) return result;
  let run = skipAlternateBranchAfterNode(result.run, node);

  if (node.type === 'encounter') {
    const action = choice.encounterAction || 'engage';
    if (action === 'avoid') {
      const avoidance = tryAvoidOrdinaryEncounter(run, node, choice);
      run = appendEncounterAvoidance(run, node, avoidance.avoided, avoidance.chance);
      if (!avoidance.avoided) {
        const started = startOrdinaryEncounter(run, node, 'none');
        if (started.ok) run = started.run;
      }
    } else {
      const started = startOrdinaryEncounter(run, node, action === 'prepared' ? 'prepared' : 'none');
      if (started.ok) run = started.run;
    }
  }

  return {
    ...result,
    run,
    mission: run.missions.activeMission
  };
}
