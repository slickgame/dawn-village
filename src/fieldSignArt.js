import {getGeninAsset, PROTOTYPE_VISUAL_ORDER} from './geninAssets.js';

const joninPortrait = new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png', import.meta.url).href;
const poseRoot = '/images/hand-sign-practice/v247/poses';

/** Shared field-practice art follows saved appearance keys, never display names. */
export function fieldSignArtFor(run, actorId) {
  const student = run.squad.find(person => person.id === actorId);
  const isJonin = actorId === 'player-jonin';
  const artId = isJonin ? 'jonin' : student?.visualProfile?.artSetId || student?.visualProfile?.libraryAssetId;
  const registered = isJonin || PROTOTYPE_VISUAL_ORDER.includes(artId);
  const pose = registered ? `${poseRoot}/${artId}.webp` : null;
  const portrait = isJonin ? joninPortrait : student && getGeninAsset(student);
  return {artId, pose, portrait, sources:[pose, portrait].filter(Boolean)};
}
