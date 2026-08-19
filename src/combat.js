import * as base from './combatBase.js';
import {
  decorateCombatStateWithProficiency,
  getJutsuProficiencyProfile,
  rollJutsuCostVarianceForActor
} from './jutsuProficiency.js';

export const actionById = base.actionById;
export const advanceEnemies = base.advanceEnemies;
export const getAvailableItems = base.getAvailableItems;
export const getCurrentActor = base.getCurrentActor;
export const getItemPreview = base.getItemPreview;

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
  return {
    ...row,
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

  const rolledActor = rollJutsuCostVarianceForActor(actor);
  const rolledState = replaceActor(inputState, rolledActor);
  const requested = rolledActor.actions?.find(action => action.id === actionId);
  let resolved = base.playerAct(rolledState, actionId, targetId);
  const actualLabel = actualActionLabel(resolved.log, actor.name, requested?.label);
  resolved = appendSpikeNotice(resolved, actor.name, actualLabel, rolledActor);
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
