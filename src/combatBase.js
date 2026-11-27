// C-rank command adapter. Ordinary hit, damage, Poison and defense formulas
// remain in combatBaseCore.js. v83 enables only the approved physical profile.
import { recordSummonPresentation } from './summonPresentationEvents.js';
import * as core from './combatBaseCore.js';
import { resolveSummonControl } from './summonControl.js';
import { C_CONTROL_GATES, C_ADVANCE_STRIKE, isCCommand, cCommand, cTargetable,
  upgradeCActor, upgradeCState, advanceTarget, controlPreview } from './summonCCommands.js';
import { isPhysicalSummonControl, previewPhysicalSummonControl, resolvePhysicalSummonControl } from './summonPhysicalControl.js';
export * from './combatBaseCore.js';
export { isPhysicalSummonControl, previewPhysicalSummonControl, resolvePhysicalSummonControl } from './summonPhysicalControl.js';

export function actionById(id, actor) {
  return cCommand(actor, id) || core.actionById(id, actor);
}
export function getAvailableActions(inputActor, inputState = null) {
  const actor = upgradeCActor(inputActor), state = upgradeCState(inputState);
  return core.getAvailableActions(actor, state).map(row => {
    if (!isCCommand(actor, row.id)) return row;
    let reason = C_CONTROL_GATES[row.id] || row.disabledReason;
    if (!reason && row.effect === 'summon-control' && state) {
      const recipients = row.targetType === 'self' ? [actor] : state.combatants;
      const valid = isPhysicalSummonControl(actor, row.id)
        ? recipients.some(t => previewPhysicalSummonControl(state, actor.id, row.id, t.id).legal)
        : recipients.some(t => controlPreview(state, actor, row.id, t.id));
      if (!valid) reason = 'No eligible recipient or open movement path.';
      if (actor.summonPerTurnFlags?.controlCommittedAt === `control:${Number(actor.conditionTurn || 0)}`) reason = 'This main action is already committed.';
    }
    return reason ? { ...row, disabled: true, disabledReason: reason } : row;
  });
}
function strikeState(state, actorId) {
  return { ...state, combatants: state.combatants.map(a => a.id === actorId ? { ...a, actions: [{ ...C_ADVANCE_STRIKE }] } : a) };
}
export function getActionPreview(input, actorId, actionId, targetId, options) {
  const state = upgradeCState(input), actor = state?.combatants?.find(a => a.id === actorId);
  if (!isCCommand(actor, actionId)) return core.getActionPreview(state, actorId, actionId, targetId, options);
  const row = getAvailableActions(actor, state).find(a => a.id === actionId);
  if (!row || row.disabled) return null;
  if (isPhysicalSummonControl(actor, actionId)) {
    const p = previewPhysicalSummonControl(state, actorId, actionId, targetId);
    return p.legal ? { ...p, action: row } : null;
  }
  if (row.effect !== 'summon-control') {
    const target = state.combatants.find(a => a.id === targetId);
    if (!cTargetable(target)) return null;
    return core.getActionPreview(state, actorId, actionId, targetId, options);
  }
  const p = controlPreview(state, actor, actionId, targetId);
  if (!p) return null;
  const target = state.combatants.find(a => a.id === p.targetId);
  if (p.effect === 'rescue') return { action: row, target, minDamage: 0, maxDamage: 0, hitChance: 100,
    supportLabel: `${p.originBand} → ${p.destinationBand} · no recovery`,
    interactionLabel: 'Willing conscious other ally only. Shared Pull/Rescue cooldown. Normal movement blocks apply.' };
  const victim = advanceTarget(state, actor, p.destinationBand);
  const projected = { ...state, combatants: state.combatants.map(a => a.id === actorId ? { ...a, formationBand: p.destinationBand } : a) };
  const hit = victim ? core.getActionPreview(strikeState(projected, actorId), actorId, C_ADVANCE_STRIKE.id, victim.id) : null;
  return { ...(hit || {}), action: row, target: actor, minDamage: hit?.minDamage || 0, maxDamage: hit?.maxDamage || 0,
    hitChance: hit?.hitChance ?? 100, followUpTargetId: victim?.id || null,
    supportLabel: `${p.originBand} → ${p.destinationBand}${victim ? `; strike ${victim.name}` : '; movement only'}`,
    interactionLabel: '2 Chakra once; one main action; no added formation recovery. The strike uses normal hit, decoy, Guard and Substitution rules.' };
}
function resolveUtility(state, actor, actionId, targetId) {
  const out = resolveSummonControl(state, actor.id, actionId, targetId, { activeActorId: actor.id, mainActionEligible: true });
  if (!out.ok) return state;
  let next = out.state;
  const moved = next.combatants.find(a => a.id === actor.id);
  const victim = out.followUp ? advanceTarget(next, moved) : null;
  if (out.movement) next.log = [...next.log, `${next.combatants.find(a => a.id === out.movement.actorId).name} shifts ${out.movement.from} → ${out.movement.to} with no Formation Shift recovery.`].slice(-18);
  if (victim) {
    const temp = { ...strikeState(next, actor.id), order: [actor.id, actor.side === 'ally' ? actor.id : victim.id], turnIndex: 0, winner: null };
    const hit = actor.side === 'ally' ? core.playerAct(temp, C_ADVANCE_STRIKE.id, victim.id) : core.advanceEnemies({ ...temp,
      combatants: temp.combatants.map(a => a.side === 'ally' && a.id !== victim.id ? { ...a, side: 'neutral' } : a) });
    const originals = new Map(next.combatants.map(a => [a.id, a]));
    next = { ...hit, combatants: hit.combatants.map(a => ({ ...a, side: originals.get(a.id)?.side || a.side,
      ...(a.id === actor.id ? { actions: moved.actions } : {}) })), order: state.order, round: state.round };
  }
  return recordSummonPresentation({ ...next, turnIndex: state.turnIndex + 1, lastImpulse: null,
    lastSummonControl: { actionId, actorId: actor.id, paidChakra: out.paidChakra,
      movement: out.movement, followUpTargetId: victim?.id || null } });
}
export function playerAct(input, actionId, targetId) {
  const state = upgradeCState(input), actor = core.getCurrentActor(state);
  if (!isCCommand(actor, actionId)) return core.playerAct(state, actionId, targetId);
  if (actor.side !== 'ally' || !getActionPreview(state, actor.id, actionId, targetId)) return input;
  if (isPhysicalSummonControl(actor, actionId)) return resolvePhysicalSummonControl(state, actor.id, actionId, targetId).state;
  return cCommand(actor, actionId).effect === 'summon-control'
    ? resolveUtility(state, actor, actionId, targetId) : core.playerAct(state, actionId, targetId);
}
export function resolveSingleAction(state, actorId, actionId, targetId) {
  const actor=state.combatants.find(a=>a.id===actorId);
  if(cCommand(actor,actionId)?.effect==='summon-control'){const row=cCommand(actor,actionId),target=row.targetType==='self'?actor:state.combatants.find(t=>controlPreview(state,actor,actionId,t.id));return target?resolveUtility(state,actor,actionId,target.id):state;}
  return core.resolveSingleAction(state,actorId,actionId,targetId);
}
export function advanceEnemies(input) {
  const state = upgradeCState(input), actor = core.getCurrentActor(state);
  if (actor?.side === 'enemy' && actor.actions?.length === 1 && isCCommand(actor, actor.actions[0].id)) {
    const row = actor.actions[0];
    if (isPhysicalSummonControl(actor, row.id)) {
      const target = state.combatants.find(t => previewPhysicalSummonControl(state, actor.id, row.id, t.id).legal);
      return target ? resolvePhysicalSummonControl(state, actor.id, row.id, target.id).state : input;
    }
    if (row.effect === 'summon-control') {
      const target = row.targetType === 'self' ? actor : state.combatants.find(t => controlPreview(state, actor, row.id, t.id));
      return target ? resolveUtility(state, actor, row.id, target.id) : input;
    }
  }
  return core.advanceEnemies(state);
}
