import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldLearners, previewFieldPractice } from '../src/fieldPractice.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { relationshipChoicesFor } from '../src/fieldRelationships.js';
import { fundamentalChoices } from '../src/fundamentalPractice.js';
import { generateSquad } from '../src/generator.js';
import { handSignCandidates, previewHandSigns } from '../src/handSignFieldPractice.js';
import { freshCreator, finalizeCreator } from '../src/joninCreation.js';
import { beginMissionDeployment, setMissionDeploymentLeader, setMissionDeploymentSlot } from '../src/missionDeployment.js';
import { acceptMission, ensureMissionState, reedCrossingSurvey } from '../src/missionGeneration.js';
import { initializeMissionResources } from '../src/missionPersistence.js';
import { dismissRouteOutcome, resolveRouteNode } from '../src/missionRoute.js';
import { createMissionRouteTopology } from '../src/missionRouteTopology.js';
import { continueMissionTravel, missionTravelStop, resolveMissionTravelStop } from '../src/missionTravelItinerary.js';
import { pairedChoices } from '../src/pairedFieldPractice.js';
import { acceptRelay, deployRelay } from '../src/relayMission.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { acceptSupply, deploySupply } from '../src/supplyMission.js';
import { throwingFamiliarityFor } from '../src/throwingFamiliarity.js';
import { beginTravelFieldActivity, commitTravelFieldActivity, travelFieldActivityUnavailable, travelFieldActivityView } from '../src/travelFieldActivities.js';

const seed = 'field-exercises-test';
const mission = run => run.missions.activeMission;
const reload = value => JSON.parse(JSON.stringify(value));
function checked(result) {
  assert.ok(result.ok, result.reason);
  return result.run;
}
function campaign() {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire', primary: 'Ninjutsu',
    specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  const run = ensureMissionState({ seed, day: 3, squadNumber: 1, ryo: 150, jonin, squad: generateSquad(seed) });
  const student = run.squad[0];
  // The teaching fixture has a deployed, compatible student who needs the
  // same exercise. The bridge must not pull in a student left at the village.
  student.hidden.affinity = 'Fire';
  student.hidden.attributes.Control = 38;
  student.visible.techniques = (student.visible.techniques || []).filter(label => label !== 'Ember Shot');
  return run;
}
function reed() {
  const run = campaign();
  let accepted = beginMissionDeployment(checked(acceptMission(run, reedCrossingSurvey(run).id)));
  accepted = checked(setMissionDeploymentSlot(accepted, 0, 'player-jonin'));
  accepted = checked(setMissionDeploymentSlot(accepted, 1, run.squad[0].id));
  accepted = checked(setMissionDeploymentLeader(accepted, 'player-jonin'));
  const deployed = initializeMissionResources(checked(startMissionField(accepted)));
  const chart = fieldChoicesForCurrentNode(deployed).find(choice => choice.label === 'Take the old chart');
  assert.ok(chart);
  return checked(resolveFieldChoice(deployed, chart.id));
}
function chart(run, kind, { stage = 1, lane = 0 } = {}) {
  const routes = createMissionRouteTopology().map(node => ({ ...node,
    kind: node.stage === 6 ? 'midpoint' : node.stage === 12 ? 'finale' : 'supplies' }));
  const node = routes.find(row => row.stage === stage && row.lane === lane);
  node.kind = kind;
  const visited = routes.filter(row => row.stage < stage && row.stage !== 6 && row.lane === 0).map(row => row.id);
  mission(run).travelItinerary = { version: 2, nodes: routes, visited,
    receipts: Object.fromEntries(visited.map(id => [id, { optionId: id, acknowledged: true }])) };
  return { run, node };
}
function started(fixture) {
  const { run, node } = fixture;
  assert.equal(travelFieldActivityUnavailable(run, node), null);
  const pending = checked(beginTravelFieldActivity(run, node, { stage: node.stage }));
  assert.equal(mission(pending).cat, undefined);
  assert.deepEqual(mission(pending).travelItinerary.visited, mission(run).travelItinerary.visited);
  const reloaded = reload(pending);
  const view = travelFieldActivityView(reloaded);
  assert.equal(mission(view).title, mission(run).title);
  assert.equal(routeFieldState(view).routeMap.active, node.id);
  assert.deepEqual(routeFieldState(view).searchPlan.clues, []);
  return { ...fixture, pending: reloaded, view };
}
function completed(fixture, choice) {
  const { run, pending, view, node } = fixture;
  const native = checked(resolveRouteNode(view, choice, node.id));
  const resolved = checked(commitTravelFieldActivity(pending, native));
  assert.equal(mission(resolved).cat, undefined);
  assert.equal(mission(resolved).herb, undefined);
  assert.equal(mission(resolved).travelItinerary.visited.filter(id => id === node.id).length, 1);
  assert.deepEqual(mission(resolved).travelItinerary.nodes, mission(run).travelItinerary.nodes);
  assert.equal(mission(resolved).travelItinerary.receipts[node.id].acknowledged, false);
  const reopened = reload(resolved);
  assert.ok(routeFieldState(travelFieldActivityView(reopened)).routeMap.outcome?.text);
  assert.equal(commitTravelFieldActivity(reopened, native).ok, false, 'a stale result cannot apply twice');
  const cleared = checked(dismissRouteOutcome(travelFieldActivityView(reopened)));
  const final = checked(commitTravelFieldActivity(reopened, cleared));
  assert.equal(travelFieldActivityView(final), null);
  assert.equal(mission(final).travelItinerary.receipts[node.id].acknowledged, true);
  assert.equal(commitTravelFieldActivity(final, cleared).ok, false);
  return { resolved, final, outcome: routeFieldState(native).routeMap.outcome };
}

test('hand signs keep exactly one authored record across two reloads and leave battle resources alone', () => {
  const fixture = started(chart(reed(), 'hands'));
  const id = handSignCandidates(fixture.view, 'steady').find(actor => actor.id !== 'player-jonin').id;
  const choice = { mode: 'hands', exercise: 'steady', actorId: id };
  const forecast = previewHandSigns(fixture.view, choice);
  const { final, outcome } = completed(fixture, choice);
  assert.equal(outcome.exercise, 'steady');
  assert.equal(final.squad.find(student => student.id === id).development.handSignSpeed, forecast.before + 1);
  assert.deepEqual(mission(final).resources, mission(fixture.run).resources);
  assert.equal(mission(final).fieldState.log.at(-1), `Hand signs. ${outcome.text}`);
  assert.deepEqual(mission(final).fieldState.nodes, mission(fixture.run).fieldState.nodes);
  assert.equal(mission(fixture.run).travelItinerary.visited.length, 0);
});

test('the real travel selector opens an authored screen and only acknowledgement advances the chart', () => {
  const original = chart(reed(), 'hands');
  const stop = missionTravelStop(original.run);
  const option = stop.options.find(entry => entry.id === original.node.id);
  assert.equal(option.available, true);
  assert.equal(option.label, 'Hand signs');
  const pending = checked(resolveMissionTravelStop(original.run, stop.id, option.id));
  assert.equal(missionTravelStop(pending).stage, 1);
  assert.equal(missionTravelStop(pending).receipt, null);
  assert.equal(continueMissionTravel(pending, stop.id).ok, false);
  assert.equal(resolveMissionTravelStop(pending, stop.id, option.id).ok, false);
  const view = travelFieldActivityView(pending);
  const { resolved, final } = completed({ ...original, pending, view }, { mode: 'skip' });
  assert.equal(missionTravelStop(resolved).stage, 1);
  assert.ok(missionTravelStop(resolved).receipt);
  assert.equal(continueMissionTravel(resolved, stop.id).ok, false);
  const next = missionTravelStop(final);
  assert.equal(next.stage, 2);
  assert.deepEqual(next.options.filter(entry => entry.reachable).map(entry => entry.id), original.node.next);
  assert.deepEqual(final.squad, original.run.squad);
});

test('nature practice honors real deployed identities and chakra on both route legs', () => {
  const fixture = started(chart(reed(), 'element', { stage: 7 }));
  const { id, affinity } = fieldLearners(fixture.view).find(actor => actor.affinity);
  const choice = { mode: 'nature', actorId: id, element: affinity };
  const forecast = previewFieldPractice(fixture.view, choice);
  assert.ok(forecast.ok, forecast.reason);
  assert.equal(routeFieldState(fixture.view).routeMap.visited.at(-1), '6:0');
  assert.equal(mission(fixture.pending).travelItinerary.visited.includes('6:0'), false);
  assert.equal(resolveRouteNode(fixture.view, { ...choice, actorId: 'not-deployed' }, fixture.node.id).ok, false);
  const { final } = completed(fixture, choice);
  const resources = mission(final).resources.allies[id];
  assert.equal(resources.chakra, forecast.chakraBefore - forecast.chakra);
  assert.equal(resources.chakraRatio, resources.chakra / resources.maxChakra);
  assert.equal(mission(final).travelItinerary.visited.includes('6:0'), false);
  assert.deepEqual(mission(final).environment, mission(fixture.run).environment);
});

test('Sparring, Instruction and Squad moment use the real native exercise and social choices', () => {
  for (const kind of ['spar', 'teach', 'relationship']) {
    const fixture = started(chart(reed(), kind));
    const moment = routeFieldState(fixture.view).routeMap.moment;
    const choice = kind === 'relationship' ? { mode: relationshipChoicesFor(moment)[0].id }
      : pairedChoices(fixture.view, kind)[0];
    assert.ok(choice, kind);
    const { final, outcome } = completed(fixture, choice);
    assert.equal(outcome.kind, kind === 'relationship' ? 'relationship' : 'paired');
    if (kind === 'relationship') {
      assert.ok(moment.fromId && moment.towardId);
      assert.notDeepEqual(final.relationships, fixture.run.relationships);
    } else {
      assert.equal(outcome.mode, kind);
      assert.equal(outcome.changes.length > 0, true);
      assert.notDeepEqual(final.squad, fixture.run.squad);
    }
  }
});

test('Sustained injuries and carried supplies survive the native first-aid transaction', () => {
  const run = reed();
  const resources = mission(run).resources;
  const [helper, patient] = Object.keys(resources.allies);
  resources.allies[patient].hp = resources.allies[patient].maxHp - 7;
  resources.allies[patient].hpRatio = resources.allies[patient].hp / resources.allies[patient].maxHp;
  resources.inventory['first-aid-kit'] = 1;
  resources.carriedPacks = { [helper]: { 'first-aid-kit': 1 } };
  resources.sealedPacks = { [patient]: { 'chakra-ration': 1 } };
  resources.inventory['chakra-ration'] = 1;
  resources.storageAccessVersion = 2;
  const fixture = started(chart(run, 'aid'));
  const choice = fundamentalChoices(fixture.view, 'aid', 'bandage').find(candidate => candidate.partnerId === patient);
  const { final } = completed(fixture, choice);
  const after = mission(final).resources;
  assert.equal(after.allies[patient].hp, after.allies[patient].maxHp);
  assert.equal(after.allies[patient].hpRatio, 1);
  assert.equal(after.inventory['first-aid-kit'], 0);
  assert.equal(after.carriedPacks[helper]['first-aid-kit'], 0);
  assert.deepEqual(after.sealedPacks, resources.sealedPacks);
  assert.equal(resources.inventory['first-aid-kit'], 1);
});

test('Squad moment can hand off real packs without duplicating the pooled consumables', () => {
  const run = reed();
  const resources = mission(run).resources;
  const carrier = run.squad[0];
  (carrier.development ||= {}).fatigue = 10;
  resources.inventory['chakra-ration'] = 3;
  resources.carriedPacks = { [carrier.id]: { 'chakra-ration': 2 } };
  resources.sealedPacks = { [carrier.id]: { 'chakra-ration': 1 } };
  resources.storageAccessVersion = 2;
  const fixture = started(chart(run, 'relationship'));
  assert.equal(routeFieldState(fixture.view).routeMap.moment.kind, 'handoff');
  const { final, outcome } = completed(fixture, { mode: 'share' });
  const missionAfter = mission(final);
  assert.equal(outcome.packHandoff.moved, 1);
  assert.deepEqual(missionAfter.resources.inventory, resources.inventory);
  assert.deepEqual(missionAfter.resources.sealedPacks, resources.sealedPacks);
  assert.equal(missionAfter.resources.carriedPacks[carrier.id]['chakra-ration'], 1);
  assert.equal(missionAfter.resources.carriedPacks['player-jonin']['chakra-ration'], 1);
  assert.equal(missionAfter.travelItinerary.fieldActivityProgress.packHandoffOffered, true);
  assert.equal(missionAfter.travelItinerary.fieldActivityProgress.packHandoff.moved, 1);
});

test('throwing practice consumes the actor ammunition and chakra control feeds the real stat', () => {
  for (const [kind, exercise] of [['throwing', 'accuracy'], ['control', 'edge']]) {
    const fixture = started(chart(reed(), kind));
    const candidates = fundamentalChoices(fixture.view, kind, exercise);
    const choice = kind === 'throwing' ? candidates[0] : candidates.find(candidate => candidate.actorId !== 'player-jonin');
    assert.ok(choice, `${kind} was available to a deployed actor`);
    const { final, outcome } = completed(fixture, choice);
    const before = mission(fixture.run).resources.allies[choice.actorId];
    const after = mission(final).resources.allies[choice.actorId];
    if (kind === 'throwing') {
      assert.equal(after.supplies[choice.tool], before.supplies[choice.tool] - 1);
      assert.ok(throwingFamiliarityFor(final, choice.actorId, choice.tool) >
        throwingFamiliarityFor(fixture.run, choice.actorId, choice.tool));
    } else {
      const change = outcome.changes[0];
      assert.equal(final.squad.find(member => member.id === choice.actorId).hidden.attributes.Control, change.after);
      assert.equal(after.chakra, before.chakra - 3);
    }
  }
});

test('Supply and Relay retain their own stages and actors and accept the same native choices', () => {
  for (const [key, accept, deploy] of [['supply', acceptSupply, deploySupply], ['relay', acceptRelay, deployRelay]]) {
    const fixture = started(chart(checked(deploy(checked(accept(campaign())))), 'element'));
    const { id, affinity } = fieldLearners(fixture.view).find(actor => actor.affinity);
    const { final, outcome } = completed(fixture, { mode: 'nature', actorId: id, element: affinity });
    const source = mission(final)[key];
    assert.equal(source.stage, mission(fixture.run)[key].stage);
    assert.equal(source.actors.find(actor => actor.id === id).chakra, outcome.chakraBefore - outcome.chakra);
    assert.equal(source.log.at(-1), `Nature practice. ${outcome.text}`);
    assert.deepEqual(source.gains, mission(fixture.run)[key].gains);
  }
});

test('exhausted candidates and disconnected choices reject without a substitute recovery', () => {
  const fixture = chart(reed(), 'hands');
  fixture.run.jonin.fatigue = 100;
  fixture.run.squad.forEach(student => { (student.development ||= {}).fatigue = 100; });
  assert.match(travelFieldActivityUnavailable(fixture.run, fixture.node), /No available hand-sign drill/);
  assert.equal(beginTravelFieldActivity(fixture.run, fixture.node).ok, false);
  assert.equal(travelFieldActivityView(fixture.run), null);
  const disconnected = chart(reed(), 'element', { stage: 2, lane: 2 });
  assert.equal(beginTravelFieldActivity(disconnected.run, disconnected.node).ok, false);
  assert.equal(travelFieldActivityView(disconnected.run), null);
});
