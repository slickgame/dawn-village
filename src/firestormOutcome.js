import { FIRESTORM_RECIPE } from './firestormReservation.js';

const reasons = {
  synchronization: 'The pair fell out of sync.',
  interrupted: 'The handoff was interrupted.',
  'primer-next-main-action': 'The primer’s next turn began before the partner could release.',
  'player-cancelled': 'A teammate cancelled the reservation.',
  'incompatible-action': 'A teammate took another action.',
  'participant-unavailable': 'A participant became unavailable.',
  'participant-side-changed': 'The participants changed sides.',
  'component-lost': 'A required technique became unavailable.',
  'component-sealed': 'A required technique was sealed.',
  'partner-component-changed': 'The held technique or its cost changed.',
  'reserved-resource-lost': 'The partner’s held Chakra became unavailable.',
  'no-committed-targets': 'The shared band lost its committed targets.',
};
const componentLabels = { 'fire-wall': 'Fire Wall', 'vacuum-pull': 'Vacuum Pull' };

export function describeFirestormEnd(record, settlement, receipt) {
  if (!record || !receipt || !['failed', 'cancelled'].includes(settlement?.status)) return null;
  const { reason, paidPrimer, paidPartner } = settlement;
  const released = receipt.releasedComponents?.map(id => componentLabels[id]).join(' and ');
  const title = reason === 'interrupted' ? 'interrupted' : reason === 'primer-next-main-action' ? 'expired'
    : released ? 'released reduced effects' : 'ended';
  const cause = Object.hasOwn(reasons, reason) ? reasons[reason] : 'The handoff ended before release.';
  const detail = released ? `${cause} ${released} released at reduced strength.`
    : receipt.releasedComponents ? `${cause} No reduced effects released.` : cause;
  const partnerPayment = paidPartner ? `${paidPartner} partner Chakra spent` : `${record.partnerCost} partner Chakra unspent`;
  return {
    id: settlement.id,
    title: `${FIRESTORM_RECIPE.label} ${title}`,
    detail,
    resources: `${paidPrimer} primer Chakra spent · ${partnerPayment}`,
  };
}

export function latestFirestormEnd(battle) {
  const settlement = battle.firestormSettlements?.filter(row =>
    battle.combatants.some(actor => actor.id === row.primerId && actor.side === 'ally')).at(-1);
  if (!settlement || settlement.id === battle.dismissedFirestormOutcomeId) return null;
  const record = battle.firestormReservations?.find(row => row.id === settlement.id);
  return describeFirestormEnd(record, settlement, battle.firestormEffectReceipts?.[settlement.id]);
}
