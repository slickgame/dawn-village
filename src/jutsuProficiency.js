import { techniqueByLabel } from './techniques.js';

export const JUTSU_PROFICIENCY_TIERS = [
  { id: 'unfamiliar', label: 'Unfamiliar', min: 0, handSigns: 'Slow / deliberate' },
  { id: 'practiced', label: 'Practiced', min: 25, handSigns: 'Deliberate' },
  { id: 'proficient', label: 'Proficient', min: 45, handSigns: 'Standard' },
  { id: 'expert', label: 'Expert', min: 70, handSigns: 'Fast' },
  { id: 'mastered', label: 'Mastered', min: 90, handSigns: 'Minimal' }
];

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

export function isJutsuProficiencyEligible(action) {
  if (!action || action.menu !== 'Fight' || !action.combatUsable) return false;
  if ((action.cost || 0) <= 0) return false;
  if (['Ninjutsu', 'Genjutsu', 'Medical'].includes(action.category)) return true;
  if (action.category === 'Special' && (action.tags || []).some(tag => ['Ninjutsu', 'Genjutsu', 'Medical'].includes(tag))) return true;
  return false;
}

function usageForActor(actor, label) {
  if (!actor || !label) return 0;
  if (actor.kind === 'genin') return Number(actor.sourceStudent?.development?.techniqueUsage?.[label] || 0);
  if (actor.kind === 'jonin') return Number(actor.jonin?.techniqueUsage?.[label] || 0);
  return Number(actor.techniqueUsage?.[label] || 0);
}

function baselineForActor(actor) {
  if (actor?.kind === 'jonin') return 70;
  if (actor?.kind === 'enemy') return 45;
  return 20;
}

function growthScaleForActor(actor) {
  if (actor?.kind === 'jonin') return 3.2;
  if (actor?.kind === 'enemy') return 0;
  return 7.5;
}

export function proficiencyTier(score) {
  const value = clamp(Number(score) || 0);
  return [...JUTSU_PROFICIENCY_TIERS].reverse().find(tier => value >= tier.min) || JUTSU_PROFICIENCY_TIERS[0];
}

export function proficiencyScoreForActor(actor, actionOrLabel) {
  const label = typeof actionOrLabel === 'string' ? actionOrLabel : actionOrLabel?.label;
  const action = typeof actionOrLabel === 'string' ? techniqueByLabel(actionOrLabel) : actionOrLabel;
  if (!isJutsuProficiencyEligible(action)) return null;
  const usage = usageForActor(actor, label);
  const score = baselineForActor(actor) + Math.sqrt(Math.max(0, usage)) * growthScaleForActor(actor);
  return clamp(Math.round(score));
}

function costMultiplierFor(score) {
  if (score >= 90) return 0.9;
  if (score >= 70) return 0.93;
  if (score >= 45) return 0.97;
  return 1;
}

function accuracyModifierFor(score) {
  return Math.round(clamp((score - 50) / 8, -6, 5));
}

function spikeChanceFor(score) {
  return Math.round(clamp(22 * (1 - score / 100), 0, 22));
}

function spikeMultiplierFor(score) {
  if (score >= 90) return 1.1;
  if (score >= 70) return 1.15;
  if (score >= 45) return 1.22;
  if (score >= 25) return 1.28;
  return 1.35;
}

export function getJutsuProficiencyProfile(actor, action) {
  if (!isJutsuProficiencyEligible(action)) return null;
  const score = proficiencyScoreForActor(actor, action);
  const tier = proficiencyTier(score);
  const usage = usageForActor(actor, action.label);
  const costMultiplier = costMultiplierFor(score);
  const accuracyModifier = accuracyModifierFor(score);
  const spikeChance = spikeChanceFor(score);
  const spikeMultiplier = spikeMultiplierFor(score);
  const originalCost = action.originalCost ?? action.cost ?? 0;
  const normalCost = originalCost > 0 ? Math.max(1, Math.round(originalCost * costMultiplier)) : 0;
  const spikeCost = normalCost > 0 ? Math.max(normalCost, Math.round(normalCost * spikeMultiplier)) : 0;

  return {
    score,
    tier: tier.label,
    tierId: tier.id,
    uses: usage,
    handSigns: tier.handSigns,
    accuracyModifier,
    costMultiplier,
    normalCost,
    spikeChance,
    spikeMultiplier,
    spikeCost,
    reliabilityLabel: score >= 90 ? 'Highly stable' : score >= 70 ? 'Stable' : score >= 45 ? 'Generally reliable' : score >= 25 ? 'Inconsistent' : 'Unsteady'
  };
}

export function decorateActionWithProficiency(actor, action) {
  if (!action) return action;
  const originalCost = action.originalCost ?? action.cost ?? 0;
  const originalAccuracyBase = action.originalAccuracyBase ?? action.accuracyBase ?? 92;
  const cleanAction = {
    ...action,
    originalCost,
    originalAccuracyBase,
    proficiencySpikeApplied: false
  };
  const profile = getJutsuProficiencyProfile(actor, cleanAction);
  if (!profile) return { ...cleanAction, proficiency: null };
  return {
    ...cleanAction,
    cost: profile.normalCost,
    accuracyBase: originalAccuracyBase + profile.accuracyModifier,
    proficiency: profile
  };
}

export function decorateActorActions(actor) {
  if (!actor) return actor;
  const nextActor = { ...actor };
  nextActor.actions = (actor.actions || []).map(action => decorateActionWithProficiency(nextActor, action));
  return nextActor;
}

export function decorateCombatStateWithProficiency(state) {
  if (!state) return state;
  return {
    ...state,
    combatants: (state.combatants || []).map(actor => actor.side === 'ally' ? decorateActorActions(actor) : actor)
  };
}

export function rollJutsuCostVarianceForActor(actor) {
  if (!actor) return actor;
  const nextActor = decorateActorActions(actor);
  nextActor.actions = (nextActor.actions || []).map(action => {
    const profile = action.proficiency;
    if (!profile || profile.spikeChance <= 0 || Math.random() * 100 >= profile.spikeChance) return action;
    const spiked = Math.max(action.cost || 0, profile.spikeCost || action.cost || 0);
    const payable = nextActor.chakra > 0 ? Math.min(nextActor.chakra, spiked) : spiked;
    return {
      ...action,
      cost: payable,
      proficiencySpikeApplied: payable > (profile.normalCost || 0)
    };
  });
  return nextActor;
}

export function proficiencySummaryFromAction(action) {
  const profile = action?.proficiency;
  if (!profile) return null;
  return `${profile.tier} · ${profile.score}% · ${profile.uses} recorded use${profile.uses === 1 ? '' : 's'}`;
}
