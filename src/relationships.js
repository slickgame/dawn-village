import { campaignFighterUnavailable } from './hospitalCare.js';
import { appendRelationshipMemory } from './relationshipMemoryRetention.js';

const JONIN_ID = 'player-jonin';
const MAX_APPLIED = 120;

// Each upper bound is exclusive. The same definitions drive both the
// classifier and the complete key, even for levels no squad pair has reached.
const RELATIONSHIP_BANDS = {
  trust: [[20, 'Guarded'], [35, 'Unproven'], [50, 'Developing'], [65, 'Trusted'], [80, 'Strong trust'], [101, 'Deep trust']],
  respect: [[20, 'Dismissive'], [35, 'Unproven'], [50, 'Growing'], [65, 'Respected'], [80, 'High regard'], [101, 'Exceptional regard']],
  rivalry: [[15, 'None'], [30, 'Spark'], [45, 'Noticeable'], [65, 'Strong'], [101, 'Intense']],
  friction: [[15, 'Easy'], [30, 'Minor'], [50, 'Strained'], [70, 'Volatile'], [101, 'Severe']],
  familiarity: [[20, 'New'], [40, 'Learning each other'], [60, 'Familiar'], [80, 'Seasoned'], [101, 'Instinctive']]
};

export const RELATIONSHIP_LEVELS = Object.freeze(Object.fromEntries(
  Object.entries(RELATIONSHIP_BANDS).map(([dimension, bands]) => [dimension, Object.freeze(bands.map(([, label]) => label))])
));

// Overall is a set of patterns, not a single low-to-high score. The first
// match takes precedence when several patterns describe the same pair.
const OVERALL_RULES = [
  ['Strained relationship', edge => edge.friction >= 55],
  ['Fierce competitive trust', edge => edge.rivalry >= 55 && edge.trust >= 50],
  ['Deeply trusted', edge => edge.trust >= 75],
  ['Strong professional bond', edge => edge.respect >= 70 && edge.trust >= 50],
  ['Competitive relationship', edge => edge.rivalry >= 40],
  ['Growing trust', edge => edge.trust >= 50],
  ['Growing respect', edge => edge.respect >= 50],
  ['Familiar teammates', edge => edge.familiarity >= 40],
  ['Unproven teammates', () => true]
];

export const OVERALL_RELATIONSHIP_PATTERNS = Object.freeze(OVERALL_RULES.map(([label]) => label));

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value || 0)));
}

function participantRows(run) {
  return [
    { id: JONIN_ID, name: run?.jonin?.name || 'Player Jonin', kind: 'jonin', coreTrait: run?.jonin?.coreTrait || null },
    ...(run?.squad || []).map(student => ({
      id: student.id,
      name: student.name,
      kind: 'genin',
      coreTrait: student.coreTrait || student.visible?.coreTrait || student.personality?.coreTrait || null
    }))
  ];
}

function edgeKey(fromId, towardId) {
  return `${fromId}=>${towardId}`;
}

function baselineEdge(from, toward) {
  const towardJonin = toward.kind === 'jonin';
  const fromJonin = from.kind === 'jonin';
  return {
    fromId: from.id,
    fromName: from.name,
    towardId: toward.id,
    towardName: toward.name,
    trust: towardJonin ? 32 : fromJonin ? 34 : 28,
    respect: towardJonin ? 42 : fromJonin ? 34 : 26,
    rivalry: towardJonin || fromJonin ? 0 : 10,
    friction: 5,
    familiarity: 10,
    memories: [],
    lastChangedDay: null
  };
}

function baseState(run) {
  const participants = participantRows(run);
  const edges = {};
  for (const from of participants) {
    for (const toward of participants) {
      if (from.id === toward.id) continue;
      edges[edgeKey(from.id, toward.id)] = baselineEdge(from, toward);
    }
  }
  return { version: 1, edges, appliedMemoryIds: [] };
}

function typeDelta(type, intensity, positive = true) {
  const i = Math.max(1, Number(intensity || 1));
  if (!positive) return { trust: -2 * i, respect: -1 * i, rivalry: i, friction: 4 * i, familiarity: 2 * i };

  const rows = {
    'field-reconciliation': { trust: 0, respect: 0, rivalry: 0, friction: 0, familiarity: 0 },
    'rivalry-inspiration': { trust: i, respect: 2 * i, rivalry: 4 * i, friction: 0, familiarity: 2 * i },
    'field-trust': { trust: 3 * i, respect: 2 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'protective-concern': { trust: 3 * i, respect: i, rivalry: 0, friction: 0, familiarity: 3 * i },
    'protective-trust': { trust: 4 * i, respect: 2 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'trusted-responsibility': { trust: 3 * i, respect: 3 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'shared-pressure': { trust: 2 * i, respect: i, rivalry: i, friction: i, familiarity: 3 * i },
    'shared-responsibility': { trust: 3 * i, respect: 2 * i, rivalry: 0, friction: 0, familiarity: 3 * i },
    'trusted-independence': { trust: 4 * i, respect: 2 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'protective-empathy': { trust: 3 * i, respect: 2 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'professional-respect': { trust: i, respect: 4 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'competitive-observation': { trust: i, respect: 2 * i, rivalry: 4 * i, friction: i, familiarity: 2 * i },
    'judgment-test': { trust: 2 * i, respect: 2 * i, rivalry: i, friction: i, familiarity: 2 * i },
    'shared-discipline': { trust: 2 * i, respect: 2 * i, rivalry: 0, friction: 0, familiarity: 3 * i },
    'routine-cohesion': { trust: 2 * i, respect: i, rivalry: 0, friction: 0, familiarity: 4 * i },
    'combat-trust': { trust: 4 * i, respect: 3 * i, rivalry: 0, friction: 0, familiarity: 3 * i },
    'mentor-trust': { trust: 3 * i, respect: 2 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'mentor-confidence': { trust: 3 * i, respect: 3 * i, rivalry: 0, friction: 0, familiarity: 2 * i },
    'shared-adversity': { trust: i, respect: i, rivalry: 0, friction: i, familiarity: 4 * i }
  };
  return rows[type] || { trust: i, respect: i, rivalry: 0, friction: 0, familiarity: 2 * i };
}

function traitAdjustedDelta(run, seed, delta) {
  const student = (run?.squad || []).find(item => item.id === seed.fromId);
  const trait = student?.coreTrait || student?.visible?.coreTrait || student?.personality?.coreTrait || null;
  const next = { ...delta };
  if (['Competitive', 'Proud', 'Ambitious'].includes(trait) && ['rivalry-inspiration', 'competitive-observation'].includes(seed.type)) {
    next.rivalry += Math.max(1, Number(seed.intensity || 1));
  }
  if (['Protective', 'Loyal'].includes(trait) && ['protective-concern', 'protective-trust', 'protective-empathy'].includes(seed.type)) {
    next.trust += Math.max(1, Number(seed.intensity || 1));
  }
  return next;
}

function memoryRow(seed, fallbackDay = null, fallbackMission = null) {
  return {
    id: seed.id,
    type: seed.type || 'relationship-event',
    trigger: seed.trigger || 'Shared experience',
    note: seed.note || 'The pair shares a meaningful squad experience.',
    intensity: Math.max(1, Number(seed.intensity || 1)),
    positive: seed.positive !== false,
    day: seed.day ?? fallbackDay,
    mission: seed.mission || fallbackMission || null,
    ...(seed.missionId && { missionId: seed.missionId }),
    ...(seed.incident && { incident: seed.incident }),
    ...(seed.sourceMemoryId && { sourceMemoryId: seed.sourceMemoryId })
  };
}

// Shared by field, report, and combat writers. Derive the recorded effect
// from saved scores, not the requested change before modifiers and bounds.
export function appliedMemoryDelta(before, after) {
  return Object.fromEntries(Object.keys(RELATIONSHIP_BANDS)
    .filter(dimension => Number.isFinite(before[dimension]) && Number.isFinite(after[dimension]))
    .map(dimension => [dimension, after[dimension] - before[dimension]]));
}

function applySeedToState(run, stateInput, seed, fallbackDay = null, fallbackMission = null) {
  if (!seed?.id || !seed.fromId || !seed.towardId || seed.fromId === seed.towardId) return stateInput;
  if ((stateInput.appliedMemoryIds || []).includes(seed.id)) return stateInput;
  const key = edgeKey(seed.fromId, seed.towardId);
  const edge = stateInput.edges?.[key];
  // A retained encounter remains proof of application after the rolling
  // global ID window has moved on.
  if (!edge || edge.memories?.some(memory => memory.id === seed.id)) return stateInput;

  const delta = traitAdjustedDelta(run, seed, typeDelta(seed.type, seed.intensity, seed.positive !== false));
  const nextScores = {
    trust: clamp(edge.trust + delta.trust),
    respect: clamp(edge.respect + delta.respect),
    rivalry: clamp(edge.rivalry + delta.rivalry),
    friction: clamp(edge.friction + delta.friction - (seed.repairFriction || 0)),
    familiarity: clamp(edge.familiarity + delta.familiarity)
  };
  const memory = { ...memoryRow(seed, fallbackDay, fallbackMission), appliedDelta: appliedMemoryDelta(edge, nextScores) };
  const nextEdge = {
    ...edge,
    ...nextScores,
    memories: appendRelationshipMemory(edge.memories, memory),
    lastChangedDay: memory.day ?? edge.lastChangedDay
  };
  if (memory.type === 'field-disagreement' && !memory.positive) {
    nextEdge.openDisagreements = [...(edge.openDisagreements || []), memory];
  }

  let edges = { ...stateInput.edges, [key]: nextEdge };
  if (/^(shared-|combat-trust|routine-cohesion)/.test(seed.type || '')) {
    const reverseKey = edgeKey(seed.towardId, seed.fromId);
    const reverse = edges[reverseKey];
    if (reverse) {
      const nextReverse = {
        ...reverse,
        trust: clamp(reverse.trust + Math.max(1, Math.round(delta.trust * 0.35))),
        respect: clamp(reverse.respect + Math.max(0, Math.round(delta.respect * 0.3))),
        familiarity: clamp(reverse.familiarity + Math.max(1, Number(seed.intensity || 1))),
        lastChangedDay: memory.day ?? reverse.lastChangedDay
      };
      const reverseMemory = {
        ...memory,
        id: `${memory.id}:shared`,
        note: `Shared experience with ${seed.fromName || edge.fromName}: ${memory.note}`,
        appliedDelta: appliedMemoryDelta(reverse, nextReverse)
      };
      edges[reverseKey] = {
        ...nextReverse,
        memories: appendRelationshipMemory(reverse.memories, reverseMemory)
      };
    }
  }

  return {
    ...stateInput,
    edges,
    appliedMemoryIds: [...(stateInput.appliedMemoryIds || []), seed.id].slice(-MAX_APPLIED)
  };
}

function seedHistoryFromStudents(run) {
  const seen = new Set();
  const rows = [];
  for (const student of run?.squad || []) {
    for (const seed of student.development?.relationshipSeeds || []) {
      if (!seed?.id || seen.has(seed.id)) continue;
      seen.add(seed.id);
      rows.push(seed);
    }
  }
  return rows;
}

export function ensureRelationshipState(runInput) {
  if (!runInput) return runInput;
  const participants = participantRows(runInput);
  const existing = runInput.relationships || baseState(runInput);
  let state = { ...existing, edges: { ...(existing.edges || {}) }, appliedMemoryIds: [...(existing.appliedMemoryIds || [])] };

  for (const from of participants) {
    for (const toward of participants) {
      if (from.id === toward.id) continue;
      const key = edgeKey(from.id, toward.id);
      if (!state.edges[key]) state.edges[key] = baselineEdge(from, toward);
      else {
        const edge = { ...state.edges[key], fromName: from.name, towardName: toward.name };
        // Keep unresolved incidents even after they scroll out of the short memory list.
        // Existing saves can recover exactly those disagreements they still remember.
        if (!edge.openDisagreements) {
          const older = (edge.memories || []).filter(memory => memory.type === 'field-disagreement' && memory.positive === false);
          if (older.length) edge.openDisagreements = older;
        }
        state.edges[key] = edge;
      }
    }
  }

  for (const seed of seedHistoryFromStudents(runInput)) {
    state = applySeedToState(runInput, state, seed, seed.day ?? null, seed.mission ?? null);
  }
  return { ...runInput, relationships: state };
}

function leadershipSeeds(run, report) {
  const participants = report.actors?.length ? report.actors : report.resources;
  const deployed = id => participants?.length ? participants.some(actor => actor.id === id) : null;
  if (!(deployed(JONIN_ID) ?? !campaignFighterUnavailable(run?.jonin))) return [];
  const rows = [];
  for (const student of run?.squad || []) {
    if (!(deployed(student.id) ?? !campaignFighterUnavailable(student))) continue;
    const success = report?.outcome === 'Success';
    const responsibleRetreat = report?.outcome === 'Retreated' && report?.dangerous;
    const intensity = report?.objectiveResult?.result === 'Excellent' ? 2 : 1;
    rows.push({
      id: `relationship-${report.id}-${student.id}-to-jonin`,
      type: success || responsibleRetreat ? 'mentor-trust' : 'shared-adversity',
      fromId: student.id,
      fromName: student.name,
      towardId: JONIN_ID,
      towardName: run.jonin?.name || 'Player Jonin',
      intensity,
      positive: true,
      trigger: success ? 'Mission completed under Jonin leadership' : responsibleRetreat ? 'Jonin protected the squad from under-briefed danger' : 'Mission adversity',
      note: success
        ? `${student.name} gains experience operating under the Jonin's command in a completed field mission.`
        : responsibleRetreat
          ? `${student.name} sees the Jonin prioritize the squad's survival when the mission proves more dangerous than advertised.`
          : `${student.name} and the Jonin share the pressure of a mission that did not go cleanly.`
    });

    const contributionCount = (report?.contributions || []).filter(entry => entry.actorId === student.id).length;
    const seedType = contributionCount > 0 ? 'professional-respect' : success ? 'mentor-confidence' : 'shared-adversity';
    rows.push({
      id: `relationship-${report.id}-jonin-to-${student.id}`,
      type: seedType,
      fromId: JONIN_ID,
      fromName: run.jonin?.name || 'Player Jonin',
      towardId: student.id,
      towardName: student.name,
      intensity: contributionCount >= 2 ? 2 : 1,
      positive: true,
      trigger: contributionCount > 0 ? 'Useful field contribution' : success ? 'Completed mission assignment' : 'Shared mission adversity',
      note: contributionCount > 0
        ? `${student.name} contributes useful field work that strengthens the Jonin's working confidence in them.`
        : success
          ? `${student.name} completes another mission under the Jonin's supervision.`
          : `The Jonin gets another difficult read on how ${student.name} responds when a mission goes badly.`
    });
  }
  return rows;
}

export function applyMissionRelationshipReport(runInput, report) {
  if (!runInput || !report?.id) return runInput;
  let run = ensureRelationshipState(runInput);
  let state = run.relationships;
  const seeds = [
    ...(report.relationshipHooks || []).map(seed => ({ ...seed, day: report.completedDay, mission: report.title })),
    ...leadershipSeeds(run, report).map(seed => ({ ...seed, day: report.completedDay, mission: report.title }))
  ];
  for (const seed of seeds) state = applySeedToState(run, state, seed, report.completedDay, report.title);
  return { ...run, relationships: state };
}

function band(value, rows) {
  for (const [max, label] of rows) if (value < max) return label;
  return rows[rows.length - 1][1];
}

export function relationshipRead(edge) {
  if (!edge) return null;
  const [overall] = OVERALL_RULES.find(([, matches]) => matches(edge));
  const dimensions = Object.fromEntries(
    Object.entries(RELATIONSHIP_BANDS).map(([dimension, bands]) => [dimension, band(edge[dimension], bands)])
  );
  return { overall, ...dimensions };
}

export function relationshipParticipants(runInput) {
  const run = ensureRelationshipState(runInput);
  return participantRows(run);
}

export function relationshipEdge(runInput, fromId, towardId) {
  const run = ensureRelationshipState(runInput);
  return run.relationships?.edges?.[edgeKey(fromId, towardId)] || null;
}

export function relationshipRowsFrom(runInput, fromId) {
  const run = ensureRelationshipState(runInput);
  return participantRows(run)
    .filter(person => person.id !== fromId)
    .map(person => {
      const edge = run.relationships?.edges?.[edgeKey(fromId, person.id)] || null;
      return edge ? { ...edge, read: relationshipRead(edge), towardKind: person.kind } : null;
    })
    .filter(Boolean);
}

export function relationshipEffectProfile(runInput, fromId, towardId) {
  const edge = relationshipEdge(runInput, fromId, towardId);
  if (!edge) return null;
  return {
    trust: edge.trust,
    respect: edge.respect,
    rivalry: edge.rivalry,
    friction: edge.friction,
    familiarity: edge.familiarity,
    read: relationshipRead(edge)
  };
}

// Apply a field moment immediately, without inventing a completed mission report.
export function applyFieldRelationshipEvent(runInput,seeds){
 const run=ensureRelationshipState(runInput);
 let state=run.relationships;
 for(const seed of seeds)state=applySeedToState(run,state,seed,run.day,run.missions?.activeMission?.title);
 return {...run,relationships:state};
}
