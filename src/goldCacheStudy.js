// Disposable Gold economy study. This module does not feed the campaign sampler.
import {CHEST_TABLES, weightedChoice} from './dRankBalance.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {equipmentById} from './equipment.js';
import {rngFromSeed} from './generator.js';

export const GOLD_STUDY_WEIGHTS = Object.freeze({supplies:78, passive:12, signature:10});
const variants = Object.freeze({
  b:{name:'B · Current Playtest',weights:GOLD_STUDY_WEIGHTS},
  c:{name:'C · Signature Hunt',weights:Object.freeze({supplies:70,passive:10,signature:20})},
});
const goldStudyVariant = balance => Object.hasOwn(variants,balance) ? variants[balance] : variants.b;
const passiveGear = ['trail-canteen', 'weatherproof-cloak'];
const signatureByRoute = {cat:'calico-scout-hood', herb:'silverleaf-hand-wraps'};
export const goldStudyCase = loot => ['supplies','passive','signature','roll'].find(key => loot === 'gold-' + key) || null;
const slotsIn = items => Object.entries(items).flatMap(([id,count]) => Array(count).fill(id));
const signatureFor = contract => Object.hasOwn(signatureByRoute,contract) ? signatureByRoute[contract] : null;

export function goldStudySummary(balance) {
  const {name,weights} = goldStudyVariant(balance);
  return [name, ...Object.entries(weights).map(([kind,weight]) =>
    weight + '% ' + (kind === 'supplies' ? 'unchanged supplies' : kind + ' gear'))].join(' · ');
}

function replaceSupply(items, id) {
  const next = {...items};
  if (--next[id] === 0) delete next[id];
  return next;
}

// A gear outcome replaces one randomly selected supply slot, not a whole
// stack. Enumerate slots to get exact per-item appearance odds before opening.
export function goldStudyOdds(contract, balance) {
  const weights = new Map();
  const variant = goldStudyVariant(balance).weights;
  const add = (items, gearId, weight) => {
    for (const id of Object.keys(items)) weights.set(id, (weights.get(id) || 0) + weight);
    if (gearId) {
      const id = 'gear:' + gearId;
      weights.set(id, (weights.get(id) || 0) + weight);
    }
  };
  const signature = signatureFor(contract);
  if (!signature) return [];
  for (const {items,weight} of CHEST_TABLES.Gold) {
    add(items, null, 6 * weight * variant.supplies);
    const slots = slotsIn(items);
    for (const id of slots) {
      const rest = replaceSupply(items,id), unit = 6 * weight / slots.length;
      for (const gear of passiveGear) add(rest, gear, unit * variant.passive / passiveGear.length);
      add(rest, signature, unit * variant.signature);
    }
  }
  return [...weights].map(([itemId,weight]) => ({itemId,percent:weight/600})).sort((a,b)=>b.percent-a.percent);
}

// The paired rolls share the base bundle, slot roll, and category roll for
// both options. A URL seed changes the sample without touching a campaign seed.
function rollGoldStudy(rewardsId, contract, signature, balance, seed) {
  const validSeed = typeof seed === 'string' && /^[a-zA-Z0-9_-]{1,24}$/.test(seed) ? seed : 'sample-1';
  const rng = rngFromSeed(`gold-loot-study:${contract}:${rewardsId}:${validSeed}`);
  const {items:base} = weightedChoice(CHEST_TABLES.Gold,rng());
  const rows = Object.entries(goldStudyVariant(balance).weights).map(([kind,weight])=>({kind,weight}));
  const {kind} = weightedChoice(rows,rng());
  if (kind === 'supplies') return {items:{...base},gear:null};
  const slots = slotsIn(base);
  const slot = slots[Math.floor(rng() * slots.length)];
  const gear = kind === 'signature' ? signature : passiveGear[Math.floor(rng() * passiveGear.length)];
  return {items:replaceSupply(base,slot),gear};
}

// Named fixtures deliberately show each branch, rather than making testers
// reroll. The roll option uses the actual weighted preview-only sampler.
export function goldStudyTreasure(treasure, contract, sample, threeSlots = false, {balance,seed} = {}) {
  const signature = signatureFor(contract);
  if (!signature || !goldStudyCase('gold-' + sample) || treasure?.tier !== 'Gold' ||
      treasure.kind !== 'chest' || treasure.status !== 'unopened' || !treasure.contents) return treasure;
  const base = CHEST_TABLES.Gold[threeSlots ? 3 : 0].items;
  const exampleGear = sample === 'signature' ? signature : sample === 'passive' ? passiveGear[0] : null;
  const rolled = sample === 'roll' ? rollGoldStudy(treasure.id,contract,signature,balance,seed) : {
    gear:exampleGear,items:exampleGear ? replaceSupply(base,threeSlots ? 'smoke-bomb' : 'concentrated-ration') : {...base},
  };
  const {gear,items} = rolled;
  const labels = Object.entries(items).map(([id,count]) => FIELD_ITEM_LIBRARY[id].label + ' ×' + count);
  if (gear) labels.push(equipmentById(gear).label + ' ×1');
  const {equipment:_previousEquipment,...contents} = treasure.contents;
  return {...treasure,contents:{...contents,items,
    ...(gear ? {equipment:{[gear]:1}} : {}),label:labels.join(' · ')}};
}
