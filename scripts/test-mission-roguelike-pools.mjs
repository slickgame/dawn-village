import assert from 'node:assert/strict';
import test from 'node:test';
import { acceptCat, deployCat } from '../src/catMission.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import {
  acceptMission, ensureMissionState, ferryEscort, lanternRunContract, MISSION_ARCHETYPES, reedCrossingSurvey,
} from '../src/missionGeneration.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../src/fieldMissionM41b.js';
import { initializeMissionResources } from '../src/missionPersistence.js';
import { beginPacking } from '../src/missionPacking.js';
import { acceptRelay, deployRelay } from '../src/relayMission.js';
import { rollDrop } from '../src/missionRewards.js';
import { createMissionRoute } from '../src/missionRoute.js';
import {
  nativeRouteActivityWeights, rollMissionRouteActivities, travelRouteActivityWeights, travelRoutePoolFamily,
} from '../src/missionRoutePools.js';
import { ACTIVITY_ROUTE_STAGES, createMissionRouteTopology } from '../src/missionRouteTopology.js';
import { acceptSupply, deploySupply } from '../src/supplyMission.js';
import {
  continueMissionTravel, initializeMissionTravel, missionTravelItineraryStages, missionTravelStop, resolveMissionTravelStop,
} from '../src/missionTravelItinerary.js';

const active = run => run.missions.activeMission;
const load = run => JSON.parse(JSON.stringify(run));
const stopTypes = new Set(['rest', 'training', 'supplies', 'encounter', 'direct']);
const kindsFor = (map, stage) => map.nodes.filter(node => node.stage === stage).map(node => node.kind);
const edgesOf = map => JSON.stringify(map.nodes.map(node => node.next));
const eventsOf = (map, field) => JSON.stringify(map.nodes.map(node => node[field]));
const take = result => { assert.equal(result.ok, true, result.reason); return result.run; };
const candidates = weights => Object.keys(weights).filter(kind => weights[kind] > 0);
const record = (seed, history = [], chartStatus) => ensureMissionState({
  seed, day: 4, squadNumber: 1, ryo: 150,
  jonin: finalizeCreator({ ...freshCreator(), name: 'Rin' }),
  squad: generateSquad(seed),
  missions: { history, lanternRoadPatrolCleared: true, ...(chartStatus ? {reedCrossingMap: {status:chartStatus, filedDay:3}} : {}) },
});

function launchNative(home, offer) {
  assert.ok(offer);
  const accepted = take(acceptMission(home, offer.id));
  assert.strictEqual(initializeMissionTravel(accepted), accepted, 'the board does not generate the chart before deployment');
  return initializeMissionResources(take(startMissionField(accepted)));
}

function launchSpecialty(home, kind, packed = false) {
  const [accept, deploy] = kind === 'cat' ? [acceptCat, deployCat] : [acceptHerb, deployHerb];
  const accepted = take(accept(home));
  return take(deploy(packed ? beginPacking(accepted) : accepted, { branching: true }));
}

function assertRows(map, kindKey, legal, conditional = new Set()) {
  assert.equal(map.nodes.length, 32);
  const standard = new Set(ACTIVITY_ROUTE_STAGES);
  const byId = new Map(map.nodes.map(node => [node.id, node]));
  for (let stage = 1; stage <= 12; stage++) {
    const row = map.nodes.filter(node => node.stage === stage);
    const normal = standard.has(stage);
    assert.equal(row.length, normal ? 3 : 1);
    if (normal) {
      assert.equal(new Set(row.map(node => node[kindKey])).size, 3, `stage ${stage} rolled duplicate stops`);
      for (const node of row) assert.ok(legal(stage).includes(node[kindKey]), `${node[kindKey]} not in stage ${stage}'s eligible pool`);
    }
    const next = map.nodes.filter(node => node.stage === stage + 1);
    assert.deepEqual(new Set(row.flatMap(node => node.next)), new Set(next.map(node => node.id)), 'no unreachable target may be generated');
    for (const node of row) {
      if (!next.length) assert.deepEqual(node.next, []);
      else assert.ok(node.next.some(id => !conditional.has(byId.get(id)[kindKey])), `${node.id} strands the squad at a conditional stop`);
    }
  }
}

test('every contract family has a useful seedable activity pool, not a common unweighted shortlist', () => {
  const named = ['reed-survey', 'ferry-escort', 'lantern-run', 'roadblock-escape'];
  const archetypes = [...Object.keys(MISSION_ARCHETYPES), ...named];
  const descriptors = [...archetypes.map(archetype => ({ archetype })), { engine: 'supply-v24' }, { engine: 'relay-v15' }, { archetype: 'unknown' }];
  const signatures = new Set();
  for (const mission of descriptors) {
    const key = travelRoutePoolFamily(mission);
    assert.ok(key);
    const outbound = travelRouteActivityWeights(mission, 1);
    const homeward = travelRouteActivityWeights(mission, 7);
    signatures.add(JSON.stringify([outbound, homeward]));
    for (const weights of [outbound, homeward]) {
      assert.ok(candidates(weights).length >= 4, `${key} would roll a fixed set even on repeated missions`);
      assert.ok(candidates(weights).every(kind => stopTypes.has(kind)), `${key} picked an unresolved event`);
      const seed = `pool-${key}-${JSON.stringify(weights)}`;
      assert.deepEqual(rollMissionRouteActivities(weights, rngFromSeed(seed)), rollMissionRouteActivities(weights, rngFromSeed(seed)));
      const distinct = new Set();
      for (let i = 0; i < 30; i++) {
        const kinds = rollMissionRouteActivities(weights, rngFromSeed(`${seed}-${i}`));
        assert.equal(kinds.length, 3);
        assert.equal(new Set(kinds).size, 3);
        assert.ok(kinds.every(kind => weights[kind] > 0));
        distinct.add([...kinds].sort().join('|'));
      }
      assert.ok(distinct.size > 1, `${key} only moved identical stops around`);
    }
  }
  assert.ok(signatures.size >= 8, 'different mission duties should not all have the same activity odds');
  const reed = travelRouteActivityWeights({ archetype: 'reed-survey' }, 1);
  assert.equal(reed.training, Math.max(...Object.values(reed)));
  const supply = travelRouteActivityWeights({ engine: 'supply-v24' }, 1);
  assert.equal(supply.supplies, Math.max(...Object.values(supply)));
  const delivery = travelRouteActivityWeights({ archetype: 'delivery' }, 1);
  assert.equal(delivery.direct, Math.max(...Object.values(delivery)));
  for (const archetype of ['delivery','escort','rescue']) {
    assert.ok(!travelRouteActivityWeights({archetype}, 1).training, `${archetype} is too urgent for outbound drills`);
    assert.ok(travelRouteActivityWeights({archetype}, 7).training > 0, `${archetype} may fit a drill on the return leg`);
  }
  for (const archetype of ['lantern-run','roadblock-escape']) {
    assert.ok(!travelRouteActivityWeights({archetype}, 1).supplies, `${archetype} should reach its courier before dedicated supply detours`);
    assert.ok(travelRouteActivityWeights({archetype}, 7).supplies > 0);
  }
  const relayReturn = travelRouteActivityWeights({ engine: 'relay-v15' }, 7);
  assert.ok(!relayReturn.supplies, 'unused camp rations must not appear on the return leg');
});

test('deployed board, named route, and specialist missions save both weighted stops and their exact usable links', () => {
  const original = record('weighted-live-routes');
  const ferry = record(original.seed, [], 'surveyed');
  const starts = [
    ...[reedCrossingSurvey, lanternRunContract].map(offer => launchNative(original, offer(original))),
    launchNative(ferry, ferryEscort(ferry)),
    take(deploySupply(take(acceptSupply(original)))),
    take(deployRelay(take(acceptRelay(original)))),
  ];
  const remaining = new Set(Object.keys(MISSION_ARCHETYPES));
  for (let i = 0; i < 60 && remaining.size; i++) {
    const home = record(`weighted-board-${i}`);
    for (const posted of home.missions.board) if (remaining.has(posted.archetype)) {
      starts.push(launchNative(home, posted));
      remaining.delete(posted.archetype);
    }
  }
  assert.deepEqual([...remaining], [], 'covered every archetype actually offered by the generated board');
  for (const origin of starts) {
    const before = structuredClone(origin);
    const started = initializeMissionTravel(origin);
    const { travelItinerary: itinerary, ...mission } = active(started);
    assert.deepEqual(mission, active(before), 'generation must not alter terms, combat, rewards, or resources');
    assert.deepEqual(origin, before, 'generation must not mutate the source campaign');
    assertRows(itinerary, 'kind', stage => candidates(travelRouteActivityWeights(mission, stage)), new Set(['training']));
    assert.deepEqual(itinerary.nodes.filter(node => [6,12].includes(node.stage)).map(node => node.kind), ['midpoint','finale']);
    assert.deepEqual(active(initializeMissionTravel(load(origin))).travelItinerary, itinerary, 'the same deployed mission generates both node and link selections deterministically');
    const resumed = load(started);
    assert.strictEqual(initializeMissionTravel(resumed), resumed, 'opening a save must never regenerate either roll');
    assert.deepEqual(active(resumed).travelItinerary, itinerary);
  }
});

test('new instances of the same Reed assignment vary both activity lineups and route links', () => {
  const maps = Array.from({ length: 20 }, (_, i) => {
    const home = record(`repeat-survey-${i}`);
    return active(initializeMissionTravel(launchNative(home, reedCrossingSurvey(home)))).travelItinerary;
  });
  assert.ok(new Set(maps.map(map => eventsOf(map, 'kind'))).size > 10);
  assert.ok(new Set(maps.map(edgesOf)).size > 10);
  assert.ok(new Set(maps.map(map => [...kindsFor(map, 1)].sort().join('|'))).size > 2);
});

test('Cat and Herb use distinct, kit-aware pools and vary complete charts when the same contract is repeated', () => {
  const forbidden = new Set(['key','chest','throwing','control','aid']);
  const catPool = nativeRouteActivityWeights('cat', 1, {});
  const herbPool = nativeRouteActivityWeights('herb', 1, {});
  assert.ok(catPool.supplies > catPool.spar && catPool.relationship > catPool.spar);
  assert.ok(herbPool.rest > herbPool.spar && herbPool.element > herbPool.spar);
  assert.ok(herbPool.herbSupplies > 0 && !herbPool.supplies);
  for (const kind of ['cat','herb']) {
    const treasureOnly = nativeRouteActivityWeights(kind, 1, {treasure:true});
    const fundamentalsOnly = nativeRouteActivityWeights(kind, 1, {fundamentals:true});
    assert.ok(treasureOnly.key > 0 && treasureOnly.chest > 0);
    assert.ok(!treasureOnly.throwing && !treasureOnly.control && !treasureOnly.aid);
    assert.ok(!fundamentalsOnly.key && !fundamentalsOnly.chest);
    assert.ok(fundamentalsOnly.throwing > 0 && fundamentalsOnly.control > 0 && fundamentalsOnly.aid > 0);
    const home = record(`weighted-${kind}-same-squad`);
    const first = launchSpecialty(home, kind);
    const repeated = launchSpecialty(record(home.seed, [{ missionId: active(first).id }]), kind);
    assert.notEqual(active(first).id, active(repeated).id);
    assert.notEqual(eventsOf(active(first)[kind].routeMap, 'event'), eventsOf(active(repeated)[kind].routeMap, 'event'));
    assert.notEqual(edgesOf(active(first)[kind].routeMap), edgesOf(active(repeated)[kind].routeMap));
    assert.deepEqual(active(launchSpecialty(load(home), kind))[kind].routeMap, active(first)[kind].routeMap);
    for (const packed of [false, true]) {
      const deployed = launchSpecialty(home, kind, packed);
      const state = active(deployed)[kind];
      const map = state.routeMap;
      const flags = { treasure: !!state.departurePacks, fundamentals: !!state.departurePacks };
      assert.equal(!!state.departurePacks, packed);
      assertRows(map, 'event', stage => candidates(nativeRouteActivityWeights(kind, stage, flags)));
      assert.deepEqual(map.nodes.filter(node => [6,12].includes(node.stage)).map(node => node.event), kind === 'cat' ? ['midpoint','finale'] : ['herbSurvey','herbFinale']);
      if (!packed) assert.ok(map.nodes.every(node => !forbidden.has(node.event)));
      const resumed = load(deployed);
      const [accept, deploy] = kind === 'cat' ? [acceptCat, deployCat] : [acceptHerb, deployHerb];
      assert.equal(accept(resumed).ok, false);
      assert.strictEqual(take(deploy(resumed, { branching: true })), resumed, 'existing specialist routes must not regenerate on resume');
      assert.deepEqual(active(resumed)[kind].routeMap, map);
    }
  }
});

test('an old wider chart and an unacknowledged lane-specific reward resume without a second roll', () => {
  let selected;
  for (let i = 0; i < 30 && !selected; i++) {
    const home = record(`weighted-old-receipt-${i}`);
    const origin = launchNative(home, reedCrossingSurvey(home));
    const departure = fieldChoicesForCurrentNode(origin).find(choice => choice.label === 'Take the old chart');
    assert.ok(departure?.available);
    const visiting = take(resolveFieldChoice(initializeMissionTravel(origin), departure.id));
    const itinerary = active(visiting).travelItinerary;
    const wide = new Map(createMissionRouteTopology().map(node => [node.id, node.next]));
    itinerary.nodes = itinerary.nodes.map(node => ({ ...node, next: wide.get(node.id) }));
    const stop = missionTravelStop(visiting);
    const supplies = stop.options.find(option => option.kind === 'supplies');
    if (!supplies) continue;
    const rolled = rollDrop(active(visiting).id, `travel:outbound:${supplies.id}:search`, 'field');
    if (rolled.rarity === 'None') continue;
    selected = { visiting, stop, supplies, rolled };
  }
  assert.ok(selected, 'found a deterministic finite sample with a reward');
  const { visiting, stop, supplies, rolled } = selected;
  const resolved = resolveMissionTravelStop(visiting, stop.id, supplies.id);
  const saved = load(take(resolved));
  assert.deepEqual(resolved.receipt.drop, { ...rolled, status:'collected' });
  assert.strictEqual(initializeMissionTravel(saved), saved);
  assert.deepEqual(missionTravelStop(saved).receipt, resolved.receipt);
  assert.equal(resolveMissionTravelStop(saved, stop.id, supplies.id).ok, false);
  const resumed = take(continueMissionTravel(saved, stop.id));
  assert.equal(active(resumed).travelItinerary.nodes.reduce((n, node) => n + node.next.length, 0), 65);
  assert.deepEqual(active(resumed).travelItinerary.nodes, active(visiting).travelItinerary.nodes);
  assert.equal(active(resumed).travelItinerary.receipts[supplies.id].acknowledged, true);
  assert.equal(missionTravelItineraryStages(resumed).length, 12);
  assert.deepEqual(active(resumed).resources, active(saved).resources, 'acknowledging a find must not grant it again');
});
