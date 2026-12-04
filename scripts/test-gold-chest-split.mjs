import assert from 'node:assert/strict';
import {test} from 'node:test';
import {decideGoldChestPacking,offerFieldFind} from '../src/carriedSupplies.js';
import {chestDistributionPlan} from '../src/chestPackboardState.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {findPackItems} from '../src/cacheEquipment.js';
import {applySupplyTransfer} from '../src/fieldSupplyTransferPreview.js';

const A='akira', B='sumi', C='yuzu', KO='player-jonin', findId='current-gold';
const gear='silverleaf-hand-wraps', medicine='field-medicine', ration='chakra-ration';
function opened(kind='herb') {
  const find={id:findId,label:'Gold bundle',channel:'chest',chestTier:'Gold',keySpent:true,chestNodeId:'4:1',rarity:'Epic',
    items:{[medicine]:2},equipment:{[gear]:1}};
  const field = offerFieldFind({stage:'route',minutes:31,
    actors:[{id:A,name:'Akira',hp:3},{id:B,name:'Sumi',hp:20},{id:C,name:'Yuzu',hp:10},{id:KO,name:'Rin',hp:0}],
    inventory:{[ration]:17,'first-aid-kit':1},
    carriedPacks:{[A]:{[ration]:5},[B]:{[ration]:5},[C]:{[ration]:4,'first-aid-kit':1},[KO]:{}},
    carriedCacheGear:{},sealedPacks:{[B]:{[ration]:3}},
    routeMap:{active:null,visited:['4:1'],outcome:{kind:'loot',drop:{id:findId},keyBefore:1,keyAfter:0}},
    treasures:{'4:1':{tier:'Gold',status:'opened',keySpent:true}},log:[]
  },find);
  return {day:3,fieldInventory:{keys:{Gold:0,Other:1}},missions:{activeMission:{status:'deployed',[kind]:field}}};
}
const assign = (actorId,take,discard={})=>({actorId,take,discard});
const resolve = (run,...allocations)=>decideGoldChestPacking(run,{findId,allocations});
const first = medicine+':0', second = medicine+':1', third = 'gear:'+gear+':0';

for (const kind of ['herb','cat']) test(kind+': three one-slot packs split the gear and both duplicate units atomically',()=>{
  const run=opened(kind), snapshot=structuredClone(run), old=routeFieldState(run), contents=findPackItems(old.pendingFinds[0]);
  const draft=chestDistributionPlan(old,contents,{assignments:{[first]:A,[second]:B,[third]:C}});
  assert.deepEqual([draft.assigned,draft.unassigned,draft.ready],[3,0,true]);
  assert.deepEqual(Object.values(draft.byActor).map(v=>v.decision.after),[6,6,6]);
  const done=resolve(run,...draft.allocations);
  assert.equal(done.ok,true,done.reason);
  const next=routeFieldState(done.run);
  assert.deepEqual(run,snapshot);
  assert.deepEqual(done.run.fieldInventory,run.fieldInventory);
  assert.equal(next.minutes,old.minutes);
  assert.deepEqual(next.sealedPacks,old.sealedPacks);
  assert.deepEqual(next.pendingFinds,[]);
  assert.equal(next.carriedPacks[A][medicine],1);
  assert.equal(next.carriedPacks[B][medicine],1);
  assert.deepEqual(next.carriedCacheGear[C],{[gear]:1});
  assert.equal(next.inventory[medicine],2);
  assert.equal(next.inventory[gear],undefined);
  assert.equal(next.routeMap.outcome.keyAfter,0);
  assert.deepEqual(next.routeMap.outcome.drop.carriers.map(r=>r.id),[A,B,C]);
  assert.equal(resolve(done.run,...draft.allocations).ok,false);
});

test('taking part of a stack leaves the rest and an unselected gear item out of inventory and discovery',()=>{
  const run=opened(), result=resolve(run,assign(A,{[medicine]:1}));
  assert.equal(result.ok,true,result.reason);
  const state=routeFieldState(result.run);
  const drop=state.lastFindDecision;
  assert.deepEqual(drop.items,{[medicine]:1});
  assert.deepEqual(drop.equipment,{});
  assert.deepEqual(drop.offeredItems,{[medicine]:2});
  assert.deepEqual(drop.leftItems,{[medicine]:1});
  assert.deepEqual(drop.leftEquipment,{[gear]:1});
  assert.equal(drop.carrier.id,A);
  assert.match(drop.label,/Field Medicine ×1/);
  assert.doesNotMatch(drop.label,/Silverleaf/);
  assert.deepEqual(result.run.chestLootDiscoveries,[medicine]);
  assert.equal(state.inventory[medicine],1);
  assert.equal(state.treasures['4:1'].status,'collected');
});

test('an optional swap is limited to the carrier and to the number of slots needed',()=>{
  const run=opened(), state=routeFieldState(run), contents=findPackItems(state.pendingFinds[0]);
  const assignments={[first]:A,[second]:A,[third]:C};
  const before=chestDistributionPlan(state,contents,{assignments});
  assert.equal(before.ready,false);
  assert.deepEqual(before.over,[{id:A,name:'Akira',shortfall:1}]);
  const marks={[A]:new Set([ration+':0',ration+':1'])};
  const draft=chestDistributionPlan(state,contents,{assignments,marks});
  assert.equal(draft.byActor[A].marked.size,1);
  assert.equal(draft.ready,true);
  assert.equal(chestDistributionPlan(state,contents,{assignments:{...assignments,[second]:B},marks}).leaving,0);
  const done=resolve(run,...draft.allocations);
  assert.equal(done.ok,true,done.reason);
  assert.equal(routeFieldState(done.run).inventory[ration],16);
  assert.deepEqual(routeFieldState(done.run).lastFindDecision.carriers[0].discarded,{[ration]:1});
});

test('rejects an invalid plan without granting another carrier’s valid part',()=>{
  const run=opened(), snapshot=structuredClone(run);
  const valid=assign(A,{[medicine]:1});
  for (const allocations of [
    [],[valid,assign(B,{[medicine]:2})],[valid,assign(B,{[medicine]:1.5})],[valid,assign(A,{[medicine]:1})],
    [valid,assign(B,{'first-aid-kit':1})],[valid,assign(KO,{['gear:'+gear]:1})],
    [valid,assign(B,{[medicine]:1,['gear:'+gear]:1})],[valid,assign(B,{[medicine]:1},{[ration]:1})],
    [valid,assign(B,{[medicine]:1},{['gear:'+gear]:1})]
  ]) {
    const result=resolve(run,...allocations);
    assert.equal(result.ok,false);
    assert.equal(result.run,run);
  }
  assert.deepEqual(run,snapshot);
});

test('a handoff creates room for only the assigned loot without changing the pending offer',()=>{
  const run=opened();
  const state=routeFieldState(run);
  const transfer=applySupplyTransfer(run,{leftId:A,rightId:B,left:{[ration]:1}},{carrierId:A,findId,needed:2});
  assert.equal(transfer.ok,true,transfer.reason);
  assert.deepEqual(routeFieldState(transfer.run).pendingFinds,state.pendingFinds);
  const done=resolve(transfer.run,assign(A,{[medicine]:2}));
  assert.equal(done.ok,true,done.reason);
  assert.equal(routeFieldState(done.run).carriedPacks[A][medicine],2);
});
