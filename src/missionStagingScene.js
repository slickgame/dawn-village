import { isCourierExtractionArchetype } from './missionGeneration.js';
import { missionScene } from './missionPresentation.jsx';

// Staging art is an editorial illustration, not the playable map.
export function missionStagingScene(mission) {
  return isCourierExtractionArchetype(mission?.archetype)
    ? '/images/mission-preparation/hoshino-gate-cel.webp'
    : missionScene(mission);
}
