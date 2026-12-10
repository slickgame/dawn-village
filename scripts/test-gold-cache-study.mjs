import assert from 'node:assert/strict';
import {test} from 'node:test';
import {findPackItems} from '../src/cacheEquipment.js';
import {carrierLimit, decideFieldFind} from '../src/carriedSupplies.js';
import {chestLootOdds, chestLootPreview} from '../src/chestLootPreview.js';
import {createTreasure, resolveTreasure} from '../src/fieldTreasure.js';
import {GOLD_STUDY_WEIGHTS, goldStudyCase, goldStudyOdds, goldStudySummary, goldStudyTreasure} from '../src/goldCacheStudy.js';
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

test('C uses 70/10/20 and keeps each route signature isolated', () => {
  assert.equal(goldStudyCase('gold-roll'),'roll');
  assert.match(goldStudySummary('c'),/^C · Signature Hunt · 70% unchanged supplies · 10% passive gear · 20% signature gear$/);
  assert.match(goldStudySummary('weird'),/^B · Current Playtest/);
  assert.deepEqual(goldStudyOdds('unknown','c'),[]);
  for (const [route, signature] of Object.entries(gearByRoute)) {
    assert.deepEqual(Object.fromEntries(goldStudyOdds(route,'c').map(({itemId,percent})=>[itemId,percent])),{
      'field-medicine':68, 'concentrated-ration':68, 'smoke-bomb':9,
      'gear:trail-canteen':5, 'gear:weatherproof-cloak':5, ['gear:'+signature]:20,
    });
  }
});

for (const [route, signature] of Object.entries(gearByRoute)) {
  test(route + ': fixtures preserve slot and key budgets and leave live Gold untouched', () => {
    const base = createTreasure(seed,node,47,{rank:'D',kind:route});
    assert.equal(base.tier,'Gold');
    assert.equal(base.contents.equipment,undefined);
    for (const balance of ['b','c']) for (const [sample, expected] of [['supplies',null],['passive','trail-canteen'],['signature',signature]]) {
      for (const three of [false,true]) {
        const chest = goldStudyTreasure(base,route,sample,three,{balance});
        assert.equal(count(findPackItems(chest.contents)),three?3:2);
        assert.deepEqual(chest.contents.equipment,expected ? {[expected]:1} : undefined);
        assert.equal(chest.contents.chestNodeId,node.id);
        assert.equal(chest.status,'unopened');
      }
    }
    const chest = goldStudyTreasure(base,route,'signature',true,{balance:'c'});
    const limit = carrierLimit(leader);
    const original = {armoryStock:{[signature]:1},fieldInventory:{keys:{Gold:1}},missions:{activeMission:{id:seed,rank:'D',[route]:{
      routeMap:{version:47,nodes:[node]},treasures:{[node.id]:chest},
      inventory:{'first-aid-kit':limit-1},carriedPacks:{[leader]:{'first-aid-kit':limit-1}},
      actors:[{id:leader,name:'Ren',hp:90}],loot:[],log:[]
    }}}};
    const studyRows = chestLootPreview(original,node,goldStudyOdds(route,'c'));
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
    assert.equal(createTreasure(seed,node,48,{rank:'D',kind:route}).contents.equipment,undefined);
  });

  test(route + ': paired Gold roll sampler agrees with the preview and preserves bundle sizes', () => {
    const base = createTreasure(seed,node,48,{rank:'D',kind:route});
    const counters = {b:new Map(),c:new Map()};
    const slots = {b:0,c:0};
    const samples = 30_000;
    for (let index = 0; index < samples; index++) {
      const sampleSeed = 'gold-sampler-'+index;
      const draws = ['b','c'].map(balance => goldStudyTreasure(base,route,'roll',false,{balance,seed:sampleSeed}));
      const sizes = draws.map(draw=>count(findPackItems(draw.contents)));
      assert.equal(sizes[0],sizes[1]);
      assert.ok([2,3].includes(sizes[0]));
      for (const [i,balance] of ['b','c'].entries()){
        const contents = draws[i].contents;
        assert.ok(count(contents.equipment || {}) <= 1);
        slots[balance]+=sizes[i];
        const rolled = findPackItems(contents);
        for (const id of Object.keys(rolled)) counters[balance].set(id,(counters[balance].get(id)||0)+1);
      }
      if (draws[0].contents.equipment?.[signature]) assert.equal(draws[1].contents.equipment?.[signature],1);
    }
    for (const balance of ['b','c']){
      assert.ok(Math.abs(slots[balance]/samples-2.1) < .02);
      const expected = goldStudyOdds(route,balance);
      assert.deepEqual([...counters[balance].keys()].sort(),expected.map(r=>r.itemId).sort());
      for (const {itemId,percent} of expected){
        const observed=(counters[balance].get(itemId)||0)*100/samples;
        assert.ok(Math.abs(percent-observed)<0.9,`${route} ${balance} ${itemId}: ${observed}%`);
      }
    }
    const options={balance:'c',seed:'consistent-roll'};
    assert.deepEqual(goldStudyTreasure(base,route,'roll',false,options),goldStudyTreasure(base,route,'roll',false,options));
    assert.equal(base.contents.equipment,undefined);
    const exampleSeed = route === 'cat' ? 'sample-131' : 'sample-92';
    const paired = ['b','c'].map(balance=>goldStudyTreasure(base,route,'roll',false,{balance,seed:exampleSeed}).contents);
    assert.deepEqual(paired[0].items,{'field-medicine':1,'concentrated-ration':1});
    assert.deepEqual(paired[1].items,paired[0].items);
    assert.deepEqual(paired[0].equipment,{'weatherproof-cloak':1});
    assert.deepEqual(paired[1].equipment,{[signature]:1});
  });
}
