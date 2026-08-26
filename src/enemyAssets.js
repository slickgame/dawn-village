const ROADSIDE_SCOUT_NAMES = new Set([
  'Roadside Scout',
  'Roadside Lookout',
  'Bandit Scout',
  'Trail Runner'
]);

const ROADSIDE_SCOUT_BASE = '/assets/enemies/bandits/roadside_scout';

const ROADSIDE_SCOUT_POSES = {
  idle: `${ROADSIDE_SCOUT_BASE}/roadside_scout_idle.png`,
  attack: `${ROADSIDE_SCOUT_BASE}/roadside_scout_attack.png`,
  dodge: `${ROADSIDE_SCOUT_BASE}/roadside_scout_dodge.png`,
  guard: `${ROADSIDE_SCOUT_BASE}/roadside_scout_guard.png`,
  jutsu: `${ROADSIDE_SCOUT_BASE}/roadside_scout_jutsu.png`,
  lightHit: `${ROADSIDE_SCOUT_BASE}/roadside_scout_light_hit.png`,
  heavyHit: `${ROADSIDE_SCOUT_BASE}/roadside_scout_heavy_hit.png`,
  exhausted: `${ROADSIDE_SCOUT_BASE}/roadside_scout_exhausted.png`,
  knockedDown: `${ROADSIDE_SCOUT_BASE}/roadside_scout_knocked_down.png`,
  ko: `${ROADSIDE_SCOUT_BASE}/roadside_scout_ko.png`,
  victory: `${ROADSIDE_SCOUT_BASE}/roadside_scout_victory.png`
};

const POSE_ALIASES = {
  handSign: 'jutsu',
  handsign: 'jutsu',
  ninjutsu: 'jutsu',
  hit: 'lightHit',
  hitLight: 'lightHit',
  light_hit: 'lightHit',
  hitHeavy: 'heavyHit',
  heavy_hit: 'heavyHit',
  knocked_down: 'knockedDown',
  knockeddown: 'knockedDown',
  defeated: 'ko'
};

export function getEnemyVisualId(enemy) {
  if (!enemy) return null;
  const name = String(enemy.name || '').trim();
  const role = String(enemy.role || '').trim().toLowerCase();

  if (role === 'scout' && ROADSIDE_SCOUT_NAMES.has(name)) return 'roadside-scout';
  return null;
}

export function getEnemyAsset(enemy, pose = 'idle') {
  const visualId = getEnemyVisualId(enemy);
  if (visualId !== 'roadside-scout') return null;

  const normalizedPose = POSE_ALIASES[pose] || pose || 'idle';
  return ROADSIDE_SCOUT_POSES[normalizedPose]
    || ROADSIDE_SCOUT_POSES.idle;
}

export function getEnemyAssetSet(enemy) {
  const visualId = getEnemyVisualId(enemy);
  if (visualId !== 'roadside-scout') return null;
  return { ...ROADSIDE_SCOUT_POSES };
}

export const ENEMY_VISUAL_IDS = Object.freeze({
  ROADSIDE_SCOUT: 'roadside-scout'
});
