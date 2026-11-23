const assetRoot = `${import.meta.env.BASE_URL}images/creator/`;

// List a technique here once both of its custom assets are available.
const illustratedTechniques = new Set([
  'ally-release',
  'analyze',
  'basic-chakra-sense',
  'body-flicker',
  'burst-step',
  'chakra-burst',
  'chakra-guard',
  'chakra-thread',
  'cinder-veil',
  'clone-technique',
  'covering-retreat',
  'driving-strike',
  'earthen-guard',
  'ember-shot',
  'emergency-stabilization',
  'false-sound',
  'flash-step',
  'flowing-guard',
  'gale-step',
  'genjutsu-release',
  'guard-break',
  'healing-palm',
  'kunai-throw',
  'low-feint',
  'minor-veil',
  'puppet-deployment',
  'puppet-strike',
  'restorative-palm',
  'senbon-throw',
  'shuriken-toss',
  'spark-needle',
  'stone-spear',
  'straight-punch',
  'substitution',
  'sweeping-kick',
  'transformation',
  'water-bullet',
  'wind-cutter',
]);

const affinities = new Map([
  ['Earth', 'earth'],
  ['Fire', 'fire'],
  ['Lightning', 'lightning'],
  ['Water', 'water'],
  ['Wind', 'wind'],
]);

const disciplineArt = new Map([
  ['Genjutsu', 'disciplines/genjutsu.webp'],
  ['Ninjutsu', 'disciplines/ninjutsu.webp'],
  ['Taijutsu', 'disciplines/taijutsu.webp'],
]);

const specialtyArt = new Map([
  ['Medical', ['medical-healing', 'medical-arts']],
  ['Puppetry', ['puppetry-control', 'puppetry']],
  ['Sealing Arts', ['sealing-restraint-and-containment', 'sealing-arts']],
  ['Sensory Arts', ['sensory-detection-and-tracking', 'sensory-arts']],
  ['Summoning', ['summoning-frog', 'summoning']],
  ['Weapon Arts', ['ninja-tools-thrown-weapons', 'ninja-tools']],
]);

export function techniqueCardArt(technique) {
  if (illustratedTechniques.has(technique.id)) {
    const path = `${assetRoot}techniques/${technique.id}`;
    return {background: `${path}-card.webp`, icon: `${path}-icon.webp`, dedicated: true};
  }

  const affinity = affinities.get(technique.element);
  if (affinity) {
    const path = `${assetRoot}affinity/${affinity}`;
    return {background: `${path}-detail.webp`, icon: `${path}-card.webp`};
  }

  const discipline = disciplineArt.get(technique.category);
  if (discipline) {
    const path = `${assetRoot}${discipline}`;
    return {background: path, icon: path};
  }

  const [background, icon] = specialtyArt.get(technique.category) ?? ['generalist-combat', 'generalist'];
  return {
    background: `${assetRoot}specialty-branches/${background}.webp`,
    icon: `${assetRoot}specialty-icons/${icon}.webp`,
  };
}
