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

function applyProceduralScenarios(runInput) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.fieldState;
  if (!mission || !state) return runInput;
  const nodes = state.nodes.map(node => {
    if (node.type === 'branch-choice') return { ...node, scenario: branchScenario() };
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
