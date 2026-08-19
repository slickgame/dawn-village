import * as base from './combatBase.js';
import {
  decorateCombatStateWithProficiency,
  getJutsuProficiencyProfile,
  rollJutsuExecutionForActor
} from './jutsuProficiency.js';

export const actionById = base.actionById;
export const advanceEnemies = base.advanceEnemies;
export const getAvailableItems = base.getAvailableItems;
export const getCurrentActor = base.getCurrentActor;
export const getItemPreview = base.getItemPreview;

function clamp(value, min = 0, max = 9999) {
  return Math.max(min, Math.min(max, value));
}

function replaceActor(state, nextActor) {
  if (!state || !nextActor) return state;
  return {
    ...state,
    combatants: state.combatants.map(actor => actor.id === nextActor.id ? nextActor : actor)
  };
}

function decorateActionRow(actor, row) {
  if (!row?.proficiency) return row;
  const profile = getJutsuProficiencyProfile(actor, row) || row.proficiency;
  if (!profile) return row;
  const normalCost = row.cost || 0;
  const rawBase = row.proficiency?.normalCost || normalCost;
  const rawSpike = row.proficiency?.spikeCost || rawBase;
  const affinityRatio = rawBase > 0 ? normalCost / rawBase : 1;
  const spikeCost = rawSpike > 0 ? Math.max(normalCost, Math.round(rawSpike * affinityRatio)) : 0;
  const instability = profile.spikeChance > 0
    ? ` Chakra instability: ${profile.spikeChance}% chance to rise from ${normalCost} to as much as ${spikeCost}.`
    : ' Chakra cost is stable.';
  const proficiencyText = `Proficiency: ${profile.tier} (${profile.score}%). ${profile.uses} recorded use${profile.uses === 1 ? '' : 's'}. Execution reliability ${profile.executionReliability}%; hand signs: ${profile.handSigns}.${instability}`;
  return {
    ...row,
    description: `${row.description} ${proficiencyText}`,
    proficiency: {
      ...profile,
      effectiveNormalCost: normalCost,
      effectiveSpikeCost: spikeCost
    }
  };
}

export function getAvailableActions(actor) {
  return base.getAvailableActions(actor).map(row => decorateActionRow(actor, row));
}

export function getActionPreview(state, actorId, actionId, targetId) {
  const preview = base.getActionPreview(state, actorId, actionId, targetId);
  if (!preview) return null;
  const actor = state?.combatants?.find(candidate => candidate.id === actorId);
  const action = decorateActionRow(actor, preview.action);
  return {
    ...preview,
    action,
    proficiency: action?.proficiency || null
  };
}

function appendedLogs(beforeLog = [], afterLog = []) {
  const max = Math.min(beforeLog.length, afterLog.length);
  for (let retained = max; retained >= 0; retained -= 1) {
    const oldTail = beforeLog.slice(beforeLog.length - retained);
    const newHead = afterLog.slice(0, retained);
    if (oldTail.length === newHead.length && oldTail.every((line, index) => line === newHead[index])) {
      return afterLog.slice(retained);
    }
  }
  return afterLog;
}

function actualActionLabel(logs, actorName, fallbackLabel) {
  const prefix = `${actorName} uses `;
  const line = [...(logs || [])].reverse().find(entry => entry.startsWith(prefix));
  if (!line) return fallbackLabel || null;
  const remainder = line.slice(prefix.length);
  const stops = [' on ', ' and ', ',', '.'];
  let end = remainder.length;
  for (const stop of stops) {
    const index = remainder.indexOf(stop);
    if (index >= 0) end = Math.min(end, index);
  }
  return remainder.slice(0, end).trim() || fallbackLabel || null;
}

function impulseOccurred(logs, actorName) {
  return (logs || []).some(line => line === `${actorName} acts on instinct instead of following the original command.`);
}

function effectiveRolledCost(actor, action) {
  let cost = action?.cost || 0;
  if (cost > 0 && actor?.affinityKnown && actor?.affinity && action?.element === actor.affinity) {
    cost = Math.max(1, Math.round(cost * 0.9));
  }
  return cost;
}

function failJutsuExecution(inputState, actorId, action, impulse) {
  const combatants = inputState.combatants.map(candidate => ({
    ...candidate,
    equipment: [...(candidate.equipment || [])],
    supplies: { ...(candidate.supplies || {}) },
    actions: candidate.actions
  }));
  const actor = combatants.find(candidate => candidate.id === actorId);
  if (!actor || !action) return inputState;

  const cost = effectiveRolledCost(actor, action);
  actor.chakra = clamp(actor.chakra - cost, 0, actor.maxChakra);
  actor.pose = action.pose || actor.pose;

  const logs = [];
  if (impulse) logs.push(`${actor.name} acts on instinct instead of following the original command.`);
  logs.push(`${actor.name} uses ${action.label}, but the technique breaks down during execution.`);
  if (action.proficiencySpikeApplied) {
    logs.push(`${actor.name}'s chakra control wavers while forming ${action.label}; the failed attempt still costs extra chakra.`);
  }

  return base.advanceEnemies({
    ...inputState,
    combatants,
    log: [...(inputState.log || []), ...logs].slice(-18),
    lastImpulse: impulse ? actor.name : null,
    turnIndex: inputState.turnIndex + 1
  });
}

function appendSpikeNotice(state, actorName, label, rolledActor) {
  const rolledAction = rolledActor?.actions?.find(action => action.label === label);
  if (!rolledAction?.proficiencySpikeApplied) return state;
  const normal = rolledAction.proficiency?.normalCost || 0;
  const actual = rolledAction.cost || normal;
  if (actual <= normal) return state;
  return {
    ...state,
    log: [...(state.log || []), `${actorName}'s chakra control wavers while forming ${label}; the technique costs extra chakra.`].slice(-18)
  };
}

export function playerAct(inputState, actionId, targetId) {
  const actor = base.getCurrentActor(inputState);
  if (!actor || actor.side !== 'ally') return inputState;

  const rolledActor = rollJutsuExecutionForActor(actor);
  const rolledState = replaceActor(inputState, rolledActor);
  const requested = rolledActor.actions?.find(action => action.id === actionId);

  const trialResolved = base.playerAct(rolledState, actionId, targetId);
  const currentLogs = appendedLogs(rolledState.log || [], trialResolved.log || []);
  const actualLabel = actualActionLabel(currentLogs, actor.name, requested?.label);
  const actualAction = rolledActor.actions?.find(action => action.label === actualLabel) || requested;
  const impulse = impulseOccurred(currentLogs, actor.name);

  if (actualAction?.proficiencyFailureApplied) {
    return decorateCombatStateWithProficiency(failJutsuExecution(rolledState, actor.id, actualAction, impulse));
  }

  const resolved = appendSpikeNotice(trialResolved, actor.name, actualLabel, rolledActor);
  return decorateCombatStateWithProficiency(resolved);
}

export function playerUseItem(inputState, itemId, targetId) {
  return decorateCombatStateWithProficiency(base.playerUseItem(inputState, itemId, targetId));
}

export function createCombat(run) {
  return decorateCombatStateWithProficiency(base.createCombat(run));
}

export function restartCombat(run) {
  return decorateCombatStateWithProficiency(base.restartCombat(run));
}
