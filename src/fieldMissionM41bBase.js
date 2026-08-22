import * as base from './fieldMissionM4d.js';
import {
  ensureMissionObjectiveState,
  objectiveChoicesForRun,
  resolveMissionObjectiveChoice
} from './missionObjectives.js';
import { recordFieldRelationshipSeed } from './relationshipSeedsCleanup.js';

export const currentFieldNode = base.currentFieldNode;
export const fieldUtilitySourcesForRun = base.fieldUtilitySourcesForRun;

export function startMissionField(runInput) {
  const result = base.startMissionField(runInput);
  if (!result.ok) return result;
  const run = ensureMissionObjectiveState(result.run);
  return { ...result, run, mission: run.missions.activeMission };
}

export function fieldChoicesForCurrentNode(runInput) {
  const run = ensureMissionObjectiveState(runInput);
  const objectiveChoices = objectiveChoicesForRun(run);
  return objectiveChoices.length ? objectiveChoices : base.fieldChoicesForCurrentNode(run);
}

export function resolveFieldChoice(runInput, choiceId) {
  const run = ensureMissionObjectiveState(runInput);
  if (!String(choiceId || '').startsWith('m41b-objective-')) {
    const result = base.resolveFieldChoice(run, choiceId);
    if (!result.ok || !result.outcome?.source) return result;
    const withRelationshipSeed = recordFieldRelationshipSeed(result.run, result.outcome);
    return { ...result, run: withRelationshipSeed, mission: withRelationshipSeed.missions.activeMission };
  }

  const objectiveResult = resolveMissionObjectiveChoice(run, choiceId);
  if (!objectiveResult.ok) return objectiveResult;

  const baseline = base.fieldChoicesForCurrentNode(objectiveResult.run).find(choice => !choice.requirement);
  if (!baseline) return { ...objectiveResult, ok: false, reason: 'Objective resolved, but the route could not advance.' };
  const routeResult = base.resolveFieldChoice(objectiveResult.run, baseline.id);
  if (!routeResult.ok) return routeResult;

  return {
    ...routeResult,
    outcome: {
      ...objectiveResult.outcome,
      routeNarrative: routeResult.outcome?.narrative || null
    },
    objective: objectiveResult.objective,
    relationshipHook: objectiveResult.relationshipHook
  };
}
