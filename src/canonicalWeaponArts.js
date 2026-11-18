import {disarmedWeapon} from './equipmentControl.js';
import {sealE as E} from './sealing.js';

const common = {
  category: 'Weapon Arts', type: 'Ninja Tools', cost: 0, handSigns: 0,
  combatUsable: true, toolsSpecialty: true, targetType: 'enemy', pose: 'ranged',
  formula: 'weapon', tags: ['Ninja Tools', 'Bukijutsu', 'Ranged']
};
const projectileChoices = ['Kunai', 'Shuriken'];
const basics = {Kunai:'kunai-throw', Shuriken:'shuriken-toss'};
const throwing = {projectileChoices, requiresAny: Object.values(basics)};
const wire = {
  ...common, ...throwing, id: 'wire-snare', sourceId: 'BUK-003',
  label: 'Wire Snare', branch: 'Shared Fieldcraft', rank: 'D', tp: 1,
  cooldown: 1, cooldownKey: 'wire-snare', basePower: 0, accuracyBase: 75,
  projectileUnits: 1, material: 'wire-charge', ownedMaterial: true,
  requires: 'kunai-throw', requiresAny: null, requiresTrapTraining: true,
  wireBind: true,
  description: 'Spend one ready Wire Charge and one equipped Kunai or Shuriken. A landed wire placement makes a separate restraint check. Bind prevents movement for one target turn. Choose Wire Snare: Trip Line in battle to arm a boundary instead.'
};

export const CANONICAL_WEAPON_ARTS = [
  wire,
  {
    ...common, ...throwing, id: 'ricochet-throw', sourceId: 'BUK-011',
    label: 'Ricochet Throw', branch: 'Shared Fieldcraft', rank: 'C', tp: 2,
    cooldown: 1, basePower: 14, powerPerHit: 14, accuracyBase: 68,
    projectileUnits: 1, canonicalProjectile: true, ricochet: true,
    minimumCreatorPerception: 85,
    description: 'Spend one equipped Kunai or Shuriken. Power 14, 68 base Accuracy. Requires a clear hard-surface path, bypasses simple cover, and loses accuracy on more complex banks.'
  },
  {
    ...common, ...throwing, id: 'explosive-tag-volley', sourceId: 'BUK-013',
    label: 'Explosive Tag Volley', branch: 'Shared Fieldcraft', rank: 'C', tp: 2,
    cooldown: 2, basePower: 18, accuracyBase: 70, area: true, effect: 'tag-volley',
    projectileUnits: 2, material: 'explosive-tag', materialCount: 2,
    ownedMaterial: true, itemForce: true, formula: 'item',
    tags: [...common.tags, 'Area'],
    description: 'Spend two equipped projectiles and two personally ready Explosive Tags. Select an enemy band. One placement check at 70 base Accuracy. Each eligible enemy and any allies sharing its authored blast zone receive one Power 18 blast.'
  },
  {
    ...common, id: 'senbon-nerve-strike', sourceId: 'BUK-014',
    label: 'Senbon Nerve Strike', branch: 'Senbon', rank: 'C', tp: 2,
    cooldown: 1, basePower: 8, powerPerHit: 8, accuracyBase: 68, fastRecovery: 10,
    requires: 'senbon-throw', requiresAnatomy: true, requiredPriority: 'Senbon',
    requiredEquipment: ['Senbon'], projectileCost: {Senbon: 1},
    canonicalProjectile: true, weaponSkill: 'Senbon', senbonDisruption: 'nerve',
    finesseDisruption: true, tags: [...common.tags, 'Senbon'],
    description: 'Spend one Senbon. Power 8, 68 base Accuracy, and 10 points less recovery before the next turn. A landed hit makes a separate precision check to Slow the target by 20% or lower its damage by 10% for two target turns.'
  }
];

const tripLine = {
  ...wire, id: 'wire-snare-trip-line', sourceId: null, label: 'Wire Snare: Trip Line',
  tp: 0, targetType: 'self', formula: 'support', pose: 'guard', wireBind: false,
  effect: 'wire-snare-field', tags: ['Ninja Tools', 'Field'],
  description: 'Spend one ready Wire Charge and one equipped Kunai or Shuriken. Choose one enemy boundary and arm a Trip Line for two subsequent turns. The first opponent to cross it makes a restraint check for one turn of Bind.'
};

export function wireTripLineCommand(actor) {
  return actor?.actions?.some(action => action.id === wire.id) ? tripLine : null;
}

export function compatibleProjectile(actor, action) {
  const compatible = (action?.projectileChoices || []).filter(weapon =>
    actor?.equipment?.includes(weapon) && disarmedWeapon(actor) !== weapon);
  const ready = compatible.filter(weapon => Number(actor?.supplies?.[weapon] || 0) >= action.projectileUnits);
  return ready.find(weapon => actor?.preferredBasicAttackId === basics[weapon])
    || ready[0] || compatible[0] || null;
}

export function withProjectileChoice(actor, action) {
  if (!action?.projectileChoices) return action;
  const weapon = compatibleProjectile(actor, action);
  if (!weapon) return action;
  return {
    ...action, weaponSkill: weapon, requiredEquipment: [weapon],
    projectileCost: {[weapon]: action.projectileUnits},
    tags: action.tags.includes(weapon) ? action.tags : [...action.tags, weapon]
  };
}

export function wireRestraintQuality(actor) {
  return .4 * E(actor.stats?.Agility) + .4 * E(actor.stats?.Control) + .2 * E(actor.tool);
}

export function wireRestraintChance(quality, target) {
  if (target.controlImmune || target.physicalControlImmune || target.bindImmune || target.airborne || target.grounded === false ||
      target.conditions?.bind?.remaining > 0) return 0;
  const resistance = .5 * E(target.stats?.Strength) + .5 * E(target.stats?.Resolve);
  return Math.max(15, Math.min(90, 70 + .25 * (quality - resistance) - Number(target.bindResistance||0)));
}
