import { appliedMemoryDelta, ensureRelationshipState } from './relationships.js';
import { appendRelationshipMemory } from './relationshipMemoryRetention.js';

const MAX_APPLIED = 120;

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value || 0)));
}

function edgeKey(fromId, towardId) {
  return `${fromId}=>${towardId}`;
}

function deltaFor(type) {
  if (type === 'rivalry-inspiration') return { trust: 0, respect: 1, rivalry: 1, friction: 0, familiarity: 1 };
  if (type === 'trusted-follow-up') return { trust: 1, respect: 0, rivalry: 0, friction: 0, familiarity: 1 };
  if (type === 'protective-instinct') return { trust: 1, respect: 0, rivalry: 0, friction: 0, familiarity: 1 };
  if (type === 'trusted-cover') return { trust: 2, respect: 1, rivalry: 0, friction: 0, familiarity: 1 };
  if (type === 'command-confidence') return { trust: 1, respect: 0, rivalry: 0, friction: -1, familiarity: 1 };
  if (type === 'relationship-overreach') return { trust: -1, respect: 0, rivalry: 1, friction: 1, familiarity: 1 };
  return { trust: 0, respect: 0, rivalry: 0, friction: 0, familiarity: 0 };
}

function applyEvent(stateInput, event, report) {
  if (!event?.id || !event.fromId || !event.towardId || event.fromId === event.towardId) return stateInput;
  const memoryId = `m42b:${report.id}:${event.id}`;
  if ((stateInput.appliedMemoryIds || []).includes(memoryId)) return stateInput;
  const key = edgeKey(event.fromId, event.towardId);
  const edge = stateInput.edges?.[key];
  if (!edge || edge.memories?.some(memory => memory.id === memoryId)) return stateInput;

  const delta = deltaFor(event.type);
  const nextScores = {
    trust: clamp(edge.trust + delta.trust),
    respect: clamp(edge.respect + delta.respect),
    rivalry: clamp(edge.rivalry + delta.rivalry),
    friction: clamp(edge.friction + delta.friction),
    familiarity: clamp(edge.familiarity + delta.familiarity)
  };
  const memory = {
    id: memoryId,
    type: event.type,
    trigger: event.trigger || 'Combat reaction',
    note: event.note || 'A relationship-driven reaction affected combat.',
    intensity: 1,
    positive: event.type !== 'relationship-overreach',
    day: report.completedDay ?? report.day ?? null,
    mission: report.missionTitle || report.missionId || null,
    appliedDelta: appliedMemoryDelta(edge, nextScores)
  };

  const nextEdge = {
    ...edge,
    ...nextScores,
    memories: appendRelationshipMemory(edge.memories, memory),
    lastChangedDay: memory.day ?? edge.lastChangedDay
  };

  return {
    ...stateInput,
    edges: { ...(stateInput.edges || {}), [key]: nextEdge },
    appliedMemoryIds: [...(stateInput.appliedMemoryIds || []), memoryId].slice(-MAX_APPLIED)
  };
}

export function applyCombatRelationshipEvents(runInput, report) {
  if (!runInput || !report?.missionEncounterId || !report?.relationshipEvents?.length) return runInput;
  const run = ensureRelationshipState(runInput);
  let state = run.relationships;
  for (const event of report.relationshipEvents) state = applyEvent(state, event, report);
  return { ...run, relationships: state };
}
