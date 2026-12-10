import assert from 'node:assert/strict';
import {test} from 'node:test';
import {attributeCeiling} from '../src/attributeGrowth.js';
import {
  controlCandidateForLearner, controlExercisePreview, controlResultTreatment, controlResultVerdict,
  formatControlDelta, formatControlRange,
} from '../src/chakraControlPresentation.js';
import {ensureEquipmentState} from '../src/equipment.js';
import {fundamentalChoices, previewFundamental} from '../src/fundamentalPractice.js';
import {generateSquad} from '../src/generator.js';
import {acceptHerb, deployHerb} from '../src/herbMission.js';
import {finalizeCreator, freshCreator} from '../src/joninCreation.js';
import {beginMissionDeployment, setMissionDeploymentLeader, setMissionDeploymentSlot} from '../src/missionDeployment.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {beginPacking, changePacking} from '../src/missionPacking.js';
import {dismissRouteOutcome, enterRouteNode, resolveRouteNode} from '../src/missionRoute.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';

const sampleSeed = 'lantern-campaign-0';
const rinId = 'player-jonin';
const controlStop = '1:1';
const state = routeFieldState;
const member = (run, id) => state(run).actors.find(actor => actor.id === id);
const profile = (run, id) => id === rinId ? run.jonin : run.squad.find(actor => actor.id === id);
const development = (run, id) => id === rinId ? run.jonin : profile(run, id).development;
const choice = (exercise, actorId, partnerId) => ({mode: 'control', exercise, actorId, partnerId});

function checked(result) {
  assert.ok(result.ok, result.reason);
  return result.run;
}

function fixture() {
  const creator = freshCreator();
  const jonin = finalizeCreator({...creator, name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Genjutsu', specialty: 'Generalist',
    attributes: {...creator.attributes, Vitality: 70, Perception: 85},
    selectedTechniqueIds: ['distant-voice', 'ember-shot']});
  const initial = ensureMissionState(ensureEquipmentState(ensureIntegratedRun({
    seed: sampleSeed, squadNumber: 1, day: 3, ryo: 150, jonin, squad: generateSquad(sampleSeed),
  })));
  let run = beginMissionDeployment(checked(acceptHerb(initial)));
  const [sumi, yuzu, akira] = run.squad.map(actor => actor.id);
  [rinId, sumi, yuzu, akira].forEach((id, index) => {
    run = checked(setMissionDeploymentSlot(run, index, id));
  });
  run = beginPacking(checked(setMissionDeploymentLeader(run, rinId)));
  for (const [id, item] of [[rinId, 'first-aid-kit'], [rinId, 'chakra-ration'],
    [sumi, 'smoke-bomb'], [yuzu, 'stabilizing-salve']]) {
    run = checked(changePacking(run, id, item, 1));
  }
  run = checked(deployHerb(run, {branching: true}));
  assert.equal(run.missions.activeMission.rank, 'D');
  assert.equal(state(run).routeMap.nodes.find(node => node.id === controlStop).event, 'control');
  return {run: checked(enterRouteNode(run, controlStop)), sumi, yuzu, akira};
}

function setControl(run, id, score) {
  if (id === rinId) run.jonin.attributes.Control = score;
  else profile(run, id).hidden.attributes.Control = score;
  const actor = member(run, id);
  actor.stats.Control = score;
  if (actor.baseStats) actor.baseStats.Control = score;
}

function forecast(run, selection) {
  const preview = previewFundamental(run, selection);
  assert.ok(preview.ok, preview.reason);
  const [change] = preview.changes;
  return {
    control: [change.before, change.afterMin, change.after],
    ceiling: change.ceiling,
    multiplier: change.multiplier,
    participants: preview.costs.map(({name, role, chakraBefore, chakra, fatigueBefore, fatigue}) =>
      [name, role, chakraBefore, chakraBefore - chakra, fatigueBefore, fatigueBefore + fatigue]),
  };
}

function resolve(run, selection) {
  return checked(resolveRouteNode(run, selection, state(run).routeMap.active));
}

function noUnrelatedRewards(before, after) {
  assert.deepEqual(after.relationships, before.relationships);
  assert.deepEqual(state(after).actors.map(actor => actor.hp), state(before).actors.map(actor => actor.hp));
  for (const actor of state(after).actors) {
    const previous = development(before, actor.id), current = development(after, actor.id);
    assert.deepEqual(current.techniqueProgress, previous.techniqueProgress);
    assert.deepEqual(current.techniquePracticeXp, previous.techniquePracticeXp);
  }
}

test('Riverbank Ledger fixture forecasts all three drills and the full deployed roster without a spend or slip roll', () => {
  const {run, sumi, yuzu, akira} = fixture();
  const before = structuredClone(run);
  assert.deepEqual(state(run).actors.map(({name, stats, chakra}) => [name, stats.Control, chakra]), [
    ['Rin', 80, 151], ['Sumi Aven', 61, 92], ['Yuzu Kaji', 47, 72], ['Akira Ibara', 50, 77],
  ]);
  for (const [exercise, low, high, chakra, fatigue] of [
    ['edge', 61.5, 61.5, 89, 2],
    ['crossing', 61.25, 62, 87, 4],
    ['coached', 61.75, 61.75, 89, 2],
  ]) {
    const selection = choice(exercise, sumi, exercise === 'coached' ? rinId : undefined);
    assert.deepEqual(forecast(run, selection), {
      control: [61, low, high], ceiling: 63, multiplier: .5,
      participants: [['Sumi Aven', 'Learner', 92, chakra, 0, fatigue],
        ...(exercise === 'coached' ? [['Rin', 'Coach', 151, 149, 0, 1]] : [])],
    });
    assert.equal(Object.hasOwn(previewFundamental(run, selection), 'slipped'), false);
  }
  assert.deepEqual(fundamentalChoices(run, 'control', 'coached').map(({actorId, partnerId}) =>
    [actorId, partnerId]), [[sumi, rinId], [yuzu, rinId], [akira, rinId]]);
  assert.deepEqual(run, before);
});

test('D-rank training uses the correct diminishing bands and clips both crossing outcomes to the personal ceiling', () => {
  const {run, sumi} = fixture();
  const selection = choice('crossing', rinId);
  for (const [control, multiplier] of [[54, 1], [55, .5], [64, .5], [65, .25], [74, .25], [75, .1]]) {
    setControl(run, rinId, control);
    const preview = forecast(run, selection);
    assert.equal(preview.multiplier, multiplier);
    assert.deepEqual(preview.control, [control, control + .5 * multiplier, control + 2 * multiplier]);
  }
  assert.equal(forecast(run, selection).ceiling, 90);
  run.missions.activeMission.rank = 'C';
  assert.deepEqual(forecast(run, selection).control, [75, 75.5, 77]);
  run.missions.activeMission.rank = 'D';

  const cap = attributeCeiling(profile(run, sumi), 'Control');
  setControl(run, sumi, cap - .125);
  assert.deepEqual(forecast(run, choice('crossing', sumi)).control, [cap - .125, cap, cap]);
  setControl(run, sumi, cap);
  for (const exercise of ['edge', 'crossing', 'coached']) {
    const selection = choice(exercise, sumi, exercise === 'coached' ? rinId : undefined);
    assert.match(previewFundamental(run, selection).reason, /Control ceiling/);
    assert.ok(!fundamentalChoices(run, 'control', exercise).some(option => option.actorId === sumi));
  }
});

test('drills reject depleted learners and enforce coach threshold, greater Control, and separate resources', () => {
  const {run, sumi} = fixture();
  const edge = choice('edge', sumi), crossing = choice('crossing', sumi);
  const coached = choice('coached', sumi, rinId);
  const learner = member(run, sumi), coach = member(run, rinId);
  learner.chakra = 4;
  assert.ok(previewFundamental(run, edge).ok);
  assert.match(previewFundamental(run, crossing).reason, /enough chakra/);
  learner.chakra = 2;
  assert.match(previewFundamental(run, edge).reason, /enough chakra/);
  assert.match(previewFundamental(run, coached).reason, /enough chakra/);

  learner.chakra = 92;
  development(run, sumi).fatigue = 97;
  assert.ok(previewFundamental(run, edge).ok);
  assert.match(previewFundamental(run, crossing).reason, /fatigue cost/);
  development(run, sumi).fatigue = 0;
  learner.hp = 0;
  assert.match(previewFundamental(run, edge).reason, /available participants/);
  learner.hp = learner.maxHp;

  coach.chakra = 1;
  assert.match(previewFundamental(run, coached).reason, /enough chakra/);
  coach.chakra = 151;
  development(run, rinId).fatigue = 100;
  assert.match(previewFundamental(run, coached).reason, /fatigue cost/);
  development(run, rinId).fatigue = 0;
  coach.stats.Control = 69;
  assert.match(previewFundamental(run, coached).reason, /at least 70 Control/);
  coach.stats.Control = 70;
  assert.ok(previewFundamental(run, coached).ok);
  assert.match(previewFundamental(run, choice('coached', sumi, sumi)).reason, /distinct/);

  // A field actor's effective Control can differ from its raw training score.
  // Check that a nominally qualified coach still must exceed the learner's raw score.
  learner.stats.Control = 80;
  const reverse = choice('coached', rinId, sumi);
  assert.match(previewFundamental(run, reverse).reason, /more Control than the learner/);
  learner.stats.Control = 81;
  assert.ok(previewFundamental(run, reverse).ok);
});

test('actual successful and slipped crossings save one in-range result, fixed costs and no HP loss', () => {
  const {run, sumi} = fixture();
  const before = structuredClone(run);
  for (const [actorId, slipped, earned, chakra, count] of [
    [sumi, true, 61.25, 87, 0], [rinId, false, 80.2, 146, 1],
  ]) {
    const action = choice('crossing', actorId);
    const result = resolve(run, action);
    const outcome = state(result).routeMap.outcome;
    assert.equal(outcome.slipped, slipped);
    assert.equal(outcome.changes[0].after, earned);
    assert.equal(outcome.costs[0].chakra, 5);
    assert.equal(outcome.costs[0].fatigue, 4);
    assert.equal(member(result, actorId).chakra, chakra);
    assert.equal(member(result, actorId).stats.Control, earned);
    assert.equal(development(result, actorId).fatigue, 4);
    assert.equal(development(result, actorId).successfulCrossings || 0, count);
    assert.match(outcome.text, slipped ? /Only their feet get wet/ : /holds the next step/);
    assert.equal(outcome.milestone, undefined);
    assert.equal(state(result).routeMap.active, null);
    assert.deepEqual(state(result).routeMap.visited, [controlStop]);
    noUnrelatedRewards(run, result);
    assert.equal(resolveRouteNode(result, action, controlStop).ok, false);
    assert.deepEqual(resolve(JSON.parse(JSON.stringify(run)), action), result);
  }
  assert.deepEqual(run, before);
});

test('coaching records separate costs but only the learner gains Control', () => {
  const {run, sumi} = fixture();
  const after = resolve(run, choice('coached', sumi, rinId));
  const outcome = state(after).routeMap.outcome;
  assert.deepEqual(outcome.changes.map(({id, before, after}) => [id, before, after]), [[sumi, 61, 61.75]]);
  assert.deepEqual(outcome.costs.map(({id, chakra, fatigue}) => [id, chakra, fatigue]),
    [[sumi, 3, 2], [rinId, 2, 1]]);
  assert.equal(member(after, sumi).chakra, 89);
  assert.equal(member(after, rinId).chakra, 149);
  assert.equal(development(after, sumi).fatigue, 2);
  assert.equal(development(after, rinId).fatigue, 1);
  assert.equal(member(after, rinId).stats.Control, 80);
  assert.equal(development(after, sumi).successfulCrossings, development(run, sumi).successfulCrossings);
  noUnrelatedRewards(run, after);
});

test('Continue onward skips the drill and closes the stop without progress, costs, or a replay', () => {
  const {run} = fixture();
  const after = resolve(run, {mode: 'skip'});
  assert.equal(state(after).routeMap.active, null);
  assert.deepEqual(state(after).routeMap.visited, [controlStop]);
  assert.equal(state(after).routeMap.outcome.costs, undefined);
  assert.equal(state(after).routeMap.outcome.changes, undefined);
  assert.deepEqual(after.squad, run.squad);
  assert.deepEqual(after.jonin, run.jonin);
  assert.deepEqual(state(after).actors, state(run).actors);
  assert.deepEqual(state(after).inventory, state(run).inventory);
  assert.equal(resolveRouteNode(after, {mode: 'skip'}, controlStop).ok, false);
  assert.equal(enterRouteNode(checked(dismissRouteOutcome(after)), controlStop).ok, false);
});

test('Steady Footing is a separate once-only ceiling notice after five successful crossings', () => {
  const {run, sumi} = fixture();
  development(run, sumi).successfulCrossings = 4;
  run.jonin.successfulCrossings = 4;
  const slipped = resolve(run, choice('crossing', sumi));
  assert.equal(development(slipped, sumi).successfulCrossings, 4);
  assert.equal(attributeCeiling(profile(slipped, sumi), 'Control'), 63);
  assert.equal(state(slipped).routeMap.outcome.milestone, undefined);

  // For this authored seed Rin crosses safely at both 1:1 and 2:1.
  const five = resolve(run, choice('crossing', rinId));
  const fifth = state(five).routeMap.outcome;
  assert.equal(fifth.changes[0].after, 80.2);
  assert.equal(fifth.milestone.name, 'Steady footing');
  assert.match(fifth.milestone.text, /Control ceiling \+2 \(92\)/);
  assert.equal(five.jonin.successfulCrossings, 5);
  assert.equal(five.jonin.attributeCapBonuses.Control, 2);
  assert.equal(resolveRouteNode(five, choice('crossing', rinId), controlStop).ok, false);

  let next = checked(dismissRouteOutcome(JSON.parse(JSON.stringify(five))));
  state(next).routeMap.nodes.find(node => node.id === '2:1').event = 'control';
  next = checked(enterRouteNode(next, '2:1'));
  assert.equal(forecast(next, choice('crossing', rinId)).ceiling, 92);
  const six = resolve(next, choice('crossing', rinId));
  assert.equal(state(six).routeMap.outcome.slipped, false);
  assert.equal(state(six).routeMap.outcome.milestone, undefined);
  assert.equal(six.jonin.successfulCrossings, 6);
  assert.equal(six.jonin.attributeCapBonuses.Control, 2);
  assert.deepEqual(six.jonin.attributeMilestones.filter(id => id === 'steady-footing'), ['steady-footing']);
});

test('the selected learner owns every drill forecast, including unavailable ones', () => {
  const {run, sumi, yuzu, akira} = fixture();
  const before = structuredClone(run);
  const coached = fundamentalChoices(run, 'control', 'coached');
  assert.deepEqual(controlCandidateForLearner(coached, sumi, akira), coached.find(option => option.actorId === sumi));
  assert.equal(controlCandidateForLearner(coached, rinId), null);
  assert.equal(controlExercisePreview(run, coached, rinId), null);
  assert.equal(controlExercisePreview(run, coached, yuzu, rinId).changes[0].after, 48.5);
  assert.deepEqual(run, before);

  member(run, sumi).chakra = 4;
  const crossing = fundamentalChoices(run, 'control', 'crossing');
  assert.ok(crossing.some(option => option.actorId !== sumi));
  assert.equal(controlExercisePreview(run, crossing, sumi), null);
  const eligible = controlExercisePreview(run, crossing, yuzu);
  assert.ok(eligible.ok);
  assert.equal(eligible.changes[0].id, yuzu);
  assert.deepEqual([eligible.changes[0].afterMin, eligible.changes[0].after], [47.5, 49]);
});

test('forecast formatting and result treatments distinguish a possible range from saved values', () => {
  assert.equal(formatControlRange(.25, 1), '+0.25–1');
  assert.equal(formatControlRange(.125, .125), '+0.13');
  assert.equal(formatControlDelta(.199999999999), '+0.2');
  assert.equal(formatControlDelta(-5), '−5');
  assert.equal(formatControlRange(NaN, 1), '—');
  assert.equal(controlResultTreatment(null), null);
  assert.equal(controlResultTreatment({skipped: true}), 'skipped');
  assert.equal(controlResultTreatment({exercise: 'edge'}), 'practised');
  assert.equal(controlResultTreatment({exercise: 'coached'}), 'practised');
  assert.equal(controlResultTreatment({exercise: 'crossing', slipped: false}), 'steady');
  assert.equal(controlResultTreatment({exercise: 'crossing', slipped: true}), 'slipped');
  assert.equal(controlResultTreatment({exercise: 'crossing', text: 'Sumi Aven slips into the shallows.'}), 'slipped');
});

test('crossing verdicts distinguish saved success and exercise failure from mission progress', () => {
  const {run, sumi} = fixture();
  const success = state(resolve(run, choice('crossing', rinId))).routeMap.outcome;
  const slip = state(resolve(run, choice('crossing', sumi))).routeMap.outcome;
  assert.deepEqual(controlResultVerdict(success), {
    kind: 'success', title: 'Crossing succeeded', badge: 'Success',
    detail: 'Held a steady step through the shallows. No HP lost.',
    progress: '+0.2 Control earned', continues: null,
  });
  assert.deepEqual(controlResultVerdict(slip), {
    kind: 'failure', title: 'Crossing failed', badge: 'Failure',
    detail: 'Slipped in the shallows. No HP lost.',
    progress: '+0.25 Control earned', continues: 'The mission continues.',
  });

  const legacySlip = {...slip};
  delete legacySlip.slipped;
  assert.deepEqual(controlResultVerdict(legacySlip), controlResultVerdict(slip));
  assert.equal(controlResultVerdict({...legacySlip, slipped: false}).kind, 'success');
});

test('result verdicts never invent progress and keep other drills and skips distinct', () => {
  assert.equal(controlResultVerdict(null), null);
  const {run, sumi} = fixture();
  for (const [exercise, coach, progress] of [['edge', undefined, '+0.5 Control earned'],
    ['coached', rinId, '+0.75 Control earned']]) {
    const verdict = controlResultVerdict(state(resolve(run, choice(exercise, sumi, coach))).routeMap.outcome);
    assert.equal(verdict.kind, 'complete');
    assert.equal(verdict.progress, progress);
  }
  const skip = state(resolve(run, {mode: 'skip'})).routeMap.outcome;
  // MissionRoute supplies the view's skipped marker for a recorded generic skip.
  assert.deepEqual(controlResultVerdict({...skip, skipped: true}), {
    kind: 'skipped', title: 'Practice skipped', badge: 'Skipped',
    detail: 'No progress or costs were recorded.', progress: null, continues: null,
  });
  assert.equal(controlResultVerdict({exercise: 'crossing', slipped: true}).progress, null);
  assert.equal(controlResultVerdict({
    exercise: 'crossing', slipped: true, changes: [{before: 61, after: 61}],
  }).progress, 'No Control gained');
  assert.equal(controlResultVerdict({
    exercise: 'crossing', slipped: true, changes: [{before: 61, after: 61.001}],
  }).progress, 'Less than 0.01 Control earned');
});
