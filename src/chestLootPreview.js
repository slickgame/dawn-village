import {CHEST_TABLES} from './dRankBalance.js';
import {CHEST_POOLS} from './fieldTreasure.js';
import {fieldPackItem,findPackItems} from './cacheEquipment.js';
import {applyCacheLootVariant,cacheLootContext,cacheLootPlan} from './cachePilotLoot.js';
import {knownChestLoot} from './chestLootDiscovery.js';
import {routeFieldState} from './routeFieldState.js';
import {goldRewardOdds,SIGNATURE_HUNT_WEIGHTS,usesGoldSignatureHunt} from './goldChestLoot.js';

// Conditional on a chest's tier. Quantities never multiply these odds: one
// item appearing twice in a bundle still counts as one appearance.
export function chestLootOdds(tier, version = 42, context, silverStudyPlan = null) {
  if (!Object.hasOwn(CHEST_POOLS, tier)) return [];
  if (tier === 'Gold' && usesGoldSignatureHunt(version,context)) return goldRewardOdds(context.kind,SIGNATURE_HUNT_WEIGHTS);
  const rows = version >= 45 ? CHEST_TABLES[tier] : CHEST_POOLS[tier].items.map(item => ({weight:1, items:{[item]:1}}));
  const plan = (tier === 'Silver' && silverStudyPlan) || cacheLootPlan(tier,version,context);
  const weight = rows.reduce((total, row) => total + row.weight, 0) * plan.rows.reduce((total, row) => total + row.weight, 0);
  const appearances = new Map();
  for (const base of rows) for (const variant of plan.rows) {
    const rewards = findPackItems(applyCacheLootVariant(base.items,plan,variant));
    for (const [itemId,count] of Object.entries(rewards)) {
      if (count > 0) appearances.set(itemId,(appearances.get(itemId)||0)+base.weight*variant.weight);
    }
  }
  return [...appearances].map(([itemId,sum])=>({itemId,percent:100*sum/weight})).sort((a,b)=>b.percent-a.percent);
}

export function chestLootPreview(run, node, studyOdds = null) {
  if (!run || node?.event !== 'chest') return [];
  const field = routeFieldState(run);
  const tier = field?.treasures?.[node.id]?.tier;
  const known = knownChestLoot(run);
  // This is a list of possibilities, so never consult the sealed chest's
  // actual pre-rolled contents or include undiscovered identities in these rows.
  const context = cacheLootContext(run.missions?.activeMission,field?.routeMap);
  return (studyOdds ?? chestLootOdds(tier, field?.routeMap?.version, context)).map(({itemId, percent}) => {
    const item = known.has(itemId) && fieldPackItem(itemId);
    return item ? {label:item.label, percent, itemId, art:item.art || null}
      : {label:'???', percent, itemId:null, art:null};
  });
}
