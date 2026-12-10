export const MISSION_ATTRIBUTES = ['Strength', 'Agility', 'Perception', 'Resolve', 'Control', 'Chakra', 'Vitality'];

const isMissionAlly = (state, actor) => state.missionEncounter?.id && state.missionEncounter?.missionId &&
  actor.side === 'ally' && ['genin', 'jonin'].includes(actor.kind);

export function recordCombatAttribute(state, actor, attribute) {
  if (!isMissionAlly(state, actor) || actor.missionAttributeEvidence?.[attribute]) return;
  actor.missionAttributeEvidence = { ...actor.missionAttributeEvidence, [attribute]: true };
}

const paidMultiSign = cast => cast?.handSigns >= 2 && cast.reservedChakra > 0;

// Keep the hold on this cast so a later interruption discards it.
export function recordHeldMissionCast(state, actor, source) {
  const cast = actor.casting;
  if (!isMissionAlly(state, actor) || source?.side !== 'enemy' || !paidMultiSign(cast) ||
      !(cast.remainingSteps > 0) || cast.heldHostileInterruption) return actor;
  return { ...actor, casting: { ...cast, heldHostileInterruption: true } };
}

export function recordCompletedMissionCast(state, actor, cast) {
  if (actor?.hp > 0 && paidMultiSign(cast) && cast.heldHostileInterruption === true) {
    recordCombatAttribute(state, actor, 'Control');
  }
}

export function recordMissionAttributeEvidence(ledger, actorId, attribute) {
  if (typeof actorId !== 'string' || !actorId || !MISSION_ATTRIBUTES.includes(attribute)) return ledger;
  const existing = Object.hasOwn(ledger || {}, actorId) ? ledger[actorId] : undefined;
  if (existing?.[attribute] === true) return ledger;
  return { ...ledger, [actorId]: { ...existing, [attribute]: true } };
}

export function mergeMissionAttributeEvidence(ledger, incoming) {
  let merged = ledger;
  for (const [actorId, evidence] of Object.entries(incoming || {})) {
    for (const attribute of MISSION_ATTRIBUTES) {
      if (evidence?.[attribute] === true) {
        merged = recordMissionAttributeEvidence(merged, actorId, attribute);
      }
    }
  }
  return merged;
}
