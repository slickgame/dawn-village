import { recordFieldRelationshipSeed as recordFieldRelationshipSeedBase } from './relationshipSeeds.js';

function fieldHookKey(hook) {
  if (!hook?.id?.startsWith('hook-field-')) return null;
  return [hook.type || 'field', hook.fromId || '', hook.towardId || ''].join('|');
}

function consolidateFieldHooks(runInput) {
  const mission = runInput?.missions?.activeMission;
  if (!mission?.relationshipHooks?.length) return runInput;

  const merged = [];
  const fieldIndex = new Map();

  for (const hook of mission.relationshipHooks) {
    const key = fieldHookKey(hook);
    if (!key) {
      merged.push(hook);
      continue;
    }

    const existingIndex = fieldIndex.get(key);
    if (existingIndex == null) {
      fieldIndex.set(key, merged.length);
      merged.push({ ...hook, occurrences: Math.max(1, Number(hook.occurrences || 1)) });
      continue;
    }

    const existing = merged[existingIndex];
    const occurrences = Math.max(1, Number(existing.occurrences || 1)) + Math.max(1, Number(hook.occurrences || 1));
    merged[existingIndex] = {
      ...existing,
      intensity: Math.max(Number(existing.intensity || 1), Number(hook.intensity || 1)),
      occurrences,
      trigger: 'Repeated field contribution',
      note: `${existing.fromName} repeatedly sees ${existing.towardName}'s field applications make a clear difference and begins treating that reliability as a standard to match.`
    };
  }

  if (merged.length === mission.relationshipHooks.length && merged.every((hook, index) => hook === mission.relationshipHooks[index])) return runInput;

  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      activeMission: { ...mission, relationshipHooks: merged.slice(-30) }
    }
  };
}

export function recordFieldRelationshipSeed(runInput, outcome) {
  return consolidateFieldHooks(recordFieldRelationshipSeedBase(runInput, outcome));
}

export function normalizeFieldRelationshipSeeds(runInput) {
  return consolidateFieldHooks(runInput);
}
