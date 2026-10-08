import {consumeSealingAnchor,sealingAnchorReady} from './sealing.js';
import {applyInstantDelay} from './instantDelay.js';
// C-rank control foundation. No campaign unlocks or actor-kit migration here.
// Application resistance/delivery is supplied by the combat adapter; this module
// never substitutes an invented stat/size coefficient for an authored contest.
const BANDS = Object.freeze(['Front', 'Mid', 'Back']);
const ACTIVE = value => Number(value?.remaining || 0) > 0;
const bandOf = actor => BANDS.includes(actor?.formationBand) ? actor.formationBand : 'Front';
const copy = value => structuredClone(value);
const finite = (value, name, min, max) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${name} must be a finite number in [${min}, ${max}].`);
  }
  return value;
};

export const C_RANK_CONTROL_RULES = Object.freeze({
  'gamae-tongue-pull': Object.freeze({ summonId: 'SUM-002', name: 'Tongue Pull', cost: 2, cooldown: 1, cooldownKey: 'gamae-tongue-reposition', target: 'enemy', range: 'Ranged', effect: 'pull', baseApplication: 75, fallbackDelay: 10 }),
  'gamae-rescue-tongue': Object.freeze({ summonId: 'SUM-002', name: 'Rescue Tongue', cost: 0, cooldown: 1, cooldownKey: 'gamae-tongue-reposition', target: 'ally', range: 'Any allied band', effect: 'rescue' }),
  'gamae-tongue-snare': Object.freeze({ summonId: 'SUM-002', name: 'Tongue Snare', cost: 4, cooldown: 2, cooldownKey: 'gamae-tongue-snare', target: 'enemy', range: 'Ranged', effect: 'bind', baseApplication: 70, turns: 1 }),
  'seki-constricting-coil': Object.freeze({ summonId: 'SUM-008', name: 'Constricting Coil', cost: 3, cooldown: 2, cooldownKey: 'seki-constricting-coil', target: 'enemy', range: 'Contact', effect: 'bind', baseApplication: 80, poisonedBonus: 10, turns: 1 }),
  'seki-coiling-advance': Object.freeze({ summonId: 'SUM-008', name: 'Coiling Advance', cost: 2, cooldown: 1, cooldownKey: 'seki-coiling-advance', target: 'self', range: 'Self', effect: 'advance', strikePower: 6, strikeAccuracy: 84 })
});

// The hook is deliberately a plain-data boundary list: no pathfinding or tiles.
// A locked boundary blocks crossing in both directions on its authored side.
function boundaryBlocked(state, actor, from, to) {
  return (state.formationBlockedBoundaries || []).some(boundary =>
    boundary?.blocked !== false && boundary?.side === actor.side &&
    ((boundary.from === from && boundary.to === to) || (boundary.from === to && boundary.to === from)));
}
function voluntaryBlocked(actor) {
  return !!actor.formationMovementBlocked || ['sealing-bind', 'bind', 'restrained', 'immobilized'].some(id => ACTIVE(actor.conditions?.[id]));
}
function hiddenOrUnavailable(target) {
  return target.targetable === false || target.hidden === true || ACTIVE(target.conditions?.hidden);
}
function firstOccupied(state, side) {
  return BANDS.find(band => state.combatants.some(a => a.side === side && a.hp > 0 && bandOf(a) === band)) || null;
}
function unchanged(state, reason) { return { ok: false, state, reason }; }

/** Pure read. A resolved delivery/size/resistance contest is still mandatory on
 * hostile resolution, even when the authored base application is shown here. */
export function previewSummonControl(state, actorId, actionId, targetId = null) {
  const rule = C_RANK_CONTROL_RULES[actionId];
  const actor = state?.combatants?.find(a => a.id === actorId);
  const invalid = reason => ({ legal: false, reason, actionId });
  if (!rule || !actor || actor.hp <= 0 || !['ally', 'enemy'].includes(actor.side) || actor.summonId !== rule.summonId) return invalid('Unavailable summon technique.');
  if (state.winner) return invalid('The encounter has ended.');
  if (actor.casting || actor.actionLocked || ['sleep', 'freeze', 'stun'].some(id => ACTIVE(actor.conditions?.[id]))) return invalid('The actor cannot begin a main action.');
  if (!Number.isFinite(actor.chakra) || actor.chakra < rule.cost) return invalid('Insufficient summon Chakra.');
  if (Number(actor.cooldowns?.[rule.cooldownKey] || 0) > 0) return invalid('Technique cooldown is active.');
  const target = rule.target === 'self' ? actor : state.combatants.find(a => a.id === targetId);
  if (!target || target.hp <= 0 || hiddenOrUnavailable(target)) return invalid('No conscious, targetable recipient.');
  if (rule.target === 'enemy' && (!['ally', 'enemy'].includes(target.side) || target.side === actor.side)) return invalid('An opposing target is required.');
  if (rule.target === 'ally' && (target.side !== actor.side || target.id === actor.id || target.willingToMove === false)) return invalid('A willing, conscious other ally is required.');
  if (rule.range === 'Contact') {
    if (bandOf(actor) !== 'Front') return invalid('Normal Contact auto-advance must resolve before this control action.');
    if (bandOf(target) !== firstOccupied(state, target.side)) return invalid('The target is screened.');
  }
  let destination = null;
  if (rule.effect === 'rescue') {
    destination = BANDS[BANDS.indexOf(bandOf(target)) + 1];
    if (!destination) return invalid('The ally is already in Back.');
    if (voluntaryBlocked(target) || boundaryBlocked(state, target, bandOf(target), destination)) return invalid('The rescue path is blocked.');
  }
  if (rule.effect === 'advance') {
    destination = BANDS[Math.max(0, BANDS.indexOf(bandOf(actor)) - 1)];
    if (destination !== bandOf(actor) && (voluntaryBlocked(actor) || boundaryBlocked(state, actor, bandOf(actor), destination) || Number(actor.formationShiftBandsThisTurn || 0) >= 2)) return invalid('The advance path or turn movement limit is blocked.');
  }
  const baseApplication = rule.baseApplication == null ? null : rule.baseApplication + (rule.poisonedBonus && ACTIVE(target.conditions?.poison) ? rule.poisonedBonus : 0);
  return {
    legal: true, actionId, actorId, targetId: target.id, name: rule.name, cost: rule.cost,
    cooldown: rule.cooldown, cooldownKey: rule.cooldownKey, effect: rule.effect,
    baseApplication, requiresResolvedContest: rule.target === 'enemy',
    originBand: bandOf(target), destinationBand: destination,
    damage: 0, recoveryAdded: 0,
    ...(rule.effect === 'advance' ? { followUpPower: rule.strikePower, followUpAccuracy: rule.strikeAccuracy } : {})
  };
}

/** Resolve one paid control action, without advancing the battle clock, ticking
 * conditions, rolling an attack, or running AI. The normal combat adapter must
 * finish the main action exactly once. For hostile effects it must provide the
 * real delivery result and final resistance-adjusted application percentage. */
export function resolveSummonControl(state, actorId, actionId, targetId = null, context = {}) {
  const preview = previewSummonControl(state, actorId, actionId, targetId);
  if (!preview.legal) return unchanged(state, preview.reason);
  const rule = C_RANK_CONTROL_RULES[actionId];
  if (context.activeActorId !== actorId || context.mainActionEligible !== true) return unchanged(state, 'An eligible current main-action window is required.');
  if (rule.target === 'enemy') {
    if (typeof context.deliverySucceeded !== 'boolean') return unchanged(state, 'Resolve targeting, interception, decoys and delivery first.');
    finite(context.applicationChance, 'applicationChance', 0, 100);
    finite(context.applicationRoll, 'applicationRoll', 0, 1);
    if (context.applicationRoll === 1) throw new RangeError('applicationRoll must be less than 1.');
    if (rule.effect === 'bind') finite(context.bindStrength, 'bindStrength', 0, Number.MAX_SAFE_INTEGER);
  }
  if (rule.effect === 'pull') {
    // Required only if Delay is actually applied, but validate before payment so
    // a malformed adapter cannot leave a partly committed state.
    if (typeof context.targetMeterSpeed !== 'number' || !Number.isFinite(context.targetMeterSpeed) || context.targetMeterSpeed <= 0) return unchanged(state, 'A positive production target meter speed is required.');
    if (!state.gauge || !Number.isFinite(state.gauge.clock) || !Number.isFinite(state.gauge.readyAt?.[targetId])) return unchanged(state, 'The production gauge is required for Pull/Delay.');
  }
  const originalActor = state.combatants.find(a => a.id === actorId);
  const turnToken = `control:${Number(originalActor.conditionTurn || 0)}`;
  if (originalActor.summonPerTurnFlags?.controlCommittedAt === turnToken) return unchanged(state, 'This main action is already committed.');
  const next = copy(state);
  const actor = next.combatants.find(a => a.id === actorId);
  const target = next.combatants.find(a => a.id === preview.targetId);
  actor.chakra -= rule.cost;
  actor.summonPerTurnFlags = { ...(actor.summonPerTurnFlags || {}), controlCommittedAt: turnToken };
  // Matches startCooldown: the adapter's one finish tick leaves N subsequent
  // own turns. Never tick it again in this module.
  actor.cooldowns = { ...(actor.cooldowns || {}), [rule.cooldownKey]: rule.cooldown + 1 };
  const result = { ok: true, state: next, actionId, paidChakra: rule.cost, mainActionReserved: true, needsTurnFinalization: true, applicationSucceeded: null, movement: null, delayPoints: 0, followUp: null, anchorConsumed: false };
  if (rule.target === 'enemy') {
    result.applicationSucceeded = context.deliverySucceeded && context.applicationRoll * 100 < context.applicationChance;
    if (!result.applicationSucceeded) {
      next.log = [...(next.log || []), `${actor.name || actor.id}: ${rule.name} does not apply.`].slice(-18);
      return result;
    }
  }
  if (rule.effect === 'bind') {
    const old = target.conditions?.bind;
    const strength = context.bindStrength;
    if (!ACTIVE(old) || !Number.isFinite(old.strength) || old.strength <= strength) {
      const revision = Number(target.conditionRevision || 0) + 1;
      target.conditionRevision = revision;
      target.conditions = { ...(target.conditions || {}), bind: { remaining: Math.max(rule.turns, ACTIVE(old) ? Number(old.remaining) : 0), source: 'physical', revision, strength, casterId: actor.id } };
    }
  } else if (rule.effect === 'pull') {
    const origin = bandOf(target), destination = BANDS[BANDS.indexOf(origin) - 1];
    const pathOpen = !!destination && !target.forcedMovementImmune && !target.forcedFormationMovementBlocked && !boundaryBlocked(next, target, origin, destination);
    const sealAnchored=pathOpen&&sealingAnchorReady(target);
    const anchored = ACTIVE(target.conditions?.anchored)||sealAnchored;
    if (pathOpen && anchored) {
      if(sealAnchored)consumeSealingAnchor(target);else delete target.conditions.anchored;
      result.anchorConsumed = true;
    }
    if (pathOpen && !anchored) {
      target.formationBand = destination;
      result.movement = { actorId: target.id, from: origin, to: destination, forced: true, recoveryAdded: 0 };
    } else {
      // Independent of Bind/Anchored: an authored fallback, not another shift.
      const at = Math.max(next.gauge.clock, next.gauge.readyAt[target.id]);
      next.gauge.readyAt[target.id] = at;
      result.delayPoints = applyInstantDelay(next.gauge,target,rule.fallbackDelay,context.targetMeterSpeed);
    }
  } else if (rule.effect === 'rescue') {
    const origin = bandOf(target);
    target.formationBand = preview.destinationBand;
    result.movement = { actorId: target.id, from: origin, to: preview.destinationBand, forced: false, recoveryAdded: 0 };
  } else if (rule.effect === 'advance') {
    const origin = bandOf(actor), destination = preview.destinationBand;
    if (origin !== destination) {
      actor.formationBand = destination;
      actor.formationShiftBandsThisTurn = Number(actor.formationShiftBandsThisTurn || 0) + 1;
      result.movement = { actorId: actor.id, from: origin, to: destination, forced: false, recoveryAdded: 0 };
    }
    const opposingSides = new Set(next.combatants.filter(a => a.hp > 0 && a.side !== actor.side && a.side !== 'neutral').map(a => a.side));
    const legalTargetIds = bandOf(actor) !== 'Front' ? [] : next.combatants.filter(a => opposingSides.has(a.side) && a.hp > 0 && !hiddenOrUnavailable(a) && bandOf(a) === firstOccupied(next, a.side)).map(a => a.id);
    // This is a required continuation of the SAME action, never an extra turn.
    if (legalTargetIds.length) result.followUp = { legalTargetIds, power: rule.strikePower, accuracyBase: rule.strikeAccuracy, range: 'Contact', additionalChakra: 0, additionalMainActions: 0, requiresOrdinaryHitResolution: true };
  }
  next.log = [...(next.log || []), `${actor.name || actor.id} uses ${rule.name}.`].slice(-18);
  return result;
}


