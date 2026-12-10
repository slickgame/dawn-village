import {fieldApplicationChoices,resolveFieldApplication} from './fieldApplications.js';
import {consequenceChoices,collectFieldCache,applyFieldConsequence} from './missionConsequences.js';
import {resolveRouteTechnique,routeTechniqueChoices} from './routeTechniques.js';
import * as base from './fieldMissionM41bBase.js';

export const currentFieldNode = base.currentFieldNode;
export const fieldUtilitySourcesForRun = base.fieldUtilitySourcesForRun;
export const startMissionField = base.startMissionField;

function uniqueWarnings(list) {
  return [...new Set((list || []).filter(Boolean))];
}

function dangerousThreatResolved(mission) {
  const status = mission?.encounterState?.status;
  return ['victory', 'cleared', 'withdrawn', 'defeat'].includes(status)
    || ['danger-cleared', 'retreated', 'failed-combat'].includes(mission?.status);
}

function routineOppositionCleared(mission) {
  const history = mission?.routineEncounters?.history || [];
  const active = mission?.routineEncounters?.active;
  return history.some(entry => entry?.result === 'victory')
    || active?.result === 'victory'
    || active?.status === 'victory';
}

function suppressionOppositionCleared(mission) {
  return mission?.archetype === 'suppression' && routineOppositionCleared(mission);
}

function patchSuppressionChoices(run, choices) {
  const mission = run?.missions?.activeMission;
  if (!suppressionOppositionCleared(mission)) return choices;

  return choices.map(choice => {
    if (choice.id?.endsWith('suppression-encircle')) return {
      ...choice,
      label: 'Secure the Cleared Position',
      detail: 'Sweep the defeated position, close obvious exits, and make sure the roadblock cannot be reoccupied.'
    };
    if (choice.id?.endsWith('suppression-block')) return {
      ...choice,
      label: 'Cut Off Straggler Escape Routes',
      detail: 'Use accumulated intelligence to cover likely withdrawal routes in case anyone fled before the squad arrived.'
    };
    if (choice.id?.endsWith('suppression-direct')) return {
      ...choice,
      label: 'Search the Position Quickly',
      detail: 'Secure weapons, check for hidden threats, and finish the sweep without spending extra time on a full perimeter search.'
    };
    return choice;
  });
}

export function fieldChoicesForCurrentNode(runInput) {
  return [...consequenceChoices(runInput, patchSuppressionChoices(runInput, base.fieldChoicesForCurrentNode(runInput))),...routeTechniqueChoices(runInput),...fieldApplicationChoices(runInput)];
}

function postCombatSuppressionNarrative(choiceId, quality, escapeRoutesCovered) {
  if (choiceId?.endsWith('suppression-encircle')) {
    return quality >= 65
      ? 'The defeated position is thoroughly secured and the roadblock cannot be quickly reoccupied.'
      : 'The squad secures the position, but the perimeter sweep leaves a few uncertain approaches.';
  }
  if (choiceId?.endsWith('suppression-block')) {
    return escapeRoutesCovered >= 2
      ? 'The squad controls the likely withdrawal routes and confirms that no obvious stragglers can slip back toward the roadblock.'
      : 'The squad covers the most likely withdrawal route, though some secondary paths remain uncertain.';
  }
  return quality >= 65
    ? 'The squad performs a fast post-fight sweep, secures the immediate position, and finds no remaining organized resistance.'
    : 'The immediate position is secured, but the hurried search leaves some uncertainty about what the defeated group left behind.';
}

function removeLastEntry(list, exactText) {
  const next = [...(list || [])];
  const index = next.lastIndexOf(exactText);
  if (index >= 0) next.splice(index, 1);
  return next;
}

function reconcileResolvedDangerWarnings(runInput, result) {
  const beforeMission = runInput?.missions?.activeMission;
  const afterMission = result?.run?.missions?.activeMission;
  if (!afterMission?.fieldState) return result;

  const beforeWarnings = uniqueWarnings(beforeMission?.fieldState?.warnings || []);
  let warnings = uniqueWarnings(afterMission.fieldState.warnings || []);
  let log = [...(afterMission.fieldState.log || [])];
  let outcome = result.outcome ? { ...result.outcome } : result.outcome;

  if (dangerousThreatResolved(beforeMission) && outcome?.warning) {
    warnings = beforeWarnings;
    log = removeLastEntry(log, `WARNING: ${outcome.warning}`);
    outcome.warning = null;
  }

  const mission = { ...afterMission, fieldState: { ...afterMission.fieldState, warnings, log } };
  const run = { ...result.run, missions: { ...result.run.missions, activeMission: mission } };
  return { ...result, run, mission, outcome };
}

function reconcileSuppressionOutcome(runInput, choiceId, result) {
  if (!result?.ok || !suppressionOppositionCleared(runInput?.missions?.activeMission)) return result;
  if (!String(choiceId || '').startsWith('m41b-objective-suppression-')) return result;

  const patchedChoice = fieldChoicesForCurrentNode(runInput).find(choice => choice.id === choiceId);
  const mission = result.run?.missions?.activeMission;
  const state = mission?.objectiveState;
  if (!mission || !state?.resolved) return result;

  const narrative = postCombatSuppressionNarrative(choiceId, Number(state.quality || 0), Number(state.escapeRoutesCovered || 0));
  const oldLabel = state.choiceLabel;
  const label = patchedChoice?.label || oldLabel;
  let log = [...(mission.fieldState?.log || [])];

  if (oldLabel) {
    const prefix = `OBJECTIVE: ${oldLabel}.`;
    const index = log.findIndex(entry => String(entry).startsWith(prefix));
    if (index >= 0) log[index] = `OBJECTIVE: ${label}. ${narrative}`;
  }

  const directApproach = 'Approach in combat formation. Prepare for a direct confrontation.';
  const directIndex = log.lastIndexOf(directApproach);
  if (directIndex >= 0) log[directIndex] = 'The squad finishes securing the defeated position and prepares for the return route.';

  const relationshipHooks = (mission.relationshipHooks || []).map(hook =>
    hook?.id?.includes(choiceId) ? { ...hook, trigger: label } : hook
  );
  const objectiveState = { ...state, choiceLabel: label, narrative };
  const nextMission = {
    ...mission,
    objectiveState,
    relationshipHooks,
    fieldState: { ...mission.fieldState, log }
  };
  const nextRun = { ...result.run, missions: { ...result.run.missions, activeMission: nextMission } };

  return {
    ...result,
    run: nextRun,
    mission: nextMission,
    objective: result.objective ? { ...result.objective, choiceLabel: label, narrative } : objectiveState,
    outcome: result.outcome ? {
      ...result.outcome,
      label,
      narrative,
      routeNarrative: 'The squad finishes securing the defeated position and prepares for the return route.'
    } : result.outcome
  };
}

export function resolveFieldChoice(runInput, choiceId) {
  const technique = resolveRouteTechnique(runInput,choiceId,base);
  if(technique)return technique;
  const application=resolveFieldApplication(runInput,choiceId,base);
  if(application)return application;
  const event=collectFieldCache(runInput,choiceId);
  if(event)return event;
  let result = base.resolveFieldChoice(runInput, choiceId);
  if (!result?.ok) return result;
  result = reconcileResolvedDangerWarnings(runInput, result);
  result = reconcileSuppressionOutcome(runInput, choiceId, result);
  result = applyFieldConsequence(runInput,result);
  return result;
}


