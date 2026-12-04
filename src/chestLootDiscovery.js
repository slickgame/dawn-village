import {fieldPackItem, findPackItems} from './cacheEquipment.js';

const list = value => Array.isArray(value) ? value : [];

function collectedChestTokens(receipt) {
  if (receipt?.channel !== 'chest' || receipt.status !== 'collected') return [];
  // Read the collected quantities, never the original offer or a pending find.
  const packed = findPackItems({...receipt, equipment:receipt.equipment || {}});
  return Object.entries(packed).filter(([token, count]) => count > 0 && fieldPackItem(token)).map(([token]) => token);
}

export function knownChestLoot(run) {
  if (Array.isArray(run?.chestLootDiscoveries)) return new Set(run.chestLootDiscoveries);
  const mission = run?.missions?.activeMission;
  const archives = [mission?.cat?.loot, mission?.herb?.loot, run?.lastMissionReport?.loot, run?.rewardJournal?.recent];
  for (const report of list(run?.missions?.history)) archives.push(report?.loot);
  const known = new Set();
  for (const receipts of archives) for (const receipt of list(receipts)) {
    for (const token of collectedChestTokens(receipt)) known.add(token);
  }
  return known;
}

// Old campaigns can have genuine collection receipts from before this ledger.
export function ensureChestLootDiscoveries(run) {
  if (!run || Array.isArray(run.chestLootDiscoveries)) return run;
  const known = [...knownChestLoot(run)].sort();
  return known.length ? {...run, chestLootDiscoveries:known} : run;
}

export function recordCollectedChestLoot(run, receipt) {
  const tokens = collectedChestTokens(receipt);
  if (!tokens.length) return run;
  const known = knownChestLoot(run);
  for (const token of tokens) known.add(token);
  return {...run, chestLootDiscoveries:[...known].sort()};
}
