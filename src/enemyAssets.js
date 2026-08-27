const ROADSIDE_SCOUT_NAMES = new Set([
  'Roadside Scout',
  'Roadside Lookout',
  'Bandit Scout',
  'Trail Runner'
]);

const ROADSIDE_BRUISER_NAMES = new Set([
  'Roadside Bruiser',
  'Roadside Enforcer',
  'Bandit Heavy',
  'Armed Raider'
]);

const ROADSIDE_SCOUT_BASE = '/assets/enemies/bandits/roadside_scout';
const ROADSIDE_BRUISER_BASE = '/assets/enemies/bandits/roadside_bruiser';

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

const ROADSIDE_BRUISER_POSES = {
  idle: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_idle.png`,
  attack: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_attack.png`,
  dodge: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_dodge.png`,
  guard: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_guard.png`,
  jutsu: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_jutsu.png`,
  lightHit: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_light_hit.png`,
  heavyHit: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_heavy_hit.png`,
  exhausted: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_exhausted.png`,
  knockedDown: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_knocked_down.png`,
  ko: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_ko.png`,
  victory: `${ROADSIDE_BRUISER_BASE}/roadside_bruiser_victory.png`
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

const ENEMY_POSE_SETS = Object.freeze({
  'roadside-scout': ROADSIDE_SCOUT_POSES,
  'roadside-bruiser': ROADSIDE_BRUISER_POSES
});

export function getEnemyVisualId(enemy) {
  if (!enemy) return null;
  const name = String(enemy.name || '').trim();
  const role = String(enemy.role || '').trim().toLowerCase();

  if (role === 'scout' && ROADSIDE_SCOUT_NAMES.has(name)) return 'roadside-scout';
  if (role === 'bruiser' && ROADSIDE_BRUISER_NAMES.has(name)) return 'roadside-bruiser';
  return null;
}

export function getEnemyAsset(enemy, pose = 'idle') {
  const visualId = getEnemyVisualId(enemy);
  const poses = ENEMY_POSE_SETS[visualId];
  if (!poses) return null;

  const normalizedPose = POSE_ALIASES[pose] || pose || 'idle';
  return poses[normalizedPose] || poses.idle;
}

export function getEnemyAssetSet(enemy) {
  const visualId = getEnemyVisualId(enemy);
  const poses = ENEMY_POSE_SETS[visualId];
  return poses ? { ...poses } : null;
}

export const ENEMY_VISUAL_IDS = Object.freeze({
  ROADSIDE_SCOUT: 'roadside-scout',
  ROADSIDE_BRUISER: 'roadside-bruiser'
});
