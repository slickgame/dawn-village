import {spendShed,shedRetreat} from './snakeAdvanced.js';
// Explicit authored-contest bridge. There is deliberately NO default numerical
// profile: ordinary v80 controls remain gated until a profile is approved.
import { C_RANK_CONTROL_RULES, previewSummonControl, resolveSummonControl } from './summonControl.js';
import { formationBandOf, formationPlanForAction, applyFormationPlan } from './formation.js';
import { divertToClone, academyDefenseSummary } from './academyDefenses.js';
import { disguiseRedirect, disguisePenalty, consumeDisguise } from './transformation.js';
import { meterSpeed, breakQuietPreparations } from './combatConditions.js';

const active = c => Number(c?.remaining || 0) > 0;
const available = a => !!a && a.hp > 0 && a.targetable !== false && a.hidden !== true && !active(a.conditions?.hidden);
const validPercent = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100;
const invalid = reason => ({ legal: false, reason });
const BANDS = ['Front', 'Mid', 'Back'];
export const isHostileSummonControl = id => C_RANK_CONTROL_RULES[id]?.target === 'enemy';
function controlAction(id) {
  const r = C_RANK_CONTROL_RULES[id];
  return { id, label: r.name, cost: r.cost, cooldown: r.cooldown, cooldownKey: r.cooldownKey,
    targetType: 'enemy', formula: 'support', effect: 'summon-control', basePower: 0, handSigns: 0,
    tags: ['Summon', 'Direct Control', r.range], pose: 'attack' };
}
function crossedBoundary(state, actor, destination) {
  const from = BANDS.indexOf(formationBandOf(actor)), to = BANDS.indexOf(destination);
  for (let i = Math.min(from, to); i < Math.max(from, to); i++) {
    if ((state.formationBlockedBoundaries || []).some(b => b.blocked !== false && b.side === actor.side &&
      ((b.from === BANDS[i] && b.to === BANDS[i + 1]) || (b.to === BANDS[i] && b.from === BANDS[i + 1])))) return true;
  }
  return false;
}
function adapterInput(state, actor, target, action, rule) {
  return structuredClone({ state, actor, target, action, rule });
}
function plan(input, actorId, actionId, targetId, adapters) {
  const rule = C_RANK_CONTROL_RULES[actionId];
  if (!input?.combatants || !isHostileSummonControl(actionId)) return invalid('Not a hostile summon control.');
  if (typeof adapters?.resolveContest !== 'function' || typeof adapters.profileId !== 'string' || !adapters.profileId.trim())
    return invalid('An explicitly authored contest resolver and profile ID are required.');
  // Adapters receive disposable copies, not the live battle or definitions.
  let state = structuredClone(input);
  let actor = state.combatants.find(a => a.id === actorId), intended = state.combatants.find(a => a.id === targetId);
  if (!available(actor) || !available(intended) || !['ally', 'enemy'].includes(intended.side) || intended.side === actor.side)
    return invalid('A conscious visible opposing target is required.');
  if (actor.summonId !== rule.summonId || actor.kind !== 'summon') return invalid('This summon does not know the control.');
  const action = controlAction(actionId), formation = formationPlanForAction(state, actor, action, intended);
  if (!formation.legal || crossedBoundary(state, actor, formation.destinationBand)) return invalid(formation.reason || 'The advance boundary is blocked.');
  state = applyFormationPlan(state, actor.id, formation);
  actor = state.combatants.find(a => a.id === actorId);
  // Preserve the real selected target. A forced enemy-action fixture must not
  // turn neutralized bystanders into eligible interception recipients.
  let target = intended, consume = [];
  if (active(intended.conditions?.protect) && typeof adapters.routeInterception !== 'function')
    return invalid('An active Protect state requires its authored interception adapter.');
  if (adapters.routeInterception) {
    const routed = adapters.routeInterception(adapterInput(state, actor, intended, action, rule));
    if (!routed || typeof routed.targetId !== 'string') return invalid('Invalid interception plan.');
    target = state.combatants.find(a => a.id === routed.targetId);
    if (!available(target) || target.side !== intended.side || !formationPlanForAction(state, actor, action, target).legal)
      return invalid('The interception recipient is not legal.');
    consume = routed.consumeProtectFromIds || [];
    if (!Array.isArray(consume) || new Set(consume).size !== consume.length || consume.some(id => {
      const recipient = state.combatants.find(a => a.id === id);
      return id !== intended.id || !active(recipient?.conditions?.protect);
    })) return invalid('Invalid Protect consumption plan.');
    if (consume.length && target.id === intended.id) return invalid('Protect cannot be spent without a redirect.');
  }
  target = disguiseRedirect(state.combatants, actor, target, action);
  if (!available(target) || target.side !== intended.side || !formationPlanForAction(state, actor, action, target).legal)
    return invalid('The redirected target is not legal.');
  const p = previewSummonControl(state, actorId, actionId, target.id);
  if (!p.legal) return p;
  if (actor.summonPerTurnFlags?.controlCommittedAt === `control:${Number(actor.conditionTurn || 0)}`)
    return invalid('This main action is already committed.');
  if (rule.effect === 'pull' && (!state.gauge || !Number.isFinite(state.gauge.clock) || !Number.isFinite(state.gauge.readyAt?.[target.id])))
    return invalid('Pull requires a valid recipient timeline entry.');
  const barrierPresent = Number(target.barrier?.integrity || target.barrierIntegrity || 0) > 0 || active(target.conditions?.barrier);
  if (barrierPresent && typeof adapters.blocksDelivery !== 'function') return invalid('An active barrier requires an authored control-delivery rule.');
  const blocked = adapters.blocksDelivery ? adapters.blocksDelivery(adapterInput(state, actor, target, action, rule)) : false;
  if (typeof blocked !== 'boolean') return invalid('The delivery-block result must be a boolean.');
  const contest = adapters.resolveContest({ ...adapterInput(state, actor, target, action, rule),
    baseApplication: p.baseApplication, disguiseAccuracyPenalty: disguisePenalty(actor, target, action) });
  if (!validPercent(contest?.applicationChance)) return invalid('The resolved application percentage is invalid.');
  if (rule.effect === 'bind' && (typeof contest.bindStrength !== 'number' || !Number.isFinite(contest.bindStrength) ||
      contest.bindStrength < 0 || contest.bindStrength > Number.MAX_SAFE_INTEGER)) return invalid('Bind needs an independent finite strength.');
  return { legal: true, state, actor, target, intendedTargetId: targetId, rule, action, formation,
    consume, blocked, applicationChance: contest.applicationChance, bindStrength: contest.bindStrength,
    baseApplication: p.baseApplication, profileId: adapters.profileId };
}
export function previewAuthoredSummonControl(state, actorId, actionId, targetId, adapters) {
  const p = plan(state, actorId, actionId, targetId, adapters);
  if (!p.legal) return p;
  return { legal: true, action: p.action, target: structuredClone(p.target), intendedTargetId: targetId,
    resolvedTargetId: p.target.id, formation: p.formation, profileId: p.profileId,
    minDamage: 0, maxDamage: 0, baseApplication: p.baseApplication,
    applicationChance: p.applicationChance, deliveryBlocked: p.blocked,
    // This is conditional application, not a second ordinary accuracy roll.
    hitChance: p.blocked ? 0 : p.applicationChance,
    supportLabel: p.rule.effect === 'pull' ? 'Pull 1 band toward Front; Delay 10 if movement is blocked' : 'Bind · 1 target turn · movement only',
    defenseLabel: academyDefenseSummary(p.target),
    interactionLabel: `Authored profile ${p.profileId}. Application ${p.applicationChance}% after delivery; no HP damage. Clone diversion is separate. Guard and damage-triggered Substitution are not spent.` };
}
export function resolveAuthoredSummonControl(input, actorId, actionId, targetId, adapters) {
  const unchanged = reason => ({ ok: false, state: input, reason });
  if (input?.order?.[input.turnIndex] !== actorId) return unchanged('The current main-action window is required.');
  const p = plan(input, actorId, actionId, targetId, adapters);
  if (!p.legal) return unchanged(p.reason);
  const roll = () => {
    const n = (adapters.roll || Math.random)();
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n >= 1) throw new RangeError('Control RNG must return a number in [0, 1).');
    return n;
  };
  let state = p.state, target = state.combatants.find(a => a.id === p.target.id);
  const shedLogs=[],shed=spendShed(target,p.action,shedLogs);
  for (const id of p.consume) delete state.combatants.find(a => a.id === id).conditions.protect;
  // A barrier blocks delivery before a decoy is touched. Neither branch causes
  // HP damage or spends damage-only defensive preparations.
  const diversion = p.blocked ? { target, diverted: false } : divertToClone(target, p.action, roll, p.actor);
  Object.assign(target, diversion.target);
  if (!p.blocked) consumeDisguise(target, p.actor, p.action);
  const delivered = !p.blocked && !diversion.diverted;
  const out = resolveSummonControl(state, actorId, actionId, target.id, {
    activeActorId: actorId, mainActionEligible: true, deliverySucceeded: delivered,
    applicationChance: p.applicationChance, applicationRoll: delivered ? roll() : 0,
    ...(p.rule.effect === 'bind' ? { bindStrength: p.bindStrength } : {}), targetMeterSpeed: meterSpeed(target)
  });
  if (!out.ok) return unchanged(out.reason);
  state = out.state;
  if(shed)shedRetreat(state,state.combatants.find(a=>a.id===target.id),!out.applicationSucceeded,shedLogs);
  state.log=[...(state.log||[]),...shedLogs];
  state.combatants = breakQuietPreparations(state.combatants, p.actor, p.action);
  const actor = state.combatants.find(a => a.id === actorId); actor.disguise = null; actor.pose = 'attack';
  const detail = p.blocked ? 'Delivery blocked; the attempt is spent.' : diversion.diverted ? 'Clone diverts the control; the attempt is spent.'
    : out.movement ? `${p.target.name} shifts ${out.movement.from} → ${out.movement.to}.`
    : out.delayPoints ? `${p.target.name} is delayed by ${out.delayPoints} timeline points.`
    : out.applicationSucceeded ? `${p.target.name}: Bind restricts movement, not actions.` : 'The target resists the control.';
  state.log = [...(state.log || []), detail].slice(-18);
  state.turnIndex = input.turnIndex + 1;
  state.lastSummonControl = { actionId, actorId, intendedTargetId: targetId, resolvedTargetId: p.target.id,
    profileId: p.profileId, paidChakra: out.paidChakra, baseApplication: p.baseApplication,
    applicationChance: p.applicationChance, deliverySucceeded: delivered,
    applicationSucceeded: out.applicationSucceeded, cloneDiverted: !!diversion.diverted,
    movement: out.movement, delayPoints: out.delayPoints, anchorConsumed: out.anchorConsumed };
  return { ...out, state };
}

