import { FOLLOWUP_RECIPES } from './terrainFollowups.js';

const causes = {
  'source-lost': 'The selected Slick Ground was gone at release.',
  'wet-lane-lost': 'The committed targets no longer reach the wet band.',
  'setup-unavailable': 'The pair or terrain could no longer complete the combination.',
  synchronization: 'The pair fell out of sync.',
};

const fallbackMoves = {
  'ordinary-chain-arc': 'Chain Arc',
  'ordinary-ground-shift': 'Ground Shift',
};

export function describeTerrainFollowupEnd(record, receipt) {
  const recipe = FOLLOWUP_RECIPES[record?.recipeId];
  if (!recipe || receipt?.status !== 'failed' || !Object.hasOwn(causes, receipt.reason)) return null;
  const move = fallbackMoves[receipt.fallback];
  const conductive = receipt.risk?.some(row => row.damage > 0);
  return {
    id: receipt.id,
    title: move ? `${recipe.label} released ${move}` : `${recipe.label} fizzled`,
    detail: `${causes[receipt.reason]}${conductive ? ' Grounded allies took conductive damage.' : ''}`,
    resources: `${record.paid} Chakra spent · Slick Ground was already paid for`,
  };
}

export function latestTerrainFollowupEnd(battle) {
  for (const receipt of Object.values(battle.terrainFollowupReceipts || {}).reverse()) {
    const record = battle.terrainFollowups?.find(row => row.id === receipt.id);
    if (!record || !battle.combatants.some(actor => actor.id === record.actorId && actor.side === 'ally')) continue;
    return receipt.id === battle.dismissedTerrainFollowupOutcomeId ? null : describeTerrainFollowupEnd(record, receipt);
  }
  return null;
}
