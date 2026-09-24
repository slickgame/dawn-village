import {
  GENIN_ASSETS,
  getGeninPortrait as getCuratedPortrait,
  getGeninBattleAsset as getCuratedBattleAsset
} from './geninAssetsCurated.js';

export { GENIN_ASSETS };

const ART_META = {
  kaori:  { sourceName: 'Kaori',  presentation: 'female', allowedGenders: ['Girl', 'Nonbinary'] },
  toma:   { sourceName: 'Toma',   presentation: 'male',   allowedGenders: ['Boy', 'Nonbinary'] },
  minori: { sourceName: 'Minori', presentation: 'female', allowedGenders: ['Girl', 'Nonbinary'] },
  sora:   { sourceName: 'Sora',   presentation: 'male',   allowedGenders: ['Boy', 'Nonbinary'] },
  kohana: { sourceName: 'Kohana', presentation: 'female', allowedGenders: ['Girl', 'Nonbinary'] },
  nobu:   { sourceName: 'Nobu',   presentation: 'male',   allowedGenders: ['Boy', 'Nonbinary'] },
  kiko:   { sourceName: 'Kiko',   presentation: 'female', allowedGenders: ['Girl', 'Nonbinary'] },
  ren:    { sourceName: 'Ren',    presentation: 'male',   allowedGenders: ['Boy', 'Nonbinary'] },
  sade:   { sourceName: 'Sade',   presentation: 'female', allowedGenders: ['Girl', 'Nonbinary'] }
};

const RESERVED_ART_NAMES = new Set(Object.values(ART_META).map(meta => meta.sourceName.toLowerCase()));
const SAFE_REPLACEMENT_NAMES = [
  'Asha', 'Mira', 'Taro', 'Nia', 'Kellan', 'Imani', 'Rin', 'Daichi', 'Aya', 'Noel',
  'Hana', 'Kiran', 'Mei', 'Jalen', 'Amara', 'Ravi', 'Lena', 'Orin', 'Yuna', 'Marek',
  'Tala', 'Eli', 'Nari', 'Zhen', 'Mina', 'Riku', 'Akira', 'Kaede', 'Hibiki', 'Sumi',
  'Kaito', 'Miyo', 'Aiko', 'Jun', 'Samira', 'Niko', 'Liora', 'Sena', 'Rei', 'Yori',
  'Hachi', 'Nozomi', 'Misaki', 'Rika', 'Hotaru', 'Daigo', 'Suiren', 'Tsubaki', 'Yuzu',
  'Haru', 'Emi', 'Kenta', 'Naori', 'Itsu'
];

export const PROTOTYPE_VISUAL_ORDER = Object.freeze(Object.keys(ART_META));

export const GENIN_VISUAL_LIBRARY = Object.freeze(Object.fromEntries(
  PROTOTYPE_VISUAL_ORDER.map(id => [id, Object.freeze({
    ...ART_META[id],
    label: `${ART_META[id].sourceName} curated art set`
  })])
));

function hashString(value = '') {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededShuffle(values, seedText) {
  const result = [...values];
  let state = hashString(seedText) || 1;
  const random = () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function firstName(student) {
  return String(student?.name || '').trim().split(/\s+/)[0].toLowerCase();
}

function replaceReservedArtNames(run) {
  const squad = run?.squad || [];
  const used = new Set(
    squad
      .map(student => firstName(student))
      .filter(name => name && !RESERVED_ART_NAMES.has(name))
  );

  let changed = false;
  const nextSquad = squad.map((student, index) => {
    const parts = String(student?.name || '').trim().split(/\s+/).filter(Boolean);
    const originalFirst = (parts[0] || '').toLowerCase();
    if (!RESERVED_ART_NAMES.has(originalFirst)) return student;

    const candidates = seededShuffle(
      SAFE_REPLACEMENT_NAMES,
      `${run.seed || 'legacy'}|${student.id || student.name}|${index}|reserved-art-name-v1`
    );
    const replacement = candidates.find(name => !used.has(name.toLowerCase()) && !RESERVED_ART_NAMES.has(name.toLowerCase()))
      || `Student${1000 + (hashString(`${run.seed || 'legacy'}|${index}|fallback-name`) % 9000)}`;

    used.add(replacement.toLowerCase());
    parts[0] = replacement;
    changed = true;
    return { ...student, name: parts.join(' ') };
  });

  return changed ? { ...run, squad: nextSquad } : run;
}

function setIsCompatible(student, id) {
  const meta = ART_META[id];
  if (!meta || !GENIN_ASSETS[id]) return false;
  if (firstName(student) === meta.sourceName.toLowerCase()) return false;
  return !meta.allowedGenders?.length || meta.allowedGenders.includes(student?.gender);
}

function existingArtId(student) {
  return student?.visualProfile?.artSetId || student?.visualProfile?.libraryAssetId || null;
}

function resolveArtId(subject) {
  return typeof subject === 'string' ? subject : existingArtId(subject);
}

function assignmentIsValid(squad, ids) {
  if (ids.length !== squad.length || ids.some(id => !id)) return false;
  if (new Set(ids).size !== ids.length) return false;
  return ids.every((id, index) => setIsCompatible(squad[index], id));
}

function chooseVisualAssignment(run) {
  const squad = run.squad || [];
  const existing = squad.map(existingArtId);
  if (assignmentIsValid(squad, existing)) return existing;

  const order = seededShuffle(
    PROTOTYPE_VISUAL_ORDER,
    `${run.seed || 'legacy'}|${squad.map(student => student.id || student.name).join('|')}|curated-nine-v1`
  );
  const used = new Set();

  return squad.map((student, index) => {
    const candidates = seededShuffle(order, `${run.seed || 'legacy'}|${student.id || student.name}|${index}`);
    const id = candidates.find(candidate => !used.has(candidate) && setIsCompatible(student, candidate)) || null;
    if (id) used.add(id);
    return id;
  });
}

export function ensurePrototypeVisuals(run) {
  if (!run?.squad?.length) return run;
  const sanitizedRun = replaceReservedArtNames(run);
  const ids = chooseVisualAssignment(sanitizedRun);

  return {
    ...sanitizedRun,
    squad: sanitizedRun.squad.map((student, index) => {
      const id = ids[index];
      const meta = id ? ART_META[id] : null;
      return {
        ...student,
        visualProfile: {
          ...(student.visualProfile || {}),
          source: id ? 'curated-roster' : student.visualProfile?.source,
          libraryAssetId: id,
          artSetId: id,
          assetFolder: meta?.sourceName || null,
          designStatus: id ? 'curated-art-set' : 'placeholder'
        }
      };
    })
  };
}

function publicAssetPath(path) {
  return path ? `/assets/genin${path}` : null;
}

const LEGACY_BATTLE_STATE = {
  idle: 'idle',
  combat: 'idle',
  ready: 'idle',
  attack: 'attack',
  taijutsu: 'attack',
  ranged: 'attack',
  ninjutsu: 'handSign',
  handSign: 'handSign',
  dodge: 'dodge',
  guard: 'guard',
  hitLight: 'hitLight',
  hitHeavy: 'hitHeavy',
  exhausted: 'exhausted',
  knockedDown: 'knockedDown',
  ko: 'ko',
  victory: 'victory'
};

export function getGeninAsset(student, kind = 'portrait', state = 'neutral') {
  const id = resolveArtId(student);
  if (!id || !GENIN_ASSETS[id]) return null;

  if (kind === 'portrait') {
    return publicAssetPath(getCuratedPortrait(id, state));
  }

  const battleState = LEGACY_BATTLE_STATE[state] || 'idle';
  if (kind === 'fullBody') {
    return publicAssetPath(getCuratedBattleAsset(id, 'front', battleState));
  }
  if (kind === 'battle') {
    return publicAssetPath(getCuratedBattleAsset(id, 'rear', battleState));
  }

  return null;
}

export function getGeninBattleAsset(subject, perspective = 'rear', state = 'idle') {
  const id = resolveArtId(subject);
  return id ? publicAssetPath(getCuratedBattleAsset(id, perspective, LEGACY_BATTLE_STATE[state] || state)) : null;
}

export function getGeninPortrait(subject, expression = 'neutral') {
  const id = resolveArtId(subject);
  return id ? publicAssetPath(getCuratedPortrait(id, expression)) : null;
}

export function getPrototypeVisualLabel(student) {
  const id = resolveArtId(student);
  return id ? GENIN_VISUAL_LIBRARY[id]?.label || id : null;
}
