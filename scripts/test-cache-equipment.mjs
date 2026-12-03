import assert from 'node:assert/strict';
import {test} from 'node:test';
import {acceptCat, deployCat, fileCat} from '../src/catMission.js';
import {carriedCount, carriedFindPack, carrierLimit, decideFieldFind, offerFieldFind} from '../src/carriedSupplies.js';
import {CHEST_TABLES, TREASURE_TIER_WEIGHTS, weightedChoice, weightedKey} from '../src/dRankBalance.js';
import {availableCount, ensureEquipmentState, equipItem} from '../src/equipment.js';
import {createTreasure, keyCount} from '../src/fieldTreasure.js';
import {generateSquad, rngFromSeed} from '../src/generator.js';
import {acceptHerb, actHerb, deployHerb, fileHerb, herbKey} from '../src/herbMission.js';
import {herbRisk} from '../src/herbThreat.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {beginPacking, changePacking} from '../src/missionPacking.js';
import {createMissionRoute, dismissRouteOutcome, enterRouteNode, resolveRouteNode, routeStatus, withdrawRoute} from '../src/missionRoute.js';
import {settleMissionRewards} from '../src/missionRewards.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';

const leader = 'player-jonin';
const gear = 'trail-boots';
const token = 'gear:' + gear;
const recovered = {[gear]:1};
const reloaded = value => JSON.parse(JSON.stringify(value));
const must = result => {
  assert.ok(result.ok, result.reason);
  return result.run;
};
const held = (run, id = leader) => routeFieldState(run).carriedCacheGear?.[id]?.[gear] || 0;
const stock = run => run.armoryStock[gear];
const fixture = new Map();

function findCampaign(kind) {
  if (!fixture.has(kind)) {
    const prefix = kind === 'cat' ? 'cat-v18-' : 'herb-v28-';
    for (let i = 0; i < 6000; i++) {
      const seed = 'cache-armory-regression-' + i;
      const missionId = prefix + seed;
      if (kind === 'herb' && herbRisk(missionId) !== 'D') continue;
      const route = createMissionRoute(missionId, kind, {treasure:true, fundamentals:true});
      const node = route.nodes.find(n => n.stage === 1 && n.event === 'chest' && createTreasure(missionId, n, route.version).contents.equipment?.[gear]);
      if (node) {
        fixture.set(kind, {seed, nodeId:node.id});
        break;
      }
    }
  }
  assert.ok(fixture.has(kind), 'Expected a naturally seeded first-stage gear cache');
  return fixture.get(kind);
}

function deployed(kind, full = false) {
  const {seed, nodeId} = findCampaign(kind);
  let run = ensureEquipmentState(ensureMissionState(ensureIntegratedRun({
    seed, day:3, squad:generateSquad(seed),
    jonin:{name:'Ren', specialty:'Medical Arts', primary:'Ninjutsu', affinity:'Water', knownTechniques:['Healing Palm', 'Water Bullet']},
    fieldInventory:{items:{'first-aid-kit':10}, keys:{Bronze:2, Silver:1, Gold:1}},
  })));
  run = beginPacking(must((kind === 'cat' ? acceptCat : acceptHerb)(run)));
  if (full) for (let i = 0; i < carrierLimit(leader); i++) {
    run = must(changePacking(run, leader, 'first-aid-kit', 1));
  }
  run = must((kind === 'cat' ? deployCat : deployHerb)(run, {branching:true}));
  return {run, nodeId};
}

function open(kind, full = false) {
  const {run, nodeId} = deployed(kind, full);
  const entered = must(enterRouteNode(run, nodeId));
  const cache = routeFieldState(entered).treasures[nodeId];
  assert.equal(cache.tier, 'Silver');
  assert.deepEqual(cache.contents.equipment, recovered);
  const opened = must(resolveRouteNode(entered, {mode:'open-chest', actorId:leader}, nodeId));
  assert.equal(keyCount(opened, 'Silver'), 0);
  assert.equal(keyCount(opened, 'Bronze'), keyCount(entered, 'Bronze'));
  assert.equal(keyCount(opened, 'Gold'), keyCount(entered, 'Gold'));
  assert.equal(held(opened), 0);
  assert.equal(stock(opened), stock(entered));
  assert.deepEqual(routeFieldState(opened).inventory, routeFieldState(entered).inventory);
  return {entered, opened, nodeId};
}

function decide(run, mode, discard = {}, actorId = leader) {
  return decideFieldFind(run, {
    findId:routeFieldState(run).pendingFinds[0].id, mode, actorId, discard,
  });
}

test('Silver gear uses a separate seeded roll and does not replace the original supplies', () => {
  const node = {id:'1:0', event:'chest'};
  let silver = 0;
  let boots = 0;
  for (let i = 0; i < 4000; i++) {
    const id = 'cache-contents-regression-' + i;
    const rng = rngFromSeed(id + ':treasure-v42:' + node.id);
    const tier = weightedKey(TREASURE_TIER_WEIGHTS, rng());
    rng(); // Original item selection still advances the supplies roll once.
    const original = weightedChoice(CHEST_TABLES[tier], rng()).items;
    const chest = createTreasure(id, node, 46);
    assert.equal(chest.tier, tier);
    assert.deepEqual(chest.contents.items, original);
    if (tier === 'Silver') silver++;
    if (chest.contents.equipment?.[gear]) {
      boots++;
      assert.equal(tier, 'Silver');
      assert.deepEqual(chest.contents.equipment, recovered);
      assert.deepEqual(createTreasure(id, node, 46), chest);
    }
    assert.equal(createTreasure(id, node, 42).contents.equipment, undefined);
    assert.equal(createTreasure(id, node, 45).contents.equipment, undefined);
    assert.equal(createTreasure(id, {...node, event:'key'}, 46).contents, undefined);
  }
  assert.ok(boots / silver > 0.16 && boots / silver < 0.34, 'Gear is occasional, not guaranteed');
});

test('a saved unopened chest retains its contents from before cache gear existed', () => {
  const {run, nodeId} = deployed('cat');
  const field = routeFieldState(run);
  const node = field.routeMap.nodes.find(n => n.id === nodeId);
  const remembered = createTreasure(run.missions.activeMission.id, node, field.routeMap.version);
  delete remembered.contents.equipment;
  remembered.contents.label = 'Saved original supplies';
  field.treasures = {[nodeId]:remembered};
  const entered = must(enterRouteNode(reloaded(run), nodeId));
  assert.deepEqual(routeFieldState(entered).treasures[nodeId], remembered);
  const opened = must(resolveRouteNode(entered, {mode:'open-chest', actorId:leader}, nodeId));
  assert.equal(routeFieldState(opened).pendingFinds[0].equipment, undefined);
});

test('opening requires a matching key and leaving never grants gear or refunds the key', () => {
  const {entered, opened, nodeId} = open('cat');
  const noKey = structuredClone(entered);
  noKey.fieldInventory.keys.Silver = 0;
  const invalid = resolveRouteNode(noKey, {mode:'open-chest', actorId:leader}, nodeId);
  assert.equal(invalid.ok, false);
  assert.deepEqual(invalid.run, noKey);
  const unopened = must(resolveRouteNode(entered, {mode:'skip'}, nodeId));
  assert.equal(keyCount(unopened, 'Silver'), 1);
  assert.equal(routeFieldState(unopened).pendingFinds?.length || 0, 0);
  const left = must(decide(opened, 'leave'));
  assert.equal(keyCount(left, 'Silver'), 0);
  assert.equal(held(left), 0);
  assert.equal(stock(left), stock(entered));
  assert.deepEqual(routeFieldState(left).inventory, routeFieldState(entered).inventory);
  assert.equal(routeFieldState(left).lastFindDecision.equipment?.[gear] || 0, 0);
  const filed = must(fileCat(must(withdrawRoute(left))));
  assert.equal(stock(filed), stock(entered));
});

test('packed gear needs an ordinary slot, saves separately, and can be discarded for later finds', () => {
  const {opened} = open('cat', true);
  const find = routeFieldState(opened).pendingFinds[0];
  const supplySlots = carriedCount(find.items);
  const full = routeFieldState(opened);
  full.sealedPacks[leader] = {'smoke-bomb':1};
  full.inventory['smoke-bomb'] = 1;
  assert.equal(carriedCount(carriedFindPack(full, leader)), carrierLimit(leader));
  assert.equal(decide(opened, 'collect', {'first-aid-kit':supplySlots}).ok, false);
  assert.equal(decide(opened, 'collect', {'smoke-bomb':1, 'first-aid-kit':supplySlots}).ok, false);
  assert.equal(decide(opened, 'collect', {[token]:1, 'first-aid-kit':supplySlots}).ok, false);
  assert.equal(withdrawRoute(opened).ok, false);
  const loaded = reloaded(must(decide(opened, 'collect', {'first-aid-kit':supplySlots+1})));
  const loadedField = routeFieldState(loaded);
  assert.equal(held(loaded), 1);
  assert.equal(carriedFindPack(loadedField, leader)[token], 1);
  assert.equal(carriedCount(carriedFindPack(loadedField, leader)), carrierLimit(leader));
  assert.deepEqual(loadedField.sealedPacks[leader], full.sealedPacks[leader]);
  assert.equal(Object.hasOwn(loadedField.inventory, gear), false);
  assert.equal(Object.hasOwn(loadedField.inventory, token), false);
  assert.equal(Object.hasOwn(loadedField.carriedPacks[leader], token), false);
  assert.equal(stock(loaded), stock(opened));
  const laterFind = {id:'later-supply-fixture', channel:'field', rarity:'Common', items:{'chakra-ration':1}, label:'Chakra Ration ×1'};
  loaded.missions.activeMission.cat = offerFieldFind(loadedField, laterFind);
  const replacement = must(decide(loaded, 'collect', {[token]:1}));
  assert.equal(held(replacement), 0);
  assert.equal(carriedFindPack(routeFieldState(replacement), leader)[token] || 0, 0);
  const filed = must(fileCat(must(withdrawRoute(replacement))));
  assert.equal(stock(filed), stock(opened), 'Gear discarded later must not be filed from old receipts');
});

for (const kind of ['cat', 'herb']) {
  test(kind + ' withdrawal files the held gear only once into an equipable armory slot', () => {
    const {opened} = open(kind);
    const carrier = routeFieldState(opened).actors.find(a => a.id !== leader && a.hp > 0);
    const packed = reloaded(must(decide(opened, 'collect', {}, carrier.id)));
    assert.equal(held(packed, carrier.id), 1);
    const staleDecision = decideFieldFind(packed, {findId:routeFieldState(opened).pendingFinds[0].id, mode:'collect', actorId:leader});
    assert.equal(staleDecision.ok, false);
    const departed = must(withdrawRoute(must(dismissRouteOutcome(packed))));
    assert.equal(stock(departed), stock(opened));
    const file = kind === 'cat' ? fileCat : fileHerb;
    const filed = must(file(departed));
    assert.equal(filed.lastMissionReport.outcome, 'Withdrawn');
    assert.deepEqual(filed.lastMissionReport.returnedEquipment, recovered);
    assert.deepEqual(filed.missions.history.at(-1).returnedEquipment, recovered);
    assert.equal(stock(filed), stock(opened)+1);
    assert.equal(availableCount(filed, gear), availableCount(opened, gear)+1);
    assert.equal(Object.hasOwn(filed.fieldInventory.items, gear), false);
    assert.equal(Object.hasOwn(filed.fieldInventory.items, token), false);
    assert.equal(file(filed).ok, false);
    assert.deepEqual(settleMissionRewards(filed), filed);
    const issued = must(equipItem(must(equipItem(filed, leader, 'feet', gear)), carrier.id, 'feet', gear));
    assert.equal(issued.squad.find(s => s.id === carrier.id).equipmentLoadout.feet, gear);
  });
}

test('successful herb gathering returns the boots as well as the ordinary supplies', () => {
  const {opened} = open('herb');
  let run = must(dismissRouteOutcome(must(decide(opened, 'collect'))));
  while (routeFieldState(run).stage === 'route') {
    const route = routeFieldState(run).routeMap;
    const node = route.nodes.find(n => routeStatus(route, n) === 'Reachable');
    assert.ok(node, 'Expected a reachable route node');
    run = must(enterRouteNode(run, node.id));
    if (node.event === 'herbFinale') break;
    run = must(dismissRouteOutcome(must(resolveRouteNode(run, {mode:node.event === 'herbSurvey' ? 'leave' : 'skip'}, node.id))));
  }
  // This fixture selects an uncontested patch so the chart and harvest are available.
  assert.equal(routeFieldState(run).stage, 'harvest');
  run = must(actHerb(run, 'chart', leader, herbKey(routeFieldState(run))));
  run = must(actHerb(run, 'pluck', leader, herbKey(routeFieldState(run))));
  const filed = must(fileHerb(run));
  assert.equal(filed.lastMissionReport.outcome, 'Success');
  assert.deepEqual(filed.lastMissionReport.returnedEquipment, recovered);
  assert.equal(stock(filed), stock(opened)+1);
  for (const [id, count] of Object.entries(routeFieldState(opened).pendingFinds[0].items)) {
    assert.ok(filed.fieldInventory.items[id] >= (opened.fieldInventory.items[id] || 0) + count);
  }
});
