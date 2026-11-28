import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ensureEquipmentState} from '../src/equipment.js';
import {generateSquad} from '../src/generator.js';
import {acceptHerb, deployHerb} from '../src/herbMission.js';
import {finalizeCreator, freshCreator} from '../src/joninCreation.js';
import {beginMissionDeployment, setMissionDeploymentLeader, setMissionDeploymentSlot} from '../src/missionDeployment.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {beginPacking, changePacking} from '../src/missionPacking.js';
import {enterRouteNode, resolveRouteNode} from '../src/missionRoute.js';
import {PAIRED_INSTRUCTION_XP, pairedChoices, previewPairedPractice} from '../src/pairedFieldPractice.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {getSquadInstructionPresentation as present} from '../src/squadInstructionPresentation.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';

const seed = 'lantern-campaign-0';
const mentor = 'player-jonin';
const stop = '1:2';
const technique = 'Distant Voice';
const costRows = presentation => presentation.costs.map(({name, chakraBefore, chakra, fatigueBefore, fatigue}) =>
  [name, chakraBefore, chakraBefore - chakra, fatigueBefore, fatigueBefore + fatigue]);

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
    seed, squadNumber: 1, day: 3, ryo: 150, jonin, squad: generateSquad(seed),
  })));
  let run = beginMissionDeployment(checked(acceptHerb(initial)));
  const [sumi, yuzu, akira] = run.squad.map(actor => actor.id);
  for (const [index, id] of [mentor, sumi, yuzu, akira].entries()) {
    run = checked(setMissionDeploymentSlot(run, index, id));
  }
  run = beginPacking(checked(setMissionDeploymentLeader(run, mentor)));
  for (const [id, item] of [[mentor, 'first-aid-kit'], [mentor, 'chakra-ration'],
    [sumi, 'smoke-bomb'], [yuzu, 'stabilizing-salve']]) {
    run = checked(changePacking(run, id, item, 1));
  }
  run = checked(deployHerb(run, {branching: true}));
  const template = structuredClone(routeFieldState(run).routeMap);
  assert.equal(template.nodes.find(node => node.id === stop).event, 'teach');
  const choice = {mode: 'teach', actorId: mentor, partnerId: sumi, technique};
  return {run: checked(enterRouteNode(run, stop)), choice, template};
}

function anotherVisit(run, template) {
  // Recreate only the route stop in the fixture so real practice outputs feed
  // later visits. The real saved route still refuses to replay a settled stop.
  const next = structuredClone(run);
  routeFieldState(next).routeMap = structuredClone(template);
  return checked(enterRouteNode(next, stop));
}

test('real Silverleaf instruction distinguishes learning points, a newly learned move, and XP on a known move', () => {
  const {run: initial, choice, template} = fixture();
  const pupil = run => run.squad.find(actor => actor.id === choice.partnerId);
  assert.equal(pupil(initial).name, 'Sumi Aven');
  assert.ok(pairedChoices(initial, 'teach').some(row =>
    row.actorId === choice.actorId && row.partnerId === choice.partnerId && row.technique === choice.technique));
  const initialSnapshot = structuredClone(initial);
  const preview = previewPairedPractice(initial, choice);
  assert.ok(preview.ok, preview.reason);
  const forecast = present(preview);
  assert.deepEqual(initial, initialSnapshot);
  assert.equal(forecast.title, 'Learning forecast');
  assert.equal(forecast.technique, 'Distant Voice');
  assert.equal(forecast.learnerName, 'Sumi Aven');
  assert.equal(forecast.measureLabel, 'Learning');
  assert.deepEqual([forecast.before, forecast.after, forecast.learningPoints, forecast.practiceXp], [0, 25, 25, null]);
  assert.deepEqual(costRows(forecast), [['Rin', 151, 147, 0, 3], ['Sumi Aven', 92, 88, 0, 3]]);

  let run = initial;
  for (let before = 0; before < 100; before += 25) {
    if (before) run = anotherVisit(run, template);
    const plan = present(previewPairedPractice(run, choice));
    assert.deepEqual([plan.kind, plan.before, plan.after, plan.willLearn],
      ['learning', before, before + 25, before === 75]);
    run = checked(resolveRouteNode(run, choice, stop));
    const receipt = present(routeFieldState(run).routeMap.outcome, {result: true});
    assert.equal(receipt.kind, before === 75 ? 'learned' : 'learning');
    assert.equal(receipt.title, before === 75 ? 'Technique learned' : 'Learning progress saved');
    assert.deepEqual([receipt.before, receipt.after, receipt.learningPoints, receipt.practiceXp, receipt.willLearn],
      [before, before + 25, 25, null, false]);
    assert.equal(pupil(run).visible.techniques.includes(technique), before === 75);
    assert.equal(resolveRouteNode(run, choice, stop).ok, false);
    if (before === 0) assert.deepEqual(costRows(receipt), costRows(forecast));
  }

  run = anotherVisit(run, template);
  const practice = present(previewPairedPractice(run, choice));
  assert.equal(practice.kind, 'practice');
  assert.equal(practice.title, 'Practice forecast');
  assert.equal(practice.measureLabel, 'Proficiency');
  assert.deepEqual([practice.before, practice.after, practice.proficiencyDelta, practice.learningPoints, practice.practiceXp],
    [8, 19, 11, null, PAIRED_INSTRUCTION_XP]);
  assert.deepEqual(costRows(practice), [['Rin', 135, 131, 12, 15], ['Sumi Aven', 76, 72, 12, 15]]);
  const xpBefore = Number(pupil(run).development.techniquePracticeXp?.[technique] || 0);
  run = checked(resolveRouteNode(run, choice, stop));
  const saved = present(routeFieldState(run).routeMap.outcome, {result: true});
  assert.equal(saved.title, 'Practice XP saved');
  assert.deepEqual([saved.before, saved.after, saved.learningPoints, saved.practiceXp], [8, 19, null, 3]);
  assert.equal(pupil(run).development.techniquePracticeXp[technique] - xpBefore, saved.practiceXp);
  assert.deepEqual(costRows(saved), costRows(practice));
});

test('skipping a real instruction stop spends nothing and never presents fictional gains', () => {
  const {run, choice} = fixture();
  const result = checked(resolveRouteNode(run, {mode: 'skip'}, stop));
  const receipt = present(routeFieldState(result).routeMap.outcome, {result: true, skipped: true});
  assert.equal(receipt.title, 'Lesson skipped');
  assert.equal(receipt.kind, 'skipped');
  assert.equal(receipt.practiceXp, null);
  assert.equal(receipt.learningPoints, null);
  assert.deepEqual(receipt.costs, []);
  assert.deepEqual(routeFieldState(result).actors, routeFieldState(run).actors);
  assert.deepEqual(result.jonin, run.jonin);
  assert.deepEqual(result.squad.find(actor => actor.id === choice.partnerId), run.squad.find(actor => actor.id === choice.partnerId));
});

test('paired learning forecasts honor the existing progress gate before listing or charging for a lesson', () => {
  const {run, choice} = fixture();
  const before = structuredClone(run);
  const options = pairedChoices(run, 'teach').filter(row => row.actorId === choice.actorId);
  assert.equal(options.filter(row => row.technique === 'Distant Voice').length, 1);
  for (const name of ['Yuzu Kaji', 'Akira Ibara']) {
    const {id} = run.squad.find(actor => actor.name === name);
    assert.ok(options.some(row => row.partnerId === id && row.technique === 'Genjutsu Release'));
    assert.ok(!options.some(row => row.partnerId === id && row.technique === 'Distant Voice'));
    const stale = {...choice, partnerId: id};
    const forecast = previewPairedPractice(run, stale);
    assert.deepEqual(forecast, {ok: false, reason: 'Requires Genjutsu training.'});
    assert.deepEqual(present(forecast).costs, []);
    const denied = resolveRouteNode(run, stale, stop);
    assert.equal(denied.ok, false);
    assert.equal(denied.reason, forecast.reason);
    assert.deepEqual(denied.run, before);
    const release = previewPairedPractice(run, {...stale, technique: 'Genjutsu Release'});
    assert.equal(present(release).learningPoints, 10);
  }
  assert.deepEqual(run, before);
});

test('invalid, unrelated, or incomplete inputs never project a cost or fictitious progress', () => {
  const invalid = [
    null,
    {ok: false, reason: 'Invalid pair', costs: [{chakra: 4}]},
    {mode: 'spar', changes: [{learning: false, before: 8, after: 19}], costs: [{chakra: 4}]},
    {changes: [{before: 0, after: 25}]},
    {changes: [{learning: true, before: 80, after: 120}], costs: [{chakra: 4}]},
    {changes: [{learning: false, before: 12, after: 12}], costs: [{chakra: 4}]},
  ];
  for (const details of invalid) {
    const card = present(details);
    assert.equal(card.kind, 'idle');
    assert.equal(card.delta, null);
    assert.equal(card.practiceXp, null);
    assert.deepEqual(card.costs, []);
  }
  assert.equal(present(invalid[1]).note, 'Invalid pair');
  assert.equal(present({skipped: true, changes: [{before: 0, after: 25, learning: true}], costs: [{chakra: 4}]}).costs.length, 0);
});
