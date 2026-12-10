import {routeFieldState} from './routeFieldState.js';

export const SHRINE_REVEAL_PHASES=Object.freeze(['approach','turn','release','opened','handoff']);
export const SHRINE_REVEAL_BEATS=Object.freeze([.29,.47,.57,.86]);
export const SHRINE_REVEAL_TIMINGS=Object.freeze({Bronze:1480,Silver:1640,Gold:1940});

export function chestRevealDirection(value) {
  return ['a','b','c','shrine'].includes(value)?value:'shrine';
}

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
