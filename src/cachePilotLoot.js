import {CACHE_EQUIPMENT_ROUTE_VERSION,SILVER_CACHE_EQUIPMENT_CHANCE,SILVER_CACHE_EQUIPMENT_ID} from './cacheEquipment.js';
import {weightedChoice} from './dRankBalance.js';
import {rngFromSeed} from './generator.js';

export const CHEST_PILOT_ROUTE_VERSION = 47;
export const SILVER_REBALANCE_ROUTE_VERSION = 48;

const themes = {
  cat:{supply:'smoke-bomb', signature:'calico-scout-hood'},
  herb:{supply:'stabilizing-salve', signature:'silverleaf-hand-wraps'},
};
const boots = {weight:SILVER_CACHE_EQUIPMENT_CHANCE * 10000,gearId:SILVER_CACHE_EQUIPMENT_ID};
const gear = (weight, gearId) => ({weight,gearId});

export function cacheLootContext(mission, route) {
  return {kind:route?.kind,rank:mission?.rank};
}

// The bonus rows are whole open-chest chances in basis points. Silver keeps
// its original independent boots seed, then chooses from the remaining rows.
export function cacheLootPlan(tier, version, context) {
  const theme = version >= CHEST_PILOT_ROUTE_VERSION && context?.rank === 'D'
    && Object.hasOwn(themes,context.kind) ? themes[context.kind] : null;
  if (tier === 'Bronze' && theme) return {replace:true,rows:[
    gear(300,'scout-hood'),gear(300,'hand-wraps'),gear(300,'dawn-cord'),
    gear(50,'weatherproof-cloak'),gear(50,'trail-canteen'),gear(25,theme.signature),
    {weight:1000,itemId:theme.supply},{weight:7975},
  ]};
  if (tier === 'Silver' && version >= CACHE_EQUIPMENT_ROUTE_VERSION) {
    const rebalanced = theme && version >= SILVER_REBALANCE_ROUTE_VERSION;
    const bonusBoots = rebalanced ? gear(2000, SILVER_CACHE_EQUIPMENT_ID) : boots;
    const gearWeight = rebalanced ? 1000 : 750;
    const alternatives = theme ? [
      gear(gearWeight,'field-staff'),gear(gearWeight,'scout-cloak'),
      gear(150,'weatherproof-cloak'),gear(150,'trail-canteen'),
      gear(100,theme.signature),{weight:5600},
    ] : [{weight:10000-boots.weight}];
    return {replace:false,rows:[bonusBoots,...alternatives]};
  }
  return {replace:false,rows:[{weight:10000}]};
}

export function rollCacheLootVariant(plan, tier, missionId, nodeId) {
  if (plan.rows.length === 1) return plan.rows[0];
  const seed = `${missionId}:cache-pilot-v47:${nodeId}`;
  if (tier === 'Silver') {
    const legacyBootsRoll = rngFromSeed(`${missionId}:cache-equipment-v46:${nodeId}`)();
    if (legacyBootsRoll < plan.rows[0].weight / 10000) return plan.rows[0];
    if (plan.rows.length === 2) return plan.rows[1];
    return weightedChoice(plan.rows.slice(1),rngFromSeed(seed)());
  }
  return weightedChoice(plan.rows,rngFromSeed(seed)());
}

export function applyCacheLootVariant(items, plan, variant) {
  const supplies = plan.replace && (variant.gearId || variant.itemId) ? {} : {...items};
  if (variant.itemId) supplies[variant.itemId] = (supplies[variant.itemId] || 0) + 1;
  return {
    items:supplies,
    ...(variant.gearId ? {equipment:{[variant.gearId]:1}} : {})
  };
}
