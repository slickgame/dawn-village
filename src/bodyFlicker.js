import { isAreaAttack } from './academyDefenses.js';
import { applyCondition, hasCondition, removeCondition } from './combatConditions.js';
import { FORMATION_BANDS, formationBandOf, formationMovementBlocked } from './formation.js';
import { distanceRecovery, illusionStat } from './illusionStats.js';
import { moveThroughWindPath, windPath } from './windMovement.js';
import { LIGHTNING_STEP, lightningStepRisk } from './canonicalLightning.js';

const base = {
  category: 'Ninjutsu', type: 'General Ninjutsu', branch: 'General', tab: 'Ninjutsu',
  menu: 'Fight', formula: 'support', basePower: 0, accuracyBase: 100,
  cooldown: 1, handSigns: 0, pose: 'dodge', combatUsable: true, requiredEquipment: [],
  tags: ['Ninjutsu', 'Mobility'],
};

export const BODY_FLICKER_ACTIONS = Object.freeze(Object.fromEntries([
  {
    ...base, id: 'body-flicker', sourceId: 'NIN-004', label: 'Body Flicker Technique', rank: 'D', tp: 1,
    cost: 8, targetType: 'self', effect: 'body-flicker', targetLabel: 'A legal formation band',
    description: 'Shift one band, or two with high Mobility. Gain brief Evasion and advance your next turn slightly. Movement restrictions, hazards and distortion recovery still apply. Spends your action.',
  },
  {
    ...base, id: 'body-flicker-feint-step', sourceId: 'NIN-013', label: 'Body Flicker: Feint Step', rank: 'C', tp: 2,
    cost: 8, targetType: 'self', effect: 'body-flicker-feint-step', targetLabel: 'An adjacent formation band',
    description: 'Shift one band. Spoil the next eligible direct attack against you and improve the aim of your next direct attack on your next turn. Enemy Perception can read the feint.',
  },
  {
    ...base, id: 'body-flicker-rescue-dash', sourceId: 'NIN-014', label: 'Body Flicker: Rescue Dash', rank: 'C', tp: 2,
    cost: 10, targetType: 'ally', effect: 'body-flicker-rescue-dash', targetLabel: 'Same or adjacent band ally and extraction band',
    description: 'Reach an ally and carry both of you into a legal formation band. Strength limits load, and heavier or downed allies cost more Chakra and reduce reach. This does not heal or clear statuses.',
  },
].map(action => [action.label, Object.freeze(action)])));

const ids = new Set(Object.values(BODY_FLICKER_ACTIONS).map(action => action.id));
export const isBodyFlicker = action => ids.has(typeof action === 'string' ? action : action?.id);
export const BURST_STEP = Object.freeze({
  ...base, id: 'burst-step', sourceId: 'TAI-018', label: 'Burst Step', rank: 'D', tp: 1,
  category: 'Taijutsu', type: 'Taijutsu', branch: 'Movement', tab: 'Taijutsu',
  cost: 0, cooldown: 0, targetType: 'self', effect: 'burst-step',
  minimumCreatorAgility: 70, mobilityAccess: true, prerequisiteText: 'Agility 70',
  tags: ['Taijutsu', 'Mobility'], targetLabel: 'A legal formation band',
  description: 'Spend the main action to move one or two bands. The first band has no base formation recovery; a second adds 10. Normal movement restrictions and hazards apply.',
});
export const isBandMovementAction = action => isBodyFlicker(action) ||
  [BURST_STEP.id, LIGHTNING_STEP.id].includes(typeof action === 'string' ? action : action?.id);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const turn = actor => Number(actor?.conditionTurn || 0);
const shifted = actor => Number(actor?.formationShiftBandsThisTurn || 0);
const movable = actor => actor && !actor.noIndependentTurn && actor.kind !== 'puppet' && !formationMovementBlocked(actor);
const score = (actor, stat) => clamp(illusionStat(actor, stat), 1, 100);
const directAttempt = action => action?.targetType === 'enemy' && (action.basePower > 0 || action.effect === 'damage') &&
  !action.damageOverTime && !action.fixedSecondary && !action.environmental && !action.autoHit &&
  !action.automatic && !isAreaAttack(action) && !action.bandTargets;
const mobility = actor => .55 * score(actor, 'Agility') + .45 * score(actor, 'Control');

function rescueLoad(target) {
  const size = target.summonSize || target.size;
  const weight = size === 'Giant' ? 38 : size === 'Large' ? 20 : size === 'Small' ? -8 : 0;
  return 40 + weight + (target.hp <= 0 ? 12 : target.hp / Math.max(1, target.maxHp || 1) <= .35 ? 8 : 0);
}

function planFor(state, actor, action, targetId, to) {
  if (!state || state.winner || !isBandMovementAction(action) || actor?.hp <= 0 || !movable(actor) || !FORMATION_BANDS.includes(to)) return null;
  const origin = formationBandOf(actor);
  const movement = mobility(actor);

  if (action.id !== 'body-flicker-rescue-dash') {
    const path = windPath(state, actor, to);
    const feint = action.id === 'body-flicker-feint-step';
    const burst = action.id === BURST_STEP.id;
    const lightning = action.id === LIGHTNING_STEP.id;
    const range = feint ? 1 : burst || lightning || movement >= 70 ? 2 : 1;
    if (!path || path.length > range || shifted(actor) + path.length > 2) return null;
    if (lightning) return {
      origin, to, path, formationRecovery: 0, recovery: path.length * distanceRecovery(actor), extraCost: 0,
      strain: lightningStepRisk(actor, action, path.length),
    };
    if (burst) {
      const formationRecovery = (path.length - 1) * 10;
      return {origin, to, path, formationRecovery, recovery: formationRecovery + path.length * distanceRecovery(actor), extraCost: 0};
    }
    const quality = Math.round(.8 * movement + .2 * score(actor, 'Perception'));
    return {
      origin, to, path, recovery: path.length * distanceRecovery(actor), extraCost: 0,
      evasion: feint ? Math.round(7 + .11 * quality) : Math.round(3 + .08 * movement),
      opening: feint ? Math.round(4 + .08 * quality) : 0,
      initiative: feint ? 0 : Math.round(4 + .08 * movement) / 100,
      quality, feint,
    };
  }

  const target = state.combatants.find(member => member.id === targetId);
  if (!movable(target) || target.id === actor.id || target.side !== actor.side || target.anchored ||
      target.conditions?.anchored?.remaining > 0) return null;
  const from = formationBandOf(target);
  const load = rescueLoad(target), strength = score(actor, 'Strength');
  if (strength < load) return null;
  const approach = from === origin ? [] : windPath(state, actor, from);
  const path = windPath(state, target, to);
  const heavy = load >= 55 || strength - load < 15;
  const carryRange = !heavy && movement >= 75 ? 2 : 1;
  if (!approach || approach.length > 1 || !path || path.length > carryRange ||
      shifted(actor) + approach.length + path.length > 2 || shifted(target) + path.length > 2) return null;
  return {
    origin, from, to, path, approach, targetId: target.id, load,
    extraCost: target.hp <= 0 || load >= 65 ? 4 : heavy ? 2 : 0,
    recovery: (approach.length + path.length) * distanceRecovery(actor) + path.length * distanceRecovery(target),
    evasion: 0, opening: 0, initiative: 0,
  };
}

export function bodyFlickerDestinations(state, actor, action, targetId) {
  const order = action?.id === 'body-flicker-rescue-dash' ? [...FORMATION_BANDS].reverse() : FORMATION_BANDS;
  return order.filter(to => planFor(state, actor, action, targetId, to));
}

export function bodyFlickerPlan(state, actor, action, targetId) {
  const explicit = action?.committedFlickerBand ?? actor?.bodyFlickerBandChoice;
  const to = explicit ?? bodyFlickerDestinations(state, actor, action, targetId)[0];
  return planFor(state, actor, action, targetId, to);
}

export function bodyFlickerAvailable(state, actor, action) {
  if (!state) return true;
  if (action.id !== 'body-flicker-rescue-dash') return bodyFlickerDestinations(state, actor, action).length > 0;
  return state.combatants.some(target => bodyFlickerDestinations(state, actor, action, target.id).length);
}

export function flickerEvasion(target, action, attacker) {
  if (!hasCondition(target, 'flicker-evasion') || !directAttempt(action)) return 0;
  const state = target.conditions['flicker-evasion'];
  const read = state.feint ? .16 * Math.max(0, score(attacker, 'Perception') - state.quality) : 0;
  return Math.max(0, Math.round(state.power - read));
}

export function flickerOpening(actor, action) {
  if (!directAttempt(action)) return 0;
  const condition = hasCondition(actor, 'flicker-opening') ? Number(actor.conditions['flicker-opening'].power || 0) : 0;
  return Math.max(condition, Number(action.bodyFlickerCommittedAim || 0));
}

export function commitFlickerAim(actor, action) {
  const aim = flickerOpening(actor, action);
  if (!aim) return action;
  Object.assign(actor, removeCondition(actor, 'flicker-opening'));
  return {...action, bodyFlickerCommittedAim:aim};
}

export function spendFlickerEvasion(actor, action) {
  return directAttempt(action) && actor.conditions?.['flicker-evasion']?.feint
    ? removeCondition(actor, 'flicker-evasion') : actor;
}

export function expireFlickerEvasion(actor) {
  const evasion = actor?.conditions?.['flicker-evasion'];
  return evasion && turn(actor) >= evasion.untilTurn ? removeCondition(actor, 'flicker-evasion') : actor;
}

function relocate(state, actor, to, logs) {
  if (formationBandOf(actor) === to) return true;
  const path = windPath(state, actor, to);
  if (!path) return false;
  let moved;
  if (actor.hp <= 0) {
    // Carried KO allies remain downed and do not retrigger hazards that only
    // act on conscious units.
    actor.formationBand = to;
    moved = path.length;
  } else {
    moved = moveThroughWindPath(state, actor, to, logs);
  }
  actor.formationShiftBandsThisTurn = shifted(actor) + moved;
  actor.pendingFormationRecovery = Number(actor.pendingFormationRecovery || 0) + moved * distanceRecovery(actor);
  return moved === path.length && formationBandOf(actor) === to;
}

export function executeBodyFlicker(state, actor, action, target, plan, logs) {
  if (action.id === 'body-flicker-rescue-dash') {
    const arrived = relocate(state, actor, plan.from, logs);
    if (!arrived || actor.hp <= 0) {
      logs.push(`${actor.name} uses ${action.label}, but cannot reach the ally safely.`);
      return;
    }
    const reached = relocate(state, actor, plan.to, logs);
    if (reached && actor.hp > 0) {
      const carried = relocate(state, target, plan.to, logs);
      logs.push(carried
        ? `${actor.name} uses ${action.label} to carry ${target.name} to ${plan.to}.`
        : `${actor.name} uses ${action.label}, but ${target.name} stops in ${formationBandOf(target)}.`);
    } else {
      logs.push(`${actor.name} uses ${action.label}, but the extraction stops before reaching ${plan.to}.`);
    }
    return;
  }

  const startShift = shifted(actor);
  relocate(state, actor, plan.to, logs);
  logs.push(`${actor.name} uses ${action.label} to reach ${formationBandOf(actor)}.`);
  if (action.id === BURST_STEP.id) {
    if (shifted(actor) - startShift === 2) actor.pendingFormationRecovery += plan.formationRecovery;
    return;
  }
  if (action.id === LIGHTNING_STEP.id) {
    const crossed = shifted(actor) - startShift;
    if (crossed > 0 && actor.hp > 0) {
      const strain = lightningStepRisk(actor, action, crossed);
      actor.lightningStepStrain = strain.receipt;
      if (Math.random() * 100 < strain.chance) {
        Object.assign(actor, applyCondition(actor, 'slow', 'chakra', { turns: 1, power: .1, sourceTag: 'lightning-strain' }));
        Object.assign(actor, applyCondition(actor, 'accuracy-down', 'chakra', { turns: 1, power: 5, sourceTag: 'lightning-strain' }));
        logs.push(`${actor.name} strains the dash: Slow I and Accuracy Down I for one turn.`);
      }
    }
    return;
  }
  if (actor.hp <= 0 || formationBandOf(actor) !== plan.to) return;
  Object.assign(actor, applyCondition(actor, 'flicker-evasion', 'physical', {
    turns: 1, power: plan.evasion, quality: plan.quality, feint: plan.feint, untilTurn: turn(actor) + 1,
  }));
  if (plan.opening) {
    Object.assign(actor, applyCondition(actor, 'flicker-opening', 'physical', { turns: 1, power: plan.opening }));
  }
  if (plan.initiative) {
    actor.pendingGaugeAdvance = Math.min(90, Number(actor.pendingGaugeAdvance || 0) + Math.round(plan.initiative * 100));
  }
}
