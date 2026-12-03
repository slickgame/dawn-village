import assert from 'node:assert/strict';
import { groupPairHistory, readPairMemories } from '../src/relationshipMemoryDisplay.js';
import { appendRelationshipMemory } from '../src/relationshipMemoryRetention.js';
import test from 'node:test';
import { applyCombatRelationshipEvents } from '../src/combatRelationshipPersistence.js';
import {
  OVERALL_RELATIONSHIP_PATTERNS,
  RELATIONSHIP_LEVELS,
  applyFieldRelationshipEvent,
  applyMissionRelationshipReport,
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

const matrixMemory = (id, day, trigger, extra = {}) => ({
  id, day, trigger, mission: 'Field Patrol', note: `Memory ${id}`, ...extra
});

const matrixMemoryEdge = (fromName, towardName, memories) => ({ fromName, towardName, memories });

function freezeMatrixMemoryInput(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freezeMatrixMemoryInput);
  }
  return value;
}

test('the latest named field encounter leads the pair record without dropping newer reports', () => {
  const olderNamed = matrixMemory('herb:2:0:resolved', 3, 'ambition', {
    type: 'professional-respect', mission: 'Medicinal Herb Gathering'
  });
  const latestNamed = matrixMemory('cat:6:1:resolved', 4, 'disagreement', {
    type: 'field-disagreement', positive: false, mission: 'Missing Cat Recovery',
    appliedDelta: { trust: -2, respect: -1, rivalry: 1, friction: 4, familiarity: 2 }
  });
  const firstReport = matrixMemory('relationship-report-cat-student-to-jonin', 5, 'Mission completed under Jonin leadership', {
    type: 'mentor-trust', mission: 'Missing Cat Recovery'
  });
  const latestReport = matrixMemory('relationship-report-herb-jonin-to-student', 6, 'Useful field contribution', {
    type: 'professional-respect', mission: 'Medicinal Herb Gathering'
  });
  const forward = freezeMatrixMemoryInput(matrixMemoryEdge('Mina Sol', 'Kaede', [olderNamed, firstReport]));
  const reverse = freezeMatrixMemoryInput(matrixMemoryEdge('Kaede', 'Mina Sol', [latestNamed, latestReport]));
  const before = structuredClone({ forward, reverse });
  const view = readPairMemories(forward, reverse);
  assert.deepEqual(view.featured, {
    ...latestNamed, title: 'A Sharp Reply', encounterKind: 'disagreement',
    fromName: 'Kaede', towardName: 'Mina Sol', isReport: false
  });
  assert.deepEqual(view.history.map(record => [record.id, record.title, record.encounterKind, record.fromName, record.towardName, record.isReport]), [
    [latestReport.id, 'Useful field contribution', null, 'Kaede', 'Mina Sol', true],
    [firstReport.id, 'Mission completed under Jonin leadership', null, 'Mina Sol', 'Kaede', true],
    [olderNamed.id, 'What I Am Working Toward', 'ambition', 'Mina Sol', 'Kaede', false]
  ]);
  assert.equal(Object.hasOwn(view.history.at(-1), 'appliedDelta'), false);
  assert.deepEqual(readPairMemories(reverse, forward), view);
  assert.deepEqual({ forward, reverse }, before);
});

test('readable named encounters use the corresponding scene titles and keep authored labels', () => {
  const titles = [
    ['ambition', 'ambition', 'What I Am Working Toward'],
    ['help', 'help', 'A Loose Strap'],
    ['disagreement', 'disagreement', 'A Sharp Reply'],
    ['credit', 'credit', 'That Was My Idea'],
    ['banter', 'banter', 'You Had to Be There'],
    ['Inside joke', 'banter', 'You Had to Be There'],
    ['handoff', 'handoff', 'A Hand Without Asking'],
    ['Pack handoff', 'handoff', 'A Hand Without Asking'],
    ['contest', 'contest', 'Anything You Can Do'],
    ['Friendly contest', 'contest', 'Anything You Can Do'],
    ['reconciliation', 'reconciliation', 'Can We Start Again?'],
    ['Reconciliation', 'reconciliation', 'Can We Start Again?']
  ];
  const pair = records => [
    matrixMemoryEdge('Mina Sol', 'Naori Kade', records),
    matrixMemoryEdge('Naori Kade', 'Mina Sol', [])
  ];
  for (const [trigger, kind, title] of titles) {
    const row = matrixMemory('saved-encounter', 4, trigger);
    const view = readPairMemories(...pair([row]));
    assert.equal(view.featured.title, title, trigger);
    assert.equal(view.featured.encounterKind, kind, trigger);
    assert.deepEqual(view.history, [], trigger);
  }
  const authored = matrixMemory('authored-encounter', 4, 'ambition', { label: 'A Promise at the River Gate' });
  const view = readPairMemories(...pair([authored]));
  assert.equal(view.featured.title, 'A Promise at the River Gate');
  assert.equal(view.featured.encounterKind, 'ambition');
});

test('same-day scene choice uses global recorded application order when available', () => {
  const first = matrixMemory('z-patrol:10:0:resolved', 4, 'ambition');
  const latest = matrixMemory('a-patrol:2:0:resolved', 4, 'help');
  const forward = matrixMemoryEdge('Mina Sol', 'Naori Kade', [first]);
  const reverse = matrixMemoryEdge('Naori Kade', 'Mina Sol', [latest]);
  const applied = Object.freeze([first.id, latest.id]);
  const display = readPairMemories(forward, reverse, applied);
  assert.equal(display.featured.id, latest.id);
  assert.equal(display.featured.fromName, 'Naori Kade');
  assert.equal(display.history[0].id, first.id);
  assert.deepEqual(readPairMemories(reverse, forward, applied), display);
});

test('a shared encounter features the original perspective before its reciprocal memory', () => {
  const source = matrixMemory('same-day:6:1:resolved', 4, 'Inside joke', {
    appliedDelta: { trust: 2, respect: 1 }
  });
  const shared = matrixMemory(source.id + ':shared', 4, 'Inside joke', {
    appliedDelta: { trust: 1, respect: 0 }
  });
  const report = matrixMemory('same-day-report', 4, 'Completed mission assignment');
  const forward = matrixMemoryEdge('Mina Sol', 'Naori Kade', [source, report]);
  const reverse = matrixMemoryEdge('Naori Kade', 'Mina Sol', [shared]);
  const result = readPairMemories(reverse, forward, [source.id, report.id]);
  assert.equal(result.featured.id, source.id);
  assert.equal(result.featured.fromName, 'Mina Sol');
  assert.deepEqual(result.history.map(memory => memory.id), [report.id, shared.id]);
  assert.equal(result.history.at(-1).fromName, 'Naori Kade');
  assert.deepEqual(result.history.at(-1).appliedDelta, { trust: 1, respect: 0 });
});

test('legacy memory arrays preserve same-edge chronology and deterministic cross-edge ties', () => {
  const earlyStage = matrixMemory('legacy:2:0:resolved', 4, 'ambition');
  const lateStage = matrixMemory('legacy:10:0:resolved', 4, 'help');
  const forward = matrixMemoryEdge('Mina Sol', 'Naori Kade', [earlyStage, lateStage]);
  const reverse = matrixMemoryEdge('Naori Kade', 'Mina Sol', []);
  const legacyDisplay = readPairMemories(forward, reverse);
  assert.equal(legacyDisplay.featured.id, lateStage.id);
  assert.equal(legacyDisplay.history[0].id, earlyStage.id);
  const tie = matrixMemoryEdge('Naori Kade', 'Mina Sol', [matrixMemory('legacy:10:1:resolved', 4, 'credit')]);
  assert.deepEqual(readPairMemories(forward, tie), readPairMemories(tie, forward));
});

test('pairs with no named field encounter still expose their most recent saved memory', () => {
  const moreRecent = matrixMemory('later', 6, 'Trusted teammate creates an opening', { type: 'trusted-opening' });
  const past = matrixMemory('old', 4, 'Completed mission assignment', { type: 'mentor-confidence' });
  const empty = matrixMemoryEdge('Naori Kade', 'Mina Sol', []);
  const view = readPairMemories(matrixMemoryEdge('Mina Sol', 'Naori Kade', [past, moreRecent]), empty);
  assert.equal(view.featured.title, moreRecent.trigger);
  assert.equal(view.featured.encounterKind, null);
  assert.equal(view.featured.isReport, false);
  assert.equal(view.history[0].isReport, true);
  assert.equal(view.history[0].id, past.id);
  assert.equal(view.history[0].title, past.trigger);
  const noMemories = readPairMemories(matrixMemoryEdge('Mina Sol', 'Naori Kade', []), empty);
  assert.ok(!noMemories.featured);
  assert.deepEqual(noMemories.history, []);
});

test('routine-only pairs retain all six leadership report variants in history', () => {
  const reportTitles = [
    'Mission completed under Jonin leadership',
    'Jonin protected the squad from under-briefed danger',
    'Mission adversity',
    'Useful field contribution',
    'Completed mission assignment',
    'Shared mission adversity'
  ];
  // Known field encounters also use some of these types. The authored report
  // trigger, not the result type, distinguishes a routine completion record.
  const reportTypes = [
    'mentor-trust', 'mentor-trust', 'shared-adversity', 'professional-respect', 'mentor-confidence', 'shared-adversity'
  ];
  const reports = reportTitles.map((trigger, i) => matrixMemory('routine-' + i, i + 1, trigger, { type: reportTypes[i] }));
  const view = readPairMemories(
    matrixMemoryEdge('Mina Sol', 'Kaede', reports.slice(0, 3)),
    matrixMemoryEdge('Kaede', 'Mina Sol', reports.slice(3))
  );
  assert.equal(view.featured, null);
  assert.deepEqual(view.history.map(record => record.title), reportTitles.slice().reverse());
  assert.ok(view.history.every(record => record.isReport && record.encounterKind === null));
});

test('bounded retention preserves exactly the latest 18 rows and the latest 18 older named encounters', () => {
  const named = Array.from({ length: 30 }, (_, i) =>
    Object.freeze({ id: `named-${i}`, trigger: i % 2 ? 'Inside joke' : 'ambition' }));
  const recent = Array.from({ length: 20 }, (_, i) =>
    Object.freeze({ id: `recent-${i}`, trigger: 'Completed mission assignment' }));
  const timeline = named.flatMap((row, i) => [
    row, Object.freeze({ id: `routine-${i}`, trigger: 'Completed mission assignment' })
  ]).concat(recent);

  let saved = [];
  for (const row of timeline) {
    const before = Object.freeze(saved);
    const oldIds = before.map(memory => memory.id);
    saved = appendRelationshipMemory(before, row);
    assert.deepEqual(before.map(memory => memory.id), oldIds);
    assert.ok(saved.length <= 36, 'each write must be bounded');
  }
  assert.equal(saved.length, 36);
  const expected = [...named.slice(12), ...recent.slice(2)];
  saved.forEach((row, i) => assert.strictEqual(row, expected[i], `original identity at ${i}`));
  assert.equal(new Set(saved.map(row => row.id)).size, 36);
});

test('an ambition remains featured after long-campaign leadership reports and a save reload', () => {
  const mentor = 'player-jonin';
  const opening = applyFieldRelationshipEvent(fixture(), [seed({
    id: 'long-patrol:4:0:resolved',
    towardId: mentor,
    trigger: 'ambition',
    type: 'professional-respect'
  })]);
  const original = edge(opening, FROM, mentor).memories[0];
  const reports = Array.from({ length: 24 }, (_, i) => ({
    id: `history-patrol-${i}`,
    title: 'Quiet Lantern Patrol',
    outcome: 'Success',
    completedDay: 5 + i,
    actors: [{ id: FROM }, { id: mentor }]
  }));
  const filed = reports.reduce((run, report) =>
    applyMissionRelationshipReport({ ...run, day: report.completedDay }, report), opening);
  const reloaded = ensureRelationshipState(JSON.parse(JSON.stringify(filed)));
  const forward = edge(reloaded, FROM, mentor);
  const reverse = edge(reloaded, mentor, FROM);
  assert.deepEqual(forward.memories[0], original);
  assert.deepEqual(forward.memories.slice(1).map(row => row.id),
    reports.slice(-18).map(report => `relationship-${report.id}-${FROM}-to-jonin`));
  assert.equal(reverse.memories.length, 18, 'routine-only direction keeps the old budget');
  const pair = readPairMemories(forward, reverse, reloaded.relationships.appliedMemoryIds);
  assert.deepEqual(pair.featured.appliedDelta, original.appliedDelta);
  assert.equal(pair.featured.title, 'What I Am Working Toward');
  assert.equal(pair.featured.fromName, forward.fromName);
  assert.ok(pair.history.every(memory => memory.isReport));
  assert.deepEqual(readPairMemories(reverse, forward, reloaded.relationships.appliedMemoryIds), pair);
});

test('combat reactions cannot erase an older field encounter or its reciprocal direction', () => {
  let run = applyFieldRelationshipEvent(fixture(), [seed({
    id: 'long-patrol:shared-story',
    type: 'routine-cohesion',
    trigger: 'Inside joke'
  })]);
  const direct = edge(run).memories[0];
  const mirrored = edge(run, TO, FROM).memories[0];
  assert.equal(mirrored.id, direct.id + ':shared');
  assert.notDeepEqual(mirrored.appliedDelta, direct.appliedDelta);
  for (let i = 0; i < 22; i++) {
    run = applyCombatRelationshipEvents(run, {
      id: `long-training-${i}`,
      missionEncounterId: 'training-ring',
      completedDay: 5 + i,
      relationshipEvents: [
        seed({ id: 'trusted-from', type: 'trusted-cover' }),
        seed({ id: 'trusted-to', fromId: TO, towardId: FROM, type: 'trusted-cover' })
      ]
    });
  }
  const reloaded = ensureRelationshipState(JSON.parse(JSON.stringify(run)));
  const forward = edge(reloaded), reverse = edge(reloaded, TO, FROM);
  assert.deepEqual(forward.memories[0], direct);
  assert.deepEqual(reverse.memories[0], mirrored);
  assert.equal(forward.memories.length, 19);
  assert.equal(reverse.memories.length, 19);
  assert.equal(forward.memories.at(-1).id, 'm42b:long-training-21:trusted-from');
  assert.equal(reverse.memories.at(-1).id, 'm42b:long-training-21:trusted-to');
  const pair = readPairMemories(forward, reverse, reloaded.relationships.appliedMemoryIds);
  assert.equal(pair.featured.id, direct.id);
  assert.equal(pair.featured.title, 'You Had to Be There');
  const reciprocal = pair.history.find(row => row.id === mirrored.id);
  assert.equal(reciprocal.fromName, reverse.fromName);
  assert.equal(reciprocal.towardName, reverse.towardName);
  assert.deepEqual(reciprocal.appliedDelta, mirrored.appliedDelta);
});

test('an older named legacy record keeps unknown effects unknown', () => {
  const legacy = Object.freeze({
    id: 'way-back-contest',
    day: 1,
    trigger: 'Friendly contest',
    note: 'A saved field encounter from before effect tracking.'
  });
  const recent = Array.from({ length: 19 }, (_, i) => ({
    id: `later-report-${i}`, day: i + 2, trigger: 'Completed mission assignment'
  }));
  const forward = matrixMemoryEdge('Mina Sol', 'Naori Kade',
    recent.reduce((rows, memory) => appendRelationshipMemory(rows, memory), [legacy]));
  const reverse = matrixMemoryEdge('Naori Kade', 'Mina Sol', []);
  const persisted = JSON.parse(JSON.stringify(forward));
  const display = readPairMemories(persisted, reverse);
  assert.deepEqual(persisted.memories[0], legacy);
  assert.equal(display.featured.title, 'Anything You Can Do');
  assert.equal(Object.hasOwn(display.featured, 'appliedDelta'), false);
  assert.equal(display.history.length, 18);
});

test('original field and combat records are not reapplied after the global ID window rolls over', () => {
  const mentor = 'player-jonin';
  const named = seed({
    id: 'long-campaign:7:0:resolved', towardId: mentor,
    type: 'professional-respect', trigger: 'ambition'
  });
  const combat = {
    id: 'earlier-drill', missionEncounterId: 'lantern-yard',
    relationshipEvents: [seed({
      id: 'old-cover', fromId: mentor, towardId: TO, type: 'trusted-cover'
    })]
  };
  const combatId = 'm42b:earlier-drill:old-cover';
  let busy = applyCombatRelationshipEvents(applyFieldRelationshipEvent(fixture(), [named]), combat);
  busy = applyFieldRelationshipEvent(busy, Array.from({ length: 20 }, (_, i) =>
    seed({ id: `later-test-training-${i}`, towardId: mentor, type: 'professional-respect' })));
  busy = applyFieldRelationshipEvent(busy, Array.from({ length: 125 }, (_, i) =>
    seed({ id: `unrelated-training-${i}` })));
  const reloaded = ensureRelationshipState(JSON.parse(JSON.stringify(busy)));
  assert.equal(reloaded.relationships.appliedMemoryIds.length, 120);
  assert.equal(reloaded.relationships.appliedMemoryIds.includes(named.id), false);
  assert.equal(reloaded.relationships.appliedMemoryIds.includes(combatId), false);
  assert.equal(edge(reloaded, FROM, mentor).memories[0].id, named.id);
  assert.equal(edge(reloaded, FROM, mentor).memories.length, 19);
  assert.equal(edge(reloaded, mentor, TO).memories[0].id, combatId);
  assert.deepEqual(applyFieldRelationshipEvent(reloaded, [named]), reloaded);
  assert.deepEqual(applyCombatRelationshipEvents(reloaded, combat), reloaded);
});

test('archive shelves group displayed history without duplicating the featured encounter or dropping other records', () => {
  const featured = matrixMemory('field-new', 15, 'reconciliation');
  const encounter = matrixMemory('field-old', 11, 'disagreement', {
    appliedDelta: { trust: -2, respect: -1, friction: 4 }
  });
  const leadReport = matrixMemory('lead-report', 16, 'Completed mission assignment');
  const studentReport = matrixMemory('student-report', 16, 'Mission completed under Jonin leadership');
  const other = matrixMemory('combat', 13, 'Combat reaction');
  const from = matrixMemoryEdge('Asha Vara', 'Ren', [encounter, other, studentReport]);
  const toward = matrixMemoryEdge('Ren', 'Asha Vara', [featured, leadReport]);
  const order = [encounter.id, other.id, featured.id, leadReport.id, studentReport.id];
  const projection = readPairMemories(from, toward, order);
  assert.equal(projection.featured.id, featured.id);
  assert.deepEqual(projection, readPairMemories(toward, from, order));

  const shelves = groupPairHistory(Object.freeze(projection.history));
  assert.deepEqual(shelves.encounters.map(row => row.id), [encounter.id]);
  assert.deepEqual(shelves.reports.map(row => row.id), [studentReport.id, leadReport.id]);
  assert.deepEqual(shelves.other.map(row => row.id), [other.id]);
  assert.deepEqual(shelves.encounters[0].appliedDelta, encounter.appliedDelta);
  assert.equal(shelves.encounters[0].fromName, 'Asha Vara');
  assert.equal(shelves.encounters[0].towardName, 'Ren');
  assert.equal(Object.hasOwn(shelves.other[0], 'appliedDelta'), false, 'legacy unknown effects stay unknown');
  const all = Object.values(shelves).flat();
  assert.equal(all.length, projection.history.length);
  for (const record of projection.history) assert.equal(all.filter(row => row === record).length, 1);
});

test('archive grouping handles report-only history and the empty pair without inferring field encounters', () => {
  const report = { title: 'Completed mission assignment', isReport: true, encounterKind: null };
  assert.deepEqual(groupPairHistory([report]), { encounters: [], reports: [report], other: [] });
  assert.deepEqual(groupPairHistory([]), { encounters: [], reports: [], other: [] });
});
