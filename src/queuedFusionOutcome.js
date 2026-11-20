import { QUEUED_FUSION_RECIPES } from './queuedFusionRecipes.js';

const reasons = {
  'primer-next-turn': 'The primer’s next turn began before the partner could release.',
  'hostile-impact': 'An impact interrupted the handoff.',
  'shattered-focus': 'Genjutsu broke the pair’s focus.',
  'participant-unavailable': 'The pair could no longer complete the fusion.',
  'component-unavailable': 'A required technique became unavailable.',
  'cancelled-by-participant': 'A teammate cancelled the fusion.',
  'incompatible-action': 'A teammate took another action.',
};

export function describeQueuedFusionEnd(record, receipt) {
  if (!record || !receipt || !['cancelled', 'interrupted'].includes(receipt.status)) return null;
  const recipe = QUEUED_FUSION_RECIPES[record.recipeId];
  if (!recipe) return null;
  const outcome = receipt.reason === 'primer-next-turn' ? 'expired' : receipt.status;
  const resources = [record.primerCost > 0 ? `${record.primerCost} Chakra spent` : 'Setup action spent'];
  if (record.partnerCost > 0) resources.push(`${record.partnerCost} partner Chakra unspent`);
  if (record.kunaiCost > 0) resources.push(`${record.kunaiCost} Kunai unspent`);
  return {
    id: receipt.id,
    title: `${recipe.label} ${outcome}`,
    detail: reasons[receipt.reason] || 'The handoff ended before release.',
    resources: resources.join(' · '),
  };
}

export function latestQueuedFusionEnd(battle) {
  for (const receipt of Object.values(battle.queuedFusionReceipts || {}).reverse()) {
    const record = battle.queuedFusions?.find(candidate => candidate.id === receipt.id);
    if (!record || !battle.combatants.some(actor => actor.id === record.primerId && actor.side === 'ally')) continue;
    return receipt.id === battle.dismissedQueuedFusionOutcomeId ? null : describeQueuedFusionEnd(record, receipt);
  }
  return null;
}
