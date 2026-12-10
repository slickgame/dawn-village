import {applyCondition, cooldownRemaining, hasCondition, meterSpeed, removeCondition, startCooldown} from './combatConditions.js';
import {hitCount} from './expansionCombat.js';
import {formationMode} from './formation.js';
import {illusionStat} from './illusionStats.js';
import {applyInstantDelay} from './instantDelay.js';
import {hasOrdinaryGuard} from './physicalRefinements.js';

const contact = {
  category: 'Taijutsu', cost: 0, handSigns: 0, targetType: 'enemy',
  formula: 'taijutsu', pose: 'taijutsu', tags: ['Taijutsu', 'Unarmed', 'Contact'],
};

// The campaign already ships this low sweep under its older label and ID.
export const LOW_SWEEP = {
  ...contact, id: 'sweeping-kick', label: 'Sweeping Kick', sourceId: 'TAI-002', sourceName: 'Low Sweep',
  menu: 'Fight', tab: 'Taijutsu',
  rank: 'D', tp: 1, cooldown: 2, basePower: 9, accuracyBase: 92,
  tags: [...contact.tags, 'Control'], requires: 'straight-punch', canonicalTrip: true, mobilityAccess: true,
  prerequisiteText: 'Straight Punch · Taijutsu or Agility 75 and Control 65',
  description: 'Low Sweep. A damaging hit makes a separate Trip check that can upset the target’s footing for one turn and Delay their next action.',
};

export const GUARD_BREAKER_MISS_DELAY = 10;
const GUARD_BREAKER = {
  ...contact, id: 'guard-breaker', label: 'Guard Breaker', sourceId: 'TAI-004',
  rank: 'C', tp: 2, cooldown: 2, basePower: 24, accuracyBase: 68,
  tags: [...contact.tags, 'Heavy', 'Control'], requires: 'straight-punch',
  minimumCreatorStrength: 70, requiresTaijutsuDiscipline: true,
  prerequisiteText: 'Straight Punch · Primary or Secondary Taijutsu · Strength 70',
  canonicalGuardBreaker: true, ordinaryMitigationIgnore: .25,
  description: 'A committed strike that reduces ordinary Guard mitigation by one quarter. A damaging hit can expose a guarding enemy to +10% physical damage for one turn. A miss or counter adds 10 recovery.',
};

const COUNTERSTEP = {
  ...contact, id: 'counterstep', label: 'Counterstep', sourceId: 'TAI-005', rank: 'C',
  tp: 2, cooldown: 2, targetType: 'self', formula: 'support', effect: 'counterstep-ready',
  basePower: 0, accuracyBase: 100, pose: 'guard', tags: ['Taijutsu', 'Defensive', 'Reaction'],
  requiresAny: ['sweeping-kick', 'straight-punch'], requiresTaijutsuDiscipline: true,
  minimumCreatorAgility: 70, minimumCreatorPerception: 70,
  prerequisiteText: 'Sweeping Kick or Straight Punch · Primary or Secondary Taijutsu · Agility and Perception 70',
  description: 'Prepare until your next turn. The next landed single melee attack tests your Agility and Perception. Success halves damage and gives one light reply if the attacker stays in range.',
};

const GUARD_COUNTER = {
  ...contact, id: 'guard-counter', label: 'Guard Counter', sourceId: 'TAI-016', rank: 'C',
  tp: 2, cooldown: 1, basePower: 12, accuracyBase: 82, reactionOnly: true,
  requires: 'straight-punch', requiresTaijutsuDiscipline: true, minimumCreatorPerception: 70,
  prerequisiteText: 'Straight Punch · Primary or Secondary Taijutsu · Perception 70',
  tags: [...contact.tags, 'Reaction'], taijutsuPrecisionCounter: true,
  description: 'Automatically answer a successful ordinary Guard or weapon parry against an in-range contact attacker. A multi-hit attack can trigger the reply only on its first packet.',
};

export const CANONICAL_TAIJUTSU_DEFENSE = [GUARD_BREAKER, COUNTERSTEP, GUARD_COUNTER];

const counterFlags = {cooldown: 0, counterattack: true, noReactions: true, noCombination: true, reactionOnly: false};
const COUNTERSTEP_STRIKE = {
  ...contact, ...counterFlags, id: 'counterstep-strike', label: 'Counterstep Reply',
  rank: 'C', basePower: 10, accuracyBase: 82, damageScale: .75,
};
const GUARD_COUNTER_STRIKE = {...GUARD_COUNTER, ...counterFlags};
const stat = (actor, key) => Number(actor.stats?.[key] ?? 50);
const taijutsu = actor => Number(actor.disciplines?.Taijutsu ?? 50);
const boundChance = chance => Math.round(Math.max(10, Math.min(90, chance)));
const cannotTrip = target => target.controlImmune || target.tripImmune || target.airborne || target.grounded === false;

export function tripChance(actor, target) {
  if (cannotTrip(target)) return 0;
  const sweep = .7 * stat(actor, 'Agility') + .3 * stat(actor, 'Control');
  const balance = .75 * stat(target, 'Agility') + .25 * stat(target, 'Resolve');
  return boundChance(55 + .35 * (sweep - balance));
}

function exposesGuard(actor, target) {
  const pressure = .65 * stat(actor, 'Strength') + .35 * taijutsu(actor);
  return pressure >= 50 + .35 * (stat(target, 'Vitality') - 50) + .15 * (stat(target, 'Resolve') - 50);
}

export function taijutsuDefenseRead(actor, target, action) {
  if (action.canonicalTrip) {
    if (cannotTrip(target)) return 'The target is immune to Trip.';
    if (target.footingProtection) return `Trip check ${tripChance(actor, target)}% after damaging hit. Footing can block this Trip.`;
    return `Trip check ${tripChance(actor, target)}% after damaging hit: Off-Balance for 1 target turn and Delay 15.`;
  }
  if (action.canonicalGuardBreaker) {
    const read = hasOrdinaryGuard(target) && !target.relationshipCover
      ? exposesGuard(actor, target) ? 'A damaging hit exposes this Guard.' : 'Your pressure is below this Guard’s exposure threshold.'
      : 'Exposes enemies who are holding ordinary Guard when the strength threshold is met.';
    return `${read} A miss or counter adds 10 recovery.`;
  }
  return null;
}

export function applyTaijutsuDefenseHit({actor, target, action, gauge, hadOrdinaryGuard, damage, logs, roll = Math.random}) {
  if (damage <= 0 || target.hp <= 0) return;
  if (action.canonicalTrip && !cannotTrip(target)) {
    if (roll() * 100 >= tripChance(actor, target)) return;
    const footing = target.footingProtection;
    Object.assign(target, applyCondition(target, 'off-balance', 'physical', {turns: 1}));
    if (footing && !target.footingProtection) {
      logs.push(`${target.name}'s Footing blocks Trip and is spent.`);
      return;
    }
    const delay = applyInstantDelay(gauge, target, 15, meterSpeed(target));
    logs.push(`${target.name} is Tripped: Off-Balance for 1 target turn${delay ? ` and Delay ${delay}` : ''}.`);
  }
  if (action.canonicalGuardBreaker && hadOrdinaryGuard && exposesGuard(actor, target)) {
    const exposed = applyCondition(target, 'defense-down', 'physical', {power: .1, physicalOnly: true, turns: 1});
    if (exposed === target) return;
    Object.assign(target, exposed);
    logs.push(`${target.name} is Exposed: +10% physical damage taken for 1 target turn.`);
  }
}

const directContact = action => action?.basePower > 0 && formationMode(action) === 'contact' &&
  !action.area && !action.bandTargets && !action.zone && !action.chainTargets &&
  !action.autoHit && !action.automatic && !action.noReactions && !action.counterattack &&
  !['low-feint', 'weapon-feint'].includes(action.id) &&
  !action.tags?.some(tag => ['AoE', 'Area', 'Feint'].includes(tag)) &&
  ['taijutsu', 'weapon'].includes(action.formula);

export function prepareCounterstep(actor) {
  return applyCondition(actor, 'counterstep-ready', 'physical', {turns: 1, preparedOnTurn: Number(actor.conditionTurn || 0)});
}

export function resolveCounterstep({attacker, defender, action, roll = Math.random}) {
  if (!directContact(action) || hitCount(action) > 1 || !hasCondition(defender, 'counterstep-ready')) {
    return {defender, multiplier: 1, counter: null, attempted: false};
  }
  const timing = .55 * stat(defender, 'Agility') + .45 * illusionStat(defender, 'Perception');
  const execution = .6 * stat(attacker, 'Agility') + .4 * Number(
    action.formula === 'weapon' ? attacker.weaponProficiency?.[action.weaponSkill] ?? attacker.tool ?? 50 : taijutsu(attacker),
  );
  const success = roll() * 100 < boundChance(55 + .4 * (timing - execution));
  return {
    defender: removeCondition(defender, 'counterstep-ready'),
    multiplier: success ? .5 : 1,
    counter: success ? COUNTERSTEP_STRIKE : null,
    attempted: true,
  };
}

export function guardCounterFor(defender, action, {ordinaryGuard = false, parried = false} = {}) {
  if (!directContact(action) || !ordinaryGuard && !parried ||
    !defender.actions?.some(move => move.id === GUARD_COUNTER.id) || cooldownRemaining(defender, GUARD_COUNTER.id)) return null;
  return GUARD_COUNTER_STRIKE;
}

export const consumeGuardCounter = actor => startCooldown(actor, GUARD_COUNTER);

export function guardCounterPrecision(actor) {
  return .35 * stat(actor, 'Agility') + .4 * illusionStat(actor, 'Perception') + .25 * stat(actor, 'Strength');
}
