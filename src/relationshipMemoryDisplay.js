import { FIELD_ENCOUNTER_TITLES, savedFieldEncounterKind } from './fieldEncounterTitles.js';

// Leadership memories filed with a mission report are not played encounters.
// Do not classify by relationship type: a scene can affect the same qualities.
const reportTriggers = new Set([
  'Mission completed under Jonin leadership',
  'Jonin protected the squad from under-briefed danger',
  'Mission adversity',
  'Useful field contribution',
  'Completed mission assignment',
  'Shared mission adversity',
]);

export function readPairMemories(forward, reverse, appliedMemoryIds = []) {
  const applicationOrder = new Map(appliedMemoryIds.map((id, index) => [id, index]));
  const entries = [forward, reverse].flatMap(edge => {
    const memories = edge?.memories || [];
    return memories.map((memory, index) => {
      const encounterKind = savedFieldEncounterKind(memory.trigger);
      const title = memory.label || (encounterKind && FIELD_ENCOUNTER_TITLES[encounterKind]) || memory.trigger;
      const id = String(memory.id);
      const reciprocal = id.endsWith(':shared');
      const order = applicationOrder.get(memory.id) ??
        (reciprocal ? applicationOrder.get(id.slice(0, -7)) : undefined) ?? -1;
      return {
        record: {
          ...memory, title, encounterKind, isReport: reportTriggers.has(memory.trigger),
          ...(edge.fromId && edge.towardId && { fromId: edge.fromId, towardId: edge.towardId }),
          fromName: edge.fromName, towardName: edge.towardName,
        },
        order,
        reciprocal,
        fromEnd: memories.length - 1 - index,
        direction: `${edge.fromId}=>${edge.towardId}`,
      };
    });
  });

  // On one day, use the actual save's application order. Old records without
  // it retain per-edge array order and a deterministic cross-edge tie break.
  const day = memory => Number.isFinite(memory.day) ? memory.day : -1;
  entries.sort((a, b) =>
    day(b.record) - day(a.record) || b.order - a.order ||
    (a.order >= 0 ? Number(a.reciprocal) - Number(b.reciprocal) : 0) || a.fromEnd - b.fromEnd ||
    String(a.record.id).localeCompare(String(b.record.id)) || a.direction.localeCompare(b.direction));
  const featured = entries.find(({ record }) => record.encounterKind)?.record ||
    entries.find(({ record }) => !record.isReport)?.record || null;
  return { featured, history: entries.map(({ record }) => record).filter(record => record !== featured) };
}

// Group only the history rows, keeping the featured encounter separate and
// preserving the reader's chronological order and both original directions.
export function groupPairHistory(history) {
  const shelves = { encounters: [], reports: [], other: [] };
  for (const record of history) {
    const shelf = record.encounterKind ? 'encounters' : record.isReport ? 'reports' : 'other';
    shelves[shelf].push(record);
  }
  return shelves;
}
