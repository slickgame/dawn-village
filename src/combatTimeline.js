// Validate C-rank command targets before the existing timeline commits any turn.
// The core retains all casting, condition, cooldown and gauge finalization.
import * as core from './combatTimelineCore.js';
import { isCCommand, cTargetable, upgradeCState } from './summonCCommands.js';
import { needsLockCheck } from './combatConditions.js';
import { resolveAuthoredSummonControl } from './summonHostileCommands.js';
export * from './combatTimelineCore.js';
export { previewAuthoredSummonControl } from './summonHostileCommands.js';
export function playerAct(input, actionId, targetId) {
  const state = upgradeCState(input), actor = core.getCurrentActor(state);
  if (!isCCommand(actor, actionId)) return core.playerAct(state, actionId, targetId);
  const row = core.getAvailableActions(actor, state).find(a => a.id === actionId);
  if (!row || row.disabled || actor.side !== 'ally') return input;
  if (row.targetType === 'enemy' && !targetId) {
    targetId = state.combatants.find(t => t.side !== actor.side && cTargetable(t) && core.getActionPreview(state, actor.id, actionId, t.id))?.id;
  }
  if (!core.getActionPreview(state, actor.id, actionId, targetId)) return input;
  return core.playerAct(state, actionId, targetId);
}

// Explicit authoring/test entry only. No default rules, campaign toggle, saved
// callback or automatic unlocking: normal playerAct above remains gated.
export function playerActAuthoredSummonControl(input, actionId, targetId, adapters) {
  let state = upgradeCState(input), actor = core.getCurrentActor(state);
  if (!actor || actor.side !== 'ally' || actor.casting || state.winner) return input;
  if (needsLockCheck(actor)) {
    const turn = Number(actor.conditionTurn || 0), id = actor.id;
    state = core.advanceEnemies(state); actor = core.getCurrentActor(state);
    if (!actor || actor.id !== id || Number(actor.conditionTurn || 0) !== turn) return state;
  }
  const out = resolveAuthoredSummonControl(state, actor.id, actionId, targetId, adapters);
  return out.ok ? core.completeManualTurn(state, out.state) : input;
}
