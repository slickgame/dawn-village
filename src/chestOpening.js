import {routeFieldState} from './routeFieldState.js';

// A cinematic is eligible only for the transition that just spent a key.
// Hydrating an already-open cache does not replay it or roll contents again.
export function newChestRevealId(previous, next) {
  const before = previous?.missions?.activeMission;
  const after = next?.missions?.activeMission;
  if (!before || before.id !== after?.id) return null;
  const field = routeFieldState(previous);
  const find = routeFieldState(next)?.pendingFinds?.[0];
  if (!find?.chestTier || !find.keySpent || field?.pendingFinds?.length
    || field?.treasures?.[find.chestNodeId]?.status !== 'unopened') return null;
  return find.id;
}
