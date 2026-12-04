import assert from 'node:assert/strict';
import {test} from 'node:test';
import {newChestRevealId} from '../src/chestOpening.js';
import {createTreasure, resolveTreasure} from '../src/fieldTreasure.js';

const node = {id:'4:1',event:'chest'};
const opener = {id:'player-jonin',name:'Ren',hp:90};
function unopened(engine, seed) {
  const treasure = createTreasure(seed, node, 46);
  return {
    fieldInventory:{keys:{[treasure.tier]:1}},
    missions:{activeMission:{id:seed,[engine]:{
      routeMap:{active:node.id}, inventory:{}, actors:[opener], carriedPacks:{[opener.id]:{}},
      loot:[], treasures:{[node.id]:treasure}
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
