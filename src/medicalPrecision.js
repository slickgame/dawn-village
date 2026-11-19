import {effectiveValue, medicalPotency} from './medicalMath.js';
import {clinicalBleed} from './medicalSupport.js';
import {campaignInjuries} from './campaignInjuries.js';

const base = {
  category: 'Medical', type: 'Medical', menu: 'Fight', tab: 'Medical',
  formula: 'support', pose: 'ninjutsu', accuracyBase: 100, handSigns: 0,
  combatUsable: true, requiredEquipment: [],
};

export const MYSTICAL_PALM = {
  ...base, id: 'mystical-palm-technique', sourceId: 'MED-002', label: 'Mystical Palm Technique',
  sourceElement: 'Yang', branch: 'Healing', rank: 'C', tp: 2, cost: 12, cooldown: 2,
  targetType: 'ally', targetLabel: 'Living ally or self in the same band',
  basePower: 24, effect: 'heal', medicalTouch: true, medicalScaling: true, medicalPrecisionHeal: true,
  minimumCreatorControl: 80, requires: 'field-stabilization',
  tags: ['Medical', 'Healing'],
  prerequisiteText: 'Medical Arts · Control 80 · Field Stabilization',
  description: 'Restore HP within the patient’s encounter treatment limit and shorten one eligible minor or moderate Bleed. Severe or lasting injuries remain. Self-healing uses 80% output. Adds 10 recovery.',
};

export const CHAKRA_SCALPEL_PRECISION = {
  ...base, id: 'chakra-scalpel-precision', sourceId: 'MED-003', sourceName: 'Chakra Scalpel',
  label: 'Chakra Scalpel: Precision', sourceElement: 'Yang', branch: 'Combat Medicine', rank: 'B',
  tp: 3, cost: 10, cooldown: 1, accuracyBase: 75, basePower: 18,
  formula: 'taijutsu', targetType: 'enemy', targetLabel: 'Contact · Front',
  medicalPrecisionStrike: true, minimumCreatorControl: 90, requiresTaijutsuAccess: true,
  requiresAll: ['mystical-palm-technique', 'chakra-diagnostic'],
  tags: ['Medical', 'Contact', 'Precision'],
  prerequisiteText: 'Medical Arts and Primary or Secondary Taijutsu · Control 90 · Mystical Palm Technique · Chakra Diagnostic anatomy training',
  description: 'Strike with a fine chakra edge. A clean hit can briefly reduce a caster’s Chakra-technique accuracy or a fighter’s gauge speed. Guard and armor reduce anatomical access. Normal defenses still apply.',
};

export const CHAKRA_DIAGNOSTIC = {
  ...base, id: 'chakra-diagnostic', sourceId: 'MED-010', label: 'Chakra Diagnostic',
  branch: 'Healing', rank: 'D', tp: 1, cost: 3, cooldown: 0, basePower: 0,
  targetType: 'ally', targetLabel: 'Living patient or self in the same band',
  effect: 'medical-diagnostic', medicalTouch: true, medicalDiagnostic: true, medicalControlAccess: 75,
  tags: ['Medical', 'Diagnosis'],
  prerequisiteText: 'Medical Arts or Hospital First Aid with Control 75',
  description: 'Examine a patient in touch range. The squad records confirmed, probable and unknown findings about injury, bleeding, poison and chakra disruption. Examination does not treat the patient.',
};

export const CANONICAL_MEDICAL_PRECISION = [MYSTICAL_PALM, CHAKRA_SCALPEL_PRECISION, CHAKRA_DIAGNOSTIC];

function eligiblePalmWound(target) {
  const bleed = clinicalBleed(target);
  const revision = Number(target.conditions?.bleed?.revision || 0);
  return bleed && bleed.severity === 'minor' && revision !== target.mysticalPalmWoundRevision
    ? {revision} : null;
}

export function mysticalPalmPlan(target, output) {
  const limit = Math.max(1, Math.floor(target.maxHp * .5));
  const remaining = Math.max(0, limit - Number(target.mysticalPalmHpReceived || 0));
  return {
    limit, remaining, heal: Math.max(0, Math.min(output, target.maxHp - target.hp, remaining)),
    shortensBleed: Boolean(eligiblePalmWound(target)),
  };
}

export function settleMysticalPalm(target, plan) {
  target.hp += plan.heal;
  target.mysticalPalmHpReceived = Number(target.mysticalPalmHpReceived || 0) + plan.heal;
  if (!plan.shortensBleed) return;
  const wound = eligiblePalmWound(target);
  if (!wound) return;
  target.mysticalPalmWoundRevision = wound.revision;
  target.conditions = {...target.conditions};
  if (target.conditions.bleed.remaining <= 1) delete target.conditions.bleed;
  else target.conditions.bleed = {...target.conditions.bleed, remaining: target.conditions.bleed.remaining - 1};
}

export const scalpelExecution = (actor, perception = actor.stats?.Perception) =>
  .7 * medicalPotency(actor) + .3 * effectiveValue(perception);
export const scalpelAttackValue = (actor, action, perception) => action.basePower * (1 + scalpelExecution(actor, perception) / 100);
export const SCALPEL_MARGIN = 15;

export function anatomicalAccess(actor, target, {guarded = false, mitigation = 0, perception} = {}) {
  if (target.kind === 'puppet' || target.controlImmune || target.physicalControlImmune || target.anatomyImmune) {
    return {chance: 0, reason: 'Anatomical disruption is ineffective against this target.'};
  }
  const armor = Math.max(Number(target.armor || 0), Number(mitigation || 0));
  const restricted = guarded || armor > 0 || ['Large', 'Giant'].includes(target.summonSize);
  const resistance = .6 * effectiveValue(target.stats?.Vitality) + .4 * effectiveValue(target.stats?.Resolve);
  const chance = Math.round(Math.min(80, Math.max(5,
    56 + .45 * (scalpelExecution(actor, perception) - resistance) -
    (guarded ? 15 : 0) - Math.min(30, 100 * armor) - (['Large', 'Giant'].includes(target.summonSize) ? 12 : 0)
  )));
  const moves = (target.actions || []).filter(move => move.targetType === 'enemy' && move.basePower > 0);
  const chakraThreat = target.casting || moves.filter(move => move.cost > 0).length > moves.length / 2;
  return {
    chance, type: chakraThreat ? 'technique' : 'movement',
    reason: restricted ? 'Guard, armor, or target size reduces anatomical access.' : null,
  };
}

const disruptionKeys = ['sealing-chakra-lock', 'sealing-suppression', 'sealing-chakra-drag', 'sealing-chakra-friction'];
const candidateTreatments = {
  wounds: ['wound-closure', 'mystical-palm-technique', 'field-stabilization'],
  bleeding: ['hemorrhage-control', 'wound-closure', 'mystical-palm-technique'],
  seriousBleeding: ['hemorrhage-control'],
  poison: ['poison-purge', 'purifying-pulse', 'toxin-suppression', 'broad-antitoxin-treatment'],
  chakra: ['seal-break'],
};

function active(target, id) {
  const state = target.conditions?.[id];
  return state?.remaining > 0 ? state : null;
}

function complexity(state, base) {
  return Math.max(0, Number(state?.medicalComplexity ?? (base + (state?.hidden ? 14 : 0))));
}

function injuryFinding(target) {
  const ratio = target.hp / Math.max(1, target.maxHp);
  const wounds = campaignInjuries(target.sourceStudent || target.jonin);
  if (wounds.length) return {
    detail: wounds.length === 1 ? 'One recorded battle wound needs hospital care.' : `${wounds.length} recorded battle wounds need hospital care.`,
    partial: 'Possible underlying injury complication.',
    difficulty: 64,
  };
  const recorded = target.persistentInjuryState || target.sourceStudent?.development?.injury || target.jonin?.development?.injury;
  if (recorded) return {
    detail: 'A recorded injury requires separate evaluation or treatment.',
    partial: 'Possible underlying injury complication.',
    difficulty: complexity(typeof recorded === 'object' ? recorded : null, 64),
  };
  if (ratio >= 1) return {detail: 'No HP deficit or recorded injury.', difficulty: 25};
  const severity = ratio <= .25 ? 'Severe' : ratio < .55 ? 'Moderate' : 'Minor';
  return {detail: `${severity} injury signs from current HP.`, partial: 'Injury signs present.', difficulty: 40, treatment: 'wounds'};
}

function diagnosticCandidates(target) {
  const bleed = clinicalBleed(target), poison = active(target, 'poison');
  const disruption = disruptionKeys.map(id => active(target, id)).filter(Boolean);
  const chakraPercent = Math.round(100 * target.chakra / Math.max(1, target.maxChakra));
  return [
    { label: 'Injury', ...injuryFinding(target) },
    bleed ? {
      label: 'Ongoing blood loss', detail: `${bleed.severity === 'severe' ? 'Severe' : 'Minor or moderate'} Bleed, ${bleed.loss} HP per tick before treatment.`,
      partial: 'Possible ongoing blood loss.', difficulty: complexity(active(target, 'bleed'), 48),
      treatment: bleed.severity === 'severe' ? 'seriousBleeding' : 'bleeding',
    } : {label: 'Ongoing blood loss', detail: 'No active physiological Bleed.', difficulty: 32},
    poison ? {
      label: 'Poison', detail: `Poison confirmed${poison.tier ? ` (tier ${poison.tier})` : ''}, ${poison.remaining} tick(s) remaining.`,
      partial: 'Possible toxin exposure.', difficulty: complexity(poison, 54),
      treatment: 'poison',
    } : {label: 'Poison', detail: 'No active Poison.', difficulty: 34},
    disruption.length ? {
      label: 'Chakra', detail: 'Chakra disruption confirmed.', partial: 'Irregular Chakra flow suspected.',
      difficulty: Math.max(...disruption.map(state => complexity(state, 58))), treatment: 'chakra',
    } : {label: 'Chakra', detail: `No active Chakra disruption. Reserves at ${chakraPercent}%.`, difficulty: 39},
  ];
}

export function diagnosePatient(actor, target, treatmentAvailable = () => true, perception = actor.stats?.Perception) {
  const quality = Math.round(.55 * medicalPotency(actor) + .3 * effectiveValue(perception) + .15 * effectiveValue(actor.stats?.Chakra));
  const known = new Map((actor.actions || []).map(move => [move.id, move]));
  const rows = diagnosticCandidates(target).map(({label, detail, partial, difficulty, treatment}) => {
    if (quality >= difficulty + 5) return {
      label, tier: 'Confirmed', text: detail,
      options: (candidateTreatments[treatment] || []).map(id => known.get(id)).filter(move => move && treatmentAvailable(move)).map(move => move.label),
    };
    if (quality >= difficulty - 8) return {label, tier: 'Probable', text: partial || 'No clear sign on this scan.'};
    return {label, tier: 'Unknown', text: 'Inconclusive at this scan quality.'};
  });
  return {label: CHAKRA_DIAGNOSTIC.label, examiner: actor.name, atTurn: Number(target.conditionTurn || 0), revision: Number(target.conditionRevision || 0), rows};
}

export function choosePrecisionMedicine(actor, patients, moves, preview) {
  const palm = moves.find(move => move.medicalPrecisionHeal);
  if (palm) {
    const triage = patients.filter(patient => patient.hp / patient.maxHp <= .6)
      .map(patient => ({patient, estimate: preview(palm, patient)}))
      .filter(({patient, estimate}) => estimate &&
        (estimate.healing >= Math.ceil(patient.maxHp * .12) || estimate.mysticalPalm?.shortensBleed))
      .sort((a, b) => a.patient.hp / a.patient.maxHp - b.patient.hp / b.patient.maxHp);
    if (triage.length) return {action: palm, targetId: triage[0].patient.id};
  }
  const diagnostic = moves.find(move => move.medicalDiagnostic);
  if (!diagnostic) return null;
  const relevant = [...candidateTreatments.seriousBleeding, ...candidateTreatments.poison];
  if (!(actor.actions || []).some(move => relevant.includes(move.id))) return null;
  const untreated = patients.find(patient => {
    const report = patient.medicalDiagnosis?.[actor.side];
    if (report?.revision === Number(patient.conditionRevision || 0)) return false;
    return ['bleed', 'poison'].some(id => {
      const sign = active(patient, id);
      return sign && sign.hidden !== true;
    }) && preview(diagnostic, patient);
  });
  return untreated ? {action: diagnostic, targetId: untreated.id} : null;
}
