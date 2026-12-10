import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chestRevealDirection,newChestRevealId,SHRINE_REVEAL_BEATS,SHRINE_REVEAL_PHASES,SHRINE_REVEAL_TIMINGS} from '../src/chestOpening.js';
import {createTreasure, resolveTreasure} from '../src/fieldTreasure.js';
import {carriedCount,carrierLimit,decideFieldFind} from '../src/carriedSupplies.js';
import {chestFieldRecordModel,chestFieldRecordStyle} from '../src/chestFieldRecord.js';
import {findPackItems} from '../src/cacheEquipment.js';
import {shrinePackProjection,usesShrinePacking} from '../src/shrinePackingView.js';

const node = {id:'4:1',event:'chest'};
const opener = {id:'player-jonin',name:'Ren',hp:90};
function unopened(engine, seed) {
  const treasure = createTreasure(seed, node, 46);
  return {
    fieldInventory:{keys:{[treasure.tier]:1}},
    missions:{activeMission:{id:seed,[engine]:{
      routeMap:{active:node.id}, inventory:{}, actors:[opener], carriedPacks:{[opener.id]:{}},
      loot:[], log:[], treasures:{[node.id]:treasure}
    }}}
  };
}

for (const [tier, seed] of [['Bronze','wayside-8'],['Silver','wayside-45'],['Gold','wayside-6048']]) {
  for (const engine of ['cat','herb']) test(`${tier} on ${engine} animates only the freshly opened chest`, () => {
    const before = unopened(engine,seed);
    assert.equal(before.missions.activeMission[engine].treasures[node.id].tier,tier);
    const result = resolveTreasure(before,{mode:'open-chest',actorId:opener.id},node);
    assert.ok(result.ok,result.reason);
    const next = result.run;
    const find = next.missions.activeMission[engine].pendingFinds[0];
    assert.equal(next.fieldInventory.keys[tier],0);
    assert.equal(newChestRevealId(before,next),find.id);
    const saved = JSON.parse(JSON.stringify(next));
    assert.equal(newChestRevealId(saved,saved),null);
    assert.deepEqual(saved.missions.activeMission[engine].pendingFinds[0],find);
    assert.equal(resolveTreasure(saved,{mode:'open-chest',actorId:opener.id},node).ok,false);
  });
}

test('leaving a cache locked or doing a non-cache handoff cannot trigger a reveal', () => {
  const before = unopened('cat','wayside-45');
  const skipped = resolveTreasure(before,{mode:'skip'},node);
  assert.ok(skipped.ok);
  assert.equal(skipped.run.fieldInventory.keys.Silver,1);
  assert.equal(newChestRevealId(before,skipped.run),null);
  const supply = structuredClone(before);
  supply.missions.activeMission.cat.pendingFinds = [{id:'drop',items:{'first-aid-kit':1}}];
  assert.equal(newChestRevealId(before,supply),null);
  assert.equal(newChestRevealId(null,supply),null);
});

test('Shrine Seal is the fallback opening direction without removing older variants',()=>{
  assert.equal(chestRevealDirection(), 'shrine');
  assert.equal(chestRevealDirection('unknown'), 'shrine');
  for (const direction of ['shrine','a','b','c']) assert.equal(chestRevealDirection(direction),direction);
});

test('Shrine Seal turns the key and reveals the chest before the handoff',()=>{
  assert.deepEqual(SHRINE_REVEAL_PHASES,['approach','turn','release','opened','handoff']);
  assert.equal(SHRINE_REVEAL_BEATS.length,SHRINE_REVEAL_PHASES.length-1);
  assert.ok(SHRINE_REVEAL_BEATS.every((value,i)=>value>(SHRINE_REVEAL_BEATS[i-1]??0)&&value<1));
  assert.ok(SHRINE_REVEAL_TIMINGS.Bronze<SHRINE_REVEAL_TIMINGS.Silver&&SHRINE_REVEAL_TIMINGS.Silver<SHRINE_REVEAL_TIMINGS.Gold);
});

test('opened Bronze and Silver use Ink Chronicle without changing Gold or unopened records',()=>{
  for(const tier of ['Bronze','Silver']){
    assert.equal(chestFieldRecordStyle({tier,opened:true}),'ink');
    assert.equal(chestFieldRecordStyle({tier,opened:true,previewStyle:'classic'}),'classic');
    assert.equal(chestFieldRecordStyle({tier,opened:false,previewStyle:'ink'}),'classic');
  }
  assert.equal(chestFieldRecordStyle({tier:'Gold',opened:true}),'classic');
  assert.equal(chestFieldRecordStyle({tier:'Gold',opened:true,previewStyle:'ink'}),'ink');
  assert.equal(chestFieldRecordStyle({tier:'Gold',opened:true,previewStyle:'compare'}),'compare');
});

for(const [tier,seed,engine] of [['Bronze','wayside-8','cat'],['Silver','wayside-45','herb']]){
  for(const mode of ['collect','leave'])test(`${tier} Ink Chronicle reports actual ${mode} settlement and a single key spend`,()=>{
    const before=unopened(engine,seed);
    const opened=resolveTreasure(before,{mode:'open-chest',actorId:opener.id},node);
    assert.ok(opened.ok);
    const state=opened.run.missions.activeMission[engine];
    state.routeMap.outcome=opened.outcome;
    const settled=decideFieldFind(opened.run,{findId:state.pendingFinds[0].id,mode,actorId:opener.id});
    assert.ok(settled.ok,settled.reason);
    const outcome=settled.run.missions.activeMission[engine].routeMap.outcome;
    const receipt=chestFieldRecordModel(outcome.drop,outcome);
    assert.equal(outcome.keyBefore,1);
    assert.equal(outcome.keyAfter,0);
    assert.equal(receipt.cards.length,1);
    if(mode==='collect'){
      assert.equal(receipt.cards[0].actorId,opener.id);
      assert.equal(receipt.cards[0].kind,'packed');
      assert.ok(receipt.packed>0);
      assert.equal(receipt.leftCount,0);
    }else{
      assert.equal(receipt.cards[0].kind,'left');
      assert.equal(receipt.packed,0);
      assert.ok(receipt.leftCount>0);
    }
  });
}

test('a carried gear card and an item left from a pack stay separate from unclaimed loot',()=>{
  const record=chestFieldRecordModel({items:{},equipment:{'trail-boots':1},leftItems:{'first-aid-kit':1},
    discarded:{'chakra-ration':1},carrier:opener,carriers:[]});
  assert.deepEqual(record.cards.map(card=>[card.kind,card.items]),[
    ['packed',{'gear:trail-boots':1}],['left',{'first-aid-kit':1}],['discarded',{'chakra-ration':1}]
  ]);
  assert.equal(record.packed,1);
  assert.equal(record.leftCount,1);
  assert.equal(record.dropped,1);
});

test('Shrine Seal packing is cosmetic and limited to the ordinary Bronze and Silver screens',()=>{
  assert.equal(usesShrinePacking('Bronze'),true);
  assert.equal(usesShrinePacking('Silver'),true);
  assert.equal(usesShrinePacking('Gold'),false);
  assert.equal(usesShrinePacking(undefined),false);
  assert.equal(usesShrinePacking('Silver',true),false);
});

test('the projected pack bar shows retained, incoming and open slots, and names overflow separately',()=>{
  assert.deepEqual(shrinePackProjection({limit:6,room:2,leaving:1,needed:2}),{
    occupied:4,projected:5,shortfall:0,slots:['kept','kept','kept','incoming','incoming','empty']
  });
  assert.deepEqual(shrinePackProjection({limit:6,room:0,leaving:0,needed:2}),{
    occupied:6,projected:8,shortfall:2,slots:['kept','kept','kept','kept','kept','kept']
  });
});

for(const [tier,seed,engine] of [['Bronze','wayside-8','cat'],['Silver','wayside-45','herb']]){
  test(`${tier} pack projection agrees with the unchanged one-carrier swap transaction`,()=>{
    const before=unopened(engine,seed),state=before.missions.activeMission[engine],limit=carrierLimit(opener.id);
    state.inventory={'chakra-ration':limit};
    state.carriedPacks[opener.id]={'chakra-ration':limit};
    const opened=resolveTreasure(before,{mode:'open-chest',actorId:opener.id},node);
    const pending=opened.run.missions.activeMission[engine].pendingFinds[0],needed=carriedCount(findPackItems(pending));
    const opts={findId:pending.id,mode:'collect',actorId:opener.id};
    assert.equal(shrinePackProjection({limit,room:0,leaving:0,needed}).shortfall,needed);
    const rejected=decideFieldFind(opened.run,opts);
    assert.equal(rejected.ok,false);
    assert.equal(rejected.run.missions.activeMission[engine].inventory['chakra-ration'],limit);
    const swapped=decideFieldFind(opened.run,{...opts,discard:{'chakra-ration':needed}});
    assert.ok(swapped.ok,swapped.reason);
    assert.equal(shrinePackProjection({limit,room:0,leaving:needed,needed}).projected,limit);
    const receipt=swapped.run.missions.activeMission[engine].lastFindDecision;
    assert.deepEqual(findPackItems(receipt),findPackItems(pending));
    assert.equal(receipt.carrier.id,opener.id);
    assert.equal(receipt.discarded['chakra-ration'],needed);
    assert.equal(swapped.run.fieldInventory.keys[tier],0);
  });
}
