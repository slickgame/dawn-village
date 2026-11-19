export const MISSION_ATTRIBUTES = ['Strength', 'Agility', 'Perception', 'Resolve'];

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
