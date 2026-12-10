import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applySupplyTransfer, goldChestTransferSetup, previewSupplyTransfer, supplyTransferField} from '../src/fieldSupplyTransferPreview.js';
import {decideFieldFind,offerFieldFind} from '../src/carriedSupplies.js';
import {routeFieldState} from '../src/routeFieldState.js';

const ids={leftId:'student-left',rightId:'student-right'};
const {leftId,rightId}=ids;
const request=(left,right)=>({...ids,left,right});
function fixture({full=false, kind='cat'}={}) {
  const left={'chakra-ration':2,'first-aid-kit':2,'smoke-bomb':1};
  const right={'field-medicine':full ? 3 : 1,'stabilizing-salve':2,'chakra-ration':1};
  return {day:3,ryo:100,missions:{activeMission:{id:'study',status:'deployed',[kind]:{
    stage:'route',minutes:25,actors:[{id:leftId,name:'Sumi',hp:50,fatigue:5},{id:rightId,name:'Yuzu',hp:45,fatigue:1},{id:'ko',name:'Akira',hp:0}],
    routeMap:{active:'rest',nodes:[{id:'rest',event:'rest'},{id:'chest',event:'chest'}],outcome:null},
    carriedPacks:{[leftId]:left,[rightId]:right,ko:{}},sealedPacks:{[leftId]:{'chakra-ration':2}},
    carriedCacheGear:{[leftId]:{'calico-scout-hood':1}},
    inventory:{'chakra-ration':5,'first-aid-kit':2,'smoke-bomb':1,'field-medicine':right['field-medicine'],'stabilizing-salve':2},
    relationships:{unchanged:true},log:[]
  }}}};
}

for(const kind of ['cat','herb']) test(kind+': hand over one unit without changing squad totals, time, gear, seals or relationship',()=>{
  const run=fixture({kind}), snapshot=structuredClone(run), field=routeFieldState(run);
  const done=applySupplyTransfer(run,request({'chakra-ration':1},{}));
  assert.equal(done.ok,true,done.reason);
  assert.deepEqual(run,snapshot);
  const next=routeFieldState(done.run);
  assert.equal(next.carriedPacks[leftId]['chakra-ration'],1);
  assert.equal(next.carriedPacks[rightId]['chakra-ration'],2);
  assert.deepEqual(done.receipt.sides.map(x=>[x.before,x.after,x.capacity]),[[6,5,6],[4,5,6]]);
  const {carriedPacks:old,...other}=field, {carriedPacks:updated,...newOther}=next;
  assert.deepEqual(newOther,other);
});

test('one-way to a full pack is blocked, but two full packs exchange atomically',()=>{
  const run=fixture({full:true});
  const refused=applySupplyTransfer(run,request({'chakra-ration':1},{}));
  assert.equal(refused.ok,false);
  assert.equal(refused.run,run);
  assert.deepEqual(refused.sides.map(x=>x.after),[5,7]);
  assert.match(refused.reason,/Yuzu needs 1 more slot/);
  const done=applySupplyTransfer(run,request({'chakra-ration':1},{'field-medicine':1}));
  assert.equal(done.ok,true,done.reason);
  assert.deepEqual(done.receipt.sides.map(x=>x.after),[6,6]);
  const packs=routeFieldState(done.run).carriedPacks;
  assert.equal(packs[leftId]['field-medicine'],1);
  assert.equal(packs[rightId]['chakra-ration'],2);
  assert.deepEqual(routeFieldState(done.run).inventory,routeFieldState(run).inventory);
});

test('requires a quiet unresolved Recovery stop and two conscious deployed squadmates',()=>{
  const run=fixture(), req=request({'chakra-ration':1},{});
  assert.equal(previewSupplyTransfer(run,{...req,rightId:'ko'}).ok,false);
  assert.equal(previewSupplyTransfer(run,{...req,rightId:leftId}).ok,false);
  assert.equal(previewSupplyTransfer(run,{...req,rightId:'absent'}).ok,false);
  for (const block of [
    f=>{f.routeMap.active='chest';},
    f=>{f.routeMap.outcome={kind:'recovery'};},
    f=>{f.stage='battle';},
    f=>{f.pendingFinds=[{id:'find'}];}
  ]) {
    const copy=structuredClone(run);
    block(routeFieldState(copy));
    assert.equal(supplyTransferField(copy),null);
    assert.equal(applySupplyTransfer(copy,req).ok,false);
  }
});

test('checks ready quantities again and rejects invalid counts, cargo, sealed units and no-op exchanges',()=>{
  const run=fixture(), state=routeFieldState(run);
  state.carriedPacks[leftId]['weapon-scroll']=1;
  state.inventory['weapon-scroll']=1;
  for(const entries of [{'chakra-ration':1.2},{'chakra-ration':-1},{'chakra-ration':3},{'chakra-ration':Infinity},
    {'gear:calico-scout-hood':1},{'weapon-scroll':1},{'unknown':1}]) {
    const result=applySupplyTransfer(run,request(entries,{}));
    assert.equal(result.ok,false);
    assert.equal(result.run,run);
  }
  delete state.carriedPacks[leftId]['weapon-scroll'];
  assert.match(previewSupplyTransfer(run,request({'chakra-ration':1},{'chakra-ration':1})).reason,/unchanged/);
  state.inventory['chakra-ration']=0;
  assert.equal(applySupplyTransfer(run,request({'chakra-ration':1},{})).ok,false);
});

const chest = {findId:'chest-find',carrierId:leftId};
function pendingChest({kind='cat',full=false}={}) {
  const run=fixture({kind,full}), field=routeFieldState(run);
  const find={id:chest.findId,channel:'chest',keySpent:true,chestTier:'Gold',chestNodeId:'chest',
    rarity:'Epic',label:'Gold loot',items:{'field-medicine':1},equipment:{'calico-scout-hood':1}};
  field.routeMap={...field.routeMap,active:null,visited:['chest'],outcome:{kind:'loot',drop:{id:find.id}}};
  field.treasures={chest:{status:'opened',tier:'Gold',keySpent:true}};
  run.fieldInventory={keys:{Gold:0,Silver:1}};
  run.missions.activeMission[kind]=offerFieldFind(field,find);
  return run;
}

for (const kind of ['cat','herb']) test(kind+': free two slots without collecting, discarding, or spending a second key',()=>{
  const run=pendingChest({kind}), snapshot=structuredClone(run), field=routeFieldState(run);
  assert.deepEqual(goldChestTransferSetup(run,chest),{needed:2,free:0,recipientId:rightId,blocked:''});
  assert.equal(supplyTransferField(run),null);
  assert.equal(decideFieldFind(run,{findId:chest.findId,mode:'collect',actorId:leftId}).ok,false);
  const done=applySupplyTransfer(run,request({'chakra-ration':2},{}),chest);
  assert.equal(done.ok,true,done.reason);
  assert.deepEqual(done.receipt.sides.map(x=>[x.before,x.after]),[[6,4],[4,6]]);
  assert.deepEqual(run,snapshot);
  assert.deepEqual(done.run.fieldInventory,run.fieldInventory);
  const next=routeFieldState(done.run);
  const {carriedPacks:old,...other}=field, {carriedPacks:updated,...newOther}=next;
  assert.deepEqual(newOther,other);
  const collected=decideFieldFind(done.run,{findId:chest.findId,mode:'collect',actorId:leftId});
  assert.equal(collected.ok,true,collected.reason);
  assert.deepEqual(collected.run.fieldInventory.keys,run.fieldInventory.keys);
  assert.equal(routeFieldState(collected.run).pendingFinds.length,0);
  assert.equal(routeFieldState(collected.run).treasures.chest.status,'collected');
  assert.deepEqual(routeFieldState(collected.run).lastFindDecision.discarded,{});
  assert.equal(applySupplyTransfer(collected.run,request({'chakra-ration':1},{}),chest).ok,false);
});

test('Gold Chest shortcut selects the roomiest conscious pack and explains when nobody can help',()=>{
  const run=pendingChest(),field=routeFieldState(run);
  field.actors.push({id:'player-jonin',name:'Rin',hp:25});
  field.carriedPacks['player-jonin']={};
  assert.equal(goldChestTransferSetup(run,chest).recipientId,'player-jonin');
  field.actors.at(-1).hp=0;
  assert.equal(goldChestTransferSetup(run,chest).recipientId,rightId);
  assert.match(goldChestTransferSetup(pendingChest({full:true}),chest).blocked,/full/);
  field.actors.find(a=>a.id===rightId).hp=0;
  assert.match(goldChestTransferSetup(run,chest).blocked,/No conscious squadmate/);
});

test('Gold Chest transfers must free space for the selected carrier, not simply swap or refill',()=>{
  const run=pendingChest(),full=pendingChest({full:true});
  for(const plan of [request({'chakra-ration':1},{'field-medicine':1}),request({}, {'field-medicine':1}),
    {leftId:rightId,rightId:leftId,left:{'field-medicine':1},right:{}}]) {
    const result=applySupplyTransfer(run,plan,chest);
    assert.equal(result.ok,false);
    assert.equal(result.run,run);
  }
  assert.match(previewSupplyTransfer(run,request({'chakra-ration':1},{'field-medicine':1}),chest).reason,/Free at least one slot/);
  assert.equal(previewSupplyTransfer(full,request({'chakra-ration':1},{}),chest).ok,false);
});

test('Gold Chest refuses stale contexts, other tiers, pending combat rewards, and already-resolved finds',()=>{
  const run=pendingChest(),req=request({'chakra-ration':1},{});
  for(const ctx of [{...chest,findId:'old-id'},{...chest,carrierId:'ko'}]) {
    assert.equal(applySupplyTransfer(run,req,ctx).ok,false);
  }
  for(const change of [
    f=>{f.pendingFinds[0].chestTier='Silver';},
    f=>{f.pendingFinds[0].keySpent=false;},
    f=>{f.pendingFinds.push({id:'another'});},
    f=>{f.treasures.chest.status='collected';},
    f=>{f.routeMap.visited.push('later');},
    f=>{f.routeMap.outcome.drop.id='other';},
    f=>{f.stage='battle';}
  ]) {
    const copy=structuredClone(run);
    change(routeFieldState(copy));
    assert.equal(supplyTransferField(copy,chest),null);
    assert.equal(applySupplyTransfer(copy,req,chest).ok,false);
  }
});
