const ROADSIDE_SCOUT_NAMES = new Set([
  'Roadside Scout',
  'Roadside Lookout',
  'Roadblock Lookout',
  'Reed Lookout',
  'Bandit Scout',
  'Trail Runner'
]);

const ROADSIDE_BRUISER_NAMES = new Set([
  'Roadside Bruiser',
  'Roadside Enforcer',
  'Toll Enforcer',
  'Bandit Heavy',
  'Armed Raider'
]);

const ROADSIDE_TRICKSTER_NAMES = new Set([
  'Roadside Trickster',
  'Roadblock Shinobi'
]);

const BANDIT_LEADER_NAMES = new Set([
  'Bandit Leader',
  'Bandit Captain',
  'Roadside Captain',
  'Roadside Bandit Leader'
]);

const ROADSIDE_SCOUT_BASE = '/assets/enemies/bandits/roadside_scout';
const ROADSIDE_BRUISER_BASE = '/assets/enemies/bandits/roadside_bruiser';
const ROADSIDE_TRICKSTER_BASE = '/assets/enemies/bandits/roadside_trickster';
const BANDIT_LEADER_BASE = '/assets/enemies/bandits/bandit_leader';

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

const ROADSIDE_TRICKSTER_POSES = {
  idle: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_idle.png`,
  attack: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_attack.png`,
  dodge: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_dodge.png`,
  guard: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_guard.png`,
  jutsu: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_jutsu.png`,
  lightHit: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_light_hit.png`,
  heavyHit: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_heavy_hit.png`,
  exhausted: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_exhausted.png`,
  knockedDown: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_knocked_down.png`,
  ko: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_ko.png`,
  victory: `${ROADSIDE_TRICKSTER_BASE}/roadside_trickster_victory.png`
};

const BANDIT_LEADER_POSES = {
  idle: `${BANDIT_LEADER_BASE}/bandit_leader_idle.png`,
  attack: `${BANDIT_LEADER_BASE}/bandit_leader_attack.png`,
  dodge: `${BANDIT_LEADER_BASE}/bandit_leader_dodge.png`,
  guard: `${BANDIT_LEADER_BASE}/bandit_leader_guard.png`,
  jutsu: `${BANDIT_LEADER_BASE}/bandit_leader_jutsu.png`,
  lightHit: `${BANDIT_LEADER_BASE}/bandit_leader_light_hit.png`,
  heavyHit: `${BANDIT_LEADER_BASE}/bandit_leader_heavy_hit.png`,
  exhausted: `${BANDIT_LEADER_BASE}/bandit_leader_exhausted.png`,
  knockedDown: `${BANDIT_LEADER_BASE}/bandit_leader_knocked_down.png`,
  ko: `${BANDIT_LEADER_BASE}/bandit_leader_ko.png`,
  victory: `${BANDIT_LEADER_BASE}/bandit_leader_victory.png`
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

const catPose = name => `/assets/enemies/mutant_cat/mutant_cat_${name}.png`;
const MUTANT_CAT_POSES = {idle:catPose('idle'),attack:catPose('swipe'),swipe:catPose('swipe'),pounceReady:catPose('pounce_ready'),pounce:catPose('pounce_attack'),lightHit:catPose('hit'),heavyHit:catPose('hit'),exhausted:catPose('exhausted'),guard:catPose('idle'),dodge:catPose('idle'),knockedDown:catPose('subdued_alive'),ko:catPose('subdued_alive'),victory:catPose('idle')};
const ENEMY_POSE_SETS = Object.freeze({
  'roadside-scout': ROADSIDE_SCOUT_POSES,
  'roadside-bruiser': ROADSIDE_BRUISER_POSES,
  'roadside-trickster': ROADSIDE_TRICKSTER_POSES,
  'bandit-leader': BANDIT_LEADER_POSES,
  'mutant-cat': MUTANT_CAT_POSES
});

export function getEnemyVisualId(enemy) {
  if (!enemy) return null;
  const name = String(enemy.name || '').trim();
  const role = String(enemy.role || '').trim().toLowerCase();

  if (enemy.aiType === 'chakra-mutated-cat' || name === 'Chakra-Mutated Cat') return 'mutant-cat';
  if (BANDIT_LEADER_NAMES.has(name)) return 'bandit-leader';
  if (role === 'scout' && ROADSIDE_SCOUT_NAMES.has(name)) return 'roadside-scout';
  if (role === 'bruiser' && ROADSIDE_BRUISER_NAMES.has(name)) return 'roadside-bruiser';
  if (role === 'trickster' && ROADSIDE_TRICKSTER_NAMES.has(name)) return 'roadside-trickster';
  return null;
}

export function getEnemyAsset(enemy, pose = 'idle') {
  if(enemy?.aiType==='herb-claimant'){
    const key={ko:'subdued',knockedDown:'subdued',knocked_down:'subdued',exhausted:'exhausted',attack:'palm',taijutsu:'palm',sweep:'sweep',guard:'guard',dodge:'dodge',hitLight:'hit',hitHeavy:'hit',fieldDressing:'field_dressing',herbalIrritant:'herbal_irritant'}[pose]||'idle';
    return '/images/missions/nao_'+key+'_front.png';
  }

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
  ROADSIDE_BRUISER: 'roadside-bruiser',
  ROADSIDE_TRICKSTER: 'roadside-trickster',
  BANDIT_LEADER: 'bandit-leader',
  MUTANT_CAT: 'mutant-cat'
});

