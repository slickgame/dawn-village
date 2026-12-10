import { missionScene } from './missionPresentation.jsx';
import { reedRouteArt } from './reedRoutePresentation.js';
import { roadblockFieldArt } from './roadblockFieldPresentation.js';

const lanternView = {
  src: '/images/mission-board/reward-ledger/lantern-scene.webp',
  fallbackSrc: '/images/backgrounds/hoshino-crossing-south.webp',
  alt: 'Lanterns lighting the road through Hoshino Crossing at sunset', position: 'center 51%'
};
const villageHall = {
  src: '/images/mission-board/mission-hall-cel.webp', alt: 'The Dawn Village mission hall', position: 'center 55%'
};

// These are the painted routes, never the grid combat view. Keep the same
// landscape behind the graph even when the briefing image changes by beat.
export function missionGuidedArt(mission, beat = 'travel') {
  if (mission?.archetype === 'reed-survey') {
    return { background: reedRouteArt('travel'), scene: reedRouteArt(beat === 'travel' ? 'handoff' : beat) };
  }
  if (mission?.archetype === 'roadblock-escape') {
    return { background: roadblockFieldArt('contact'), scene: roadblockFieldArt(beat) };
  }
  if (mission?.archetype === 'lantern-run') {
    return { background: lanternView, scene: beat === 'return' ? villageHall : lanternView };
  }
  const terrain = mission?.route?.terrain || mission?.terrain;
  const landscape = {
    src: missionScene(mission), fallbackSrc: '/images/mission-preparation/hoshino-gate-cel.webp',
    alt: mission?.destination || terrain || 'The countryside beyond Dawn Village', position: 'center 52%'
  };
  return { background: landscape, scene: beat === 'return' ? villageHall : landscape };
}
