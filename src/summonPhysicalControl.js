import {shedBonus} from './snakeAdvanced.js';
import {sealingAnchorReady} from './sealing.js';
// v82 numerical profile approved by the user; v83 production integration.
// This is summon-specific. Ordinary hit/damage and sealing rules are unchanged.
import { C_RANK_CONTROL_RULES } from './summonControl.js';
import { previewAuthoredSummonControl, resolveAuthoredSummonControl, isHostileSummonControl } from './summonHostileCommands.js';
import { recordSummonPresentation } from './summonPresentationEvents.js';
import { disguisePenalty } from './transformation.js';

export const PHYSICAL_CONTROL_PROFILE = 'physical-pull-bind-v82';
const sizes = Object.freeze({ Small: 0, Medium: 1, Large: 2, Giant: 3 });
const active = value => Number(value?.remaining || 0) > 0;
const clamp = (lo, hi, value) => Math.max(lo, Math.min(hi, value));
function finite(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${label} must be finite.`);
  return value;
}
export function controlEffectiveValue(raw) {
  const a = clamp(0, 100, finite(raw, 'Raw attribute/proficiency'));
  return Math.min(a, 60) + 0.5 * Math.min(Math.max(a - 60, 0), 20) + 0.25 * Math.min(Math.max(a - 80, 0), 20);
}
export function physicalControlSize(actor) {
  const explicit = actor?.summonSize ?? actor?.size;
  if (explicit != null) {
    if (!Object.hasOwn(sizes, explicit)) throw new RangeError('Unknown physical-control size.');
    return explicit;
  }
  // These are the existing ordinary human actor factories. Nonhuman actors
  // need authored size; do not infer size from HP, names, rank or artwork.
  const human = ['jonin', 'genin'].includes(actor?.kind) || actor?.kind === 'enemy' &&
    (!actor.aiType || ['herb-claimant', 'supply-scout', 'supply-bruiser'].includes(actor.aiType));
  if (human && !actor.nonHuman && !actor.species && !actor.creatureType) return 'Medium';
  throw new RangeError('A nonhuman recipient requires an authored size.');
}
export function physicalControlContest({ actor, target, rule, baseApplication, disguiseAccuracyPenalty = 0 }) {
  if (!rule || !isHostileSummonControl(Object.keys(C_RANK_CONTROL_RULES).find(id => C_RANK_CONTROL_RULES[id] === rule) || rule.id)) {
    // The bridge supplies a disposable rule copy, so validate its authored
    // summon/effect pair rather than relying on object identity.
    if (!rule || !['SUM-002', 'SUM-008','SUM-010'].includes(rule.summonId) || !['pull', 'bind'].includes(rule.effect)) throw new RangeError('Unknown control rule.');
  }
  const strength = controlEffectiveValue(actor?.stats?.Strength);
  const agility = controlEffectiveValue(actor?.stats?.Agility);
  const taijutsu = controlEffectiveValue(actor?.disciplines?.Taijutsu);
  const pressure = 0.50 * strength + 0.20 * agility + 0.30 * taijutsu;
  const resistance = 0.60 * controlEffectiveValue(target?.stats?.Strength) + 0.40 * controlEffectiveValue(target?.stats?.Agility);
  const namedResistance = (rule.effect==='bind'?shedBonus(target,{id:rule.id||'coil',effect:'summon-control'}):0)+finite((rule.effect === 'pull' ? target.forcedMovementResistance : target.bindResistance) ?? 0, 'Named resistance');
  if (namedResistance < 0) throw new RangeError('Resistance bonuses cannot be negative.');
  const attackerSize = physicalControlSize(actor), targetSize = physicalControlSize(target);
  const sizeAdjustment = clamp(-20, 20, 10 * (sizes[attackerSize] - sizes[targetSize]));
  const modifier = finite(actor.physicalControlApplicationModifier ?? 0, 'Explicit control modifier');
  const disguise = finite(disguiseAccuracyPenalty, 'Disguise penalty');
  const base = finite(baseApplication, 'Base application');
  const immune = target.physicalControlImmune === true || target[rule.effect === 'bind' ? 'bindImmune' : 'pullApplicationImmune'] === true;
  const applicationChance = immune ? 0 : clamp(10, 95, base + 0.25 * (pressure - resistance - namedResistance) + sizeAdjustment + modifier - disguise - (rule.effect==='pull'&&target.summonPassives?.includes('adhesive-body')?20:0));
  return { applicationChance, bindStrength: 0.70 * strength + 0.30 * taijutsu,
    pressure, resistance, namedResistance, attackerSize, targetSize, sizeAdjustment, modifier, disguisePenalty: disguise, immune };
}
export function routePhysicalProtect({ state, actor, target, rule }) {
  const protection = target.conditions?.protect;
  const original = { targetId: target.id, consumeProtectFromIds: [] };
  if (!active(protection)) return original;
  // Existing damage-reduction cover is not represented as Protect and is not
  // consumed here. A real Protect must declare eligibility for direct control.
  if (protection.damageOnly === true || protection.interceptsControl === false || protection.projectileOnly === true) return original;
  if (protection.contactOnly === true && rule.range !== 'Contact') return original;
  if (protection.interceptsControl !== true) throw new RangeError('Protect needs explicit control eligibility.');
  const protector = state.combatants.find(a => a.id === protection.protectorId);
  const disabled = !protector || protector.id === target.id || protector.side !== target.side || protector.hp <= 0 ||
    protector.targetable === false || protector.hidden === true || active(protector.conditions?.hidden) ||
    protector.casting || protector.actionLocked || ['sleep', 'freeze', 'stun'].some(id => active(protector.conditions?.[id]));
  if (disabled) return original;
  if (protection.sameBand === true && (protector.formationBand || 'Front') !== (target.formationBand || 'Front')) return original;
  // The v81 bridge separately verifies legal Contact/formation access to the
  // recipient and never recursively routes the protector's own Protect.
  return { targetId: protector.id, consumeProtectFromIds: [target.id] };
}
export function physicalDeliveryBlocked({ target }) {
  const barriers = [];
  if (Number(target.barrier?.integrity || 0) > 0) barriers.push(target.barrier);
  if (active(target.conditions?.barrier)) barriers.push(target.conditions.barrier);
  if (Number(target.barrierIntegrity || 0) > 0) barriers.push({ blocksPhysicalControl: target.barrierBlocksPhysicalControl, damageOnly: target.barrierDamageOnly });
  let blocked = false;
  for (const barrier of barriers) {
    if (barrier.damageOnly === true || barrier.blocksPhysicalControl === false) continue;
    if (barrier.blocksPhysicalControl === true) blocked = true;
    else throw new RangeError('Barrier needs explicit physical-control delivery eligibility.');
  }
  return blocked;
}
const adapters = Object.freeze({ profileId: PHYSICAL_CONTROL_PROFILE, resolveContest: physicalControlContest,
  routeInterception: routePhysicalProtect, blocksDelivery: physicalDeliveryBlocked });
export const isPhysicalSummonControl = (actor, id) => actor?.kind === 'summon' &&
  isHostileSummonControl(id) && C_RANK_CONTROL_RULES[id].summonId === actor.summonId;
const rejected = error => ({ legal: false, reason: error.message });
export function previewPhysicalSummonControl(state, actorId, actionId, targetId) {
  try {
    const p = previewAuthoredSummonControl(state, actorId, actionId, targetId, adapters);
    if (!p.legal) return p;
    const actor = state.combatants.find(a => a.id === actorId), target = p.target, rule = C_RANK_CONTROL_RULES[actionId];
    const breakdown = physicalControlContest({ actor, target, rule, baseApplication: p.baseApplication,
      disguiseAccuracyPenalty: disguisePenalty(actor, target, p.action) });
    const retainsStrongerBind = rule.effect === 'bind' && active(target.conditions?.bind) &&
      Number.isFinite(target.conditions.bind.strength) && target.conditions.bind.strength > breakdown.bindStrength;
    const deliveryChance = p.deliveryBlocked ? 0 : 100 - cloneDiversionChance(target, actor);
    const overallApplicationChance = breakdown.applicationChance * deliveryChance / 100;
    let outcome = p.supportLabel;
    if (rule.effect === 'pull') {
      const bands = ['Front', 'Mid', 'Back'], from = target.formationBand || 'Front', to = bands[bands.indexOf(from) - 1];
      const blocked = !to || target.forcedMovementImmune || target.forcedFormationMovementBlocked || active(target.conditions?.anchored) || sealingAnchorReady(target) ||
        (state.formationBlockedBoundaries || []).some(b => b.blocked !== false && b.side === target.side &&
          (b.from === from && b.to === to || b.to === from && b.from === to));
      outcome = blocked ? 'On application: Delay 10; no formation shift' : `On application: ${from} → ${to}`;
    } else outcome = retainsStrongerBind ? 'Existing stronger Bind retained' : `Bind · 1 target turn · strength ${breakdown.bindStrength.toFixed(1)} · movement only`;
    if (p.deliveryBlocked) outcome = 'Delivery blocked; attempt still spends its action and Chakra';
    if (breakdown.immune) outcome = 'Explicit control immunity; no application';
    return { ...p, action: { ...p.action, category: 'Tactics', type: 'Tactics', description: outcome },
      hitChance: overallApplicationChance, chanceLabel: 'Application', applicationChance: breakdown.applicationChance,
      overallApplicationChance, deliveryChance, controlBreakdown: breakdown, bindStrength: breakdown.bindStrength, retainsStrongerBind,
      supportLabel: outcome,
      interactionLabel: `${target.name}: ${breakdown.applicationChance.toFixed(1)}% application after delivery${target.cloneDecoy ? `; ${overallApplicationChance.toFixed(1)}% including Clone diversion` : ''}. ${p.resolvedTargetId !== targetId ? 'Redirected recipient uses their own resistance. ' : ''}One action; no HP damage. Guard and damage-triggered Substitution are not consumed.` };
  } catch (error) {
    if (error instanceof RangeError || error instanceof TypeError) return rejected(error);
    throw error;
  }
}
export function resolvePhysicalSummonControl(state, actorId, actionId, targetId) {
  const p = previewPhysicalSummonControl(state, actorId, actionId, targetId);
  if (!p.legal) return { ok: false, state, reason: p.reason };
  const result = resolveAuthoredSummonControl(state, actorId, actionId, targetId, adapters);
  if (!result.ok) return result;
  result.state.lastSummonControl = { ...result.state.lastSummonControl,
    bindStrength: p.bindStrength, retainsStrongerBind: p.retainsStrongerBind, controlBreakdown: p.controlBreakdown };
  if (p.retainsStrongerBind && result.applicationSucceeded) result.state.log = [...result.state.log, `${p.target.name}'s stronger existing Bind is retained.`].slice(-18);
  result.state = recordSummonPresentation(result.state);
  return result;
}


import {cloneDiversionChance} from './academyDefenses.js';
