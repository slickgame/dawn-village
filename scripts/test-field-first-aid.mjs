import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fundamentalChoices, previewFundamental } from '../src/fundamentalPractice.js';
import { generateSquad } from '../src/generator.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { enterRouteNode, resolveRouteNode } from '../src/missionRoute.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';

const joninId = 'player-jonin';
const nodeId = '1:0';
const healingPalm = 'Healing Palm';
const techniqueChoice = (exercise, actorId, partnerId) => ({ mode: 'aid', exercise, actorId, partnerId });
const fieldActor = (run, id) => routeFieldState(run).actors.find(actor => actor.id === id);

function atFirstAid({ joninKnowsHealing = true } = {}) {
  const seed = 'trailside-station';
  const squad = generateSquad(seed);
  const base = ensureMissionState(ensureIntegratedRun({
    seed, day: 1, squad,
    jonin: {
      name: 'Ren', primary: 'Ninjutsu', specialty: 'Medical Arts', affinity: 'Wind', fatigue: 12,
      knownTechniques: ['Chakra Burst', ...(joninKnowsHealing ? [healingPalm] : [])],
    },
  }));
  const { run } = deployHerb(acceptHerb(base).run, { branching: true });
  const state = routeFieldState(run);
  state.routeMap.nodes.find(node => node.id === nodeId).event = 'aid';
  state.inventory['first-aid-kit'] = 2;
  fieldActor(run, squad[0].id).hp -= 27;
  const entered = enterRouteNode(run, nodeId);
  assert.ok(entered.ok, entered.reason);
  return entered.run;
}

test('Ren can dress a wound or receive care, and the kit is charged once', () => {
  const run = atFirstAid();
  const [student] = run.squad;
  const options = fundamentalChoices(run, 'aid', 'bandage');
  assert.ok(options.some(option => option.actorId === joninId && option.partnerId === student.id));
  const before = fieldActor(run, student.id).hp;
  const choice = techniqueChoice('bandage', joninId, student.id);
  const preview = previewFundamental(run, choice);
  assert.ok(preview.ok, preview.reason);
  assert.equal(preview.healing.after, before + 27);
  assert.equal(preview.supply.after, 1);
  const result = resolveRouteNode(run, choice, nodeId);
  assert.ok(result.ok, result.reason);
  assert.equal(fieldActor(result.run, student.id).hp, before + 27);
  assert.equal(result.run.jonin.fatigue, 14);
  assert.equal(result.run.jonin.fieldSkills['Field Medicine'].progress, 2);
  assert.equal(routeFieldState(result.run).inventory['first-aid-kit'], 1);
  assert.equal(resolveRouteNode(result.run, choice, nodeId).ok, false);

  fieldActor(run, joninId).hp -= 15;
  const patient = techniqueChoice('bandage', student.id, joninId);
  assert.equal(previewFundamental(run, patient).healing.after, fieldActor(run, joninId).maxHp);
});

test('Medical Ren can use Healing Palm and skip leaves the squad resources untouched', () => {
  const run = atFirstAid();
  const [student] = run.squad;
  const choice = techniqueChoice('medical', joninId, student.id);
  const preview = previewFundamental(run, choice);
  assert.ok(preview.ok, preview.reason);
  const result = resolveRouteNode(run, choice, nodeId);
  assert.ok(result.ok, result.reason);
  assert.equal(fieldActor(result.run, student.id).hp, preview.healing.before + 20);
  assert.equal(fieldActor(result.run, joninId).chakra, fieldActor(run, joninId).chakra - 10);
  assert.equal(result.run.jonin.fatigue, 15);
  assert.equal(routeFieldState(result.run).inventory['first-aid-kit'], 2);

  const skipped = resolveRouteNode(run, { mode: 'skip' }, nodeId);
  assert.ok(skipped.ok, skipped.reason);
  assert.deepEqual(skipped.run.jonin, run.jonin);
  assert.deepEqual(routeFieldState(skipped.run).actors, routeFieldState(run).actors);
  assert.deepEqual(routeFieldState(skipped.run).inventory, routeFieldState(run).inventory);
});

test('an eligible Jōnin can complete a lesson, record the tutor, and retain the unlock on reload', () => {
  const run = atFirstAid({ joninKnowsHealing: false });
  const [tutor] = run.squad;
  tutor.hidden.specialtyAptitudes['Medical Arts'] = 100;
  tutor.visible.techniques = [...tutor.visible.techniques, healingPalm];
  tutor.development.techniquePracticeXp = { [healingPalm]: 1000 };
  fieldActor(run, tutor.id).stats.Control = 55;
  run.jonin.techniqueProgress = { [healingPalm]: 75 };
  const choice = techniqueChoice('learn', joninId, tutor.id);
  const preview = previewFundamental(run, choice);
  assert.ok(preview.ok, preview.reason);
  assert.deepEqual(preview.changes.map(change => [change.before, change.after]), [[75, 100]]);
  assert.deepEqual(preview.costs.map(({ chakra, fatigue }) => [chakra, fatigue]), [[4, 3], [4, 3]]);
  assert.equal(preview.healing, null);

  const result = resolveRouteNode(run, choice, nodeId);
  assert.ok(result.ok, result.reason);
  const reloaded = JSON.parse(JSON.stringify(result.run));
  assert.equal(reloaded.jonin.techniqueProgress[healingPalm], 100);
  assert.ok(reloaded.jonin.knownTechniques.includes(healingPalm));
  assert.ok(fieldActor(reloaded, joninId).techniques.includes(healingPalm));
  assert.equal(reloaded.jonin.techniqueSources[healingPalm].at(-1).sourceName, tutor.name);
  assert.equal(fieldActor(reloaded, tutor.id).chakra, fieldActor(run, tutor.id).chakra - 4);
  assert.equal(fieldActor(reloaded, joninId).chakra, fieldActor(run, joninId).chakra - 4);
  assert.equal(reloaded.jonin.fatigue, 15);
  assert.equal(routeFieldState(reloaded).inventory['first-aid-kit'], 2);
});
