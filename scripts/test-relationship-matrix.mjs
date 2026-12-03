import assert from 'node:assert/strict';
import test from 'node:test';
import { applyCombatRelationshipEvents } from '../src/combatRelationshipPersistence.js';
import {
  OVERALL_RELATIONSHIP_PATTERNS,
  RELATIONSHIP_LEVELS,
  applyFieldRelationshipEvent,
  ensureRelationshipState,
  relationshipRead
} from '../src/relationships.js';

const starters = {
  trust: [[0, 'Guarded'], [20, 'Unproven'], [35, 'Developing'], [50, 'Trusted'], [65, 'Strong trust'], [80, 'Deep trust']],
  respect: [[0, 'Dismissive'], [20, 'Unproven'], [35, 'Growing'], [50, 'Respected'], [65, 'High regard'], [80, 'Exceptional regard']],
  rivalry: [[0, 'None'], [15, 'Spark'], [30, 'Noticeable'], [45, 'Strong'], [65, 'Intense']],
  friction: [[0, 'Easy'], [15, 'Minor'], [30, 'Strained'], [50, 'Volatile'], [70, 'Severe']],
  familiarity: [[0, 'New'], [20, 'Learning each other'], [40, 'Familiar'], [60, 'Seasoned'], [80, 'Instinctive']]
};

const scores = (overrides = {}) => ({ trust: 0, respect: 0, rivalry: 0, friction: 0, familiarity: 0, ...overrides });

test('the matrix key includes every canonical label, with each score boundary unchanged', () => {
  assert.deepEqual(Object.keys(RELATIONSHIP_LEVELS), Object.keys(starters));
  for (const [dimension, rows] of Object.entries(starters)) {
    assert.deepEqual(RELATIONSHIP_LEVELS[dimension], rows.map(([, label]) => label));
    for (let i = 0; i < rows.length; i += 1) {
      const [first, label] = rows[i];
      const last = i + 1 < rows.length ? rows[i + 1][0] - 1 : 100;
      assert.equal(relationshipRead(scores({ [dimension]: first }))[dimension], label, `${dimension} at ${first}`);
      assert.equal(relationshipRead(scores({ [dimension]: last }))[dimension], label, `${dimension} at ${last}`);
    }
  }
  assert.equal(relationshipRead(null), null);
});

test('all nine Overall patterns are attainable and preserve first-match precedence', () => {
  const cases = [
    [{ friction: 55, rivalry: 55, trust: 75, respect: 70, familiarity: 40 }, 'Strained relationship'],
    [{ friction: 54, rivalry: 55, trust: 75, respect: 70, familiarity: 40 }, 'Fierce competitive trust'],
    [{ friction: 54, rivalry: 54, trust: 75, respect: 70, familiarity: 40 }, 'Deeply trusted'],
    [{ friction: 54, rivalry: 54, trust: 74, respect: 70, familiarity: 40 }, 'Strong professional bond'],
    [{ friction: 54, rivalry: 40, trust: 74, respect: 69, familiarity: 40 }, 'Competitive relationship'],
    [{ friction: 54, rivalry: 39, trust: 50, respect: 69, familiarity: 40 }, 'Growing trust'],
    [{ friction: 54, rivalry: 39, trust: 49, respect: 50, familiarity: 40 }, 'Growing respect'],
    [{ friction: 54, rivalry: 39, trust: 49, respect: 49, familiarity: 40 }, 'Familiar teammates'],
    [{ friction: 54, rivalry: 39, trust: 49, respect: 49, familiarity: 39 }, 'Unproven teammates']
  ];
  assert.deepEqual(OVERALL_RELATIONSHIP_PATTERNS, cases.map(([, label]) => label));
  for (const [values, label] of cases) assert.equal(relationshipRead(scores(values)).overall, label);
  assert.equal(relationshipRead(scores({ rivalry: 55, trust: 49 })).overall, 'Competitive relationship');
  assert.equal(relationshipRead(scores({ rivalry: 55, trust: 50 })).overall, 'Fierce competitive trust');
  assert.equal(relationshipRead(scores({ respect: 70, trust: 49 })).overall, 'Growing respect');
  assert.equal(relationshipRead(scores({ respect: 70, trust: 50 })).overall, 'Strong professional bond');
});

const FROM = 'genin-from';
const TO = 'genin-to';
const edge = (run, from = FROM, toward = TO) => run.relationships.edges[`${from}=>${toward}`];
const fixture = () => ensureRelationshipState({
  day: 4,
  jonin: { name: 'Kaede' },
  squad: [{ id: FROM, name: 'Mina Sol', coreTrait: 'Proud' }, { id: TO, name: 'Naori Kade' }],
  missions: { activeMission: { title: 'Missing Cat Recovery' } }
});
const seed = (overrides = {}) => ({
  id: 'matrix-test-memory', fromId: FROM, towardId: TO, type: 'field-trust', ...overrides
});

test('saved memory effects are signed, measured after caps, and do not rewrite legacy rows', () => {
  const run = fixture();
  const legacy = { id: 'legacy', note: 'This occurred before changes were recorded.' };
  Object.assign(edge(run), scores({ trust: 1, rivalry: 99, friction: 98, familiarity: 100 }), { memories: [legacy] });
  const before = structuredClone(run);
  const event = seed({ type: 'field-disagreement', positive: false, intensity: 2 });
  const after = applyFieldRelationshipEvent(run, [event]);
  const current = edge(after);
  const memory = current.memories.at(-1);
  assert.deepEqual(run, before);
  assert.deepEqual(current.memories[0], legacy);
  assert.equal(Object.hasOwn(current.memories[0], 'appliedDelta'), false);
  assert.deepEqual(memory.appliedDelta, scores({ trust: -1, rivalry: 1, friction: 2 }));
  assert.equal(memory.day, 4);
  assert.equal(memory.mission, 'Missing Cat Recovery');
  assert.deepEqual(current.openDisagreements.at(-1), memory);
  assert.deepEqual(ensureRelationshipState(JSON.parse(JSON.stringify(after))), after);
  assert.deepEqual(applyFieldRelationshipEvent(after, [event]), after);
});

test('trait adjustment and reconciliation are reflected in the actual memory effects', () => {
  const run = fixture();
  Object.assign(edge(run), scores({ trust: 88, respect: 88, rivalry: 85, friction: 3, familiarity: 50 }));
  const competed = applyFieldRelationshipEvent(run, [seed({ type: 'competitive-observation', intensity: 2 })]);
  assert.deepEqual(edge(competed).memories.at(-1).appliedDelta,
    scores({ trust: 2, respect: 4, rivalry: 10, friction: 2, familiarity: 4 }));
  const repaired = applyFieldRelationshipEvent(competed, [seed({
    id: 'matrix-test-repair', type: 'field-reconciliation', repairFriction: 7
  })]);
  assert.deepEqual(edge(repaired).memories.at(-1).appliedDelta, scores({ friction: -5 }));
  assert.equal(edge(repaired).friction, 0);
});

test('a reciprocal memory records its own direction, rounding, and caps', () => {
  const run = fixture();
  Object.assign(edge(run, TO, FROM), scores({ trust: 100, respect: 98, familiarity: 99 }));
  const event = seed({ type: 'shared-pressure', intensity: 2 });
  const after = applyFieldRelationshipEvent(run, [event]);
  const direct = edge(after).memories.at(-1);
  const reciprocal = edge(after, TO, FROM).memories.at(-1);
  assert.deepEqual(direct.appliedDelta, scores({ trust: 4, respect: 2, rivalry: 2, friction: 2, familiarity: 6 }));
  assert.equal(reciprocal.id, `${event.id}:shared`);
  assert.deepEqual(reciprocal.appliedDelta, scores({ respect: 1, familiarity: 1 }));
  assert.equal(edge(after, TO, FROM).familiarity, 100);
  assert.equal(edge(after, TO, FROM).respect, 99);
});

test('combat reaction memories record applied changes in order and retain report deduplication', () => {
  const run = fixture();
  Object.assign(edge(run), scores({ trust: 99, respect: 100, familiarity: 100 }));
  const report = {
    id: 'reaction-report', missionEncounterId: 'matrix-arena', completedDay: 5, missionTitle: 'Lantern Patrol',
    relationshipEvents: [
      seed({ id: 'cover', type: 'trusted-cover' }),
      seed({ id: 'overreach', type: 'relationship-overreach' })
    ]
  };
  const after = applyCombatRelationshipEvents(run, report);
  const [cover, overreach] = edge(after).memories;
  assert.deepEqual(cover.appliedDelta, scores({ trust: 1 }));
  assert.deepEqual(overreach.appliedDelta, scores({ trust: -1, rivalry: 1, friction: 1 }));
  assert.equal(overreach.id, 'm42b:reaction-report:overreach');
  assert.equal(overreach.day, 5);
  assert.equal(overreach.mission, 'Lantern Patrol');
  assert.equal(overreach.positive, false);
  assert.deepEqual(edge(run).memories, []);
  assert.deepEqual(edge(after, TO, FROM).memories, []);
  assert.deepEqual(applyCombatRelationshipEvents(after, report), after);
  assert.deepEqual(ensureRelationshipState(JSON.parse(JSON.stringify(after))), after);
});
