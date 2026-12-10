import * as base from './fieldMission.js';
import { techniqueByLabel } from './techniques.js';
import { CURRENT_READING_COST } from './currentReading.js';
import { fieldUtilitySpecialtyName } from './missionGeneration.js';

export const currentFieldNode = base.currentFieldNode;
export const fieldUtilitySourcesForRun = base.fieldUtilitySourcesForRun;
export const startMissionField = base.startMissionField;

const SPECIALTY_FIELD_COST = {
  'Sensory Arts': 4,
  'Medical Arts': 3,
  'Ninja Tools': 0,
  'Sealing Arts': 4,
  Summoning: 5,
  Generalist: 0
};

function fieldCostForSource(source) {
  if (!source) return 0;
  if (source.tag === 'current-reading') return CURRENT_READING_COST;
  if (source.kind === 'specialty') return Number(SPECIALTY_FIELD_COST[fieldUtilitySpecialtyName(source.source)] || 0);
  const technique = techniqueByLabel(source.source);
  if (!technique) return 3;
  return Math.max(2, Math.round(Number(technique.cost || 4) * 0.55));
}

function resourceFor(run, actorId) {
  return run?.missions?.activeMission?.resources?.allies?.[actorId] || null;
}

function sourceUsable(run, source) {
  if (!source) return false;
  const resource = resourceFor(run, source.actorId);
  if (!resource) return source.tag !== 'current-reading';
  if (Number(resource.hp || 0) <= 0) return false;
  return Number(resource.chakra || 0) >= fieldCostForSource(source);
}

function patchResolvedOutcome(runInput, choice, baseOutcome) {
  const mission = runInput?.missions?.activeMission;
  const state = mission?.fieldState;
  if (!mission || !state || !choice?.source) return runInput;
  const narrative = `${choice.source.actorName} uses ${choice.source.source} to support the squad in the field. ${choice.detail}`;
  const patchedOutcome = {
    ...baseOutcome,
    source: choice.source,
    fieldChakraCost: choice.fieldChakraCost,
    narrative
  };
  const nodes = (state.nodes || []).map(node => node.outcome?.choiceId === choice.id
    ? { ...node, outcome: { ...node.outcome, ...patchedOutcome } }
    : node);
  const log = (state.log || []).map(entry => entry === baseOutcome?.narrative ? narrative : entry);
  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      activeMission: { ...mission, fieldState: { ...state, nodes, log } }
    }
  };
}

function spendFieldChakra(runInput, actorId, cost, sourceLabel) {
  if (!cost) return runInput;
  const mission = runInput?.missions?.activeMission;
  const resources = mission?.resources;
  const current = resources?.allies?.[actorId];
  if (!mission || !resources || !current) return runInput;
  const chakra = Math.max(0, Number(current.chakra || 0) - cost);
  const maxChakra = Math.max(1, Number(current.maxChakra || 1));
  const nextActor = { ...current, chakra, chakraRatio: chakra / maxChakra };
  const fieldState = mission.fieldState ? {
    ...mission.fieldState,
    log: [...(mission.fieldState.log || []), `${sourceLabel || actorId} consumes ${cost} Chakra for field utility.`].slice(-24)
  } : mission.fieldState;
  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      activeMission: {
        ...mission,
        fieldState,
        resources: { ...resources, allies: { ...resources.allies, [actorId]: nextActor } }
      }
    }
  };
}

export function fieldChoicesForCurrentNode(run) {
  const utility = base.fieldUtilitySourcesForRun(run);
  return base.fieldChoicesForCurrentNode(run).map(choice => {
    if (!choice.requirement) return { ...choice, fieldChakraCost: 0 };
    const candidates = utility.byTag?.[choice.requirement] || [];
    const source = candidates.find(candidate => sourceUsable(run, candidate)) || candidates[0] || null;
    const chakraCost = choice.requirement === 'current-reading' ? CURRENT_READING_COST : fieldCostForSource(source);
    const resource = source ? resourceFor(run, source.actorId) : null;
    const absent = source?.tag === 'current-reading' && !resource;
    const knockedOut = !!resource && Number(resource.hp || 0) <= 0;
    const enoughChakra = !resource || Number(resource.chakra || 0) >= chakraCost;
    const available = !!source && !absent && !knockedOut && enoughChakra;
    let unavailableReason = null;
    if (!source) unavailableReason = choice.requirement === 'current-reading'
      ? 'Learn and assign Current Reading in Tomoe’s Map Room before accepting this escort.'
      : `The squad lacks documented ${choice.requirement} capability.`;
    else if (absent) unavailableReason = `${source.actorName} must deploy with the squad to read the current.`;
    else if (knockedOut) unavailableReason = `${source.actorName} is unable to perform field utility after being knocked out.`;
    else if (!enoughChakra) unavailableReason = `${source.actorName} lacks the ${chakraCost} Chakra needed for this field application.`;
    return { ...choice, source, fieldChakraCost: chakraCost, available, unavailableReason };
  });
}

export function resolveFieldChoice(runInput, choiceId) {
  const choice = fieldChoicesForCurrentNode(runInput).find(item => item.id === choiceId);
  if (!choice) return { run: runInput, ok: false, reason: 'Unknown field choice.' };
  if (!choice.available) return { run: runInput, ok: false, reason: choice.unavailableReason || `The squad lacks documented ${choice.requirement} capability.` };

  const result = base.resolveFieldChoice(runInput, choiceId);
  if (!result.ok || !choice.source) return result;
  let run = patchResolvedOutcome(result.run, choice, result.outcome);
  run = spendFieldChakra(run, choice.source.actorId, choice.fieldChakraCost, `${choice.source.actorName}'s ${choice.source.source}`);
  return {
    ...result,
    run,
    mission: run.missions.activeMission,
    outcome: {
      ...result.outcome,
      source: choice.source,
      fieldChakraCost: choice.fieldChakraCost,
      narrative: `${choice.source.actorName} uses ${choice.source.source} to support the squad in the field. ${choice.detail}`
    }
  };
}
