import {CHEST_TABLES} from './dRankBalance.js';
import {CHEST_POOLS} from './fieldTreasure.js';
import {CACHE_EQUIPMENT_ROUTE_VERSION, SILVER_CACHE_EQUIPMENT_CHANCE, SILVER_CACHE_EQUIPMENT_ID, fieldPackItem} from './cacheEquipment.js';
import {knownChestLoot} from './chestLootDiscovery.js';
import {routeFieldState} from './routeFieldState.js';

// Conditional on a chest's tier. Quantities never multiply these odds: one
// item appearing twice in a bundle still counts as one appearance.
export function chestLootOdds(tier, version = 42) {
  if (!Object.hasOwn(CHEST_POOLS, tier)) return [];
  const rows = version >= 45 ? CHEST_TABLES[tier] : CHEST_POOLS[tier].items.map(item => ({weight:1, items:{[item]:1}}));
  const weight = rows.reduce((total, row) => total + row.weight, 0);
  const appearances = new Map();
  for (const row of rows) for (const [itemId, count] of Object.entries(row.items)) {
    if (count > 0) appearances.set(itemId, (appearances.get(itemId) || 0) + row.weight);
  }
  const odds = [...appearances].map(([itemId, sum]) => ({itemId, percent:100 * sum / weight}));
  if (tier === 'Silver' && version >= CACHE_EQUIPMENT_ROUTE_VERSION) {
    // Gear is an independent add-on, not another row in the supply table.
    odds.push({itemId:`gear:${SILVER_CACHE_EQUIPMENT_ID}`, percent:100 * SILVER_CACHE_EQUIPMENT_CHANCE});
  }
  return odds.sort((a, b) => b.percent - a.percent);
}

export function chestLootPreview(run, node) {
  if (!run || node?.event !== 'chest') return [];
  const field = routeFieldState(run);
  const tier = field?.treasures?.[node.id]?.tier;
  const known = knownChestLoot(run);
  // This is a list of possibilities, so never consult the sealed chest's
  // actual pre-rolled contents or include undiscovered identities in these rows.
  return chestLootOdds(tier, field?.routeMap?.version).map(({itemId, percent}) => {
    const item = known.has(itemId) && fieldPackItem(itemId);
    return item ? {label:item.label, percent, itemId, art:item.art || null}
      : {label:'???', percent, itemId:null, art:null};
  });
}
