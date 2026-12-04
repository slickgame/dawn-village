import assert from 'node:assert/strict';
import {test} from 'node:test';
import {decideFieldFind, offerFieldFind} from '../src/carriedSupplies.js';
import {chestLootOdds, chestLootPreview} from '../src/chestLootPreview.js';
import {ensureChestLootDiscoveries} from '../src/chestLootDiscovery.js';
import {createTreasure, resolveTreasure} from '../src/fieldTreasure.js';
import {routeFieldState} from '../src/routeFieldState.js';

const node = {id:'4:1', event:'chest'};
const opener = {id:'player-jonin', name:'Ren', hp:90};
const hidden = percent => ({label:'???', percent, itemId:null, art:null});
const oddsFor = (tier, version) => Object.fromEntries(chestLootOdds(tier, version).map(({itemId,percent}) => [itemId,percent]));
const reload = value => JSON.parse(JSON.stringify(value));

function waiting(engine = 'cat', version = 46) {
  const missionId = 'wayside-45';
  const treasure = createTreasure(missionId, node, version);
  return {
    // Stock can be earned or handed out elsewhere. It is not discovery evidence.
    armoryStock:{'trail-boots':2},
    fieldInventory:{keys:{[treasure.tier]:1}, items:{'first-aid-kit':2,'chakra-ration':4}},
    missions:{activeMission:{id:missionId,[engine]:{
      routeMap:{active:node.id,version}, inventory:{}, actors:[opener], carriedPacks:{[opener.id]:{}},
      loot:[], log:[], treasures:{[node.id]:treasure}
    }}}
  };
}

function open(run) {
  const result = resolveTreasure(run, {mode:'open-chest', actorId:opener.id}, node);
  assert.ok(result.ok,result.reason);
  return result.run;
}

const decide = (run, mode) => decideFieldFind(run, {findId:routeFieldState(run).pendingFinds[0].id, mode, actorId:opener.id});

test('current chest odds count item appearances, not quantities or tier chance', () => {
  assert.deepEqual(oddsFor('Bronze',46), {'first-aid-kit':30,'chakra-ration':30,'smoke-bomb':20,'stabilizing-salve':10,'explosive-tag':10});
  assert.deepEqual(oddsFor('Silver',46), {
    'field-medicine':30,'concentrated-ration':30,'gear:trail-boots':25,'first-aid-kit':20,'chakra-ration':20,'smoke-bomb':10,'explosive-tag':10
  });
  assert.deepEqual(oddsFor('Gold',46), {'field-medicine':75,'concentrated-ration':75,'smoke-bomb':10});
});

test('version 45 and legacy previews honor the historical tables', () => {
  assert.deepEqual(oddsFor('Bronze',42), {'first-aid-kit':50,'chakra-ration':50});
  for (const tier of ['Silver','Gold']) assert.deepEqual(oddsFor(tier,42), {'field-medicine':50,'concentrated-ration':50});
  assert.deepEqual(oddsFor('Silver',45), {
    'field-medicine':30,'concentrated-ration':30,'first-aid-kit':20,'chakra-ration':20,'smoke-bomb':10,'explosive-tag':10
  });
  assert.equal(chestLootPreview(waiting('cat',45),node).length,6);
  assert.equal(chestLootPreview(waiting('herb',42),node).length,2);
});

test('mystery rows are read-only and never inspect or expose the sealed roll', () => {
  const run = waiting();
  const snapshot = reload(run);
  const rows = [30,30,25,20,20,10,10].map(hidden);
  assert.deepEqual(chestLootPreview(run,node), rows);
  assert.deepEqual(run, snapshot);
  Object.defineProperty(routeFieldState(run).treasures[node.id], 'contents', {get(){throw Error('sealed loot read');}});
  assert.deepEqual(chestLootPreview(run,node), rows);
  assert.deepEqual(chestLootPreview(run,{...node,event:'key'}), []);
});

for (const engine of ['cat','herb']) test(`${engine}: successful chest collection is remembered through reload`, () => {
  const run = waiting(engine);
  const unopened = resolveTreasure(run, {mode:'skip'}, node);
  assert.ok(unopened.ok);
  assert.equal(unopened.run.chestLootDiscoveries, undefined);
  const opened = open(run);
  assert.equal(opened.chestLootDiscoveries, undefined);
  assert.ok(chestLootPreview(opened,node).every(row => row.label === '???'));
  const left = decide(opened,'leave');
  assert.ok(left.ok);
  assert.equal(left.run.chestLootDiscoveries, undefined);
  assert.ok(chestLootPreview(left.run,node).every(row => row.label === '???'));

  const full = reload(opened);
  routeFieldState(full).carriedPacks[opener.id] = {'smoke-bomb':8};
  routeFieldState(full).inventory = {'smoke-bomb':8};
  const rejected = decide(full,'collect');
  assert.equal(rejected.ok,false);
  assert.equal(rejected.run.chestLootDiscoveries, undefined);

  const collected = decide(opened,'collect');
  assert.ok(collected.ok,collected.reason);
  assert.deepEqual(collected.run.chestLootDiscoveries, ['chakra-ration','first-aid-kit','gear:trail-boots']);
  const otherMission = reload({...collected.run,missions:waiting(engine).missions});
  assert.deepEqual(chestLootPreview(otherMission,node).filter(row => row.itemId), [
    {label:'Trail Boots',percent:25,itemId:'gear:trail-boots',art:'/images/equipment/tile-boots.webp'},
    {label:'First Aid Kit',percent:20,itemId:'first-aid-kit',art:null},
    {label:'Chakra Ration',percent:20,itemId:'chakra-ration',art:null}
  ]);
});

test('ordinary field drops do not reveal matching chest items', () => {
  const run = waiting();
  run.missions.activeMission.cat = offerFieldFind(routeFieldState(run),{id:'field-test',channel:'field',items:{'first-aid-kit':1},label:'First Aid Kit'});
  const collected = decide(run,'collect');
  assert.ok(collected.ok);
  assert.equal(collected.run.chestLootDiscoveries,undefined);
  assert.ok(chestLootPreview(collected.run,node).every(row => row.label === '???'));
});

test('legacy backfill copies only actually collected chest items into durable storage', () => {
  const run = waiting();
  const collected = {channel:'chest',status:'collected',items:{'chakra-ration':1,'explosive-tag':0},offeredItems:{'explosive-tag':1}};
  const pending = {channel:'chest',status:'pending',items:{'smoke-bomb':1}};
  const left = {channel:'chest',status:'left',items:{'field-medicine':1},offeredEquipment:{'trail-boots':1}};
  const nonChest = {channel:'victory',status:'collected',items:{'concentrated-ration':1}};
  run.rewardJournal = {recent:[pending,left,nonChest]};
  run.missions.history = [{finalized:true,loot:[collected]}];
  run.lastMissionReport = {finalized:true,loot:[collected]};
  assert.deepEqual(chestLootPreview(run,node).filter(row => row.itemId).map(row => row.itemId),['chakra-ration']);
  assert.equal(run.chestLootDiscoveries,undefined);
  const migrated = reload(ensureChestLootDiscoveries(run));
  assert.deepEqual(migrated.chestLootDiscoveries,['chakra-ration']);
  delete migrated.rewardJournal;
  delete migrated.lastMissionReport;
  delete migrated.missions.history;
  assert.deepEqual(chestLootPreview(migrated,node).filter(row => row.itemId).map(row => row.itemId),['chakra-ration']);
});
