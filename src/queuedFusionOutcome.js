import { QUEUED_FUSION_RECIPES } from './queuedFusionRecipes.js';
import { projectileCostForAction } from './fieldInventory.js';

const reasons = {
  'primer-next-turn': 'The primer’s next turn began before the partner could release.',
  'hostile-impact': 'An impact interrupted the handoff.',
  'shattered-focus': 'Genjutsu broke the pair’s focus.',
  'participant-unavailable': 'The pair could no longer complete the fusion.',
  'component-unavailable': 'A required technique became unavailable.',
  'cancelled-by-participant': 'A teammate cancelled the fusion.',
  'incompatible-action': 'A teammate took another action.',
};

function reducedRelease(record, receipt) {
  const cause = receipt.reason === 'water-source-lost' ? 'The selected Slick Ground is gone.'
    : receipt.reason === 'overlap-lost' ? 'The shared area changed before release.' : 'The pair fell out of sync.';
  const effects = receipt.effects;
  if (effects?.partial && effects.zoneId) return `${cause} Partial steam formed in the ${record.band} band.`;

  const released = [...new Set((effects?.fallback || []).map(({ componentId }) =>
    Object.values(record.components || {}).find(component => component.id === componentId)?.label).filter(Boolean))];
  return released.length ? `${cause} ${released.join(' and ')} released at reduced strength.`
    : `${cause} No fallback effect resolved.`;
}

export function describeQueuedFusionEnd(record, receipt) {
  if (!record || !receipt || !['cancelled', 'interrupted', 'failed'].includes(receipt.status)) return null;
  const recipe = QUEUED_FUSION_RECIPES[record.recipeId];
  if (!recipe) return null;
  const reduced = receipt.status === 'failed';
  const hasFallback = receipt.effects?.zoneId || receipt.effects?.fallback?.length;
  const outcome = reduced && hasFallback ? 'released reduced effects'
    : receipt.reason === 'primer-next-turn' ? 'expired' : receipt.status;
  const releasedRoles = receipt.releasedRoles || [];
  const resources = [record.primerCost > 0 ? `${record.primerCost} Chakra spent` : 'Setup action spent'];
  if (record.partnerCost > 0) resources.push(`${record.partnerCost} partner Chakra ${releasedRoles.includes('partner') ? 'spent' : 'unspent'}`);
  const spentKunai = releasedRoles.reduce((total, role) => total + (projectileCostForAction(record.components?.[role]).Kunai || 0), 0);
  const unusedKunai = (record.kunaiCost || 0) - spentKunai;
  if (spentKunai > 0) resources.push(`${spentKunai} Kunai spent`);
  if (unusedKunai > 0) resources.push(`${unusedKunai} Kunai unspent`);
  return {
    id: receipt.id,
    title: `${recipe.label} ${outcome}`,
    detail: reduced ? reducedRelease(record, receipt) : reasons[receipt.reason] || 'The handoff ended before release.',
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
