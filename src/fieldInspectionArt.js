import { getEnemyAsset } from './enemyAssets.js';
import { getGeninPortrait } from './geninAssets.js';
import { summonArt } from './summonArt.js';
import { joninPortrait } from './joninPortrait.js';

export const anonymousSeal = '/images/ui/sensory-seal/anonymous.webp';
export const fieldRecordArt = '/images/ui/sensory-seal/field-record.webp';
const tricksterPortrait = '/images/ui/sensory-seal/trickster.webp';

/** Call only after this fighter has been visually identified. */
export function seenFighterArt(unit) {
  if (unit.catFormPose) return {art: '/assets/enemies/mutant_cat/mutant_cat_' + unit.catFormPose + '.png', artFit:'contain'};
  if (unit.kind === 'jonin') return {art:joninPortrait, archiveArt:'/images/ui/seal-archive/portrait-jonin.webp', artFit:'cover'};
  if (unit.kind === 'genin') {
    const portrait = getGeninPortrait(unit.sourceStudent);
    return portrait ? {art:portrait, artFit:'cover'} : {art:fieldRecordArt, artFit:'contain'};
  }
  if (unit.kind === 'enemy') {
    if (unit.name === 'Roadside Trickster' || (unit.name === 'Hired Shinobi' && unit.role === 'Trickster')) {
      return {art:tricksterPortrait, archiveArt:'/images/ui/seal-archive/portrait-trickster.webp', artFit:'cover'};
    }
    return {art:getEnemyAsset(unit) || fieldRecordArt, artFit:'contain'};
  }
  return {art:summonArt(unit) || fieldRecordArt, artFit:'contain'};
}

export function fieldObjectImage(object) {
  if (object.kind === 'escort-exit') return '/images/battlefields/lantern-run-exit.webp';
  const artwork = { gold: 'gold-purse', 'mission-item': 'mission-scroll', 'escort-courier': 'civilian', chest: object.opened ? 'chest-open' : object.tier ? 'chest-closed' : 'chest-unlocked' };
  return '/images/map-objects/' + (artwork[object.kind] || object.kind) + '.webp';
}
