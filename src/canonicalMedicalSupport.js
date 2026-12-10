import { formationBandOf } from './formation.js';
import { clinicalBleed } from './medicalSupport.js';
import { effectiveValue, medicalScore } from './medicalMath.js';
import { chakraOutput } from './sealing.js';

const common = {
  category: 'Medical', type: 'Medical', menu: 'Fight', tab: 'Medical',
  targetType: 'ally', targetLabel: 'Same-band ally / self', formula: 'support',
  pose: 'ninjutsu', handSigns: 0, accuracyBase: 100, basePower: 0, combatUsable: true,
  medicalTouch: true, requiredEquipment: [], tags: ['Medical'],
};

export const CANONICAL_MEDICAL_SUPPORT = [
  {
    ...common, id: 'field-stabilization', sourceId: 'MED-001', label: 'Field Stabilization',
    targetLabel: 'Another same-band ally with active Bleed',
    branch: 'Healing', rank: 'D', tp: 1, cost: 5, cooldown: 1,
    effect: 'medical-field-stabilize', clinicalTreatment: 'stabilize',
    medicalControlAccess: 85, prerequisiteText: 'Medical Arts, or Hospital First-Aid and Control 85',
    description: 'Temporarily suppress or reduce active bleeding. Medical Control and wound severity determine the result. Restores no HP.',
  },
  {
    ...common, id: 'wound-closure', sourceId: 'MED-011', label: 'Wound Closure',
    branch: 'Healing', rank: 'D', tp: 1, cost: 5, cooldown: 1, basePower: 12,
    effect: 'medical-wound-closure', clinicalTreatment: 'closure',
    minimumMedical: 50, requires: 'chakra-diagnostic',
    prerequisiteText: 'Medical Arts 50 and Chakra Diagnostic',
    description: 'Restore a small amount of HP and close minor Bleed. Each patient can recover up to 24 HP per encounter from this technique. Severe wounds require other treatment.',
  },
  {
    ...common, id: 'hemorrhage-control', sourceId: 'MED-012', label: 'Hemorrhage Control',
    branch: 'Combat Medicine', rank: 'C', tp: 2, cost: 8, cooldown: 2, fastRecovery: 10,
    effect: 'medical-hemorrhage-control', clinicalTreatment: 'hemorrhage',
    minimumMedical: 65, requires: 'wound-closure',
    prerequisiteText: 'Medical Arts 65 and Wound Closure',
    description: 'Suppress or reduce severe active Bleed for a limited window. The underlying wound remains and can resume. Restores no HP.',
  },
  {
    ...common, id: 'combat-pain-suppression', sourceId: 'MED-014', sourceName: 'Pain Suppression',
    label: 'Pain Suppression (Combat Medicine)', branch: 'Combat Medicine', rank: 'C', tp: 2,
    cost: 6, cooldown: 3, fastRecovery: 10,
    effect: 'medical-injury-pain', clinicalTreatment: 'pain',
    minimumMedical: 60, requires: 'chakra-diagnostic',
    prerequisiteText: 'Medical Arts 60 and Chakra Diagnostic',
    description: 'Mask only pain-derived penalties for a limited window. Bleeding, mobility restrictions, and underlying injuries persist.',
  },
];

export const CLINICAL_CLOSURE_LIMIT = 24;
const PAIN_PENALTIES = [
  ['accuracy-down', 'Accuracy Down', 15],
  ['damage-down', 'Damage Down', .15],
];

function treatmentStrength(actor, kind) {
  const value = stat => effectiveValue(actor.stats?.[stat]);
  const medical = effectiveValue(medicalScore(actor));
  const control = value('Control');
  if (kind === 'stabilize') return .65 * control + .35 * medical;
  if (kind === 'pain') return .35 * control + .1 * value('Perception') + .1 * value('Resolve') + .45 * medical;
  return .35 * control + .1 * value('Chakra') + .1 * value('Perception') + .45 * medical;
}

function painRead(target, bleed) {
  const outcomes = PAIN_PENALTIES.flatMap(([id, label, fallback]) => {
    const condition = target.conditions?.[id];
    return condition?.source === 'injury' && condition.painDerived === true && condition.remaining > 0 &&
      Number(condition.power ?? fallback) > 0 ? [label] : [];
  });
  if (bleed?.loss > 0 && bleed.severity === 'severe') outcomes.push('wound pain');
  return outcomes;
}

export function clinicalTreatmentPlan(actor, target, action) {
  const kind = action?.clinicalTreatment;
  if (!kind || !actor || !target || actor.hp <= 0 || target.hp <= 0 || target.kind === 'puppet' ||
      actor.side !== target.side || formationBandOf(actor) !== formationBandOf(target)) return null;
  const bleed = clinicalBleed(target);
  const strength = treatmentStrength(actor, kind);
  const output = chakraOutput(actor, action, strength);
  if (kind === 'closure') {
    if (bleed?.severity === 'severe') return null;
    const total = Math.max(0, Number(target.woundClosureHealed) || 0);
    const cap = Math.max(0, CLINICAL_CLOSURE_LIMIT - total);
    const poisonFactor = target.conditions?.poison?.remaining > 0 ? .75 : 1;
    const selfFactor = actor.id === target.id ? .8 : 1;
    const raw = chakraOutput(actor, action, action.basePower * (1 + strength / 100));
    const healing = Math.min(cap, target.maxHp - target.hp, Math.floor(raw * selfFactor * poisonFactor));
    if (!bleed && healing <= 0) return null;
    return {
      kind, healing, closeBleed: !!bleed, cap, priority: healing + (bleed?.treatedLoss || 0) * 2,
      label: `${healing} HP${bleed ? ' · close minor Bleed' : ''}`,
      detail: `${cap} HP left in this patient's Wound Closure allowance before treatment. Severe wounds are ineligible.`,
    };
  }
  if (kind === 'pain') {
    if (target.conditions?.['injury-pain-suppression']?.remaining > 0) return null;
    const effects = painRead(target, bleed);
    if (!effects.length) return null;
    const power = Math.min(.75, Math.max(.3, Math.round(output) / 100));
    const turns = output >= 70 ? 3 : 2;
    return {
      kind, power, turns, priority: 12 * power + (target.hp / target.maxHp < .5 ? 6 : 0),
      label: `Mask ${Math.round(100 * power)}% of pain for ${turns} target turns`,
      detail: `Affected: ${effects.join(', ')}. Bleeding, movement restrictions, and structural injury remain.`,
    };
  }
  if (!bleed?.loss || bleed.treated || kind === 'stabilize' && actor.id === target.id ||
      kind === 'hemorrhage' && bleed.severity !== 'severe') return null;
  if (target.bleedTreatmentUsed?.revision === bleed.revision && target.bleedTreatmentUsed[kind]) return null;
  const hemorrhage = kind === 'hemorrhage';
  const difficulty = Math.min(100, 30 + bleed.loss * 4);
  const full = output + (hemorrhage ? 12 : 0) >= difficulty;
  const lossAfter = full ? 0 : Math.floor(bleed.loss * (hemorrhage ? .35 : .6));
  const turns = (hemorrhage ? 2 : 1) + (full ? 1 : 0);
  return {
    kind, lossAfter, turns, bleedRevision: bleed.revision,
    priority: 16 + (bleed.loss - lossAfter) * turns,
    label: `Bleed ${bleed.loss} → ${lossAfter} HP per tick · ${turns} target turns`,
    detail: `No HP restoration. The ${bleed.severity} wound persists and bleeding can resume. Each technique can control the same wound once.`,
  };
}

export function chooseClinicalTreatment(state, actor, available) {
  let best = null;
  for (const action of available) {
    if (!action.clinicalTreatment) continue;
    for (const target of state.combatants) {
      const plan = clinicalTreatmentPlan(actor, target, action);
      if (plan && plan.priority > (best?.priority || 0)) best = { action, targetId: target.id, priority: plan.priority };
    }
  }
  return best;
}
