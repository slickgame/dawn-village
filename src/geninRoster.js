const ART_SET_POOL = [
  {
    id: 'kaori',
    folder: 'Kaori',
    gender: 'Girl',
    marker: 338,
    portraitAsset: '/Kaori/Kaori_Renamed_Game_Assets/portraits/kaori_portrait_neutral.png'
  },
  {
    id: 'toma',
    folder: 'Toma',
    gender: 'Boy',
    marker: 18,
    portraitAsset: '/Toma/Toma_Game_Ready_Assets/Toma_Game_Ready_Assets/portraits/toma_portrait_neutral.png'
  },
  {
    id: 'minori',
    folder: 'Minori',
    gender: 'Girl',
    marker: 52,
    portraitAsset: '/Minori/Minori_Renamed_Game_Assets/28_minori_portrait_neutral.png'
  },
  {
    id: 'sora',
    folder: 'Sora',
    gender: 'Boy',
    marker: 92,
    portraitAsset: '/Sora/Sora_Game_Ready_Assets/Sora_Game_Ready_Assets/portraits/sora_portrait_neutral.png'
  },
  {
    id: 'kohana',
    folder: 'Kohana',
    gender: 'Girl',
    marker: 136,
    portraitAsset: '/Kohana/Kohana_Game_Ready_Assets/Kohana_Game_Ready_Assets/portraits/kohana_portrait_neutral.png'
  },
  {
    id: 'nobu',
    folder: 'Nobu',
    gender: 'Boy',
    marker: 184,
    portraitAsset: '/Nobu/Nobu_Game_Ready_Assets/portraits/nobu_portrait_neutral.png'
  },
  {
    id: 'kiko',
    folder: 'Kiko',
    gender: 'Girl',
    marker: 226,
    portraitAsset: '/Kiko/Kiko_Game_Ready_Assets/portraits/kiko_portrait_neutral.png'
  },
  {
    id: 'ren',
    folder: 'Ren',
    gender: 'Boy',
    marker: 272,
    portraitAsset: '/Ren/Ren_Game_Ready_Assets/portraits/portrait_neutral.png'
  },
  {
    id: 'sade',
    folder: 'Sade',
    gender: 'Girl',
    marker: 310,
    portraitAsset: '/Sade/Sade_Game_Ready_Assets/portraits/portrait_neutral.png'
  }
];

export const GENIN_ART_POOL = Object.freeze(ART_SET_POOL.map(entry => Object.freeze({ ...entry })));
export const RESERVED_ART_NAMES = Object.freeze(GENIN_ART_POOL.map(entry => entry.folder.toLowerCase()));

const safeReplacementFirstNames = [
  'Asha', 'Mira', 'Taro', 'Nia', 'Kellan', 'Imani', 'Rin', 'Daichi', 'Aya', 'Noel',
  'Hana', 'Kiran', 'Mei', 'Jalen', 'Amara', 'Ravi', 'Lena', 'Orin', 'Yuna', 'Marek',
  'Tala', 'Eli', 'Nari', 'Zhen', 'Mina', 'Riku', 'Akira', 'Kaede', 'Hibiki', 'Sumi',
  'Kaito', 'Miyo', 'Aiko', 'Jun', 'Samira', 'Niko', 'Liora', 'Sena', 'Rei', 'Yori',
  'Hachi', 'Nozomi', 'Misaki', 'Rika', 'Hotaru', 'Daigo', 'Suiren', 'Tsubaki', 'Yuzu',
  'Haru', 'Emi', 'Kenta', 'Naori', 'Itsu'
];

function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rosterRng(seed) {
  const seedFn = xmur3(`${seed}:genin-art-roster-v1`);
  return mulberry32(seedFn());
}

function shuffle(rng, values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function firstNameOf(student) {
  return String(student?.name || '').trim().split(/\s+/)[0] || '';
}

function replaceReservedArtNames(rng, squad) {
  const reserved = new Set(RESERVED_ART_NAMES);
  const used = new Set(
    squad
      .map(firstNameOf)
      .filter(name => name && !reserved.has(name.toLowerCase()))
      .map(name => name.toLowerCase())
  );

  return squad.map(student => {
    const parts = String(student?.name || '').trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] || '';
    if (!reserved.has(firstName.toLowerCase())) return student;

    let replacement = null;
    const candidates = shuffle(rng, safeReplacementFirstNames);
    for (const candidate of candidates) {
      if (!used.has(candidate.toLowerCase()) && !reserved.has(candidate.toLowerCase())) {
        replacement = candidate;
        break;
      }
    }

    replacement ||= `Student${Math.floor(rng() * 9000) + 1000}`;
    used.add(replacement.toLowerCase());
    parts[0] = replacement;
    return { ...student, name: parts.join(' ') };
  });
}

export function assignGeninArtSets(seed, generatedSquad) {
  if (!Array.isArray(generatedSquad) || generatedSquad.length !== 3) {
    throw new Error('Genin assignment expects exactly three generated students.');
  }

  const rng = rosterRng(seed);
  const cleanSquad = replaceReservedArtNames(rng, generatedSquad);
  const selectedSets = shuffle(rng, GENIN_ART_POOL).slice(0, 3);

  return cleanSquad.map((student, index) => {
    const artSet = selectedSets[index];
    const priorVisual = student.visualProfile || {};

    return {
      ...student,
      gender: artSet.gender,
      visualProfile: {
        ...priorVisual,
        source: 'curated-roster',
        artSetId: artSet.id,
        assetFolder: artSet.folder,
        portraitAsset: artSet.portraitAsset || `/${artSet.folder}/portrait_neutral.png`,
        designStatus: 'curated-art-set',
        marker: artSet.marker,
        build: null,
        skinTone: null,
        hairShape: null,
        hairColor: null,
        eyeColor: null,
        palette: null,
        outfitSilhouette: null,
        headbandPlacement: null,
        accessory: null,
        proceduralDraft: priorVisual
      },
      appearance: {
        ...(student.appearance || {}),
        marker: artSet.marker
      }
    };
  });
}
