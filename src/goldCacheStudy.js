// Disposable Gold economy study. This module does not feed the campaign sampler.
import {CHEST_TABLES, weightedChoice} from './dRankBalance.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {equipmentById} from './equipment.js';
import {rngFromSeed} from './generator.js';
import {goldPassiveGear,goldRewardOdds,goldSignatureFor,replaceGoldSupply,rollGoldReward,SIGNATURE_HUNT_WEIGHTS} from './goldChestLoot.js';

export const GOLD_STUDY_WEIGHTS = Object.freeze({supplies:78, passive:12, signature:10});
const variants = Object.freeze({
  b:{name:'B · Current Playtest',weights:GOLD_STUDY_WEIGHTS},
  c:{name:'C · Signature Hunt',weights:SIGNATURE_HUNT_WEIGHTS},
});
const goldStudyVariant = balance => Object.hasOwn(variants,balance) ? variants[balance] : variants.b;
export const goldStudyCase = loot => ['supplies','passive','signature','roll'].find(key => loot === 'gold-' + key) || null;

export function goldStudySummary(balance) {
  const {name,weights} = goldStudyVariant(balance);
  return [name, ...Object.entries(weights).map(([kind,weight]) =>
    weight + '% ' + (kind === 'supplies' ? 'unchanged supplies' : kind + ' gear'))].join(' · ');
}

export function goldStudyOdds(contract, balance) {
  return goldRewardOdds(contract,goldStudyVariant(balance).weights);
}

// The paired rolls share the base bundle, category roll and any replacement
// slot roll for both options. A URL seed changes the sample without touching a campaign seed.
function rollGoldStudy(rewardsId, contract, balance, seed) {
  const validSeed = typeof seed === 'string' && /^[a-zA-Z0-9_-]{1,24}$/.test(seed) ? seed : 'sample-1';
  const rng = rngFromSeed(`gold-loot-study:${contract}:${rewardsId}:${validSeed}`);
  const {items:base} = weightedChoice(CHEST_TABLES.Gold,rng());
  return rollGoldReward(base,contract,goldStudyVariant(balance).weights,rng);
}

// Named fixtures deliberately show each branch, rather than making testers
// reroll. The roll option uses the actual weighted preview-only sampler.
export function goldStudyTreasure(treasure, contract, sample, threeSlots = false, {balance,seed} = {}) {
  const signature = goldSignatureFor(contract);
  if (!signature || !goldStudyCase('gold-' + sample) || treasure?.tier !== 'Gold' ||
      treasure.kind !== 'chest' || treasure.status !== 'unopened' || !treasure.contents) return treasure;
  const base = CHEST_TABLES.Gold[threeSlots ? 3 : 0].items;
  const exampleGear = sample === 'signature' ? signature : sample === 'passive' ? goldPassiveGear[0] : null;
  const rolled = sample === 'roll' ? rollGoldStudy(treasure.id,contract,balance,seed) : {
    gear:exampleGear,items:exampleGear ? replaceGoldSupply(base,threeSlots ? 'smoke-bomb' : 'concentrated-ration') : {...base},
  };
  const {gear,items} = rolled;
  const labels = Object.entries(items).map(([id,count]) => FIELD_ITEM_LIBRARY[id].label + ' ×' + count);
  if (gear) labels.push(equipmentById(gear).label + ' ×1');
  const {equipment:_previousEquipment,...contents} = treasure.contents;
  return {...treasure,contents:{...contents,items,
    ...(gear ? {equipment:{[gear]:1}} : {}),label:labels.join(' · ')}};
}
