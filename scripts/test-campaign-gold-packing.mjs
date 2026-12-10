import assert from 'node:assert/strict';
import {test} from 'node:test';
import {acceptCat,deployCat,fileCat} from '../src/catMission.js';
import {acceptHerb,deployHerb,fileHerb} from '../src/herbMission.js';
import {chestFieldRecordModel,chestFieldRecordStyle} from '../src/chestFieldRecord.js';
import {chestLootOdds,chestLootPreview} from '../src/chestLootPreview.js';
import {SILVER_REBALANCE_ROUTE_VERSION} from '../src/cachePilotLoot.js';
import {carriedCount,carriedFindPack,carrierLimit,decideFieldFind} from '../src/carriedSupplies.js';
import {ensureEquipmentState} from '../src/equipment.js';
import {createTreasure,keyCount} from '../src/fieldTreasure.js';
import {generateSquad} from '../src/generator.js';
import {commitGoldDragBoard,goldChestPackingMode,goldDragModel,goldDragSummary,moveGoldUnit} from '../src/goldChestDragState.js';
import {campaignGoldReward,GOLD_SIGNATURE_ROUTE_VERSION,goldSignatureFor} from '../src/goldChestLoot.js';
import {goldStudyOdds} from '../src/goldCacheStudy.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {beginPacking,changePacking,packingActors} from '../src/missionPacking.js';
import {dismissRouteOutcome,enterRouteNode,resolveRouteNode,withdrawRoute} from '../src/missionRoute.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';

const leader='player-jonin', nodeId='1:1';
const supplyBundle={'field-medicine':1,'concentrated-ration':1,'smoke-bomb':1};
const reload=value=>JSON.parse(JSON.stringify(value));
const field=routeFieldState;
const must=result=>{assert.ok(result.ok,result.reason||result.error);return result.run;};
const routeCases={
  cat:{seed:'gold-packing-parity-818',accept:acceptCat,deploy:deployCat,file:fileCat},
  herb:{seed:'gold-packing-parity-3720',accept:acceptHerb,deploy:deployHerb,file:fileHerb},
};
const fileFromRoute=(run,kind)=>must(routeCases[kind].file(must(withdrawRoute(must(dismissRouteOutcome(run))))));
// Compare the same departure reserve and filing rules after declining the haul.
const filedWithoutLoot=(run,kind,findId)=>fileFromRoute(must(decideFieldFind(run,{findId,mode:'leave'})),kind);

function deployedCampaign(kind,seed=routeCases[kind].seed) {
  const {accept,deploy}=routeCases[kind];
  let run=ensureEquipmentState(ensureMissionState(ensureIntegratedRun({
    seed,day:3,squad:generateSquad(seed),
    jonin:{name:'Ren',specialty:'Medical Arts',primary:'Ninjutsu',affinity:'Water',knownTechniques:['Healing Palm','Water Bullet']},
    fieldInventory:{items:{'first-aid-kit':50,'chakra-ration':50},keys:{Bronze:2,Silver:1,Gold:1}},
  })));
  run=beginPacking(must(accept(run)));
  for(const actor of packingActors(run)) {
    run=must(changePacking(run,actor.id,'first-aid-kit',1));
    for(let i=1;i<carrierLimit(actor.id)-1;i++)run=must(changePacking(run,actor.id,'chakra-ration',1));
  }
  return must(deploy(run,{branching:true}));
}

function openedCampaign(kind) {
  const run=deployedCampaign(kind);
  field(run).routeMap.version=SILVER_REBALANCE_ROUTE_VERSION;
  const entered=must(enterRouteNode(run,nodeId));
  assert.equal(field(entered).treasures[nodeId].tier,'Gold');
  assert.deepEqual(field(entered).treasures[nodeId].contents.items,supplyBundle);
  assert.equal(field(entered).treasures[nodeId].contents.equipment,undefined);
  const opened=must(resolveRouteNode(entered,{mode:'open-chest',actorId:leader},nodeId));
  assert.equal(keyCount(opened,'Gold'),0);
  assert.equal(keyCount(opened,'Silver'),1);
  assert.equal(keyCount(opened,'Bronze'),2);
  return reload(opened);
}

function move(model,draft,unit,target) {
  const result=moveGoldUnit(model,draft,unit,target);
  assert.ok(result.ok,result.error);
  return result.draft;
}

test('campaign defaults and isolated packing overrides stay separate',()=>{
  const run=openedCampaign('cat'), find=field(run).pendingFinds[0];
  assert.equal(goldChestPackingMode(run,find),'drag');
  assert.equal(goldChestPackingMode(run,find,{nodeId,classicPacking:true}),'drag');
  assert.equal(goldChestPackingMode(run,find,{nodeId,isolated:true,classicPacking:true}),'classic');
  assert.equal(goldChestPackingMode(run,find,{nodeId,isolated:true,assignGold:true}),'assign');
  assert.equal(goldChestPackingMode(run,find,{nodeId:'other',isolated:true,classicPacking:true}),'drag');
  assert.equal(goldChestPackingMode(run,{...find,chestTier:'Silver'}),null);
  assert.equal(goldChestPackingMode(run,{...find,chestTier:undefined}),null);
  const old=reload(run);
  delete field(old).pendingFinds[0].keySpent;
  assert.equal(goldChestPackingMode(old,field(old).pendingFinds[0]),'classic');
  assert.equal(decideFieldFind(old,{findId:find.id,mode:'leave'}).ok,true);
  assert.equal(chestFieldRecordStyle({opened:true,tier:'Gold'}),'ink');
  assert.equal(chestFieldRecordStyle({opened:true,tier:'Gold',previewStyle:'classic'}),'classic');
  assert.equal(chestFieldRecordStyle({opened:false,tier:'Gold'}),'classic');
});

for(const kind of ['cat','herb']) {
  test(kind+': a reloaded campaign Gold Chest splits its real three-slot haul and files once',()=>{
    const open=openedCampaign(kind), find=field(open).pendingFinds[0];
    assert.equal(goldChestPackingMode(open,find),'drag');
    assert.deepEqual(find.items,supplyBundle);
    assert.equal(find.equipment,undefined);
    assert.equal(routeCases[kind].file(open).ok,false);
    const model=goldDragModel(field(open),find);
    const ids=Object.keys(model.initial.packs);
    assert.ok(ids.length>=3);
    for(const id of ids)assert.equal(model.initial.packs[id].filter(x=>x===null).length,1);
    const untouched=reload(open);
    let draft=model.initial;
    for(const [i,unit] of model.loot.entries())draft=move(model,draft,unit,{kind:'pack',actor:ids[i]});
    assert.deepEqual(goldDragSummary(model,draft),{collected:3,left:0,changed:true});
    assert.deepEqual(open,untouched);
    const packed=reload(must(commitGoldDragBoard(open,find.id,draft)));
    const result=field(packed), receipt=result.lastFindDecision;
    assert.equal(result.pendingFinds.length,0);
    assert.equal(keyCount(packed,'Gold'),0);
    assert.deepEqual(receipt.items,supplyBundle);
    assert.deepEqual(receipt.leftItems,{});
    assert.deepEqual(receipt.discarded,{});
    assert.equal(chestFieldRecordModel(receipt).cards.length,3);
    for(const [i,unit] of model.loot.entries()) {
      const actor=ids[i], token=model.units[unit].token;
      assert.equal(carriedCount(carriedFindPack(result,actor)),carrierLimit(actor));
      assert.equal(result.packSlotOrder[actor].at(-1),token);
    }
    assert.equal(commitGoldDragBoard(packed,find.id,draft).ok,false);
    const filed=fileFromRoute(packed,kind);
    const baseline=filedWithoutLoot(open,kind,find.id);
    assert.equal(routeCases[kind].file(filed).ok,false);
    assert.equal(filed.lastMissionReport.loot.filter(entry=>entry.id===find.id).length,1);
    for(const [id,qty] of Object.entries(supplyBundle))assert.equal(filed.fieldInventory.items[id]||0,(baseline.fieldInventory.items[id]||0)+qty);
  });
}

test('campaign partial packing records handoffs and left-behind items without crediting them',()=>{
  const open=openedCampaign('herb'),find=field(open).pendingFinds[0];
  const model=goldDragModel(field(open),find),[from,to,receiver]=Object.keys(model.initial.packs);
  const firstAid=model.initial.packs[from].find(id=>model.units[id]?.token==='first-aid-kit');
  const ration=model.initial.packs[from].find(id=>model.units[id]?.token==='chakra-ration');
  let draft=move(model,model.initial,firstAid,{kind:'pack',actor:to});
  draft=move(model,draft,ration,{kind:'pack',actor:from,index:0});
  const medicine=model.loot.find(id=>model.units[id].token==='field-medicine');
  draft=move(model,draft,medicine,{kind:'pack',actor:receiver});
  const packed=must(commitGoldDragBoard(open,find.id,draft)), receipt=field(packed).lastFindDecision;
  assert.deepEqual(receipt.items,{'field-medicine':1});
  assert.deepEqual(receipt.leftItems,{'concentrated-ration':1,'smoke-bomb':1});
  const report=chestFieldRecordModel(receipt);
  assert.equal(report.packed,1);
  assert.equal(report.leftCount,2);
  assert.deepEqual(report.handoffs,[{token:'first-aid-kit',from:model.people[from].name,to:model.people[to].name}]);
  assert.equal(field(reload(packed)).packSlotOrder[from][0],'chakra-ration');
  const filed=fileFromRoute(packed,'herb');
  const baseline=filedWithoutLoot(open,'herb',find.id);
  assert.equal(filed.fieldInventory.items['field-medicine']||0,(baseline.fieldInventory.items['field-medicine']||0)+1);
  for(const token of ['concentrated-ration','smoke-bomb'])assert.equal(filed.fieldInventory.items[token]||0,baseline.fieldInventory.items[token]||0);
});

test('the campaign comparison naturally rolls supplies on saved routes and a signature on new routes',()=>{
  for(const kind of ['cat','herb']){
    const id='wayside-campaign-21671',context={rank:'D',kind};
    const stop={id:'4:1',event:'chest'}, key={id:'3:1',event:'key'};
    const chest=createTreasure(id,stop,SILVER_REBALANCE_ROUTE_VERSION,context);
    assert.equal(createTreasure(id,key,GOLD_SIGNATURE_ROUTE_VERSION,context).tier,'Gold');
    assert.equal(chest.tier,'Gold');
    assert.deepEqual(chest.contents.items,supplyBundle);
    assert.equal(chest.contents.equipment,undefined);
    const next=createTreasure(id,stop,GOLD_SIGNATURE_ROUTE_VERSION,context);
    assert.equal(next.tier,'Gold');
    assert.deepEqual(next.contents.items,{'concentrated-ration':1,'smoke-bomb':1});
    assert.deepEqual(next.contents.equipment,{[goldSignatureFor(kind)]:1});
  }
});

for(const kind of ['cat','herb']) {
  test(kind+': deployment pins Gold odds and a reloaded signature can be filed exactly once',()=>{
    const seed=kind==='herb'?'gold-signature-rollout-14897':routeCases.cat.seed;
    const fresh=deployedCampaign(kind,seed), sig=goldSignatureFor(kind), token='gear:'+sig;
    const freshField=field(fresh);
    assert.equal(freshField.routeMap.version,GOLD_SIGNATURE_ROUTE_VERSION);
    assert.equal(fresh.missions.activeMission.rank,'D');
    assert.equal(freshField.treasures?.[nodeId],undefined);
    const stop=freshField.routeMap.nodes.find(n=>n.id===nodeId);
    assert.equal(stop.event,'chest');

    const legacy=reload(fresh);
    field(legacy).routeMap.version=SILVER_REBALANCE_ROUTE_VERSION;
    const existing=must(routeCases[kind].deploy(reload(legacy),{branching:true}));
    assert.equal(field(existing).routeMap.version,SILVER_REBALANCE_ROUTE_VERSION);
    const oldEntered=must(enterRouteNode(existing,nodeId)), oldChest=field(oldEntered).treasures[nodeId];
    assert.deepEqual(oldChest.contents.items,supplyBundle);
    assert.equal(oldChest.contents.equipment,undefined);
    assert.deepEqual(chestLootPreview(oldEntered,stop).map(row=>row.percent),[75,75,10]);
    const oldOpened=must(resolveRouteNode(reload(oldEntered),{mode:'open-chest',actorId:leader},nodeId));
    assert.deepEqual(field(reload(oldOpened)).pendingFinds[0].items,supplyBundle);
    assert.equal(field(reload(oldOpened)).pendingFinds[0].equipment,undefined);

    const entered=must(enterRouteNode(reload(fresh),nodeId));
    const chest=field(entered).treasures[nodeId];
    assert.deepEqual(chest.contents.equipment,{[sig]:1});
    assert.equal(Object.values(chest.contents.items).reduce((a,b)=>a+b,0),2);
    assert.deepEqual(chestLootOdds('Gold',GOLD_SIGNATURE_ROUTE_VERSION,{rank:'D',kind}),goldStudyOdds(kind,'c'));
    const previews=chestLootPreview(entered,stop);
    assert.deepEqual(previews.map(row=>row.percent),[68,68,20,9,5,5]);
    assert.deepEqual(previews.find(row=>row.percent===20),{label:'???',percent:20,itemId:null,art:null});
    assert.equal(keyCount(entered,'Gold'),1);
    const opened=reload(must(resolveRouteNode(reload(entered),{mode:'open-chest',actorId:leader},nodeId)));
    const find=field(opened).pendingFinds[0], model=goldDragModel(field(opened),find);
    assert.equal(keyCount(opened,'Gold'),0);
    assert.deepEqual(find.equipment,{[sig]:1});
    const unit=model.loot.find(id=>model.units[id].token===token);
    const actor=Object.keys(model.initial.packs)[0];
    const draft=move(model,model.initial,unit,{kind:'pack',actor});
    const packed=reload(must(commitGoldDragBoard(opened,find.id,draft)));
    const receipt=field(packed).lastFindDecision;
    assert.deepEqual(receipt.equipment,{[sig]:1});
    assert.equal(chestFieldRecordModel(receipt).leftCount,2);
    assert.deepEqual(packed.chestLootDiscoveries,[token]);
    assert.equal(packed.armoryStock[sig],opened.armoryStock[sig]);
    const filed=fileFromRoute(packed,kind), declined=filedWithoutLoot(opened,kind,find.id);
    assert.equal(filed.armoryStock[sig],(declined.armoryStock[sig]||0)+1);
    assert.deepEqual(filed.lastMissionReport.returnedEquipment,{[sig]:1});
    assert.equal(routeCases[kind].file(filed).ok,false);
    assert.equal((declined.chestLootDiscoveries||[]).includes(token),false);
  });
}

test('Gold campaign sampling replaces just one unit and leaves tier, key and other ranks unchanged',()=>{
  const current=GOLD_SIGNATURE_ROUTE_VERSION, prev=SILVER_REBALANCE_ROUTE_VERSION;
  const node={id:'4:1',event:'chest'}, key={id:'3:1',event:'key'}, d={rank:'D',kind:'cat'};
  for(let i=0;i<2000;i++){
    const seed='rollout-nongold-'+i;
    assert.deepEqual(createTreasure(seed,key,current,d),createTreasure(seed,key,prev,d));
    const earlier=createTreasure(seed,node,prev,d);
    if(earlier.tier!=='Gold')assert.deepEqual(createTreasure(seed,node,current,d),earlier);
    for(const context of [{...d,rank:'C'},{...d,kind:'patrol'},undefined]) {
      assert.deepEqual(createTreasure(seed,node,current,context),createTreasure(seed,node,prev,context));
    }
  }
  for(const tier of ['Bronze','Silver'])assert.deepEqual(chestLootOdds(tier,current,d),chestLootOdds(tier,prev,d));
  const totals={};
  const base={'field-medicine':2};
  for(let i=0;i<16000;i++) {
    const reward=campaignGoldReward(base,'distribution-'+i,node.id,'cat');
    const gear=Object.keys(reward.equipment||{})[0];
    const result=gear||'supplies';
    totals[result]=(totals[result]||0)+1;
    assert.equal(reward.items['field-medicine'],gear?1:2);
    assert.equal(gear?reward.equipment[gear]:0,gear?1:0);
  }
  for(const [outcome,expected] of Object.entries({supplies:.7,'calico-scout-hood':.2,'trail-canteen':.05,'weatherproof-cloak':.05})) {
    assert.ok(Math.abs(totals[outcome]/16000-expected)<.015,outcome+': '+totals[outcome]);
  }
  assert.deepEqual(base,{'field-medicine':2});
});
