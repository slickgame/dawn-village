import * as base from './fieldMission.js';
import { techniqueByLabel } from './techniques.js';

export const currentFieldNode = base.currentFieldNode;
export const fieldUtilitySourcesForRun = base.fieldUtilitySourcesForRun;
export const startMissionField = base.startMissionField;

const SPECIALTY_FIELD_COST = {
  'Sensory Arts': 4,
  Medical: 3,
  'Ninja Tools': 0,
  'Sealing Arts': 4,
  Summoning: 5,
  Generalist: 0
};

function fieldCost(choice) {
  if (!choice?.requirement || !choice?.source) return 0;
  if (choice.source.kind === 'specialty') return Number(SPECIALTY_FIELD_COST[choice.source.source] || 0);
  const technique = techniqueByLabel(choice.source.source);
  if (!technique) return 3;
  return Math.max(2, Math.round(Number(technique.cost || 4) * 0.55));
}

function resourceFor(run, actorId) {
  return run?.missions?.activeMission?.resources?.allies?.[actorId] || null;
}

function canPay(run, actorId, cost) {
  if (!cost) return true;
  const resource = resourceFor(run, actorId);
  if (!resource) return true;
  return Number(resource.chakra || 0) >= cost;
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
  return base.fieldChoicesForCurrentNode(run).map(choice => {
    const chakraCost = fieldCost(choice);
    const enoughChakra = !choice.source || canPay(run, choice.source.actorId, chakraCost);
    return {
      ...choice,
      fieldChakraCost: chakraCost,
      available: !!choice.available && enoughChakra,
      unavailableReason: choice.available && !enoughChakra
        ? `${choice.source.actorName} lacks the ${chakraCost} Chakra needed for this field application.`
        : null
    };
  });
}

export function resolveFieldChoice(runInput, choiceId) {
  const choice = fieldChoicesForCurrentNode(runInput).find(item => item.id === choiceId);
  if (!choice) return { run: runInput, ok: false, reason: 'Unknown field choice.' };
  if (!choice.available) return { run: runInput, ok: false, reason: choice.unavailableReason || `The squad lacks documented ${choice.requirement} capability.` };

  const result = base.resolveFieldChoice(runInput, choiceId);
  if (!result.ok || !choice.source || !choice.fieldChakraCost) return result;
  const run = spendFieldChakra(result.run, choice.source.actorId, choice.fieldChakraCost, `${choice.source.actorName}'s ${choice.source.source}`);
  return {
    ...result,
    run,
    mission: run.missions.activeMission,
    outcome: { ...result.outcome, fieldChakraCost: choice.fieldChakraCost }
  };
}