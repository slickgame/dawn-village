// Keep these short. They delay presentation only, never combat writeback.
export const OPENING_MS = 800;
export const HANDOFF_MS = 260;
export const VICTORY_HOLD_MS = 650;
export const DEFEAT_HOLD_MS = 450;

export function closingDuration(winner, reduced) {
  if (!winner || reduced) return 0;
  return winner === 'ally' ? VICTORY_HOLD_MS : DEFEAT_HOLD_MS;
}

export function presentationMessage(phase, winner, current) {
  if (phase === 'opening') return 'Opposition ahead — squad ready.';
  if (phase === 'ending') return winner === 'ally' ? 'Squad victory' : 'Squad defeated';
  if (phase === 'handoff' && current) return `${current.name}'s turn`;
  return '';
}
