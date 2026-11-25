import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCombat } from '../src/combat.js';
import { controlTrainingScore, fundamentalChoices, previewFundamental } from '../src/fundamentalPractice.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { dismissRouteOutcome, enterRouteNode, resolveRouteNode } from '../src/missionRoute.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';

const joninId = 'player-jonin';
const firstNodeId = '1:0';
const actor = (run, id = joninId) => routeFieldState(run).actors.find(member => member.id === id);
const choice = (exercise, actorId = joninId, partnerId = null) => ({ mode: 'control', exercise, actorId, partnerId });

function atRiver() {
  const seed = 'chakra-control-practice';
  const squad = generateSquad(seed);
  const base = ensureMissionState(ensureIntegratedRun({
    seed, day: 1, squad,
    jonin: {
      name: 'Ren', primary: 'Ninjutsu', affinity: 'Wind', fatigue: 12,
      priorities: { Control: 'Standard' }, equipmentLoadout: { hands: 'hand-wraps' },
    },
  }));
  const { run } = deployHerb(acceptHerb(base).run, { branching: true });
  routeFieldState(run).routeMap.nodes.find(node => node.id === firstNodeId).event = 'control';
  const entered = enterRouteNode(run, firstNodeId);
  assert.ok(entered.ok, entered.reason);
  return entered.run;
}

function seedCrossing(run, node, slip) {
  run.missions.activeMission.id = Array.from({ length: 30 }, (_, index) => `control-roll-${index}`).find(id =>
    (rngFromSeed(`${id}:${node}:fundamentals:crossing:${joninId}`)() < .35) === slip);
  assert.ok(run.missions.activeMission.id);
}

test('a legacy Jōnin can practice, with permanent raw Control and equipped field stats after resume', () => {
  const run = atRiver();
  assert.equal(run.jonin.attributes, undefined);
  assert.equal(controlTrainingScore(run, joninId), 72);
  assert.equal(actor(run).stats.Control, 74);
  assert.ok(fundamentalChoices(run, 'control', 'edge').some(entry => entry.actorId === joninId));
  const edge = choice('edge');
  const preview = previewFundamental(run, edge);
  assert.ok(preview.ok, preview.reason);
  assert.deepEqual(preview.changes[0], {
    id: joninId, name: 'Ren', label: 'Chakra control', before: 72, after: 72.25,
    afterMin: 72.25, ceiling: 90, multiplier: .25,
  });
  const snapshot = JSON.stringify(run);
  const result = resolveRouteNode(run, edge, firstNodeId);
  assert.ok(result.ok, result.reason);
  assert.equal(JSON.stringify(run), snapshot);
  const resumed = JSON.parse(JSON.stringify(result.run));
  assert.equal(resumed.jonin.attributes.Control, 72.25);
  assert.equal(resumed.jonin.fatigue, 14);
  assert.equal(actor(resumed).chakra, actor(run).chakra - 3);
  assert.equal(actor(resumed).baseStats.Control, 72.25);
  assert.equal(actor(resumed).stats.Control, 74.25);
  assert.equal(createCombat(resumed).combatants.find(member => member.id === joninId).stats.Control, 74.25);
  assert.equal(resolveRouteNode(resumed, edge, firstNodeId).ok, false);
});

test('coached Jōnin requires a distinct independently qualified coach, and both pay their listed costs', () => {
  const run = atRiver();
  const student = run.squad[0];
  const coached = choice('coached', joninId, student.id);
  assert.equal(previewFundamental(run, choice('coached', joninId, joninId)).ok, false);
  assert.match(previewFundamental(run, coached).reason, /coach needs at least 70 Control/);
  actor(run, student.id).stats.Control = 75;
  assert.ok(fundamentalChoices(run, 'control', 'coached').some(entry => entry.actorId === joninId && entry.partnerId === student.id));
  const preview = previewFundamental(run, coached);
  assert.deepEqual(preview.costs.map(({role, chakra, fatigue}) => [role, chakra, fatigue]), [['Learner', 3, 2], ['Coach', 2, 1]]);
  const result = resolveRouteNode(run, coached, firstNodeId);
  assert.ok(result.ok, result.reason);
  assert.equal(result.run.jonin.attributes.Control, 72.375);
  assert.equal(actor(result.run, student.id).chakra, actor(run, student.id).chakra - 2);
  assert.equal(actor(result.run).chakra, actor(run).chakra - 3);
  assert.equal(result.run.squad[0].development.fatigue, student.development.fatigue + 1);
});

test('Ren crossing slip keeps HP and successful crossings unchanged, with no charge for unavailable choices', () => {
  const run = atRiver();
  seedCrossing(run, firstNodeId, true);
  const crossing = choice('crossing');
  const preview = previewFundamental(run, crossing);
  assert.equal(preview.changes[0].afterMin, 72.125);
  assert.equal(preview.changes[0].after, 72.5);
  const result = resolveRouteNode(run, crossing, firstNodeId);
  assert.ok(result.ok, result.reason);
  const outcome = routeFieldState(result.run).routeMap.outcome;
  assert.equal(outcome.slipped, true);
  assert.equal(outcome.changes[0].after, 72.125);
  assert.equal(actor(result.run).hp, actor(run).hp);
  assert.equal(actor(result.run).chakra, actor(run).chakra - 5);
  assert.equal(result.run.jonin.fatigue, 16);
  assert.equal(result.run.jonin.successfulCrossings || 0, 0);
  assert.deepEqual(resolveRouteNode(JSON.parse(JSON.stringify(run)), crossing, firstNodeId), result);

  run.jonin.attributes = { Control: 90 };
  assert.match(previewFundamental(run, crossing).reason, /Control ceiling \(90\)/);
  run.jonin.attributes.Control = 72;
  actor(run).hp = 0;
  assert.equal(previewFundamental(run, crossing).ok, false);
});

test('the five steady crossings milestone raises the Jōnin ceiling once', () => {
  const run = atRiver();
  run.jonin.successfulCrossings = 4;
  seedCrossing(run, firstNodeId, false);
  const crossing = choice('crossing');
  const completed = resolveRouteNode(run, crossing, firstNodeId);
  assert.ok(completed.ok, completed.reason);
  const firstResult = routeFieldState(completed.run).routeMap.outcome;
  assert.equal(firstResult.slipped, false);
  assert.equal(firstResult.milestone.name, 'Steady footing');
  assert.equal(completed.run.jonin.successfulCrossings, 5);
  assert.equal(completed.run.jonin.attributeCapBonuses.Control, 2);
  assert.equal(completed.run.jonin.attributes.Control, 72.5);

  const resumed = dismissRouteOutcome(JSON.parse(JSON.stringify(completed.run))).run;
  const nextNode = routeFieldState(resumed).routeMap.nodes.find(node => node.id === '2:0');
  nextNode.event = 'control';
  seedCrossing(resumed, nextNode.id, false);
  const entered = enterRouteNode(resumed, nextNode.id);
  assert.ok(entered.ok, entered.reason);
  assert.equal(previewFundamental(entered.run, crossing).changes[0].ceiling, 92);
  const next = resolveRouteNode(entered.run, crossing, nextNode.id);
  assert.ok(next.ok, next.reason);
  assert.equal(next.run.jonin.successfulCrossings, 6);
  assert.equal(routeFieldState(next.run).routeMap.outcome.milestone, undefined);
  assert.equal(next.run.jonin.attributeCapBonuses.Control, 2);
});
