import { SHALLOWS_ACTION_DELAY } from './chartedBattlefield.js';

// These are story illustrations, not tactical map art or tile definitions.
const legacyReedScene = '/images/reed-crossing-survey-v205.webp';
const crossing = Object.freeze({
  src: '/images/mission-route/reed-footbridge-cel.webp',
  fallbackSrc: legacyReedScene,
  alt: 'A dry timber footbridge over pale reed-bank shallows and the dark, faster channel at Reed Crossing',
  position: '55% 57%'
});
const artByBeat = Object.freeze({
  departure: Object.freeze({
    src: '/images/mission-preparation/courtyard-cel.webp',
    alt: 'The sunlit courtyard before the squad travels from Dawn to Reed Crossing',
    position: '50% 47%'
  }),
  travel: crossing,
  contact: crossing,
  handoff: Object.freeze({
    src: '/images/mission-route/reed-banks-cel.webp',
    fallbackSrc: legacyReedScene,
    alt: 'Light mist lifting from the shallow reed beds and footbridge on the far bank of Reed Crossing',
    position: '56% 59%'
  }),
  return: Object.freeze({
    src: '/images/mission-board/mission-hall-cel.webp',
    alt: 'The village mission hall where the squad files the crossing survey',
    position: '50% 56%'
  })
});

export function reedRouteArt(beat) {
  return Object.hasOwn(artByBeat, beat) ? artByBeat[beat] : artByBeat.travel;
}

// Used only when the live encounter identifies the current Reed Islet rules.
export const REED_ROUTE_TERRAIN = Object.freeze([
  Object.freeze({
    id: 'bridge',
    label: 'Dry footbridge',
    tag: 'Dry footing',
    detail: 'Breakable timber mantlets provide cover along the bridge.',
    cue: 'Warm brown timber planks'
  }),
  Object.freeze({
    id: 'shallows',
    label: 'Walkable shallows',
    tag: 'Chakra Control',
    detail: `A slip ends movement and adds +${SHALLOWS_ACTION_DELAY} Delay. Your action remains available.`,
    cue: 'Pale ripples over visible stones'
  }),
  Object.freeze({
    id: 'rough',
    label: 'Rough current',
    tag: 'Blocked',
    detail: 'The deep channel is impassable.',
    cue: 'Dark flow with broken white foam'
  })
]);
