import { illusionStat } from './illusionStats.js';
import { interruptibleCast, castReadInterruptChance } from './advancedSensory.js';
import { castStability, refundInterruptedCast } from './handSignTimeline.js';
import { releaseSuppression } from './stealth.js';
import { cancelFirestorm } from './firestormReservation.js';
import { settleFirestorms } from './firestormEffects.js';
import { activeQueuedFusion, cancelQueuedFusion } from './queuedFusions.js';
import { breakWaterPrison } from './waterCombat.js';

const limit = (value, low, high) => Math.max(low, Math.min(high, value));

export function focusPreparation(state, target) {
  if (interruptibleCast(target)) return {kind:'cast', id:target.casting.actionId, stability:castStability(target,target.casting)};
  if (target?.suppressionMaintenance) return {kind:'suppression', stability:illusionStat(target,'Control')*.45+illusionStat(target,'Resolve')*.55};
  if (target?.conditions?.['water-prison-channel']?.remaining > 0) return {kind:'water-prison', stability:illusionStat(target,'Control')*.45+illusionStat(target,'Resolve')*.55};
  const fusion = activeQueuedFusion(state,target?.id);
  if (fusion) return {kind:'fusion', id:fusion.id, stability:illusionStat(target,'Control')*.45+illusionStat(target,'Resolve')*.55};
  const firestorm = state?.firestormReservations?.find(record => record.status === 'primed' &&
    (record.primerId === target?.id || record.partnerId === target?.id));
  if (firestorm) return {kind:'firestorm', id:firestorm.id, stability:illusionStat(target,'Control')*.45+illusionStat(target,'Resolve')*.55};
  return null;
}

export function focusInterruptChance(actor, target, preparation, exposure = 0) {
  const strength = .45*illusionStat(actor,'Control') + .25*illusionStat(actor,'Resolve') +
    .3*Number(actor.disciplines?.Genjutsu ?? 50);
  return castReadInterruptChance(Math.round(limit(50 + 15 + .65*(strength-preparation.stability) - exposure, 10, 90)),actor,target);
}

export function settleFocusInterrupt(state, targetId, preparation) {
  if (preparation.kind === 'cast') return refundInterruptedCast(state, targetId);
  if (preparation.kind === 'suppression') return releaseSuppression(state, targetId);
  if (preparation.kind === 'water-prison') return breakWaterPrison(state, targetId);
  if (preparation.kind === 'fusion') return cancelQueuedFusion(state, preparation.id, 'interrupted', 'shattered-focus');
  if (preparation.kind === 'firestorm') return settleFirestorms(cancelFirestorm(state, preparation.id, 'interrupted').state);
  return state;
}
