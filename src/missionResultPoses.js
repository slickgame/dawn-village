// These are stable artwork IDs, not generated squad names or editable URLs.
const JONIN_ID = 'player-jonin';
export const MISSION_RESULT_ART_IDS = Object.freeze([
  'kaori', 'toma', 'minori', 'sora', 'kohana',
  'nobu', 'kiko', 'ren', 'sade', JONIN_ID,
]);
const geninArtIds = new Set(MISSION_RESULT_ART_IDS.filter(id => id !== JONIN_ID));
const poseBase = '/images/mission-result-poses';

/**
 * Resolve a full-body portrait for the two settled crossing outcomes.
 * A slip can still earn Control, and this lookup does not change its outcome.
 */
export function getMissionResultPose(run, actorId, treatment) {
  const pose = treatment === 'steady' ? 'success' : treatment === 'slipped' ? 'failure' : null;
  if (!pose || typeof actorId !== 'string' || !actorId) return null;
  if (actorId === JONIN_ID) return `${poseBase}/${JONIN_ID}-${pose}.webp`;
  const visual = Array.isArray(run?.squad)
    ? run.squad.find(member => member?.id === actorId)?.visualProfile
    : null;
  const artId = visual?.artSetId || visual?.libraryAssetId;
  return geninArtIds.has(artId) ? `${poseBase}/${artId}-${pose}.webp` : null;
}
