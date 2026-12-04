import assert from 'node:assert/strict';
import {test} from 'node:test';
import {findPackItems} from '../src/cacheEquipment.js';
import {carrierLimit, decideFieldFind} from '../src/carriedSupplies.js';
import {chestLootOdds, chestLootPreview} from '../src/chestLootPreview.js';
import {createTreasure, resolveTreasure} from '../src/fieldTreasure.js';
import {GOLD_STUDY_WEIGHTS, goldStudyCase, goldStudyOdds, goldStudyTreasure} from '../src/goldCacheStudy.js';
import {routeFieldState} from '../src/routeFieldState.js';

const node = {id:'4:1',event:'chest'};
const gearByRoute = {cat:'calico-scout-hood',herb:'silverleaf-hand-wraps'};
const seed = 'wayside-6048';
const leader = 'player-jonin';
const count = items => Object.values(items).reduce((n,v)=>n+v,0);

test('Gold study keeps the 78/12/10 split and reports per-item appearance', () => {
  assert.deepEqual(GOLD_STUDY_WEIGHTS,{supplies:78, passive:12, signature:10});
  assert.equal(goldStudyCase('gold-signature'),'signature');
  assert.equal(goldStudyCase('signature'),null);
  for (const [route, gearId] of Object.entries(gearByRoute)) {
    const odds = Object.fromEntries(goldStudyOdds(route).map(({itemId,percent})=>[itemId,percent]));
    assert.equal(odds['gear:trail-canteen'],6);
    assert.equal(odds['gear:weatherproof-cloak'],6);
    assert.equal(odds['gear:'+gearId],10);
    assert.ok(Math.abs(odds['smoke-bomb'] - (7.8 + 22/15)) < 1e-9);
    assert.ok(Math.abs(odds['field-medicine'] - (75 - 4.4 - 2.2/3)) < 1e-9);
    assert.equal(odds['field-medicine'],odds['concentrated-ration']);
    assert.equal(odds['gear:'+gearByRoute[route === 'cat' ? 'herb' : 'cat']],undefined);
  }
});

for (const [route, signature] of Object.entries(gearByRoute)) {
  test(route + ': fixtures preserve slot and key budgets and leave live Gold untouched', () => {
    const base = createTreasure(seed,node,47,{rank:'D',kind:route});
    assert.equal(base.tier,'Gold');
    assert.equal(base.contents.equipment,undefined);
    for (const [sample, expected] of [['supplies',null],['passive','trail-canteen'],['signature',signature]]) {
      for (const three of [false,true]) {
        const chest = goldStudyTreasure(base,route,sample,three);
        assert.equal(count(findPackItems(chest.contents)),three?3:2);
        assert.deepEqual(chest.contents.equipment,expected ? {[expected]:1} : undefined);
        assert.equal(chest.contents.chestNodeId,node.id);
        assert.equal(chest.status,'unopened');
      }
    }
    const chest = goldStudyTreasure(base,route,'signature',true);
    const limit = carrierLimit(leader);
    const original = {armoryStock:{[signature]:1},fieldInventory:{keys:{Gold:1}},missions:{activeMission:{id:seed,rank:'D',[route]:{
      routeMap:{version:47,nodes:[node]},treasures:{[node.id]:chest},
      inventory:{'first-aid-kit':limit-1},carriedPacks:{[leader]:{'first-aid-kit':limit-1}},
      actors:[{id:leader,name:'Ren',hp:90}],loot:[],log:[]
    }}}};
    const studyRows = chestLootPreview(original,node,goldStudyOdds(route));
    assert.equal(studyRows.length,6);
    assert.ok(studyRows.every(row=>row.itemId === null && row.label === '???'));
    assert.equal(chestLootPreview(original,node).length,chestLootOdds('Gold',47).length);
    const opened = resolveTreasure(original,{mode:'open-chest',actorId:leader},node);
    assert.equal(opened.ok,true);
    assert.equal(opened.run.fieldInventory.keys.Gold,0);
    const find = routeFieldState(opened.run).pendingFinds[0];
    assert.equal(decideFieldFind(opened.run,{findId:find.id,mode:'collect',actorId:leader}).ok,false);
    const collected = decideFieldFind(opened.run,{findId:find.id,mode:'collect',actorId:leader,discard:{'first-aid-kit':2}});
    assert.equal(collected.ok,true,collected.reason);
    assert.equal(routeFieldState(collected.run).carriedCacheGear[leader][signature],1);
    assert.equal(collected.run.armoryStock[signature],1);
    assert.equal(original.fieldInventory.keys.Gold,1);
    assert.equal(createTreasure(seed,node,47,{rank:'D',kind:route}).contents.equipment,undefined);
  });
}
