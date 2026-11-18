import {ensureAttributeGrowth} from './attributeGrowth.js';
import { AFFINITIES, DISCIPLINES } from './gameData.js';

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

export function rngFromSeed(seed) {
  const seedFn = xmur3(seed);
  return mulberry32(seedFn());
}

const firstNames = [
  'Asha', 'Ren', 'Mira', 'Taro', 'Nia', 'Kellan', 'Sora', 'Imani', 'Rin', 'Daichi',
  'Aya', 'Noel', 'Hana', 'Kiran', 'Mei', 'Jalen', 'Nobu', 'Amara', 'Kaori', 'Ravi',
  'Lena', 'Orin', 'Yuna', 'Marek', 'Tala', 'Eli', 'Nari', 'Zhen', 'Mina', 'Riku',
  'Akira', 'Kaede', 'Hibiki', 'Sumi', 'Kaito', 'Miyo', 'Aiko', 'Jun', 'Samira', 'Niko',
  'Liora', 'Toma', 'Sena', 'Rei', 'Yori', 'Hachi', 'Nozomi', 'Misaki', 'Rika', 'Hotaru',
  'Daigo', 'Suiren', 'Tsubaki', 'Kiko', 'Yuzu', 'Haru', 'Emi', 'Kenta', 'Naori', 'Itsu'
];

const surnames = [
  'Vale', 'Senn', 'Mori', 'Daro', 'Ori', 'Kade', 'Vey', 'Arashi', 'Ren', 'Sol',
  'Noren', 'Tavi', 'Ishar', 'Mako', 'Sorin', 'Vara', 'Kest', 'Ari', 'Dane', 'Rook',
  'Hayashi', 'Kazari', 'Voss', 'Toren', 'Aven', 'Mizori', 'Kuroda', 'Senda', 'Mirae', 'Oren',
  'Kaji', 'Tesh', 'Nami', 'Rasen', 'Ibara', 'Cairn', 'Maren', 'Shin', 'Aster', 'Rell',
  'Naru', 'Saito', 'Korin', 'Matsu', 'Venn', 'Oda', 'Taira', 'Rinzo', 'Hale', 'Yori'
];

const genders = ['Girl', 'Boy', 'Girl', 'Boy', 'Nonbinary'];
const builds = ['small and wiry', 'lean', 'compact and athletic', 'tall and narrow', 'solidly built', 'short and quick-footed'];
const palettes = ['indigo and cream', 'charcoal and rust', 'slate and violet', 'brown and muted gold', 'navy and pale gray', 'deep plum and charcoal', 'teal and charcoal', 'cream and burnt orange'];
const headbandPlacements = ['forehead', 'upper arm', 'neck', 'belt', 'forehead', 'forehead'];
const skinTones = ['fair', 'light', 'warm tan', 'medium brown', 'deep brown', 'golden brown'];
const hairShapes = ['short and tousled', 'cropped curls', 'long tied-back hair', 'asymmetrical fringe', 'braided', 'high ponytail', 'close-cropped with a topknot', 'chin-length bob'];
const hairColors = ['black', 'dark brown', 'auburn', 'copper', 'ash blond', 'silver-gray', 'deep navy', 'muted green'];
const eyeColors = ['brown', 'gray', 'blue-gray', 'amber', 'green', 'hazel', 'dark violet'];
const silhouettes = ['wrap tunic', 'sleeveless field top', 'short hooded layer', 'cropped jacket', 'long split tunic', 'simple academy wrap'];
const accessories = ['none', 'neck scarf', 'wrist wraps', 'single shoulder guard', 'small charm', 'utility strap', 'earring', 'extra tool pouch'];

const backgrounds = [
  { label: 'Civilian Household', note: 'No established shinobi tradition; Academy instructors describe strong independence.' },
  { label: 'Shinobi Family', note: 'Raised around mission stories and basic field discipline from an early age.' },
  { label: 'Merchant Family', note: 'Comfortable speaking with strangers and unusually aware of routes, prices, and supplies.' },
  { label: 'Refugee Household', note: 'Family settled in Dawn after leaving a neighboring region several years ago.' },
  { label: 'Craft Family', note: 'Grew up around careful handwork, repair tools, and practical problem solving.' },
  { label: 'Founding Family', note: 'Family has lived in Dawn since its earliest years; expectations are quietly high.' },
  { label: 'Hospital Household', note: 'Familiar with recovery wards and basic first-aid routines, but has no formal medical training.' },
  { label: 'Weaponsmith Household', note: 'Comfortable around field equipment and spends more time than average at the practice range.' },
  { label: 'Courier Family', note: 'Grew up around route maps, message schedules, and people who value speed and reliability.' },
  { label: 'Agricultural Household', note: 'Accustomed to physical chores, seasonal work, and long days outside the village center.' },
  { label: 'Archive Household', note: 'Spent considerable time around records, old mission reports, and instructors who value careful study.' },
  { label: 'Patrol Family', note: 'Knows the rhythms of gate duty, perimeter watches, and the practical habits of village security.' },
  { label: 'Innkeeper Household', note: 'Comfortable reading unfamiliar people and hearing stories from travelers passing through Dawn.' },
  { label: 'Village Ward', note: 'Raised partly through Dawn communal support and Academy housing; independence developed early.' }
];

const coreTraits = ['Protective', 'Competitive', 'Cautious', 'Ambitious', 'Curious', 'Reckless', 'Patient', 'Proud', 'Independent', 'Loyal', 'Reserved', 'Sociable'];
const secondaryTraits = ['Blunt', 'Observant', 'Stubborn', 'Dry-humored', 'Restless', 'Methodical', 'Messy', 'Polite', 'Impatient', 'Idealistic', 'Skeptical', 'Cheerful'];
const hiddenTraits = [
  ['Late Bloomer', 'Several important growth aptitudes rise more strongly after sustained field experience.'],
  ['Fast Learner', 'Early proficiency gains come unusually quickly.'],
  ['Combat Instinct', 'Reaction and emergency decision-making improve rapidly in real fights.'],
  ['Fragile Constitution', 'Serious physical injuries are somewhat more likely when badly wounded.'],
  ['Iron Nerves', 'Highly resistant to fear and panic once danger becomes real.'],
  ['Natural Sensor', 'Has an unusual instinct for chakra signatures and hidden movement.'],
  ['Fine Chakra', 'Exceptional potential for precise chakra work and delicate techniques.'],
  ['Expansive Chakra', 'Chakra reserves have unusually strong long-term growth.'],
  ['Weapon Prodigy', 'Tool and weapon proficiencies grow at an exceptional rate.'],
  ['No Rare Trait', 'No unusual hidden trait was generated; development will depend primarily on aptitude and experience.']
];
const goals = ['earn recognition in Dawn', 'protect their family', 'become a Jonin', 'invent a personal technique', 'travel beyond the northern valleys', 'become stronger than an older sibling', 'join the medical corps', 'lead a squad someday', 'prove they belong in Dawn', 'simply become dependable'];
const fears = ['serious injury', 'deep water', 'being abandoned', 'disappointing authority', 'killing another person', 'enclosed spaces', 'large creatures', 'fire', 'failing teammates', null, null, null];

const traitAcademyFragments = {
  Protective: 'Frequently checks on classmates after rough sparring sessions.',
  Competitive: 'Works noticeably harder when another student sets the pace.',
  Cautious: 'Rarely commits to a drill without taking an extra moment to read it.',
  Ambitious: 'Regularly asks instructors what is required for the next rank.',
  Curious: 'Asks more questions than most and experiments with alternate approaches.',
  Reckless: 'Has been warned for pushing exercises beyond the requested intensity.',
  Patient: 'Repeats fundamentals without complaint and rarely rushes an exercise.',
  Proud: 'Responds strongly to public criticism, but also to recognition.',
  Independent: 'Often attempts to solve exercises alone before asking for help.',
  Loyal: 'Performs better in familiar teams and dislikes leaving partners behind.',
  Reserved: 'Speaks little during class but follows demonstrations closely.',
  Sociable: 'Integrates quickly into group drills and tends to draw quieter students in.'
};

const firstImpressions = {
  Protective: 'Keeps glancing toward the other two students before speaking.',
  Competitive: 'Looks as if they are already measuring themself against the other graduates.',
  Cautious: 'Studies the room before settling into place.',
  Ambitious: 'Stands a little straighter when rank or missions are mentioned.',
  Curious: 'Keeps looking around Command Headquarters as if trying to memorize it.',
  Reckless: 'Seems more excited than nervous about the assignment.',
  Patient: 'Waits quietly without fidgeting.',
  Proud: 'Tries hard not to show any nerves.',
  Independent: 'Keeps a little distance from the others.',
  Loyal: 'Stays physically close to the other graduates.',
  Reserved: 'Offers only a short greeting and watches carefully.',
  Sociable: 'Introduces themself before anyone asks.'
};

const disciplineFragments = {
  Ninjutsu: 'Technique exercises are among their better Academy marks.',
  Taijutsu: 'Live sparring and movement drills are among their stronger evaluations.',
  Genjutsu: 'Illusion theory and perception exercises stand out in their Academy record.'
};

const attributeStrengthFragments = {
  Vitality: 'Endurance work is consistently solid.',
  Strength: 'Shows unusual force for a new graduate.',
  Agility: 'Quick footwork stands out in movement drills.',
  Chakra: 'Chakra reserves appear stronger than most classmates at this stage.',
  Control: 'Chakra-control exercises are unusually clean.',
  Perception: 'Frequently notices details other students miss.',
  Resolve: 'Recovers from mistakes quickly and rarely stays rattled.'
};

const attributeWeaknessFragments = {
  Vitality: 'Long conditioning drills expose limited endurance.',
  Strength: 'Struggles when exercises depend on raw force.',
  Agility: 'Movement drills remain somewhat stiff and deliberate.',
  Chakra: 'Sustained chakra exercises tire them quickly.',
  Control: 'Fine chakra exercises are inconsistent.',
  Perception: 'Can miss subtle changes when concentrating on a single task.',
  Resolve: 'Pressure can make otherwise familiar exercises less reliable.'
};

const bonusByDisc = {
  Ninjutsu: ['Chakra Focus', 'Projected Strike', 'Chakra Burst'],
  Taijutsu: ['Sweeping Kick', 'Driving Strike', 'Guard Break'],
  Genjutsu: ['False Sound', 'Distracting Image', 'Minor Veil']
};

function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
function int(rng, min, max) { return Math.floor(rng() * (max - min + 1)) + min; }
function shuffled(rng, arr) { return [...arr].sort(() => rng() - 0.5); }
function clamp(value, min = 0, max = 100) { return Math.max(min, Math.min(max, value)); }
function raiseTo(obj, key, floor, rng, variance = 5) { obj[key] = Math.max(obj[key], int(rng, floor, Math.min(99, floor + variance))); }
function nudge(obj, key, amount) { obj[key] = clamp(obj[key] + amount, 1, 99); }

function assessment(value) {
  if (value >= 68) return 'Excellent';
  if (value >= 58) return 'Good';
  if (value >= 48) return 'Average';
  if (value >= 38) return 'Below Average';
  return 'Poor';
}

function disciplineAssessment(value, hasTechniqueEvidence, rng) {
  // Strong Academy evidence should not randomly disappear. Uncertainty is concentrated
  // around middling students whose record plausibly contains conflicting observations.
  let unknownChance = 0.04;
  if (value >= 65 || value <= 42 || hasTechniqueEvidence) unknownChance = 0.02;
  else if (value >= 45 && value <= 59) unknownChance = 0.22;
  else unknownChance = 0.08;

  if (rng() < unknownChance) return 'Unknown';
  if (value >= 70) return 'Excellent';
  if (value >= 60) return 'Above Average';
  if (value >= 45) return 'Average';
  return 'Needs Work';
}

function coherentAttributes(rng) {
  const profiles = [
    { Vitality: 8, Strength: 8, Agility: -2, Chakra: -4, Control: -4, Perception: 0, Resolve: 4 },
    { Vitality: -4, Strength: -5, Agility: 10, Chakra: 0, Control: 8, Perception: 5, Resolve: -2 },
    { Vitality: 0, Strength: -2, Agility: 1, Chakra: 9, Control: 8, Perception: 1, Resolve: 0 },
    { Vitality: 2, Strength: 1, Agility: 1, Chakra: -2, Control: 2, Perception: 10, Resolve: 6 },
    { Vitality: 2, Strength: 2, Agility: 2, Chakra: 2, Control: 2, Perception: 2, Resolve: 2 },
    { Vitality: -1, Strength: 4, Agility: 7, Chakra: -1, Control: -3, Perception: 0, Resolve: 8 }
  ];
  const profile = pick(rng, profiles);
  const result = {};
  for (const key of Object.keys(profile)) {
    result[key] = clamp(48 + profile[key] + int(rng, -8, 8), 28, 74);
  }
  return result;
}

function growthAptitudes(rng) {
  const keys = ['Vitality', 'Strength', 'Agility', 'Chakra', 'Control', 'Perception', 'Resolve'];
  const values = {};
  for (const k of keys) values[k] = int(rng, 35, 85);
  const exceptional = pick(rng, keys);
  values[exceptional] = int(rng, 82, 96);
  return values;
}

function disciplineAptitudes(rng) {
  const result = {};
  for (const d of DISCIPLINES) result[d] = int(rng, 35, 82);
  if (rng() < 0.18) result[pick(rng, DISCIPLINES)] = int(rng, 82, 96);
  return result;
}

function specialtyAptitudes(rng) {
  return {
    'Ninja Tools': int(rng, 30, 90),
    Summoning: int(rng, 25, 86),
    'Medical Arts': int(rng, 25, 90),
    'Sensory Arts': int(rng, 25, 92),
    'Sealing Arts': int(rng, 25, 90),
    Generalist: int(rng, 35, 85)
  };
}

function toolFamiliarity(rng) {
  const tools = ['Kunai', 'Shuriken', 'Senbon', 'Wire', 'Explosive Tags', 'Blade', 'Staff'];
  const result = {};
  tools.forEach(tool => { result[tool] = int(rng, 2, 28); });
  const favorite = pick(rng, tools);
  result[favorite] = int(rng, 26, 45);
  return result;
}

function applyBackgroundBias(background, attributes, growth, disciplines, specialty, tools, rng) {
  // Background is a nudge, not destiny. It should make a household feel plausible while
  // preserving surprises and students who diverge from their upbringing.
  switch (background.label) {
    case 'Hospital Household':
      nudge(specialty, 'Medical Arts', int(rng, 5, 12));
      nudge(growth, 'Control', int(rng, 2, 6));
      break;
    case 'Weaponsmith Household':
      nudge(specialty, 'Ninja Tools', int(rng, 7, 14));
      nudge(tools, pick(rng, ['Kunai', 'Shuriken', 'Blade', 'Staff']), int(rng, 8, 16));
      break;
    case 'Craft Family':
      nudge(specialty, 'Ninja Tools', int(rng, 3, 8));
      nudge(growth, 'Control', int(rng, 3, 7));
      break;
    case 'Courier Family':
      nudge(growth, 'Agility', int(rng, 4, 9));
      nudge(growth, 'Perception', int(rng, 2, 7));
      break;
    case 'Agricultural Household':
      nudge(growth, 'Vitality', int(rng, 4, 9));
      nudge(growth, 'Strength', int(rng, 3, 8));
      break;
    case 'Archive Household':
      nudge(specialty, 'Sealing Arts', int(rng, 4, 10));
      nudge(disciplines, 'Genjutsu', int(rng, 2, 6));
      break;
    case 'Patrol Family':
      nudge(specialty, 'Sensory Arts', int(rng, 4, 10));
      nudge(growth, 'Resolve', int(rng, 2, 7));
      break;
    case 'Innkeeper Household':
      nudge(growth, 'Perception', int(rng, 3, 8));
      break;
    case 'Shinobi Family':
      nudge(specialty, 'Generalist', int(rng, 3, 8));
      Object.keys(disciplines).forEach(key => nudge(disciplines, key, int(rng, 0, 3)));
      break;
    case 'Founding Family':
      nudge(growth, 'Resolve', int(rng, 2, 7));
      break;
    case 'Refugee Household':
    case 'Village Ward':
      nudge(growth, 'Resolve', int(rng, 2, 8));
      break;
    case 'Merchant Family':
      nudge(growth, 'Perception', int(rng, 2, 6));
      nudge(specialty, 'Generalist', int(rng, 2, 6));
      break;
    default:
      break;
  }

  // Very small present-day echoes are allowed, but background never creates a build by itself.
  if (background.label === 'Agricultural Household') nudge(attributes, 'Vitality', int(rng, 0, 3));
  if (background.label === 'Courier Family') nudge(attributes, 'Agility', int(rng, 0, 3));
}

function applyRareTraitBias(hidden, attributes, growth, disciplines, specialty, tools, rng) {
  const name = hidden[0];
  switch (name) {
    case 'Fine Chakra':
      raiseTo(growth, 'Control', 78, rng, 12);
      raiseTo(specialty, 'Medical Arts', 68, rng, 14);
      raiseTo(specialty, 'Sealing Arts', 68, rng, 14);
      // This is long-term potential, so current Control only receives a modest floor.
      attributes.Control = Math.max(attributes.Control, int(rng, 48, 57));
      break;
    case 'Expansive Chakra':
      raiseTo(growth, 'Chakra', 82, rng, 13);
      attributes.Chakra = Math.max(attributes.Chakra, int(rng, 46, 56));
      break;
    case 'Natural Sensor':
      raiseTo(growth, 'Perception', 78, rng, 12);
      raiseTo(specialty, 'Sensory Arts', 82, rng, 12);
      attributes.Perception = Math.max(attributes.Perception, int(rng, 48, 58));
      break;
    case 'Iron Nerves':
      raiseTo(growth, 'Resolve', 82, rng, 12);
      attributes.Resolve = Math.max(attributes.Resolve, int(rng, 50, 60));
      break;
    case 'Combat Instinct':
      raiseTo(growth, 'Perception', 68, rng, 12);
      raiseTo(growth, 'Resolve', 68, rng, 12);
      nudge(disciplines, 'Taijutsu', int(rng, 3, 8));
      break;
    case 'Fragile Constitution':
      growth.Vitality = Math.min(growth.Vitality, int(rng, 38, 52));
      attributes.Vitality = Math.min(attributes.Vitality, int(rng, 42, 54));
      break;
    case 'Weapon Prodigy': {
      raiseTo(specialty, 'Ninja Tools', 84, rng, 12);
      const favorite = Object.entries(tools).sort((a, b) => b[1] - a[1])[0][0];
      tools[favorite] = Math.max(tools[favorite], int(rng, 40, 55));
      break;
    }
    case 'Late Bloomer': {
      // Keep early numbers unremarkable; the training system will later apply the bloom modifier.
      const keys = shuffled(rng, Object.keys(growth)).slice(0, 2);
      keys.forEach(key => { growth[key] = Math.max(growth[key], int(rng, 66, 78)); });
      break;
    }
    case 'Fast Learner':
    case 'No Rare Trait':
    default:
      break;
  }
}

const basicIllusionStarters = {
  'False Sound': 'Distant Voice', 'Distracting Image': 'Phantom Double', 'Minor Veil': 'False Footing'
};

const natureStarters = {
  Fire: ['Ember Shot', 'Phoenix Ember Volley'],
  Water: ['Water Bullet', 'Water Whip', 'Flowing Guard: Current', 'Surging Current'],
  Earth: ['Stone Shot', 'Mud Bind'],
  Lightning: ['Spark Needle: Precision', 'Lightning Step', 'Static Field']
};
const waterRareStarter = {
  'Chakra Focus': 2, 'Projected Strike': 1, 'Chakra Burst': 3
};

function ninjutsuStart(discipline, stats, sensory, affinity, familiar) {
  if (familiar.includes('Body Flicker Technique')) return familiar;
  if (sensory >= 78 && stats.Perception >= 58 && familiar[0] === 'Chakra Focus') {
    return ['Chakra Pulse: Scan', ...familiar.slice(1)];
  }
  if (discipline < 60 || stats.Control < 52) return familiar;
  if (familiar.length === 2 && discipline >= 87 && stats.Chakra >= 62 && familiar[0] === 'Chakra Burst') {
    return ['Chakra Burst: Shockwave', familiar[1]];
  }
  if (familiar[0] === 'Chakra Focus' && stats.Perception >= 55 && stats.Chakra < 56) {
    return ['Chakra Suppression: Signature Control', ...familiar.slice(1)];
  }
  const choices = natureStarters[affinity];
  if (!choices) return familiar;
  if (familiar.length === 2 && discipline >= 83 && stats.Control >= 58) {
    if (affinity === 'Earth' && stats.Control >= 62 && stats.Resolve >= 59) return ['Earth Wall', 'Anchored Ground'];
    if (affinity === 'Earth' && stats.Perception >= 58) return ['Stone Rampart', 'Ground Snare'];
    const rare = affinity === 'Water' ? waterRareStarter[familiar[0]]
      : affinity === 'Lightning' && (stats.Control < 64 || stats.Vitality < 52) ? 2 : 1;
    return [choices[0], choices[rare]];
  }
  return [choices[0], ...familiar.slice(1)];
}

function startingTechniques(rng, disciplines, attributes, specialty, background, affinity) {
  const base = ['Clone Technique', 'Transformation', 'Substitution'];
  const best = Object.entries(disciplines).sort((a, b) => b[1] - a[1])[0][0];
  const bonusCount = disciplines[best] >= 70 || rng() < 0.35 ? 2 : 1;
  const drafted = shuffled(rng, bonusByDisc[best]).slice(0, bonusCount);
  const mobile = best === 'Ninjutsu' && attributes.Agility >= 60 && attributes.Control >= 55;
  const familiar = drafted.map(label => mobile && label === 'Projected Strike' ? 'Body Flicker Technique' : label);
  if (best === 'Genjutsu' && attributes.Control >= 52 && disciplines.Genjutsu >= 60) {
    if (bonusCount === 2 && disciplines.Genjutsu >= 88 && attributes.Resolve >= 60) {
      return [...base, 'Fear Echo', basicIllusionStarters[familiar[1]]];
    }
    if (bonusCount === 2 && attributes.Resolve >= 58 && familiar[1] === 'Minor Veil') {
      return [...base, 'Genjutsu Release', 'Ally Release'];
    }
    return [...base, basicIllusionStarters[familiar[0]], ...familiar.slice(1)];
  }
  if (background === 'Hospital Household' && !familiar.includes('Body Flicker Technique') &&
      specialty['Medical Arts'] >= 58 && attributes.Control >= 52) {
    if (bonusCount === 2 && attributes.Control >= 62 && specialty['Medical Arts'] >= 85) {
      return [...base, 'Field Stabilization', 'Mystical Palm Technique'];
    }
    if (bonusCount === 2 && specialty['Medical Arts'] >= 66) {
      return [...base, 'Chakra Diagnostic', 'Wound Closure'];
    }
    const firstAid = specialty['Medical Arts'] >= 72 ? 'Field Stabilization' : 'Chakra Diagnostic';
    return [...base, firstAid, ...familiar.slice(1)];
  }
  if (best === 'Ninjutsu') {
    return [...base, ...ninjutsuStart(disciplines.Ninjutsu, attributes, specialty['Sensory Arts'], affinity, familiar)];
  }
  return [...base, ...familiar];
}

function techniqueEvidence(techniques, discipline) {
  if (discipline === 'Ninjutsu' && techniques.some(label =>
    ['Body Flicker Technique', 'Chakra Suppression: Signature Control', 'Chakra Pulse: Scan', 'Chakra Burst: Shockwave',
      ...Object.values(natureStarters).flat(), 'Stone Rampart', 'Ground Snare', 'Anchored Ground'].includes(label))) return true;
  if (discipline === 'Genjutsu' && techniques.some(label =>
    ['Fear Echo', 'Ally Release', ...Object.values(basicIllusionStarters)].includes(label))) return true;
  return (bonusByDisc[discipline] || []).some(t => techniques.includes(t));
}

function buildAcademyRecord(rng, attributes, disciplines, coreTrait) {
  const discSorted = Object.entries(disciplines).sort((a, b) => b[1] - a[1]);
  const attrSorted = Object.entries(attributes).sort((a, b) => b[1] - a[1]);
  const attrLow = [...attrSorted].reverse();
  const fragments = [];

  if (discSorted[0][1] >= 60 && discSorted[0][1] - discSorted[1][1] >= 7) {
    fragments.push(disciplineFragments[discSorted[0][0]]);
  } else if (Math.max(...Object.values(disciplines)) - Math.min(...Object.values(disciplines)) <= 12) {
    fragments.push('Performance is fairly even across the three core disciplines, with no obvious specialty yet.');
  } else {
    fragments.push('Academy performance is uneven, with better results when lessons match their natural approach.');
  }

  if (rng() < 0.58 && attrSorted[0][1] >= 60) {
    fragments.push(attributeStrengthFragments[attrSorted[0][0]]);
  } else if (attrLow[0][1] <= 40) {
    fragments.push(attributeWeaknessFragments[attrLow[0][0]]);
  } else {
    fragments.push(traitAcademyFragments[coreTrait]);
  }

  if (rng() < 0.35 && fragments[1] !== traitAcademyFragments[coreTrait]) {
    fragments.push(traitAcademyFragments[coreTrait]);
  }

  return fragments.slice(0, 2).join(' ');
}

function makeVisualProfile(rng, index) {
  const marker = int(rng, 0, 359);
  return {
    version: 1,
    artSeed: `genin-art-${index}-${int(rng, 100000, 999999)}`,
    ageStage: 'young-genin',
    portraitAsset: null,
    fullBodyAsset: null,
    battleAssetSet: null,
    designStatus: 'placeholder',
    build: pick(rng, builds),
    skinTone: pick(rng, skinTones),
    hairShape: pick(rng, hairShapes),
    hairColor: pick(rng, hairColors),
    eyeColor: pick(rng, eyeColors),
    palette: pick(rng, palettes),
    outfitSilhouette: pick(rng, silhouettes),
    headbandPlacement: pick(rng, headbandPlacements),
    accessory: pick(rng, accessories),
    marker
  };
}

function genOne(rng, index, usedFirstNames, usedSurnames) {
  let firstName = pick(rng, firstNames);
  for (let tries = 0; tries < 20 && usedFirstNames.has(firstName); tries++) firstName = pick(rng, firstNames);
  usedFirstNames.add(firstName);

  let surname = pick(rng, surnames);
  for (let tries = 0; tries < 30 && usedSurnames.has(surname); tries++) surname = pick(rng, surnames);
  usedSurnames.add(surname);

  const name = `${firstName} ${surname}`;
  const attributes = coherentAttributes(rng);
  const growth = growthAptitudes(rng);
  const disciplines = disciplineAptitudes(rng);
  const specialty = specialtyAptitudes(rng);
  const tools = toolFamiliarity(rng);
  const backgroundEntry = pick(rng, backgrounds);
  const core = pick(rng, coreTraits);
  const secondary = pick(rng, secondaryTraits);
  const hidden = pick(rng, hiddenTraits);
  const affinity = pick(rng, AFFINITIES);
  rng(); // Preserve seed sequencing; primary affinity is known on joining.

  applyBackgroundBias(backgroundEntry, attributes, growth, disciplines, specialty, tools, rng);
  applyRareTraitBias(hidden, attributes, growth, disciplines, specialty, tools, rng);

  const techniques = startingTechniques(rng, disciplines, attributes, specialty, backgroundEntry.label, affinity);
  const visualProfile = makeVisualProfile(rng, index);

  const visibleAttributes = {};
  Object.entries(attributes).forEach(([key, value]) => {
    // Perception and Resolve are genuinely hard for an Academy to judge reliably.
    const unknownChance = key === 'Perception' || key === 'Resolve' ? 0.55 : 0;
    visibleAttributes[key] = rng() < unknownChance ? 'Unknown' : assessment(value);
  });

  const discVisible = {};
  Object.entries(disciplines).forEach(([key, value]) => {
    discVisible[key] = disciplineAssessment(value, techniqueEvidence(techniques, key), rng);
  });

  return ensureAttributeGrowth({
    id: `genin-${index}-${Math.floor(rng() * 1e9)}`,
    name,
    age: int(rng, 18, 21),
    gender: pick(rng, genders),
    rank: 'Genin',
    academyRecord: buildAcademyRecord(rng, attributes, disciplines, core),
    firstImpression: firstImpressions[core],
    background: backgroundEntry.label,
    backgroundNote: backgroundEntry.note,
    visualProfile,
    appearance: {
      build: visualProfile.build,
      palette: visualProfile.palette,
      headband: visualProfile.headbandPlacement,
      marker: visualProfile.marker
    },
    visible: {
      attributes: visibleAttributes,
      disciplines: discVisible,
      affinity,
      techniques
    },
    hidden: {
      attributes,
      growth,
      disciplineAptitudes: disciplines,
      specialtyAptitudes: specialty,
      affinity,
      coreTrait: core,
      secondaryTrait: secondary,
      rareTrait: hidden[0],
      rareTraitDescription: hidden[1],
      goal: pick(rng, goals),
      fear: pick(rng, fears),
      toolFamiliarity: tools
    }
  });
}

function texturePass(rng, squad) {
  // Improve narrative/visual contrast without secretly constructing a balanced combat party.
  const coreVals = squad.map(g => g.hidden.coreTrait);
  if (new Set(coreVals).size === 1) {
    const target = squad[int(rng, 1, 2)];
    let replacement = pick(rng, coreTraits);
    for (let i = 0; i < 10 && replacement === coreVals[0]; i++) replacement = pick(rng, coreTraits);
    target.hidden.coreTrait = replacement;
    target.firstImpression = firstImpressions[replacement];
    target.academyRecord = buildAcademyRecord(rng, target.hidden.attributes, target.hidden.disciplineAptitudes, replacement);
  }

  const backgroundVals = squad.map(g => g.background);
  if (new Set(backgroundVals).size === 1) {
    const target = squad[int(rng, 1, 2)];
    let replacement = pick(rng, backgrounds);
    for (let i = 0; i < 10 && replacement.label === backgroundVals[0]; i++) replacement = pick(rng, backgrounds);
    target.background = replacement.label;
    target.backgroundNote = replacement.note;
  }

  const paletteVals = squad.map(g => g.visualProfile.palette);
  if (new Set(paletteVals).size === 1) {
    const target = squad[int(rng, 1, 2)];
    let replacement = pick(rng, palettes);
    for (let i = 0; i < 10 && replacement === paletteVals[0]; i++) replacement = pick(rng, palettes);
    target.visualProfile.palette = replacement;
    target.appearance.palette = replacement;
  }

  return squad;
}

export function generateSquad(seed) {
  const rng = rngFromSeed(seed);
  const usedFirstNames = new Set();
  const usedSurnames = new Set();
  const squad = [0, 1, 2].map(i => genOne(rng, i, usedFirstNames, usedSurnames));
  return texturePass(rng, squad);
}

export function makeSeed() {
  const words = ['firstlight', 'river', 'cedar', 'ember', 'mist', 'stone', 'dawn', 'valley', 'crane', 'lantern'];
  const a = words[Math.floor(Math.random() * words.length)];
  const b = words[Math.floor(Math.random() * words.length)];
  return `${a}-${b}-${Math.floor(Math.random() * 999999).toString().padStart(6, '0')}`;
}
