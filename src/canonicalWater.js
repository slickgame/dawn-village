const water = {
  category: 'Ninjutsu', type: 'Water Release', element: 'Water', branch: 'Water', tab: 'Ninjutsu', menu: 'Fight',
  combatUsable: true, requiredEquipment: [], formula: 'ninjutsu', pose: 'ninjutsu', targetType: 'enemy',
  tags: ['Ninjutsu', 'Water Release', 'Ranged'], handSigns: 0, basePower: 0, accuracyBase: 100,
  canonicalWater: true
};

export const WATER_BULLET = {
  ...water, id: 'water-bullet', sourceId: 'NIN-210', label: 'Water Bullet', rank: 'D', tp: 1,
  cost: 6, cooldown: 0, basePower: 14, accuracyBase: 82, fastRecovery: 10, wetTurns: 3, wetOnPositiveDamage: true,
  mildBurnCleanup: true, tags: [...water.tags, 'Precision'],
  prerequisiteText: 'Water affinity',
  description: 'Fire a high-pressure bolt at one enemy. A hit applies Wet for three target turns and rinses minor Burn. Water-affinity students with Ninjutsu 35 can study Slick Ground and Water Wall from this technique.'
};

export const FLOWING_GUARD_CURRENT = {
  ...water, id: 'flowing-guard-current', sourceId: 'NIN-202', sourceName: 'Flowing Guard', label: 'Flowing Guard: Current',
  rank: 'C', tp: 2, cost: 8, cooldown: 1, fastRecovery: 10, formula: 'support', targetType: 'ally',
  effect: 'flowing-guard-current', tags: ['Ninjutsu', 'Water Release', 'Defensive'],
  minimumCreatorControl: 70, requires: 'water-bullet',
  prerequisiteText: 'Water affinity · Control 70 · Water Bullet',
  description: 'Wrap yourself or a nearby ally in a current. It reduces direct ranged and Fire damage by 25% for two recipient turns and immediately rinses minor Burn.'
};

export const WATER_WHIP = {
  ...water, id: 'water-whip', sourceId: 'NIN-211', label: 'Water Whip', rank: 'C', tp: 2,
  cost: 10, cooldown: 1, basePower: 12, accuracyBase: 75, wetTurns: 3, wetOnPositiveDamage: true,
  requires: 'water-bullet', prerequisiteText: 'Water affinity · Water Bullet',
  description: 'Strike one enemy with a flexible lash and apply Wet on hit. Choose Tether instead to contest a one-band Pull toward Front for zero damage. A successful tether applies Delay 10 if the enemy cannot be displaced.'
};

export const WATER_PRISON = {
  ...water, id: 'water-prison', sourceId: 'NIN-214', label: 'Water Prison', rank: 'B', tp: 3,
  cost: 16, cooldown: 2, accuracyBase: 68, handSigns: 3, effect: 'water-prison', formula: 'support',
  requiresAny: ['water-whip', 'slick-ground'], minimumCreatorControl: 75, minimumDiscipline: 50,
  prerequisiteText: 'Water affinity · Primary or Secondary Ninjutsu 50+ · Control 75 · Water Whip or Slick Ground',
  description: 'Contest a nearby enemy to surround them with a sustained Water Prison. The captive can attempt escape. The caster spends their action and 4 base Chakra to maintain it, or can release it. The link ends after up to three captive turns, disruption, displacement or incapacitation.'
};

export const SURGING_CURRENT = {
  ...water, id: 'surging-current', sourceId: 'NIN-215', label: 'Surging Current', rank: 'C', tp: 2,
  cost: 10, cooldown: 2, basePower: 10, accuracyBase: 80, area: true, bandTargets: true, maxTargets: 2,
  wetTurns: 3, wetOnPositiveDamage: true, requires: 'water-bullet', prerequisiteText: 'Water affinity · Water Bullet',
  description: 'Send a wave through one chosen enemy band. Up to two selected enemies resolve their own ranged hits. Each hit applies Wet and Pushes the target a band toward Back, or applies Delay 10 if they cannot move.'
};

export const CANONICAL_WATER = [FLOWING_GUARD_CURRENT, WATER_BULLET, WATER_WHIP, WATER_PRISON, SURGING_CURRENT];

export function flowingGuardReduction(target, action) {
  const guard = target?.conditions?.['flowing-guard-current'];
  if (!(guard?.remaining > 0) || !(action?.basePower > 0) || action.damageOverTime || action.zone) return 0;
  return action.element === 'Fire' || action.tags?.includes('Ranged') ? guard.power : 0;
}

export function minorWaterBurn(target) {
  const burn = target?.conditions?.burn;
  return burn?.remaining > 0 && (!burn.tier || burn.tier === 1) && burn.waterResistant !== true;
}
