import {CHEST_TABLES,weightedChoice} from './dRankBalance.js';
import {rngFromSeed} from './generator.js';

export const GOLD_SIGNATURE_ROUTE_VERSION = 49;
export const SIGNATURE_HUNT_WEIGHTS = Object.freeze({supplies:70,passive:10,signature:20});
export const goldPassiveGear = Object.freeze(['trail-canteen','weatherproof-cloak']);
const signatures = Object.freeze({cat:'calico-scout-hood',herb:'silverleaf-hand-wraps'});
export const goldSignatureFor = kind => Object.hasOwn(signatures,kind) ? signatures[kind] : null;

// The route version is generated at deployment and is never migrated up in an
// active mission. A future stop on an old route keeps the old table as well.
export const usesGoldSignatureHunt = (version,context) => version >= GOLD_SIGNATURE_ROUTE_VERSION &&
  context?.rank === 'D' && !!goldSignatureFor(context.kind);

export const goldSupplySlots = items => Object.entries(items).flatMap(([id,count])=>Array(count).fill(id));
export function replaceGoldSupply(items,id) {
  const next = {...items};
  if (--next[id] === 0) delete next[id];
  return next;
}

// Campaign and study use identical category and per-slot replacement rules.
export function rollGoldReward(base,kind,weights,rng) {
  const rows = Object.entries(weights).map(([kind,weight])=>({kind,weight}));
  const {kind:outcome} = weightedChoice(rows,rng());
  if (outcome === 'supplies') return {items:{...base},gear:null};
  const slots = goldSupplySlots(base);
  const id = slots[Math.floor(rng()*slots.length)];
  const gear = outcome === 'signature' ? goldSignatureFor(kind) : goldPassiveGear[Math.floor(rng()*goldPassiveGear.length)];
  return {items:replaceGoldSupply(base,id),gear};
}

export function campaignGoldReward(base,missionId,nodeId,kind) {
  // A separate stream preserves the original chest tier and supply bundle.
  const {items,gear} = rollGoldReward(base,kind,SIGNATURE_HUNT_WEIGHTS,
    rngFromSeed(`${missionId}:gold-signature-v49:${nodeId}`));
  return {items,...(gear ? {equipment:{[gear]:1}} : {})};
}

// Per-chest appearance, not copies. Current base bundles have two or three
// slots and passives split in two, so six scaled units avoid rounding drift.
export function goldRewardOdds(kind,weights) {
  const signature = goldSignatureFor(kind);
  if (!signature) return [];
  const totals = new Map();
  const add = (items,gear,weight) => {
    const ids = [...Object.keys(items),...(gear ? ['gear:'+gear] : [])];
    for (const id of ids) totals.set(id,(totals.get(id)||0)+weight);
  };
  for (const {items,weight} of CHEST_TABLES.Gold) {
    add(items,null,6*weight*weights.supplies);
    const slots = goldSupplySlots(items);
    for (const id of slots) {
      const remaining = replaceGoldSupply(items,id), unit = 6*weight/slots.length;
      for (const gear of goldPassiveGear) add(remaining,gear,unit*weights.passive/goldPassiveGear.length);
      add(remaining,signature,unit*weights.signature);
    }
  }
  return [...totals].map(([itemId,weight])=>({itemId,percent:weight/600})).sort((a,b)=>b.percent-a.percent);
}
