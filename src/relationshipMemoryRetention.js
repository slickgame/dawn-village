import { savedFieldEncounterKind } from './fieldEncounterTitles.js';

const RECENT_LIMIT = 18;
const OLDER_ENCOUNTER_LIMIT = 18;

// Retain the same recent window, plus older played encounters. Keep both
// windows in chronological order in the existing save array so readers for
// the matrix, ledger, and old patrols keep the same record shape.
export function appendRelationshipMemory(existing, memory) {
  const timeline = [...(existing || []), memory];
  const olderEncounters = timeline.slice(0, -RECENT_LIMIT)
    .filter(entry => savedFieldEncounterKind(entry?.trigger))
    .slice(-OLDER_ENCOUNTER_LIMIT);
  return [...olderEncounters, ...timeline.slice(-RECENT_LIMIT)];
}
