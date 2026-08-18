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
  'Lena', 'Orin', 'Yuna', 'Marek', 'Tala', 'Eli', 'Nari', 'Zhen', 'Mina', 'Riku'
];
const surnames = [
  'Vale', 'Senn', 'Mori', 'Daro', 'Ori', 'Kade', 'Vey', 'Arashi', 'Ren', 'Sol',
  'Noren', 'Tavi', 'Ishar', 'Mako', 'Sorin', 'Vara', 'Kest', 'Ari', 'Dane', 'Rook'
];
const genders = ['Girl', 'Boy', 'Girl', 'Boy', 'Nonbinary'];
const builds = ['small and wiry', 'lean', 'compact and athletic', 'tall and narrow', 'solidly built', 'short and quick-footed'];
const palettes = ['indigo and cream', 'charcoal and rust', 'slate and violet', 'brown and muted gold', 'navy and pale gray', 'deep plum and charcoal'];
const headbandPlacements = ['forehead', 'upper arm', 'neck', 'belt', 'forehead', 'forehead'];
const backgrounds = [
  ['Civilian Household', 'No established shinobi tradition; Academy instructors describe strong independence.'],
  ['Shinobi Family', 'Raised around mission stories and basic field discipline from an early age.'],
  ['Merchant Family', 'Comfortable speaking with strangers and unusually aware of routes, prices, and supplies.'],
  ['Refugee Household', 'Family settled in Dawn after leaving a neighboring region several years ago.'],
  ['Craft Family', 'Grew up around careful handwork, repair tools, and practical problem solving.'],
  ['Founding Family', 'Family has lived in Dawn since its earliest years; expectations are quietly high.'],
  ['Hospital Household', 'Familiar with recovery wards and basic first-aid routines, but has no formal medical training.'],
  ['Weaponsmith Household', 'Comfortable around field equipment and spends more time than average at the practice range.']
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
const academyNotes = [
  'Learns quickly but occasionally ignores instructions during sparring.',
  'Reliable in drills; tends to hesitate before committing to risky decisions.',
  'Physical scores are strong, though chakra exercises remain inconsistent.',
  'Quiet in class but unusually attentive during demonstrations.',
  'Shows strong initiative and sometimes takes over group exercises without being asked.',
  'Average written scores; markedly better performance when lessons become practical.',
  'Works well with partners but becomes frustrated when progress feels slow.',
  'Frequently notices mistakes in demonstrations before other students do.',
  'Consistent across subjects with no obvious standout area yet.',
  'High effort, uneven results, and unusually strong persistence after failure.'
];

function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
function int(rng, min, max) { return Math.floor(rng() * (max - min + 1)) + min; }
function shuffled(rng, arr) { return [...arr].sort(() => rng() - 0.5); }

function assessment(value) {
  if (value >= 68) return 'Excellent';
  if (value >= 58) return 'Good';
  if (value >= 48) return 'Average';
  if (value >= 38) return 'Below Average';
  return 'Poor';
}

function disciplineAssessment(value, unknownChance, rng) {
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
    result[key] = Math.max(28, Math.min(74, 48 + profile[key] + int(rng, -8, 8)));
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

function startingTechniques(rng, disc) {
  const base = ['Clone Technique', 'Transformation', 'Substitution'];
  const bonusByDisc = {
    Ninjutsu: ['Chakra Focus', 'Projected Strike', 'Chakra Burst'],
    Taijutsu: ['Sweeping Kick', 'Driving Strike', 'Guard Break'],
    Genjutsu: ['False Sound', 'Distracting Image', 'Minor Veil']
  };
  const best = Object.entries(disc).sort((a,b)=>b[1]-a[1])[0][0];
  const bonus = shuffled(rng, bonusByDisc[best]).slice(0, rng() < 0.4 ? 2 : 1);
  return [...base, ...bonus];
}

function toolFamiliarity(rng) {
  const tools = ['Kunai', 'Shuriken', 'Senbon', 'Wire', 'Explosive Tags', 'Blade', 'Staff'];
  const o = {};
  tools.forEach(t => o[t] = int(rng, 2, 28));
  const favorite = pick(rng, tools);
  o[favorite] = int(rng, 26, 45);
  return o;
}

function genOne(rng, index, usedNames) {
  let name;
  for (let tries = 0; tries < 20; tries++) {
    name = `${pick(rng, firstNames)} ${pick(rng, surnames)}`;
    if (!usedNames.has(name)) break;
  }
  usedNames.add(name);

  const attributes = coherentAttributes(rng);
  const growth = growthAptitudes(rng);
  const disciplines = disciplineAptitudes(rng);
  const specialty = specialtyAptitudes(rng);
  const [background, backgroundNote] = pick(rng, backgrounds);
  const core = pick(rng, coreTraits);
  let secondary = pick(rng, secondaryTraits);
  const hidden = pick(rng, hiddenTraits);
  const affinity = pick(rng, AFFINITIES);
  const knownAffinity = rng() < 0.22;

  const visibleAttributes = {};
  Object.entries(attributes).forEach(([k,v]) => {
    const isUnknown = (k === 'Perception' || k === 'Resolve') && rng() < 0.55;
    visibleAttributes[k] = isUnknown ? 'Unknown' : assessment(v);
  });

  const discVisible = {};
  Object.entries(disciplines).forEach(([k,v]) => {
    discVisible[k] = disciplineAssessment(v, 0.18, rng);
  });

  return {
    id: `genin-${index}-${Math.floor(rng()*1e9)}`,
    name,
    age: int(rng, 12, 15),
    gender: pick(rng, genders),
    rank: 'Genin',
    academyRecord: pick(rng, academyNotes),
    background,
    backgroundNote,
    appearance: {
      build: pick(rng, builds),
      palette: pick(rng, palettes),
      headband: pick(rng, headbandPlacements),
      marker: int(rng, 0, 359)
    },
    visible: {
      attributes: visibleAttributes,
      disciplines: discVisible,
      affinity: knownAffinity ? affinity : 'Untested',
      techniques: startingTechniques(rng, disciplines)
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
      toolFamiliarity: toolFamiliarity(rng)
    }
  };
}

function texturePass(rng, squad) {
  // Avoid three identical core traits/backgrounds/visual palettes without creating RPG role balance.
  const fields = [
    ['hidden', 'coreTrait', coreTraits],
    [null, 'background', backgrounds.map(x => x[0])],
    ['appearance', 'palette', palettes]
  ];
  for (const [root, key, pool] of fields) {
    const vals = squad.map(g => root ? g[root][key] : g[key]);
    if (new Set(vals).size === 1) {
      const target = squad[int(rng, 1, 2)];
      let replacement = pick(rng, pool);
      for (let i=0; i<10 && replacement === vals[0]; i++) replacement = pick(rng, pool);
      if (root) target[root][key] = replacement;
      else target[key] = replacement;
    }
  }
  return squad;
}

export function generateSquad(seed) {
  const rng = rngFromSeed(seed);
  const usedNames = new Set();
  const squad = [0,1,2].map(i => genOne(rng, i, usedNames));
  return texturePass(rng, squad);
}

export function makeSeed() {
  const words = ['firstlight','river','cedar','ember','mist','stone','dawn','valley','crane','lantern'];
  const a = words[Math.floor(Math.random()*words.length)];
  const b = words[Math.floor(Math.random()*words.length)];
  return `${a}-${b}-${Math.floor(Math.random()*999999).toString().padStart(6,'0')}`;
}
