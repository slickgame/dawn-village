import assert from 'node:assert/strict';
import test from 'node:test';
import { acceptCat, deployCat } from '../src/catMission.js';
import { generateSquad } from '../src/generator.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { dismissRouteOutcome, enterRouteNode, routeActivityFallback, routeStatus } from '../src/missionRoute.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { getRouteStopGameplay } from '../src/routeStopGameplay.js';

function availableRoute(kind) {
  const seed = 'opening-recovery-fixture-' + kind;
  const campaign = ensureMissionState({
    seed, day: 3, ryo: 150, squadNumber: 1,
    jonin: finalizeCreator({ ...freshCreator(), name: 'Ren' }),
    squad: generateSquad(seed),
  });
  const [accept, deploy] = kind === 'cat' ? [acceptCat, deployCat] : [acceptHerb, deployHerb];
  const accepted = accept(campaign);
  assert.equal(accepted.ok, true, accepted.reason);
  const deployed = deploy(accepted.run, { branching: true });
  assert.equal(deployed.ok, true, deployed.reason);
  return deployed.run;
}

function unavailableNodeAt(run, stage) {
  const state = routeFieldState(run);
  const route = state.routeMap;
  const byId = new Map(route.nodes.map(node => [node.id, node]));
  const opening = route.nodes[0];
  let node = opening;
  route.visited = [];
  while (node.stage < stage) {
    route.visited.push(node.id);
    node = byId.get(node.next[0]);
  }
  state.step = route.visited.length;
  // Force a real eligibility failure without rewriting any route links.
  node.event = 'hands';
  state.actors.filter(actor => actor.id !== 'player-jonin').forEach(actor => { actor.hp = 0; });
  run.jonin.fatigue = 100;
  assert.equal(routeStatus(route, node), 'Reachable');
  return node;
}

for (const kind of ['cat', 'herb']) {
  test(kind + ' opening charts omit Recovery and fillers while an unworkable activity preserves its exits', () => {
    for (const stage of [1, 2]) {
      const run = availableRoute(kind);
      const originalMap = routeFieldState(run).routeMap;
      assert.equal(originalMap.minimumRecoveryStage, 3);
      assert.ok(originalMap.nodes.filter(node => node.stage < 3).every(node => !['rest','direct'].includes(node.event)));
      const stop = unavailableNodeAt(run, stage);
      const path = stop.next.slice();
      const before = structuredClone(run);
      assert.deepEqual(routeActivityFallback(run, stop), { event: 'direct', reason: 'No available hand-sign drill.' });
      assert.deepEqual(getRouteStopGameplay(run, stop).map(row => row.label), ['Activity unavailable', 'Pass through']);
      assert.deepEqual(run, before, 'preview is read-only');

      const entered = enterRouteNode(run, stop.id);
      assert.equal(entered.ok, true, entered.reason);
      const next = routeFieldState(entered.run);
      assert.equal(next.routeMap.active, null);
      assert.equal(next.routeMap.outcome.kind, 'routePass');
      assert.equal(next.routeMap.visited.at(-1), stop.id);
      const actual = next.routeMap.nodes.find(node => node.id === stop.id);
      assert.equal(actual.event, 'direct');
      assert.equal(actual.adapted, true);
      assert.deepEqual(actual.next, path);
      assert.deepEqual(next.actors, routeFieldState(before).actors);
      assert.deepEqual(next.inventory, routeFieldState(before).inventory);
      assert.deepEqual(entered.run.jonin, before.jonin);
      assert.deepEqual(entered.run.squad, before.squad);

      const reload = JSON.parse(JSON.stringify(entered.run));
      assert.equal(enterRouteNode(reload, stop.id).ok, false, 'a receipt cannot be entered twice');
      const continued = dismissRouteOutcome(reload);
      assert.equal(continued.ok, true, continued.reason);
      const after = routeFieldState(continued.run).routeMap;
      assert.deepEqual(after.nodes.filter(node => routeStatus(after, node) === 'Reachable').map(node => node.id), path);
    }
  });

  test(kind + ' Stage 3 and legacy saves still use the original Recovery fallback', () => {
    for (const legacy of [false, true]) {
      const fresh = availableRoute(kind);
      const run = JSON.parse(JSON.stringify(fresh));
      if (legacy) delete routeFieldState(run).routeMap.minimumRecoveryStage;
      const stop = unavailableNodeAt(run, legacy ? 1 : 3);
      assert.equal(routeActivityFallback(run, stop).event, 'rest');
      assert.equal(getRouteStopGameplay(run, stop)[0].label, 'Recovery instead');
      const entered = enterRouteNode(run, stop.id);
      assert.equal(entered.ok, true, entered.reason);
      const route = routeFieldState(entered.run).routeMap;
      assert.equal(route.active, stop.id);
      assert.equal(route.nodes.find(node => node.id === stop.id).event, 'rest');
      assert.equal(route.outcome, null);
    }
  });
}
