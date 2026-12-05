import assert from 'node:assert/strict';
import {test} from 'node:test';
import {carrierLimit,decideFieldFind,offerFieldFind} from '../src/carriedSupplies.js';
import {orderedPackTokens} from '../src/packSlotOrder.js';
import {chestPackboardSlots} from '../src/chestPackboardState.js';
import {commitGoldDragBoard,goldDragChestUnits,goldDragLootStacks,goldDragModel,goldDragSummary,moveGoldUnit,unitLocation} from '../src/goldChestDragState.js';
import {routeFieldState} from '../src/routeFieldState.js';

const A='akira',B='sumi',C='yuzu',KO='player-jonin',key='gold-test';
const med='field-medicine',ration='chakra-ration',aid='first-aid-kit',smoke='smoke-bomb',gear='silverleaf-hand-wraps';
function opened(route='cat') {
  const find={id:key,label:'Gold chest',channel:'chest',chestTier:'Gold',keySpent:true,chestNodeId:'4:1',rarity:'Epic',
    items:{[med]:2},equipment:{[gear]:1}};
  return {fieldInventory:{keys:{Gold:0}},missions:{activeMission:{status:'deployed',[route]:offerFieldFind({
    stage:'route',minutes:27,
    actors:[{id:A,name:'Akira',hp:12},{id:B,name:'Sumi',hp:12},{id:C,name:'Yuzu',hp:12},{id:KO,name:'Rin',hp:0}],
    carriedPacks:{[A]:{[aid]:1,[ration]:4},[B]:{[ration]:5,[smoke]:1},[C]:{[ration]:2},[KO]:{[smoke]:1}},
    carriedCacheGear:{[C]:{'calico-scout-hood':1}},sealedPacks:{[B]:{[ration]:1}},
    inventory:{[aid]:1,[ration]:12,[smoke]:2},treasures:{'4:1':{status:'opened'}},
    routeMap:{visited:['4:1'],outcome:{kind:'loot',drop:{id:key},keyBefore:1,keyAfter:0}},
    log:[]
  },find)}}};
}
const pack=(actor,index)=>({kind:'pack',actor,index});
const make=run=>goldDragModel(routeFieldState(run),routeFieldState(run).pendingFinds[0]);
function place(m,d,k,t) {
  const result=moveGoldUnit(m,d,k,t);
  assert.equal(result.ok,true,result.error);
  return result.draft;
}
for(const route of ['cat','herb']) test(route+' stages loot, orders a pack, hands off and settles once',()=>{
  const run=opened(route), m=make(run), original=structuredClone(run);
  const aidId=m.initial.packs[A][0], r=m.initial.packs[A][1];
  let d=place(m,m.initial,aidId,pack(A,1));
  assert.deepEqual(d.packs[A].slice(0,2),[r,aidId]);
  d=place(m,d,r,pack(C,5));
  assert.equal(d.packs[C][5],r);
  d=place(m,d,m.loot[0],pack(A,5));
  d=place(m,d,m.loot[1],pack(C,4));
  assert.deepEqual(goldDragSummary(m,d),{collected:2,left:1,changed:true});
  const result=commitGoldDragBoard(run,key,d);
  assert.equal(result.ok,true,result.reason);
  const old=routeFieldState(run), next=routeFieldState(result.run), receipt=next.lastFindDecision;
  assert.deepEqual(original,run);
  assert.deepEqual(result.run.fieldInventory,run.fieldInventory);
  assert.deepEqual(next.sealedPacks,old.sealedPacks);
  assert.deepEqual(next.carriedPacks[KO],old.carriedPacks[KO]);
  assert.equal(next.inventory[ration],old.inventory[ration]);
  assert.equal(next.inventory[med],2);
  assert.equal(next.minutes,old.minutes);
  assert.deepEqual(next.packSlotOrder[A].slice(0,2),[null,aid]);
  assert.deepEqual(next.packSlotOrder[C].slice(4),[med,ration]);
  assert.equal(receipt.handoffs.length,1);
  assert.deepEqual(receipt.leftEquipment,{[gear]:1});
  assert.deepEqual(result.run.chestLootDiscoveries,[med]);
  assert.equal(receipt.carriers.length,2);
  assert.equal(commitGoldDragBoard(result.run,key,d).ok,false);
});

test('refuses full or knocked out packs and leaves an occupied target intact on handoff',()=>{
  const m=make(opened()),d=m.initial,k=m.loot[0];
  assert.equal(moveGoldUnit(m,d,k,pack(B,0)).ok,false);
  assert.equal(moveGoldUnit(m,d,k,pack(KO,0)).ok,false);
  const next=place(m,d,k,pack(C,0));
  assert.equal(next.packs[C][0],d.packs[C][0]);
  assert.deepEqual(unitLocation(next,k),{actor:C,index:3});
});

test('returns chest loot separately from a confirmed discard of carried gear or supplies',()=>{
  const run=opened(),m=make(run), k=m.initial.packs[A][1];
  let d=place(m,m.initial,m.loot[0],pack(A,5));
  d=place(m,d,m.loot[0],{kind:'discard'});
  assert.deepEqual(d.discarded,[]);
  assert.equal(moveGoldUnit(m,d,k,{kind:'chest'}).ok,false);
  assert.equal(moveGoldUnit(m,d,m.initial.packs[C][2],pack(A,5)).ok,false,'armory cargo is not traded');
  d=place(m,d,k,{kind:'discard'});
  assert.deepEqual(d.discarded,[k]);
  const undo=place(m,d,k,pack(A,1));
  assert.equal(goldDragSummary(m,undo).changed,false);
  const saved=commitGoldDragBoard(run,key,d);
  assert.equal(saved.ok,true,saved.reason);
  assert.equal(routeFieldState(saved.run).inventory[ration],11);
  assert.deepEqual(routeFieldState(saved.run).lastFindDecision.discarded,{[ration]:1});
  assert.equal(routeFieldState(saved.run).lastFindDecision.status,'left');
});

test('rejects duplicate, impossible and silently dropped carried units',()=>{
  const run=opened(), m=make(run), original=structuredClone(run);
  for(const mutate of [
    d=>{d.packs[A][5]=d.packs[A][0];},
    d=>{d.packs[A][0]=null;},
    d=>{d.packs[B].push(m.loot[0]);},
    d=>{d.discarded=[m.loot[0]];},
    d=>{d.packs[KO]=Array(carrierLimit(KO)).fill(null);}
  ]) {
    const d=structuredClone(m.initial); mutate(d);
    const result=commitGoldDragBoard(run,key,d);
    assert.equal(result.ok,false);
    assert.equal(result.run,run);
  }
  assert.deepEqual(original,run);
});

test('cancelling the chest uses the original packs, and slot order never fabricates spent units',()=>{
  const run=opened(), result=decideFieldFind(run,{findId:key,mode:'leave'});
  assert.deepEqual(routeFieldState(result.run).carriedPacks,routeFieldState(run).carriedPacks);
  const used={[aid]:1,[ration]:1,[med]:1};
  const ordered=orderedPackTokens(used,6,[null,ration,null,ration,aid,smoke]);
  assert.deepEqual(ordered,[med,ration,null,null,aid,null]);
  assert.deepEqual(chestPackboardSlots(used,6,ordered).map(s=>s.id),ordered);
});


test('the chest lists only unassigned units and restores the exact one returned',()=>{
  const run=opened(),model=make(run);
  const [first,second,gearUnit]=model.loot;
  let draft=place(model,model.initial,first,pack(A,5));
  assert.deepEqual(goldDragChestUnits(model,draft),[second,gearUnit]);
  draft=place(model,draft,second,pack(C,4));
  draft=place(model,draft,gearUnit,pack(C,5));
  assert.deepEqual(goldDragChestUnits(model,draft),[]);
  draft=place(model,draft,first,{kind:'chest'});
  assert.deepEqual(goldDragChestUnits(model,draft),[first]);
  assert.equal(goldDragSummary(model,draft).left,1);
  assert.equal(routeFieldState(run).pendingFinds[0].items[med],2,'draft does not mutate the reveal');
  assert.deepEqual(goldDragChestUnits(model,model.initial),model.loot,'reset restores every unit');
});

test('dragging stack artwork picks one copy, keeps a visible count of one, then removes the depleted row',()=>{
  const run=opened(),model=make(run),[one,two]=model.loot;
  const stack=draft=>goldDragLootStacks(model,draft).find(row=>row.token===med);
  assert.deepEqual(stack(model.initial),{token:med,offered:2,keys:[one,two]});
  assert.equal(moveGoldUnit(model,model.initial,stack(model.initial).keys[0],pack(B,0)).ok,false);
  let draft=place(model,model.initial,stack(model.initial).keys[0],pack(A,5));
  assert.deepEqual(stack(draft),{token:med,offered:2,keys:[two]});
  draft=place(model,draft,stack(draft).keys[0],pack(C,4));
  assert.equal(stack(draft),undefined);
  const restored=place(model,draft,one,{kind:'chest'});
  assert.deepEqual(stack(restored),{token:med,offered:2,keys:[one]});
  const commit=commitGoldDragBoard(run,key,draft);
  assert.equal(commit.ok,true,commit.reason);
  assert.equal(routeFieldState(commit.run).lastFindDecision.items[med],2);
});
