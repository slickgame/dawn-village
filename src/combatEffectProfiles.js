// Shared by gameplay and the offline effects preview. Values affect presentation only.
const ELEMENTS = new Set(['fire', 'water', 'wind', 'lightning', 'earth']);
export const EFFECT_PROFILES = Object.freeze({
  fire: { color: '#ff9956', core: '#fff0b3', shade: '#c74738', windup: 180, travel: 250 },
  water: { color: '#65cbe8', core: '#e7fcff', shade: '#2677ab', windup: 180, travel: 300 },
  wind: { color: '#ade6ce', core: '#f2fff8', shade: '#4b9689', windup: 140, travel: 210 },
  lightning: { color: '#b5bdff', core: '#f4fbff', shade: '#7272dc', windup: 180, travel: 110 },
  earth: { color: '#ba946a', core: '#f1d7a6', shade: '#6a5244', windup: 220, travel: 300 },
  genjutsu: { color: '#c79ceb', core: '#f4e3ff', shade: '#79508f', windup: 220, travel: 180 },
  chakra: { color: '#80c6ef', core: '#effbff', shade: '#468cc2', windup: 170, travel: 220 },
  smoke: { color: '#cbcbd2', core: '#f3f0e9', shade: '#7e8190', windup: 160, travel: 220 },
  guard: { color: '#dcb96c', core: '#fff1bb', shade: '#9d7948', windup: 120, travel: 220 },
  heal: { color: '#8edbb2', core: '#e8fff0', shade: '#458b71', windup: 170, travel: 220 },
  weapon: { color: '#b8c9d7', core: '#f2f6fc', shade: '#667788', windup: 120, travel: 220 },
  melee: { color: '#e6c492', core: '#fff5d9', shade: '#bb8861', windup: 120, travel: 220 }
});

export function effectKind(label = '', action = {}) {
  if(label==='Herbal Irritant')return 'smoke';
  if (action.id === 'mutant-form-swipe' || label === 'Mutant Cat Form: Swipe') return 'melee';
  const element = String(action.element || '').toLowerCase();
  if (ELEMENTS.has(element)) return element;
  if (action.category === 'Genjutsu') return 'genjutsu';
  if (action.category === 'Taijutsu') return 'melee';
  if (action.category === 'Weapon Arts') return 'weapon';
  if (/clone|substitution|smoke/i.test(label)) return 'smoke';
  if (action.effect === 'guard') return 'guard';
  if (action.category === 'Medical') return 'heal';
  if (action.category === 'Ninjutsu') return 'chakra';
  if (/water|torrent|mist|wave|aqua/i.test(label)) return 'water';
  if (/wind|gale|gust/i.test(label)) return 'wind';
  if (/ember|cinder|fire|flame|blaze|burn|explosive/i.test(label)) return 'fire';
  if (/lightning|electric|spark|thunder/i.test(label)) return 'lightning';
  if (/earth|stone|rock|mud/i.test(label)) return 'earth';
  if (/false sound|distracting image|genjutsu|illusion|minor veil/i.test(label)) return 'genjutsu';
  if (/kunai|shuriken|senbon|needle|throw|slash|blade|crosscut|staff/i.test(label)) return 'weapon';
  if (/guard break|punch|kick|sweep|taijutsu/i.test(label)) return 'melee';
  if (/guard|brace|protect|defend/i.test(label)) return 'guard';
  if (/strike/i.test(label) && !/projected/i.test(label)) return 'melee';
  return 'chakra';
}

export function effectDelivery(kind, action = {}) {
  if(['kindling-touch','static-touch'].includes(action.id))return 'melee';
  if(action.id==='ankle-wash')return 'ground';
  if (action.id === 'mutant-form-intimidate') return 'illusion';
  if (kind === 'melee' || (kind === 'weapon' && (action.pose === 'taijutsu' || action.tags?.includes('Melee') || action.tags?.includes('Contact')))) return 'melee';
  if (kind === 'earth') return 'ground';
  if (kind === 'genjutsu') return 'illusion';
  return 'projectile';
}

export function effectTiming(beat) {
  const profile = EFFECT_PROFILES[beat.kind] || EFFECT_PROFILES.chakra;
  const self = ['cast', 'guard', 'heal'].includes(beat.type);
  const windup = profile.windup;
  const travel = profile.travel;
  const impact = windup + travel;
  const recover = impact + (self ? 280 : 370);
  return { windup, travel, impact, recover, total: recover + 110 };
}

// Misses end beside the target, so the target never receives a hit burst.
export function effectEndpoint(from, to, miss = false) {
  if (!miss) return to;
  const dx = to.x - from.x, dy = to.y - from.y;
  const distance = Math.hypot(dx, dy) || 1;
  return { x: to.x - dy / distance * 36, y: to.y + dx / distance * 36 };
}
