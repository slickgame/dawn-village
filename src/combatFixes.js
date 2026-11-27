import * as relationships from './combatRelationships.js';
import { itemById } from './fieldInventory.js';
import { activeQueuedFusion } from './queuedFusions.js';
import { getChartedActionPreview, getChartedMovePreview, playerMoveOnChart } from './combatTimelineCore.js';
import { chartedTargetCode } from './chartedCombat.js';
export { getChartedActionPreview, getChartedMovePreview, playerMoveOnChart };

const KO_STABILIZE_RATIO = 0.12;
const JONIN_EARLY_BALANCE = {
  hpMultiplier: 1.12,
  chakraMultiplier: 1.15,
  offensiveBasePowerBonus: 2
};

function clamp(value, min = 0, max = 9999) {
  return Math.max(min, Math.min(max, Number(value || 0)));
}

function weaponBalanceBonus(action) {
  if (!action || action.id === 'dust-marker' || action.formula !== 'weapon' || action._playtestWeaponBalanceV2) return 0;

  const tags = new Set(action.tags || []);
  const rankBonus = action.rank === 'D' ? 2 : 0;

  if (action.weaponSkill === 'Blade' || tags.has('Sword')) return 10 + rankBonus;
  if (action.weaponSkill === 'Staff' || tags.has('Staff')) return 7 + rankBonus;
  if (action.weaponSkill === 'Kunai' || tags.has('Kunai')) return 6 + rankBonus;
  if (action.weaponSkill === 'Shuriken' || tags.has('Shuriken')) return 5 + rankBonus;
  if (action.weaponSkill === 'Senbon' || tags.has('Senbon')) return 3 + rankBonus;
  return 5 + rankBonus;
}

function balanceAction(action) {
  // Utility powder is not an equipped-weapon strike. Also repair a checkpoint
  // decorated by the initial v72 preview without touching resources or order.
  if (action?.id === 'dust-marker' && action.basePower !== 0) return {...action,basePower:0,description:action.description.split(' Playtest balance:')[0]};
  const bonus = weaponBalanceBonus(action);
  if (!bonus) return action;
  return {
    ...action,
    basePower: Number(action.basePower || 0) + bonus,
    _playtestWeaponBalanceV2: true,
    playtestWeaponPowerBonus: bonus,
    description: `${action.description} Playtest balance: equipped weapon force adds ${bonus} base power before familiarity and combat scaling.`
  };
}

function balanceJoninAction(action) {
  if (!action || action._joninEarlyBalanceV1) return action;
  if (action.menu !== 'Fight' || action.targetType !== 'enemy' || Number(action.basePower || 0) <= 0) return action;
  return {
    ...action,
    basePower: Number(action.basePower || 0) + JONIN_EARLY_BALANCE.offensiveBasePowerBonus,
    _joninEarlyBalanceV1: true,
    joninBasePowerBonus: JONIN_EARLY_BALANCE.offensiveBasePowerBonus
  };
}

function balanceJonin(actor) {
  if (!actor || actor.kind !== 'jonin') return actor;
  const actions = (actor.actions || []).map(balanceJoninAction);
  if (actor._joninEarlyBalanceV1) return { ...actor, actions };

  const oldMaxHp = Math.max(1, Number(actor.maxHp || 1));
  const oldMaxChakra = Math.max(1, Number(actor.maxChakra || 1));
  const hpRatio = clamp(Number(actor.hp || 0) / oldMaxHp, 0, 1);
  const chakraRatio = clamp(Number(actor.chakra || 0) / oldMaxChakra, 0, 1);
  const maxHp = Math.round(oldMaxHp * JONIN_EARLY_BALANCE.hpMultiplier);
  const maxChakra = Math.round(oldMaxChakra * JONIN_EARLY_BALANCE.chakraMultiplier);

  return {
    ...actor,
    actions,
    maxHp,
    hp: Math.round(maxHp * hpRatio),
    maxChakra,
    chakra: Math.round(maxChakra * chakraRatio),
    _joninEarlyBalanceV1: true,
    earlyGameBalance: { ...JONIN_EARLY_BALANCE }
  };
}

function balanceActor(actor) {
  if (!actor) return actor;
  const withWeaponBalance = {
    ...actor,
    actions: (actor.actions || []).map(balanceAction)
  };
  return balanceJonin(withWeaponBalance);
}

export function applyPlaytestCombatFixes(state) {
  if (!state) return state;
  return {
    ...state,
    combatants: (state.combatants || []).map(balanceActor)
  };
}

function salveRow(item) {
  if (!item || item.id !== 'stabilizing-salve') return item;
  return {
    ...item,
    description: 'Stabilizes a knocked-out ally back to consciousness at low HP, or clears Off-Balance / Disrupted on a conscious ally.'
  };
}

function koSalvePreview(state, actorId, itemId, targetId) {
  if (itemId !== 'stabilizing-salve') return null;
  const actor = state?.combatants?.find(candidate => candidate.id === actorId);
  const target = state?.combatants?.find(candidate => candidate.id === targetId);
  const item = salveRow(itemById(itemId));
  const quantity = Number(state?.inventory?.[itemId] || 0);
  if (!actor || actor.side !== 'ally' || !target || target.side !== actor.side || target.hp > 0 || !item || quantity <= 0) return null;

  const restored = Math.max(1, Math.round(Number(target.maxHp || 1) * KO_STABILIZE_RATIO));
  return {
    actor,
    target,
    item,
    quantity,
    amount: restored,
    hitChance: 100,
    effectLabel: `Stabilize from KO at ${restored} HP (${Math.round(KO_STABILIZE_RATIO * 100)}% max HP). The ally returns Groggy and will not act again until their next valid timeline slot.`
  };
}

function useSalveOnKo(inputState, actor, target) {
  const quantity = Number(inputState?.inventory?.['stabilizing-salve'] || 0);
  if (quantity <= 0) return inputState;

  const restored = Math.max(1, Math.round(Number(target.maxHp || 1) * KO_STABILIZE_RATIO));
  const stepped = {
    ...inputState,
    combatants: inputState.combatants.map(candidate => candidate.id !== target.id ? candidate : ({
      ...candidate,
      hp: restored,
      pose: 'hitLight',
      guarding: false,
      weakened: Math.max(1, Number(candidate.weakened || 0)),
      weakenedLabel: 'Groggy',
      casting: null,
      reservedChakra: 0
    })),
    inventory: {
      ...(inputState.inventory || {}),
      'stabilizing-salve': quantity - 1
    },
    log: [
      ...(inputState.log || []),
      `${actor.name} uses Stabilizing Salve on ${target.name}.`,
      `${target.name} is stabilized and returns to consciousness at ${restored} HP, but remains Groggy.`
    ].slice(-18),
    turnIndex: Number(inputState.turnIndex || 0) + 1
  };

  return relationships.completeManualTurn(inputState, stepped);
}

export const actionById = relationships.actionById;
export const getCastProjection = relationships.getCastProjection;
export const getTimelineEntries = relationships.getTimelineEntries;
export const getCurrentActor = relationships.getCurrentActor;

export function getAvailableActions(actor,state=null) {
  return relationships.getAvailableActions(balanceActor(actor),state);
}

export function getActionPreview(state, actorId, actionId, targetId, options) {
  return relationships.getActionPreview(applyPlaytestCombatFixes(state), actorId, actionId, targetId, options);
}

export function getAvailableItems(state, actorId) {
  return relationships.getAvailableItems(state, actorId).map(salveRow);
}

export function getItemPreview(state, actorId, itemId, targetId) {
  return koSalvePreview(state, actorId, itemId, targetId)
    || relationships.getItemPreview(state, actorId, itemId, targetId);
}

export function playerAct(inputState, actionId, targetId) {
  return relationships.playerAct(applyPlaytestCombatFixes(inputState), actionId, targetId);
}

export function playerTargetChartedArea(battle,actionId,destination) {
  const actor = getCurrentActor(battle);
  if(!getChartedActionPreview(battle,actor?.id,actionId,destination).legal)return battle;
  return playerAct(battle,actionId,chartedTargetCode(destination));
}

export function playerTerrainFollowup(inputState, request) {
  const state = applyPlaytestCombatFixes(inputState);
  const result = relationships.playerTerrainFollowup(state, request);
  return result === state ? inputState : result;
}

export const playerCancelTerrainFollowup = relationships.playerCancelTerrainFollowup;

export function playerQueuedFusion(inputState, command, choice) {
  const state = applyPlaytestCombatFixes(inputState);
  const result = relationships.playerQueuedFusion(state, command, choice);
  return result === state ? inputState : result;
}

export function playerUseItem(inputState, itemId, targetId) {
  if (activeQueuedFusion(inputState, inputState.order?.[inputState.turnIndex])) return inputState;
  const state = applyPlaytestCombatFixes(inputState);
  const actor = relationships.getCurrentActor(state);
  const target = state?.combatants?.find(candidate => candidate.id === targetId);
  if (actor?.side === 'ally' && !actor.casting && itemId === 'stabilizing-salve' && target?.side === actor.side && target.hp <= 0) {
    return useSalveOnKo(state, actor, target);
  }
  return relationships.playerUseItem(state, itemId, targetId);
}

export function advanceEnemies(inputState) {
  return relationships.advanceEnemies(applyPlaytestCombatFixes(inputState));
}

export function completeManualTurn(beforeState, steppedState) {
  return relationships.completeManualTurn(
    applyPlaytestCombatFixes(beforeState),
    applyPlaytestCombatFixes(steppedState)
  );
}

export function createCombat(runInput) {
  return applyPlaytestCombatFixes(relationships.createCombat(runInput));
}

export function restartCombat(runInput) {
  return advanceEnemies(createCombat(runInput));
}
