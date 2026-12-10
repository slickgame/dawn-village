// Story illustrations are presentation only. The Roadblock combat map still
// supplies its own background, terrain, tile positions and legal moves.
const dawnCourtyard = '/images/mission-preparation/courtyard-cel.webp';
const lanternGate = '/images/mission-preparation/hoshino-gate-cel.webp';
const villageRoad = '/images/mission-debrief/dawn-return-cel.webp';

const artByBeat = Object.freeze({
  departure: Object.freeze({
    src: dawnCourtyard,
    alt: 'The sunlit courtyard outside the Dawn Village mission office',
    position: '50% 47%'
  }),
  travel: Object.freeze({
    src: lanternGate,
    alt: 'The wooded road and lantern gate at Hoshino Crossing',
    position: '50% 52%'
  }),
  contact: Object.freeze({
    src: '/images/mission-route/hoshino-old-roadblock-cel.webp',
    fallbackSrc: lanternGate,
    alt: 'The old Hoshino roadblock in a wooded crossing at dusk',
    position: '55% 55%'
  }),
  handoff: Object.freeze({
    src: lanternGate,
    alt: 'A warm lantern at the Hoshino Crossing gate',
    position: '59% 57%'
  }),
  return: Object.freeze({
    src: villageRoad,
    alt: 'Lanterns along the village road as the squad returns to Dawn',
    position: '50% 60%'
  })
});

export function roadblockFieldArt(beat) {
  return Object.hasOwn(artByBeat, beat) ? artByBeat[beat] : artByBeat.travel;
}
