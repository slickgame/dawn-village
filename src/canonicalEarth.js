import { applyCondition, removeCondition } from './combatConditions.js';
import { FORMATION_BANDS, formationBandOf } from './formation.js';
import { illusionStat } from './illusionStats.js';
import { sealE, suppressedOutput } from './sealing.js';
import { sensoryVisibleTo } from './sensory.js';

const base = {
  category: 'Ninjutsu', type: 'Earth Release', branch: 'Earth', tab: 'Ninjutsu',
  menu: 'Fight', element: 'Earth', rank: 'C', tp: 2, handSigns: 0,
  targetType: 'self', formula: 'support', pose: 'ninjutsu', basePower: 0,
  accuracyBase: 100, combatUsable: true, runtimeReady: true, requiredEquipment: [],
  canonicalEarth: true, tags: ['Ninjutsu', 'Earth Release'],
};

const restraint = {
  ...base, targetType: 'enemy', formula: 'ninjutsu', cost: 10, cooldown: 1,
  accuracyBase: 75, effect: 'earth-restraint', tags: [...base.tags, 'Grounded'],
};

export const CANONICAL_EARTH = [
  {
    ...base, id: 'stone-rampart', sourceId: 'NIN-301', label: 'Stone Rampart',
    cost: 14, cooldown: 2, effect: 'band-wall', wallIntegrity: 34,
    wallProfile: 'stone-rampart', minimumDiscipline: 35, earthRecovery: 10,
    targetLabel: 'Own or adjacent friendly band',
    prerequisiteText: 'Earth affinity · Ninjutsu 35',
    description: 'Raise short-range stone cover for a selected allied band. It intercepts direct ranged hits from a shared integrity pool for two nominal turns. Contact attacks, area effects, and wall-bypassing techniques can go around it.',
  },
  {
    ...restraint, id: 'ground-snare', sourceId: 'NIN-302', label: 'Ground Snare',
    earthRestraint: 'snare', requires: 'stone-rampart', minimumCreatorPerception: 70,
    targetLabel: 'One grounded enemy',
    prerequisiteText: 'Earth affinity · Stone Rampart · Perception 70',
    description: 'Contest one grounded enemy using Control and Perception. On success, pin their feet for one target turn. This blocks voluntary movement without damage or loss of their turn.',
  },
  {
    ...base, id: 'stone-shot', sourceId: 'NIN-310', label: 'Stone Shot', rank: 'D', tp: 1,
    targetType: 'enemy', formula: 'ninjutsu', cost: 6, cooldown: 0,
    basePower: 16, accuracyBase: 78, tags: [...base.tags, 'Ranged'],
    targetLabel: 'One enemy',
    prerequisiteText: 'Earth affinity',
    description: 'Compress nearby earth or stone and launch a ranged Earth projectile at one enemy.',
  },
  {
    ...restraint, id: 'mud-bind', sourceId: 'NIN-312', label: 'Mud Bind',
    earthRestraint: 'mud', area: true, bandTargets: true, maxTargets: 3,
    requiresAny: ['stone-shot', 'stone-spear'], targetLabel: 'One to three grounded enemies in one band',
    prerequisiteText: 'Earth affinity · Stone Shot or Stone Spear',
    description: 'Soften the ground around up to three selected enemies in one band. A successful restraint contest slows them for two target turns; a strong success also prevents voluntary movement for one turn. Wet footing helps. Rigid or absent ground prevents use.',
  },
  {
    ...base, id: 'stone-armor', sourceId: 'NIN-313', label: 'Stone Armor',
    cost: 10, cooldown: 2, effect: 'stone-armor',
    requiresAny: ['earth-wall', 'chakra-guard'], targetLabel: 'Self',
    prerequisiteText: 'Earth affinity · Earth Wall or Chakra Guard',
    description: 'Wear a stone shell for two target turns. It reduces physical damage but lowers Agility and adds five recovery per band of movement. Landed physical strikes chip the shell. Piercing halves its reduction, and Lightning chips it at double strength.',
  },
  {
    ...base, id: 'anchored-ground', sourceId: 'NIN-315', label: 'Anchored Ground',
    cost: 10, cooldown: 3, effect: 'anchored-ground',
    requiresAny: ['earth-wall', 'mud-bind'], targetLabel: 'Current grounded allies in one band',
    prerequisiteText: 'Earth affinity · Earth Wall or Mud Bind',
    description: 'Anchor current grounded allies in a selected band. Each ignores the first legal hostile Push, Pull, or forced shift while protected. Lasts two target turns or until spent. Voluntary movement stays available.',
  },
];

const grounded = actor => actor && !actor.airborne && actor.grounded !== false;

export function earthTechniqueReason(state, actor, action) {
  if (!action?.canonicalEarth || !actor) return null;
  const environment = state?.environment;
  if (action.id === 'stone-shot') {
    return environment?.groundAvailable === false && environment?.stoneAvailable !== true
      ? 'Requires accessible earth or stone.'
      : null;
  }
  if (!grounded(actor) || environment?.groundAvailable === false) return `${action.label} requires connected suitable ground.`;
  if (action.earthRestraint === 'mud' && environment?.mudAvailable === false) return 'Mud Bind requires ground that can soften.';
  return null;
}

export function earthControlTarget(actor, target) {
  return !!target && grounded(target) && target.hp > 0 && target.side !== actor.side && sensoryVisibleTo(actor, target);
}

export function earthRestraintPlan(actor, target, action) {
  if (!action.earthRestraint || !earthControlTarget(actor, target)) return null;
  if (target.controlImmune || target.physicalControlImmune) return {chance: 0, rootChance: 0};
  const mud = action.earthRestraint === 'mud';
  const control = illusionStat(actor, 'Control'), perception = illusionStat(actor, 'Perception');
  const offense = mud ? .5 * control + .25 * perception + .25 * Number(actor.stats?.Chakra ?? 50) : .6 * control + .4 * perception;
  const resistance = .45 * Number(target.stats?.Agility ?? 50) + .3 * Number(target.stats?.Strength ?? 50) + .25 * illusionStat(target, 'Resolve');
  const wet = mud && Number(target.conditions?.wet?.remaining || 0) > 0 ? 8 : 0;
  const chance = Math.round(Math.max(10, Math.min(95, action.accuracyBase + .35 * (offense - resistance) + wet)));
  return {
    chance: !mud && target.bindImmune ? 0 : chance,
    rootChance: target.bindImmune ? 0 : Math.max(0, chance - (mud ? 20 : 0)),
  };
}

export function applyEarthRestraint(actor, target, action, logs, random = Math.random) {
  const plan = earthRestraintPlan(actor, target, action);
  if (!plan) return;
  const roll = random() * 100;
  if (roll >= plan.chance) {
    logs.push(`${target.name} resists ${action.label}.`);
    return;
  }
  const effects = [];
  if (action.earthRestraint === 'mud') {
    Object.assign(target, applyCondition(target, 'slow', 'physical', { turns: 2, power: .2 }));
    if (target.conditions?.slow?.remaining) effects.push('Slow');
  }
  if (roll < plan.rootChance && !target.conditions?.bind?.remaining) {
    Object.assign(target, applyCondition(target, 'bind', 'physical', { turns: 1, sourceTag: action.id, voluntaryOnly: true }));
    effects.push('Bind');
  }
  logs.push(effects.length ? `${actor.name} uses ${action.label}: ${target.name} receives ${effects.join(' and ')}.`
    : `${target.name} prevents additional restraint from ${action.label}.`);
}

export const anchorGroundBand = (actor, action) => action?.committedEarthBand ??
  (FORMATION_BANDS.includes(actor?.earthAnchorBandChoice) ? actor.earthAnchorBandChoice : formationBandOf(actor));

export function anchoredGroundRecipients(state, actor, band) {
  if (!FORMATION_BANDS.includes(band)) return [];
  return (state?.combatants || []).filter(target => target.hp > 0 && grounded(target) &&
    target.side === actor.side && formationBandOf(target) === band);
}

export function applyAnchoredGround(state, actor, action, logs) {
  const band = anchorGroundBand(actor, action);
  const recipients = anchoredGroundRecipients(state, actor, band);
  for (const recipient of recipients) {
    const previous = recipient.conditions?.['sealing-anchor'];
    if (previous?.source === 'sealing' && previous.remaining >= 2) continue;
    Object.assign(recipient, applyCondition(recipient, 'sealing-anchor', 'earth', { turns: 2, casterId: actor.id, sourceAction: action.id }));
  }
  logs.push(`${actor.name} uses Anchored Ground in ${band}: ${recipients.map(target => target.name).join(', ')}.`);
}

export function stoneArmorProfile(actor) {
  const stats = actor.stats || {};
  const power = .4 * sealE(stats.Vitality) + .25 * sealE(illusionStat(actor, 'Resolve')) + .35 * sealE(illusionStat(actor, 'Control'));
  return {
    power: Math.round(Math.max(.15, Math.min(.3, .18 + (power - 50) * .004)) * suppressedOutput(actor) * 100) / 100,
    integrity: Math.max(1, Math.round((20 + power * .2) * suppressedOutput(actor))),
    agilityPenalty: 12, movementRecovery: 5, turns: 2,
  };
}

const stoneArmor = actor => actor?.conditions?.['stone-armor']?.remaining > 0 ? actor.conditions['stone-armor'] : null;
const piercing = action => action?.id === 'piercing-chakra-slash' || action?.tags?.some(tag => tag === 'Piercing' || tag === 'Pierce');
const physical = action => ['taijutsu', 'weapon'].includes(action?.formula);
const direct = action => action?.basePower > 0 && !action.zone && !action.damageOverTime && !action.environmental;

export const stoneArmorAgility = actor => Number(stoneArmor(actor)?.agilityPenalty || 0);
export const stoneArmorReduction = (actor, action) => direct(action) && physical(action)
  ? Number(stoneArmor(actor)?.power || 0) * (piercing(action) ? .5 : 1) : 0;

export function wearStoneArmor(actor, action, damage) {
  const armor = stoneArmor(actor), reinforcingStrike = action?.element === 'Lightning' || piercing(action);
  if (!armor || damage <= 0 || !direct(action) || (!physical(action) && !reinforcingStrike)) return actor;
  const integrity = Math.max(0, armor.integrity - Math.ceil(damage * (reinforcingStrike ? 2 : 1)));
  return integrity ? { ...actor, conditions: {...actor.conditions, 'stone-armor': {...armor, integrity} } }
    : removeCondition(actor, 'stone-armor');
}

export function endStoneArmor(state, actorId) {
  const actor = state.combatants.find(member => member.id === actorId);
  if (state.winner || !stoneArmor(actor) || actor.side !== 'ally' || actor.hp <= 0 || actor.casting ||
      state.order?.[state.turnIndex] !== actorId) return state;
  return { ...state, combatants: state.combatants.map(member => member.id === actorId
    ? removeCondition(member, 'stone-armor') : member) };
}
