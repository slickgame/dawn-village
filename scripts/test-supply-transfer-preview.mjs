import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applySupplyTransfer, previewSupplyTransfer, supplyTransferField} from '../src/fieldSupplyTransferPreview.js';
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
