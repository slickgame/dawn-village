import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { enterRouteNode, resolveRouteNode } from '../src/missionRoute.js';
import { toolsReason } from '../src/ninjaTools.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { previewTargetPractice, targetPracticeChoices, targetPracticeTechniques } from '../src/targetPractice.js';
import { techniqueByLabel } from '../src/techniques.js';
import { setThrowingFamiliarity, throwingFamiliarityFor } from '../src/throwingFamiliarity.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';

const joninId = 'player-jonin';
const nodeId = '1:0';
const actor = (run, id) => routeFieldState(run).actors.find(member => member.id === id);

function atRange() {
  const seed = 'target-practice';
  const base = ensureMissionState(ensureIntegratedRun({
    seed, day: 1,
    jonin: { name: 'Ren', primary: 'Ninjutsu', specialty: 'Ninja Tools', affinity: 'Wind' },
    squad: generateSquad(seed),
  }));
  const { run } = deployHerb(acceptHerb(base).run, { branching: true });
  const field = routeFieldState(run);
  field.routeMap.nodes.find(node => node.id === nodeId).event = 'throwing';
  for (const member of field.actors) {
    member.supplies = { Kunai: 6, Senbon: 6, Shuriken: 8 };
    member.chakra = 30;
  }
  const entered = enterRouteNode(run, nodeId);
  assert.ok(entered.ok, entered.reason);
  return entered.run;
}

test('solo practice includes Ren, spends ammo, and cannot charge twice on reload', () => {
  const run = atRange();
  assert.ok(targetPracticeChoices(run, 'accuracy').some(choice => choice.actorId === joninId));
  setThrowingFamiliarity(run, joninId, 'Kunai', 148);
  const choice = { mode: 'throwing', exercise: 'accuracy', actorId: joninId, tool: 'Kunai' };
  const preview = previewTargetPractice(run, choice);
  assert.ok(preview.ok, preview.reason);
  assert.equal(preview.changes[0].after, 150);
  assert.equal(preview.costs[0].fatigue, 4);
  assert.equal(preview.costs[0].chakra, 0);
  assert.equal(preview.costs[0].toolsAfter, 5);
  const before = JSON.stringify(run);
  const resolved = resolveRouteNode(run, choice, nodeId);
  assert.ok(resolved.ok, resolved.reason);
  assert.equal(JSON.stringify(run), before);
  const reloaded = ensureIntegratedRun(JSON.parse(JSON.stringify(resolved.run)));
  assert.equal(throwingFamiliarityFor(reloaded, joninId, 'Kunai'), 150);
  assert.equal(actor(reloaded, joninId).supplies.Kunai, 5);
  assert.equal(resolveRouteNode(reloaded, choice, nodeId).ok, false);
});

test('partner practice spends each kit, and contest gain and relationship rolls replay deterministically', () => {
  const run = atRange();
  const [first, second] = run.squad;
  setThrowingFamiliarity(run, first.id, 'Kunai', 40);
  setThrowingFamiliarity(run, second.id, 'Kunai', 40);
  const choice = { mode: 'throwing', exercise: 'pair', actorId: first.id, partnerId: second.id, tool: 'Kunai' };
  const preview = previewTargetPractice(run, choice);
  assert.deepEqual(preview.changes.map(change => change.after - change.before), [2, 2]);
  assert.deepEqual(preview.costs.map(cost => [cost.toolsSpent, cost.fatigue]), [[1, 5], [1, 5]]);
  assert.equal(preview.relationshipChance, .4);

  const contest = { ...choice, exercise: 'contest' };
  assert.equal(previewTargetPractice(run, contest).relationshipChance, .55);
  const pair = [first.id, second.id].sort().join(':');
  const mission = run.missions.activeMission;
  mission.id = Array.from({ length: 30 }, (_, index) => `target-replay-${index}`).find(id =>
    rngFromSeed(`${id}:${nodeId}:target:contest:Kunai:${pair}:rapport`)() < .55);
  const result = resolveRouteNode(run, contest, nodeId);
  assert.ok(result.ok, result.reason);
  assert.deepEqual(resolveRouteNode(JSON.parse(JSON.stringify(run)), contest, nodeId), result);
  const outcome = routeFieldState(result.run).routeMap.outcome;
  assert.deepEqual(outcome.changes.map(change => change.after - change.before).sort(), [1, 3]);
  assert.deepEqual(outcome.costs.map(cost => [cost.toolsAfter, cost.fatigue]), [[4, 6], [4, 6]]);
  assert.ok(outcome.winner);
  assert.ok(outcome.relationships.some(row => row.changes.some(change => change.label === 'rivalry')));
  assert.equal(previewTargetPractice(run, { ...choice, partnerId: first.id }).ok, false);
  actor(run, second.id).supplies.Kunai = 1;
  assert.match(previewTargetPractice(run, contest).reason, /needs 2 carried/);
});

test('individual lessons enforce distinct familiarity, prior-knowledge, tutor and report requirements', () => {
  const run = atRange();
  const learner = run.squad[0];
  learner.visible.techniques = ['Straight Punch'];
  setThrowingFamiliarity(run, learner.id, 'Senbon', 76);
  const lesson = { mode: 'throwing', exercise: 'learn', actorId: learner.id };
  const doubleNeedle = { ...lesson, tool: 'Senbon', technique: 'Double Needle' };
  assert.match(previewTargetPractice(run, doubleNeedle).reason, /Know Senbon Pin/);
  learner.visible.techniques.push('Senbon Pin');
  assert.ok(previewTargetPractice(run, doubleNeedle).ok);
  const catalogue = targetPracticeTechniques(run, doubleNeedle);
  assert.deepEqual(catalogue.map(row => row.minimumFamiliarity), [58, 76]);
  assert.ok(catalogue.find(row => row.label === 'Senbon Pin').alreadyKnown);

  const taught = { ...lesson, tool: 'Kunai', technique: 'Kunai Fan', partnerId: joninId };
  setThrowingFamiliarity(run, learner.id, 'Kunai', 72);
  run.jonin.knownTechniques = ['Straight Punch'];
  assert.match(previewTargetPractice(run, taught).reason, /Tutor knows Kunai Fan/);
  run.jonin.knownTechniques.push('Kunai Fan');
  setThrowingFamiliarity(run, joninId, 'Kunai', 69);
  assert.match(previewTargetPractice(run, taught).reason, /Tutor Kunai familiarity 70/);
  setThrowingFamiliarity(run, joninId, 'Kunai', 70);
  assert.ok(previewTargetPractice(run, taught).ok);
  assert.deepEqual(previewTargetPractice(run, taught).costs.map(cost => [cost.role, cost.toolsSpent, cost.fatigue]), [['Learner', 2, 5], ['Tutor', 0, 3]]);
  assert.equal(previewTargetPractice(run, { ...taught, partnerId: learner.id }).ok, false);
  assert.equal(previewTargetPractice(run, { ...taught, technique: 'Senbon Pin' }).ok, false);

  const ricochet = { ...lesson, tool: 'Shuriken', technique: 'Ricochet Shuriken' };
  setThrowingFamiliarity(run, learner.id, 'Shuriken', 92);
  assert.match(previewTargetPractice(run, ricochet).reason, /successful Medicinal Herb Gathering report/);
  run.missions.history.push({ engine: 'herb-v28', outcome: 'Success', finalized: false });
  assert.equal(previewTargetPractice(run, ricochet).ok, false);
  run.missions.history[0].finalized = true;
  learner.development.techniqueProgress['Ricochet Shuriken'] = 80;
  const resolved = resolveRouteNode(run, ricochet, nodeId);
  assert.ok(resolved.ok, resolved.reason);
  const member = resolved.run.squad[0];
  assert.ok(member.visible.techniques.includes('Ricochet Shuriken'));
  assert.equal(actor(resolved.run, learner.id).supplies.Shuriken, 6);
  assert.equal(actor(resolved.run, learner.id).chakra, 26);
  const move = techniqueByLabel('Ricochet Shuriken');
  assert.equal(toolsReason(null, { sourceStudent: member }, move), null);
  assert.match(toolsReason(null, { sourceStudent: learner }, move), /Priority Weapon/);
  assert.match(toolsReason({ combatants: [] }, { sourceStudent: member }, move), /hard-surface ricochet path/);
});

test('Ren can permanently learn a field lesson and carries its recorded source into combat eligibility', () => {
  const run = atRange();
  run.jonin.knownTechniques = ['Straight Punch'];
  run.jonin.techniqueProgress['Ricochet Shuriken'] = 80;
  run.rewardJournal = { stats: { herbCare: 1 } };
  setThrowingFamiliarity(run, joninId, 'Shuriken', 92);
  const choice = { mode: 'throwing', exercise: 'learn', actorId: joninId, tool: 'Shuriken', technique: 'Ricochet Shuriken' };
  const resolved = resolveRouteNode(run, choice, nodeId);
  assert.ok(resolved.ok, resolved.reason);
  const { jonin } = ensureIntegratedRun(JSON.parse(JSON.stringify(resolved.run)));
  assert.ok(jonin.knownTechniques.includes('Ricochet Shuriken'));
  assert.equal(jonin.techniqueSources['Ricochet Shuriken'].at(-1).note, 'Target Practice');
  assert.equal(toolsReason(null, { jonin }, techniqueByLabel('Ricochet Shuriken')), null);
});
