import { illusionStat } from './illusionStats.js';
import { detectedFor } from './sensory.js';

const base = {
  category: 'Genjutsu', type: 'Genjutsu', branch: 'Genjutsu', tab: 'Genjutsu', menu: 'Fight',
  targetType: 'enemy', targetLabel: 'Visible or Detected enemy', formula: 'genjutsu', pose: 'ninjutsu',
  effect: 'genjutsu-contest', basePower: 0, handSigns: 0, tags: ['Genjutsu', 'Ranged'],
  combatUsable: true, requiredEquipment: [], canonicalGenjutsu: true,
};
const sharedBand = { area: true, bandTargets: true, maxTargets: 2, targetLabel: 'Up to two enemies in one band' };

const rows = [
  {
    id: 'shattered-focus', sourceId: 'GEN-007', label: 'Shattered Focus', rank: 'B', tp: 3,
    cost: 15, cooldown: 2, accuracyBase: 72, minimumDiscipline: 75, requiresGenjutsuDiscipline: true,
    requiresAny: ['sensory-static', 'binding-image'], fastRecovery: 10,
    prerequisiteText: 'Primary or Secondary Genjutsu 75+ · Sensory Static or Binding Image',
    description: 'Against an interruptible cast, active Chakra Suppression, or primed combination, make one strong interruption contest. Success ends the preparation and applies Control −10 and Accuracy −15 for two target turns. Against other targets, contest the same focus penalty normally. Resolves immediately and recovers quickly.',
  },
  {
    id: 'false-footing', sourceId: 'GEN-010', label: 'False Footing', rank: 'D', tp: 1,
    cost: 5, cooldown: 1, accuracyBase: 82,
    description: 'Distort a grounded target’s footing. Contact and Reach aim −8, physical evasion −5, and +5 recovery per voluntary band. At a strong margin these become −12, −8 and +10 for two target turns. Footing protection shortens the distortion. Genjutsu Release can remove it.',
  },
  {
    id: 'phantom-double', sourceId: 'GEN-011', label: 'Phantom Double', rank: 'D', tp: 1,
    cost: 6, cooldown: 1, accuracyBase: 82, fastRecovery: 10,
    description: 'Contest one observer. For two target turns the observer may strike an illusory image instead of the caster on a direct attack. The first successful diversion ends the illusion. Detected or revealed targeting and area attacks bypass the image. No clone or additional fighter is created.',
  },
  {
    ...sharedBand, id: 'distant-voice', sourceId: 'GEN-012', label: 'Distant Voice', rank: 'D', tp: 1,
    cost: 4, cooldown: 0, accuracyBase: 82,
    description: 'Project a false voice into the selected band. Up to two chosen enemies each contest Perception −8 for two target turns. The cue cannot reveal a Hidden fighter or move anyone. Repeat exposure reduces its success chance.',
  },
  {
    ...sharedBand, id: 'looping-corridor', sourceId: 'GEN-013', label: 'Looping Corridor', rank: 'C', tp: 2,
    cost: 12, cooldown: 2, accuracyBase: 75, minimumDiscipline: 75, minimumCreatorPerception: 70,
    requiresGenjutsuDiscipline: true, requires: 'false-footing',
    prerequisiteText: 'Primary or Secondary Genjutsu 75+ · Perception 70 · False Footing',
    description: 'Distort one selected band for up to two chosen enemies. On a successful contest each target receives Delay 10 and +10 recovery per voluntary band for two target turns. Damage or an actual change of band provides a contradiction, shortening the illusion. The terrain itself never changes.',
  },
  {
    id: 'fear-echo', sourceId: 'GEN-014', label: 'Fear Echo', rank: 'C', tp: 2,
    cost: 9, cooldown: 2, accuracyBase: 75, minimumDiscipline: 68,
    description: 'Contest an enemy’s Resolve. Success reduces offensive damage by 10% and Resolve by 5 for two target turns. A strong result inflicts 15%, Resolve −10 and Delay 10 instead. Fearless targets are immune, and resistance grows with repeated exposure.',
  },
  {
    id: 'ally-release', sourceId: 'GEN-017', label: 'Ally Release', rank: 'D', tp: 1,
    cost: 6, cooldown: 1, accuracyBase: 100, targetType: 'ally', targetLabel: 'Another conscious ally in your or an adjacent band',
    formula: 'support', effect: 'release', tags: ['Genjutsu', 'Support'], fastRecovery: 10, requires: 'genjutsu-release',
    teamReleaseAccess: true, prerequisiteText: 'Genjutsu Release · teamwork training',
    description: 'Spend the main action to ground a nearby ally with a detected illusion. Same-band reach improves the contest. Full success removes one illusion group and partial success weakens it. Requires another conscious ally within one band. Physical conditions are unaffected.',
  },
];

export const CANONICAL_GENJUTSU = rows.map(move => ({
  ...base, ...move, ...(move.effect === 'release' ? {} : { debuff: { label: 'Genjutsu', baseChance: move.accuracyBase } }),
}));

const limit = (value, low, high) => Math.max(low, Math.min(high, value));
const active = (actor, id) => actor?.conditions?.[id]?.remaining > 0 ? actor.conditions[id] : null;
const bandIndex = actor => ['Front', 'Mid', 'Back'].indexOf(actor?.formationBand || 'Front');

export function allyReleaseDistance(actor, target) {
  return Math.abs(bandIndex(actor) - bandIndex(target));
}
export function allyReleaseBonus(actor, target) {
  const partner = actor.relationshipEffects?.find(row => row.partnerId === target.id || row.sourceId === target.id);
  const grounding = (illusionStat(actor, 'Resolve') + illusionStat(actor, 'Perception') - 100) * .08;
  return Math.round(grounding + (allyReleaseDistance(actor, target) === 0 ? 8 : 3) + (partner ? 2 : 0));
}

export function canonicalGenjutsuEffects(target, actor, action, margin) {
  const strong = margin >= 25;
  switch (action.id) {
    case 'shattered-focus':
      return [{id:'focus-fracture', power:15, controlPenalty:10, turns:2}];
    case 'false-footing':
      if (target.airborne || target.grounded === false) return [];
      return [{id:'false-footing', power:strong?12:8, dodgePenalty:strong?8:5,
        movementRecovery:strong?10:5, turns:strong&&!target.footingProtection?2:1}];
    case 'phantom-double':
      return [{id:'phantom-double', power:strong?40:25, turns:2}];
    case 'distant-voice':
      return [{id:'sensory-noise', power:8, band:action.committedBand || target.formationBand || 'Front', turns:2}];
    case 'looping-corridor':
      return [{id:'looping-corridor', power:10, movementRecovery:10, band:action.committedBand || target.formationBand || 'Front', turns:2}];
    case 'fear-echo':
      return [{id:'fear-echo', power:strong?.15:.10, resolvePenalty:strong?10:5, turns:2}];
    default:
      return [];
  }
}

export function genjutsuContestModifier(actor, target, action) {
  const execution = .55*illusionStat(actor,'Control') + .15*illusionStat(actor,'Perception') +
    .1*illusionStat(actor,'Chakra') + .2*Number(actor.disciplines?.Genjutsu ?? 50);
  const resolveWeight = action.id === 'fear-echo' ? .8 : .65;
  const defense = resolveWeight*illusionStat(target,'Resolve') + (1-resolveWeight)*illusionStat(target,'Perception');
  return (execution-defense)*.45;
}

export function phantomDoubleChance(observer, target, action) {
  const decoy = active(observer, 'phantom-double');
  if (!decoy || decoy.casterId !== target?.id || action?.targetType !== 'enemy' || action?.area ||
      action?.bandTargets || action?.tags?.includes('AoE') || action?.fixedSecondary || action?.autoHit ||
      detectedFor(observer,target)) return 0;
  return Math.round(limit(decoy.power + .2*(decoy.strength-illusionStat(observer,'Perception')), 5, 65));
}

export function contradictCorridors(before, after) {
  let changed = false;
  const combatants = after.combatants.map(actor => {
    const prior = before.combatants.find(candidate => candidate.id === actor.id);
    const loop = active(actor,'looping-corridor');
    if (!loop || !prior || prior.conditions?.['looping-corridor']?.revision !== loop.revision ||
        prior.conditions['looping-corridor'].contradictions !== loop.contradictions ||
        (actor.hp >= prior.hp && bandIndex(actor) === bandIndex(prior))) return actor;
    changed = true;
    const conditions = {...actor.conditions};
    if (loop.remaining <= 1) delete conditions['looping-corridor'];
    else conditions['looping-corridor'] = {...loop, remaining:loop.remaining-1, movementRecovery:5, contradictions:Number(loop.contradictions||0)+1};
    return {...actor,conditions};
  });
  return changed ? {...after,combatants} : after;
}
