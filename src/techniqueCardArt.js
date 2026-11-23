const assetRoot = `${import.meta.env.BASE_URL}images/creator/`;

// List a technique here once both of its custom assets are available.
const illustratedTechniques = new Set([
  'ally-release',
  'analyze',
  'attraction-seal',
  'basic-chakra-sense',
  'binding-seal',
  'body-flicker',
  'burn-treatment',
  'burst-step',
  'chakra-burst',
  'chakra-diagnostic',
  'chakra-guard',
  'chakra-reserve-seal',
  'chakra-stimulus',
  'chakra-thread',
  'cinder-flick',
  'cinder-veil',
  'clearing-gust',
  'clone-technique',
  'covering-retreat',
  'crosswind-nudge',
  'distracting-image',
  'driving-strike',
  'earthen-brace',
  'earthen-guard',
  'ember-shot',
  'emergency-stabilization',
  'expanded-storage-seal',
  'false-sound',
  'fan-the-embers',
  'field-extraction',
  'field-stabilization',
  'flash-step',
  'flowing-guard',
  'focused-gust',
  'fortifying-seal',
  'gale-step',
  'genjutsu-release',
  'gravel-rise',
  'guard-break',
  'healing-palm',
  'hindering-seal',
  'hooking-arm',
  'kunai-throw',
  'low-feint',
  'minor-barrier-seal',
  'minor-veil',
  'nerve-release',
  'precision-palm',
  'puppet-brace',
  'puppet-deployment',
  'puppet-strike',
  'purifying-pulse',
  'quick-footwork',
  'repulsion-seal',
  'restorative-palm',
  'route-callout',
  'seal-break',
  'senbon-throw',
  'shoulder-check',
  'shuriken-toss',
  'spark-needle',
  'static-pulse',
  'static-touch',
  'stone-spear',
  'storage-seal',
  'straight-punch',
  'substitution',
  'swaying-floor',
  'sweeping-kick',
  'target-callout',
  'transformation',
  'trauma-guard',
  'water-bullet',
  'water-jet',
  'water-splash',
  'wind-cutter',
  'wound-closure',
  'wrist-tap',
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
