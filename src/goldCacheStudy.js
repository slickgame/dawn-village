// Disposable Gold economy study. This module does not feed the campaign sampler.
import {CHEST_TABLES} from './dRankBalance.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {equipmentById} from './equipment.js';

export const GOLD_STUDY_WEIGHTS = Object.freeze({supplies:78, passive:12, signature:10});
const passiveGear = ['trail-canteen', 'weatherproof-cloak'];
const signatureByRoute = {cat:'calico-scout-hood', herb:'silverleaf-hand-wraps'};
export const goldStudyCase = loot => Object.keys(GOLD_STUDY_WEIGHTS).find(key => loot === 'gold-' + key) || null;
export const goldStudySummary = Object.entries(GOLD_STUDY_WEIGHTS)
  .map(([key,weight]) => weight + '% ' + (key === 'supplies' ? 'unchanged supplies' : key + ' gear')).join(' · ');

function replaceSupply(items, id) {
  const next = {...items};
  if (--next[id] === 0) delete next[id];
  return next;
}

// A gear outcome replaces one randomly selected supply slot, not a whole
// stack. Enumerate slots to get exact per-item appearance odds before opening.
export function goldStudyOdds(contract) {
  const weights = new Map();
  const add = (items, gearId, weight) => {
    for (const id of Object.keys(items)) weights.set(id, (weights.get(id) || 0) + weight);
    if (gearId) {
      const id = 'gear:' + gearId;
      weights.set(id, (weights.get(id) || 0) + weight);
    }
  };
  const signature = signatureByRoute[contract];
  if (!signature) return [];
  for (const {items,weight} of CHEST_TABLES.Gold) {
    add(items, null, 6 * weight * GOLD_STUDY_WEIGHTS.supplies);
    const slots = Object.entries(items).flatMap(([id,count]) => Array(count).fill(id));
    for (const id of slots) {
      const rest = replaceSupply(items,id), unit = 6 * weight / slots.length;
      for (const gear of passiveGear) add(rest, gear, unit * GOLD_STUDY_WEIGHTS.passive / passiveGear.length);
      add(rest, signature, unit * GOLD_STUDY_WEIGHTS.signature);
    }
  }
  return [...weights].map(([itemId,weight]) => ({itemId,percent:weight/600})).sort((a,b)=>b.percent-a.percent);
}

// Named fixtures deliberately show each branch, rather than making testers
// reroll. Both base bundles are entries from the existing Gold supply table.
export function goldStudyTreasure(treasure, contract, sample, threeSlots = false) {
  const signature = signatureByRoute[contract];
  if (!signature || !Object.hasOwn(GOLD_STUDY_WEIGHTS,sample) || treasure?.tier !== 'Gold' ||
      treasure.kind !== 'chest' || treasure.status !== 'unopened' || !treasure.contents) return treasure;
  const base = CHEST_TABLES.Gold[threeSlots ? 3 : 0].items;
  const gear = sample === 'signature' ? signature : sample === 'passive' ? passiveGear[0] : null;
  const items = gear ? replaceSupply(base,threeSlots ? 'smoke-bomb' : 'concentrated-ration') : {...base};
  const labels = Object.entries(items).map(([id,count]) => FIELD_ITEM_LIBRARY[id].label + ' ×' + count);
  if (gear) labels.push(equipmentById(gear).label + ' ×1');
  return {...treasure,contents:{...treasure.contents,items,
    ...(gear ? {equipment:{[gear]:1}} : {}),label:labels.join(' · ')}};
}
