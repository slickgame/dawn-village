import { effectiveValue } from './medicalMath.js';
import { illusionStat } from './illusionStats.js';
import { reedIsletShallows } from './fireEnvironment.js';

const base = {
  category: 'Ninjutsu', type: 'Lightning Release', element: 'Lightning',
  branch: 'Lightning', tab: 'Ninjutsu', menu: 'Fight', pose: 'ninjutsu',
  combatUsable: true, requiredEquipment: [], handSigns: 0,
  targetType: 'self', formula: 'support', accuracyBase: 100, basePower: 0,
};
const tags = ['Ninjutsu', 'Lightning Release'];
export const SPARK_NEEDLE_PRECISION = {
  ...base, id: 'spark-needle-precision', sourceId: 'NIN-510', sourceName: 'Lightning Release: Spark Needle',
  label: 'Spark Needle: Precision', rank: 'D', tp: 1, cost: 7, cooldown: 0,
  targetType: 'enemy', targetLabel: 'One visible enemy', formula: 'ninjutsu',
  basePower: 12, accuracyBase: 88, fastRecovery: 8, sparkPrecision: true, riderInterruptPower: -10,
  debuff: { label: 'Slow', baseChance: 25, options: { power: .1, turns: 2, sourceTag: 'numb' } },
  positiveDamageRider: true, tags: [...tags, 'Ranged', 'Precision', 'Disruption'],
  prerequisiteText: 'Lightning affinity · basic Lightning shaping',
  description: 'Fire a fast, precise discharge. A damaging hit can apply Numb (Slow I) and delay the next turn slightly. Against a pending cast, it also attempts one Light Interrupt. Wet boosts damage, and conductive targets are more vulnerable to Numb.',
};
export const LIGHTNING_STEP = {
  ...base, id: 'lightning-step', sourceId: 'NIN-511', label: 'Lightning Step',
  rank: 'C', tp: 2, cost: 8, cooldown: 1, fastRecovery: 15, effect: 'lightning-step', pose: 'dodge',
  minimumCreatorControl: 80, minimumCreatorVitality: 65,
  requiresAny: [SPARK_NEEDLE_PRECISION.id, 'spark-needle', 'static-touch'],
  targetLabel: 'A legal formation band within two shifts', tags: [...tags, 'Mobility'],
  prerequisiteText: 'Lightning affinity · Control 80 · Vitality 65 · Spark Needle or Static Touch',
  description: 'Cross up to two formation bands with no ordinary Formation Shift recovery. A strain check follows the move. Failure applies Slow I and Accuracy Down I for one turn. Control, Vitality, and proficiency reduce risk; repeated use and longer steps raise it.',
};
export const STATIC_FIELD = {
  ...base, id: 'static-field', sourceId: 'NIN-512', label: 'Static Field',
  rank: 'C', tp: 2, cost: 12, cooldown: 2, basePower: 8, effect: 'static-field',
  requiresAny: [SPARK_NEEDLE_PRECISION.id, 'spark-needle', 'static-touch', 'static-pulse'],
  targetLabel: 'Selected formation band · both sides', tags: [...tags, 'Terrain'],
  prerequisiteText: 'Lightning affinity · Spark Needle, Static Touch, or Static Pulse',
  description: 'Electrify one formation band for two nominal caster turns. Grounded units on both sides are exposed on placement, entry or turn start, at most once per recipient turn. A damaging pulse lowers accuracy and can cause Numb. Wet and authored conductive ground or metal strengthen it.',
};
export const CANONICAL_LIGHTNING = [SPARK_NEEDLE_PRECISION, LIGHTNING_STEP, STATIC_FIELD];

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const stat = (actor, name) => effectiveValue(illusionStat(actor, name));
const proficiency = actor => effectiveValue(actor?.disciplines?.Ninjutsu ?? 50);
const output = (actor, power, offense) => power * (1 + offense / 100) * (1 + .004 * proficiency(actor));
export const sparkDamage = (actor, action) => output(actor, action.basePower,
  .5 * stat(actor, 'Control') + .3 * stat(actor, 'Chakra') + .2 * stat(actor, 'Perception'));
export const sparkAccuracyModifier = (actor, target) => .15 * (
  .3 * stat(actor, 'Control') + .4 * stat(actor, 'Perception') + .3 * proficiency(actor) - stat(target, 'Agility'));
export const staticFieldPower = (actor, power) => output(actor, power,
  .6 * stat(actor, 'Control') + .4 * stat(actor, 'Chakra'));

const percentStat = (actor, name) => clamp(illusionStat(actor, name), 1, 100);
export const lightningPrecision = actor => .5 * percentStat(actor, 'Control') +
  .3 * percentStat(actor, 'Chakra') + .2 * percentStat(actor, 'Perception');
export const isWetForLightning = target => Number(target?.conditions?.wet?.remaining || 0) > 0;
export function conductiveBand(state, band) {
  const environment = state?.environment;
  return [environment?.conductiveBands, environment?.waterBands].some(bands => Array.isArray(bands) && bands.includes(band));
}
export function lightningConductive(state, target, band = target?.formationBand || 'Front') {
  return isWetForLightning(target) || target?.conductive === true || target?.metallic === true || reedIsletShallows(state, target) || conductiveBand(state, band);
}
export function lightningNumbChance(precision, target, conductive, base = 25) {
  if (!target || target.controlImmune || target.lightningNumbImmune) return 0;
  const resistance = .55 * percentStat(target, 'Vitality') + .45 * percentStat(target, 'Resolve');
  return Math.round(clamp(base + .3 * (precision - resistance) + (conductive ? 12 : 0), 10, 65));
}

export function lightningStepRisk(actor, action, bands) {
  const turn = Number(actor.conditionTurn || 0);
  const previous = actor.lightningStepStrain;
  const repeats = previous && turn >= previous.turn && turn - previous.turn <= 3
    ? clamp(Number(previous.stacks) || 0, 0, 3) : 0;
  const mastery = clamp(Number(action.proficiency?.score ?? actor.disciplines?.Ninjutsu ?? 50), 0, 100);
  const safety = .55 * percentStat(actor, 'Control') + .25 * percentStat(actor, 'Vitality') + .2 * mastery;
  const baseChance = Math.round(49 - .55 * safety + 4 * (bands - 1));
  const chance = clamp(baseChance + 8 * repeats, 5, 65);
  return { chance, tier: chance <= 15 ? 'Low' : chance <= 30 ? 'Moderate' : 'High', receipt: { turn, stacks: Math.min(3, repeats + 1) } };
}
