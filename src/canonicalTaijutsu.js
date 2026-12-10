import { applyCondition, hasCondition, meterSpeed, removeCondition } from './combatConditions.js';
import { pushDestination } from './expansionCombat.js';
import { FORMATION_BANDS, formationBandOf, formationMovementBlocked } from './formation.js';
import { applyInstantDelay } from './instantDelay.js';
import { effectiveValue } from './medicalMath.js';
import { barrierEnvelope, barrierLayers } from './puppetEffects.js';
import { consumeSealingAnchor, sealingAnchorReady, suppressedOutput } from './sealing.js';
import { moveThroughWindPath, windPath } from './windMovement.js';

const base = {
  category: 'Taijutsu', type: 'Taijutsu', menu: 'Fight', tab: 'Taijutsu',
  formula: 'taijutsu', pose: 'taijutsu', targetType: 'enemy', targetLabel: 'Frontmost enemy band',
  tags: ['Taijutsu', 'Contact', 'Melee'], cost: 0, handSigns: 0, cooldown: 0,
  requiredEquipment: [], combatUsable: true, minimumDiscipline: 60, requiresTaijutsuAccess: true
};

const moves = [
  {
    id: 'whirlwind-kick', sourceId: 'TAI-007', label: 'Whirlwind Kick', rank: 'C', tp: 2, cooldown: 1,
    basePower: 18, accuracyBase: 75, attributes: { Agility: .6, Strength: .4 },
    minimumDiscipline: 75, minimumCreatorAgility: 70, requiresAll: ['sweeping-kick', 'rising-knee'],
    prerequisiteText: 'Taijutsu 75, Agility 70, Low Sweep and Rising Knee',
    area: true, bandTargets: true, frontmostBandOnly: true, maxTargets: 3, sharedTaijutsuBudget: true,
    targetLabel: 'Up to three enemies in their frontmost band',
    description: 'Split one damage budget across up to three chosen enemies in their frontmost band. Each damaging hit rolls a Push one band toward Back. A successful Push against a blocked or Back target applies Delay 10.'
  },
  {
    id: 'chakra-driven-palm', sourceId: 'TAI-008', label: 'Chakra-Driven Palm', rank: 'B', tp: 3, cost: 10, cooldown: 2,
    basePower: 32, accuracyBase: 72, attributes: { Strength: .55, Control: .45 }, ordinaryMitigationIgnore: .35,
    requiresPrimaryDiscipline: 'Taijutsu', minimumCreatorControl: 80, requires: 'guard-breaker',
    minimumDiscipline: 75, prerequisiteText: 'Primary Taijutsu, Control 80 and Guard Breaker',
    description: 'Drive a burst of chakra into a Contact strike. It ignores 35% of ordinary Guard mitigation, applies Delay 10 on positive HP damage, and can weaken one qualifying chakra defense through a contest.'
  },
  {
    id: 'hook-strike', sourceId: 'TAI-010', label: 'Hook Strike', rank: 'D', tp: 1,
    basePower: 14, accuracyBase: 80, attributes: { Strength: .65, Agility: .35 },
    requires: 'straight-punch', prerequisiteText: 'Basic Taijutsu and Straight Strike',
    description: 'Throw a compact hook at a close target. Gain 15% strike damage against Guard or an active evasive step.'
  },
  {
    id: 'rising-knee', sourceId: 'TAI-011', label: 'Rising Knee', rank: 'D', tp: 1, cooldown: 1,
    basePower: 16, accuracyBase: 78, attributes: { Strength: .45, Agility: .55 }, fastRecovery: 10,
    requires: 'straight-punch', prerequisiteText: 'Basic Taijutsu and Straight Strike',
    description: 'Snap a quick knee at close range. Against a clinched, destabilized or recovering target, or as a follow-up to your low strike, gain 8 Accuracy and apply Delay 5 on damage. Fast recovery.'
  },
  {
    id: 'spinning-heel', sourceId: 'TAI-012', label: 'Spinning Heel', rank: 'C', tp: 2, cooldown: 1,
    basePower: 22, accuracyBase: 70, attributes: { Agility: .45, Strength: .35, Perception: .2 },
    minimumDiscipline: 75, minimumCreatorAgility: 70, requires: 'rising-knee',
    prerequisiteText: 'Taijutsu 75, Agility 70 and Rising Knee',
    description: 'Commit to a rotating heel kick with a resisted Delay 10 chance on damage. A miss exposes you to extra damage through your next turn. Repeated practice reduces that opening.'
  },
  {
    id: 'shoulder-throw', sourceId: 'TAI-013', label: 'Shoulder Throw', rank: 'D', tp: 1, cooldown: 1,
    basePower: 12, accuracyBase: 72, attributes: { Strength: .5, Agility: .3, Resolve: .2 },
    prerequisiteText: 'Basic Taijutsu and introductory grapple training',
    description: 'On a damaging entry, contest the target’s leverage to throw them one band toward Back. Successful entries also roll for Off-Balance, even when displacement is blocked. Larger and stronger targets resist more easily.'
  },
  {
    id: 'leg-reap', sourceId: 'TAI-014', label: 'Leg Reap', rank: 'D', tp: 1,
    basePower: 8, accuracyBase: 80, attributes: { Agility: .45, Perception: .35, Strength: .2 }, damageScale: .3, fastRecovery: 10,
    prerequisiteText: 'Basic Taijutsu and stance drills',
    description: 'Reap a close target’s supporting leg. Chips HP and contests for a Trip that causes Off-Balance and Delay 5. Airborne or anchored targets keep their footing. Fast recovery.'
  },
  {
    id: 'clinch-break', sourceId: 'TAI-015', label: 'Clinch Break', rank: 'C', tp: 2, cooldown: 1,
    basePower: 8, accuracyBase: 100, targetType: 'self', targetLabel: 'Self · breaks a physical hold',
    formula: 'support', effect: 'canonical-clinch-break', minimumDiscipline: 75, requires: 'shoulder-throw',
    prerequisiteText: 'Taijutsu 75 and Shoulder Throw',
    description: 'Contest a physical hold using Strength, Agility and Resolve. On success, remove the hold and retreat one formation band when the path is open. The retreat adds zero recovery.'
  },
  {
    id: 'rush-combo', sourceId: 'TAI-017', label: 'Rush Combo', rank: 'C', tp: 2, cooldown: 1,
    basePower: 22, accuracyBase: 78, attributes: { Agility: .45, Strength: .35, Perception: .2 }, hitCount: 3, fastRecovery: 10,
    minimumDiscipline: 75, minimumCreatorVitality: 70, requiresAny: ['hook-strike', 'rising-knee', 'sweeping-kick'],
    prerequisiteText: 'Taijutsu 75, Vitality 70 and two basic strikes including Straight Strike',
    description: 'Split one power budget over three quick strikes. Each successive hit loses 7 Accuracy, reduced to 2 against an exposed or staggered target. Fast recovery.'
  },
  {
    id: 'retreating-kick', sourceId: 'TAI-020', label: 'Retreating Kick', rank: 'D', tp: 1, cooldown: 1,
    basePower: 10, accuracyBase: 82, attributes: { Agility: .6, Strength: .4 }, fastRecovery: 10, retreatAfterHit: true,
    requires: 'straight-punch', prerequisiteText: 'Basic Taijutsu and Straight Strike',
    description: 'Kick one close target. Enable Retreat after hit to step one band toward Back on a landed strike, adding zero formation recovery. Fast recovery.'
  },
  {
    id: 'driving-shoulder', sourceId: 'TAI-021', label: 'Driving Shoulder', rank: 'C', tp: 2, cooldown: 2,
    basePower: 18, accuracyBase: 78, attributes: { Strength: .65, Agility: .35 }, freeAdvanceBands: 1,
    requires: 'straight-punch', minimumDiscipline: 75, prerequisiteText: 'Taijutsu 75 and Straight Strike',
    description: 'Advance to Front and drive into one enemy. The first band of advance adds zero normal recovery. On a landed hit, Push the target one band toward Back or apply Delay 10 if it cannot move.'
  }
];

export const CANONICAL_TAIJUTSU = moves.map(move => ({ ...base, ...move, canonicalTaijutsu: move.id }));

const boundedChance = value => Math.round(Math.min(95, Math.max(10, value)));
const stat = (actor, key) => effectiveValue(actor?.stats?.[key] ?? 50);
const taijutsu = actor => effectiveValue(actor?.disciplines?.Taijutsu ?? 50);
const turn = actor => Number(actor?.conditionTurn || 0);
const balanceSetup = target => ['off-balance', 'defense-down', 'prone', 'stagger', 'staggered'].some(id => hasCondition(target, id)) ||
  (target?.externalDelay?.turn === turn(target) && target.externalDelay.points > 0);
const size = actor => ({ Small: 0, Medium: 1, Large: 2, Giant: 3 }[actor?.summonSize || actor?.size] ?? 1);
const anchored = actor => actor?.anchored || hasCondition(actor, 'anchored') || sealingAnchorReady(actor);
const physicalHold = actor => ['bind', 'grapple', 'clinch', 'restrained'].find(id => {
  const hold = actor?.conditions?.[id];
  return hold?.remaining > 0 && (hold.source === 'physical' || hold.physical === true);
});

export function canonicalTaijutsuPower(actor, action) {
  if (!action?.canonicalTaijutsu || !action.attributes) return undefined;
  let physical = 0;
  for (const [key, weight] of Object.entries(action.attributes)) {
    physical += stat(actor, key) * weight * (key === 'Control' ? suppressedOutput(actor) : 1);
  }
  return action.basePower + .22 * physical + .12 * taijutsu(actor);
}

export function canonicalTaijutsuSetup(actor, target, action) {
  if (action.canonicalTaijutsu === 'hook-strike') {
    const sidestep = hasCondition(target, 'flicker-evasion') || hasCondition(target, 'vaulting-counter') || hasCondition(target, 'counterstep-ready') ||
      (target?.tacticalAdvance?.uses > 0 && target.tacticalAdvance.until > turn(target));
    if (target?.guarding || sidestep) return { damage: 1.15, label: 'Pressure bonus · 15% strike damage' };
  }
  if (action.canonicalTaijutsu === 'rising-knee') {
    const recent = actor?.lastLowTaijutsu;
    const lowStrike = recent?.targetId === target?.id && turn(actor) <= recent.turn + 1;
    if (lowStrike || physicalHold(target) || balanceSetup(target)) {
      return { accuracy: 8, delay: 5, label: 'Setup · +8 Accuracy and Delay 5 on damage' };
    }
  }
  return null;
}

export function canonicalTaijutsuAccuracyLoss(action, target, strike) {
  return action.canonicalTaijutsu === 'rush-combo' ? strike * (balanceSetup(target) ? 2 : 7) : 0;
}

function leverage(actor) {
  return .45 * stat(actor, 'Strength') + .25 * stat(actor, 'Agility') + .15 * stat(actor, 'Resolve') + .15 * taijutsu(actor);
}

function grappleChance(actor, target, action) {
  if (target.controlImmune || target.physicalControlImmune) return 0;
  const legReap = action.canonicalTaijutsu === 'leg-reap';
  if (legReap && (target.airborne || target.grounded === false || anchored(target))) return 0;
  const pressure = legReap ? .45 * stat(actor, 'Agility') + .35 * stat(actor, 'Perception') + .2 * stat(actor, 'Strength') : leverage(actor);
  const targetSize = (size(target) - size(actor)) * (legReap ? 8 : 12);
  const forcedResistance = legReap ? target.bindResistance : target.forcedMovementResistance;
  const passives = target.summonPassives || [];
  const mass = passives.includes('sanctuary-adhesion') ? 30 : passives.includes('colony-adhesion') ? 25 : passives.includes('ironcoil-mass') ? 20 : 0;
  return boundedChance((legReap ? 72 : 62) + .55 * (pressure - leverage(target)) - targetSize - Number(forcedResistance || 0) - mass);
}

function staggerChance(actor, target) {
  if (target.controlImmune || target.physicalControlImmune) return 0;
  return boundedChance(55 + .5 * (stat(actor, 'Perception') + stat(actor, 'Agility') - stat(target, 'Resolve') - stat(target, 'Agility')));
}

function delay(state, target, points, logs) {
  const delayed = applyInstantDelay(state.gauge, target, points, meterSpeed(target));
  if (delayed) logs.push(`${target.name} receives Delay ${delayed}.`);
}

function push(state, target, fallback, logs, random) {
  if (target.hp <= 0) return;
  const band = pushDestination(state, target);
  if (band && !consumeSealingAnchor(target, logs) && moveThroughWindPath(state, target, band, logs, random)) {
    logs.push(`${target.name} is pushed to ${band}.`);
  } else if (fallback) delay(state, target, fallback, logs);
}

function retreatDestination(state, actor) {
  const band = FORMATION_BANDS[FORMATION_BANDS.indexOf(formationBandOf(actor)) + 1];
  return band && !formationMovementBlocked(actor) && Number(actor.formationShiftBandsThisTurn || 0) < 2 && windPath(state, actor, band) ? band : null;
}

function retreat(state, actor, logs, random) {
  const band = actor.hp > 0 && retreatDestination(state, actor);
  if (!band) return;
  const bands = moveThroughWindPath(state, actor, band, logs, random);
  if (!bands) return;
  actor.formationShiftBandsThisTurn = Number(actor.formationShiftBandsThisTurn || 0) + bands;
  logs.push(`${actor.name} retreats to ${band} with no Formation Shift recovery.`);
}

function trip(target, logs) {
  if (target.hp <= 0) return false;
  const revision = target.conditions?.['off-balance']?.revision;
  const hadFooting = target.footingProtection;
  Object.assign(target, applyCondition(target, 'off-balance', 'physical', { turns: 1, sourceTag: 'trip' }));
  if (revision !== target.conditions?.['off-balance']?.revision) {
    logs.push(`${target.name} is tripped and Off-Balance.`);
    return true;
  }
  if (hadFooting && !target.footingProtection) logs.push(`${target.name}'s Footing blocks the Trip.`);
  return false;
}

function chakraDefense(target) {
  for (const id of ['chakra-guard', 'barrier']) {
    const condition = target.conditions?.[id];
    if (!(condition?.remaining > 0)) continue;
    const layers = barrierLayers(condition);
    const index = layers.findIndex(layer => ['chakra', 'sealing'].includes(layer.source) && layer.integrity > 0);
    if (index >= 0) return { id, condition, layers, index, layer: layers[index] };
  }
  return null;
}

export function canonicalTaijutsuDisruptDefense({ actor, target, action, logs, random = Math.random }) {
  if (action.canonicalTaijutsu !== 'chakra-driven-palm') return;
  const rankedDefense = chakraDefense(target);
  if (!rankedDefense) return;
  const { id, condition, layers, index, layer } = rankedDefense;
  const output = (.55 * stat(actor, 'Strength') + .45 * stat(actor, 'Control') * suppressedOutput(actor));
  const stability = Number(layer.stability ?? condition.stability ?? stat(target, 'Resolve')) + layer.integrity * .45;
  if (random() * 100 >= boundedChance(60 + (output - stability) * .8)) {
    logs.push(`${target.name}'s chakra defense resists ${action.label}.`);
    return;
  }
  const lost = Math.min(layer.integrity, Math.max(8, Math.round(output * .3)));
  if (condition.layers) {
    const weakened = layers.map((entry, position) => position === index ? { ...entry, integrity: entry.integrity - lost } : entry);
    const envelope = barrierEnvelope(condition, weakened);
    if (envelope) target.conditions = { ...target.conditions, [id]: envelope };
    else Object.assign(target, removeCondition(target, id));
  } else if (condition.integrity > lost) target.conditions = { ...target.conditions, [id]: { ...condition, integrity: condition.integrity - lost } };
  else Object.assign(target, removeCondition(target, id));
  logs.push(`${action.label} disrupts ${target.name}'s chakra defense for ${lost} integrity.`);
}

export function canonicalTaijutsuHit({ state, actor, target, action, setup, damage, logs, random = Math.random }) {
  if (damage > 0 && ['sweeping-kick', 'leg-reap'].includes(action.id)) actor.lastLowTaijutsu = { targetId: target.id, turn: turn(actor) };
  if (action.retreatAfterHit && action.settings?.retreatAfterHit === true) retreat(state, actor, logs, random);
  if (action.canonicalTaijutsu === 'driving-shoulder') push(state, target, 10, logs, random);
  if (damage <= 0 || target.hp <= 0) return;
  if (setup?.delay) delay(state, target, setup.delay, logs);
  switch (action.canonicalTaijutsu) {
    case 'whirlwind-kick':
      if (random() * 100 < grappleChance(actor, target, action)) push(state, target, 10, logs, random);
      break;
    case 'chakra-driven-palm':
      delay(state, target, 10, logs);
      break;
    case 'spinning-heel':
      if (random() * 100 < staggerChance(actor, target)) delay(state, target, 10, logs);
      break;
    case 'shoulder-throw':
      if (random() * 100 < grappleChance(actor, target, action)) {
        push(state, target, 0, logs, random);
        if (random() < .65) trip(target, logs);
      }
      break;
    case 'leg-reap':
      if (random() * 100 < grappleChance(actor, target, action) && trip(target, logs)) delay(state, target, 5, logs);
      break;
  }
}

export function canonicalTaijutsuMiss({ actor, action, logs }) {
  if (action.canonicalTaijutsu !== 'spinning-heel') return;
  const record = actor.sourceStudent?.development || actor.jonin || actor;
  const uses = Number(record.techniqueUsage?.[action.label] || 0);
  const vulnerability = uses >= 12 ? .1 : .15;
  Object.assign(actor, applyCondition(actor, 'defense-down', 'physical', { turns: 1, power: vulnerability }));
  logs.push(`${actor.name} is exposed after the committed kick.`);
}

function clinchChance(state, actor, id) {
  const hold = actor.conditions[id];
  const source = state.combatants.find(candidate => candidate.id === hold.casterId);
  const resistance = Number(hold.strength ?? (source ? leverage(source) : 50));
  return boundedChance(60 + .9 * (leverage(actor) - resistance));
}

export function canonicalTaijutsuAvailability(actor, action) {
  return action.effect === 'canonical-clinch-break' && !physicalHold(actor) ? 'Requires a physical grapple or restraint.' : null;
}

export function resolveCanonicalTaijutsuEscape({ state, actor, action, logs, random = Math.random }) {
  const id = physicalHold(actor);
  if (!id) return;
  if (random() * 100 >= clinchChance(state, actor, id)) {
    logs.push(`${actor.name} uses ${action.label}, but the hold resists.`);
    return;
  }
  Object.assign(actor, removeCondition(actor, id));
  logs.push(`${actor.name} breaks free with ${action.label}.`);
  retreat(state, actor, logs, random);
}

export function canonicalTaijutsuPreview(state, actor, target, action, plan) {
  if (!action.canonicalTaijutsu) return null;
  const move = action.canonicalTaijutsu;
  const setup = canonicalTaijutsuSetup(actor, target, action);
  if (setup?.label) return setup.label;
  if (move === 'clinch-break') {
    const id = physicalHold(actor);
    if (!id) return null;
    const lifted = removeCondition(actor, id);
    const destination = retreatDestination(state, lifted);
    return `${clinchChance(state, actor, id)}% escape · ${destination ? `retreat to ${destination} for zero recovery` : 'no open retreat'}`;
  }
  if (move === 'whirlwind-kick' || move === 'shoulder-throw' || move === 'driving-shoulder') {
    const destination = !sealingAnchorReady(target) && pushDestination(state, target);
    const chance = move === 'driving-shoulder' ? 100 : grappleChance(actor, target, action);
    return `${chance}% Push after hit · ${destination ? `to ${destination}` : move === 'shoulder-throw' ? 'blocked' : 'Delay 10 if blocked'}${move === 'shoulder-throw' ? ' · 65% Off-Balance after a successful grapple' : ''}`;
  }
  if (move === 'leg-reap') return `${grappleChance(actor, target, action)}% Trip on damage · Off-Balance and Delay 5`;
  if (move === 'spinning-heel') return `${staggerChance(actor, target)}% Delay 10 on damage · a miss makes you vulnerable`;
  if (move === 'chakra-driven-palm') return chakraDefense(target) ? 'Chakra defense can be disrupted after delivery · Delay 10 on positive HP damage' : 'Guard pressure · Delay 10 on positive HP damage';
  if (move === 'rush-combo') return `3 strikes · one damage budget · −${balanceSetup(target) ? 2 : 7} Accuracy per successive strike`;
  if (move === 'retreating-kick') {
    const from = plan?.destinationBand || formationBandOf(actor);
    const projected = { ...actor, formationBand: from, formationShiftBandsThisTurn: Number(actor.formationShiftBandsThisTurn || 0) + Number(plan?.bandsMoved || 0) };
    const destination = retreatDestination(state, projected);
    return destination ? `Retreat option after a hit · ${from} → ${destination} · no Formation Shift recovery` : 'No legal retreat after advancing';
  }
  return null;
}
