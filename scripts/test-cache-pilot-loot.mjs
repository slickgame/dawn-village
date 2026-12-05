import assert from 'node:assert/strict';
import {test} from 'node:test';
import {CHEST_PILOT_ROUTE_VERSION,SILVER_REBALANCE_ROUTE_VERSION,cacheLootPlan} from '../src/cachePilotLoot.js';
import {GOLD_SIGNATURE_ROUTE_VERSION} from '../src/goldChestLoot.js';
import {findPackItems} from '../src/cacheEquipment.js';
import {chestLootOdds,chestLootPreview} from '../src/chestLootPreview.js';
import {decideFieldFind} from '../src/carriedSupplies.js';
import {CHEST_POOLS,createTreasure,resolveTreasure} from '../src/fieldTreasure.js';
import {CHEST_TABLES,TREASURE_TIER_WEIGHTS,weightedChoice,weightedKey} from '../src/dRankBalance.js';
import {equipmentById} from '../src/equipment.js';
import {FIELD_ITEM_LIBRARY} from '../src/fieldInventory.js';
import {rngFromSeed} from '../src/generator.js';
import {createMissionRoute,enterRouteNode} from '../src/missionRoute.js';
import {routeFieldState} from '../src/routeFieldState.js';

const version = CHEST_PILOT_ROUTE_VERSION;
const cat = {kind:'cat',rank:'D'}, herb = {kind:'herb',rank:'D'};
const chestNode = {id:'4:1',event:'chest'};
const opener = {id:'player-jonin',name:'Ren',hp:90};
const odds = (tier,v,context) => Object.fromEntries(chestLootOdds(tier,v,context).map(({itemId,percent})=>[itemId,percent]));
const slotCount = contents => Object.values(findPackItems(contents)).reduce((sum,count)=>sum+count,0);

test('Bronze preview counts the replacement and remaining supplies in exact marginal odds', () => {
  const commonOdds = {
    'first-aid-kit':23.925,'chakra-ration':23.925,'explosive-tag':7.975,
    'gear:scout-hood':3,'gear:hand-wraps':3,'gear:dawn-cord':3,
    'gear:weatherproof-cloak':0.5,'gear:trail-canteen':0.5,
  };
  assert.deepEqual(odds('Bronze',version,cat),{...commonOdds,
    'smoke-bomb':25.95,'stabilizing-salve':7.975,'gear:calico-scout-hood':0.25,
  });
  assert.deepEqual(odds('Bronze',version,herb),{...commonOdds,
    'smoke-bomb':15.95,'stabilizing-salve':17.975,'gear:silverleaf-hand-wraps':0.25,
  });
  for (const context of [cat,herb]) {
    const plan = cacheLootPlan('Bronze',version,context);
    assert.equal(plan.rows.reduce((sum,r)=>sum+r.weight,0),10000);
    assert.equal(plan.replace,true);
  }
});

test('Silver has exactly the existing 25% boots roll and one possible bonus', () => {
  const commonOdds = {...odds('Silver',46),
    'gear:field-staff':7.5,'gear:scout-cloak':7.5,'gear:weatherproof-cloak':1.5,'gear:trail-canteen':1.5,
  };
  assert.deepEqual(odds('Silver',version,cat),{...commonOdds,'gear:calico-scout-hood':1});
  assert.deepEqual(odds('Silver',version,herb),{...commonOdds,'gear:silverleaf-hand-wraps':1});
  for (const context of [cat,herb]) {
    const plan = cacheLootPlan('Silver',version,context);
    assert.equal(plan.replace,false);
    assert.equal(plan.rows.reduce((sum,r)=>sum+r.weight,0),10000);
    assert.equal(plan.rows.find(r=>!r.gearId).weight,5600);
    assert.deepEqual(plan.rows[0],{weight:2500,gearId:'trail-boots'});
  }
});

function oldTreasure(missionId,node,routeVersion) {
  // Reference the exact pre-pilot sampler rather than the new preview plan.
  const rng = rngFromSeed(`${missionId}:treasure-v42:${node.id}`), roll = rng();
  const tier = routeVersion>=45 ? weightedKey(TREASURE_TIER_WEIGHTS,roll) : roll<.7?'Bronze':roll<.95?'Silver':'Gold';
  const pool = CHEST_POOLS[tier];
  const item = pool.items[Math.floor(rng()*pool.items.length)];
  const items = routeVersion>=45 ? weightedChoice(CHEST_TABLES[tier],rng()).items : {[item]:tier==='Gold'?3:1};
  const gear = node.event==='chest' && tier==='Silver' && routeVersion>=46
    && rngFromSeed(`${missionId}:cache-equipment-v46:${node.id}`)()<.25;
  const labels = Object.entries(items).map(([id,n])=>`${FIELD_ITEM_LIBRARY[id].label} ×${n}`);
  if (gear) labels.push('Trail Boots ×1');
  return {id:`${missionId}:treasure:${node.id}`,nodeId:node.id,kind:node.event,tier,status:'unopened',
    ...(node.event==='chest'?{contents:{id:`${missionId}:chest:${node.id}`,channel:'chest',rarity:pool.rarity,items:{...items},
      ...(gear?{equipment:{'trail-boots':1}}:{}),label:labels.join(' · '),chestTier:tier,chestNodeId:node.id}}:{})};
}

test('the pilot preserves historical routes, key tiers, Gold, and exact Silver base and boots per seed', () => {
  const keyNode = {...chestNode,event:'key'};
  for (let i=0;i<2_500;i++) {
    const missionId = 'cache-pilot-test-' + i;
    for (const v of [42,45,46]) assert.deepEqual(createTreasure(missionId,chestNode,v,cat),oldTreasure(missionId,chestNode,v));
    const prior = oldTreasure(missionId,chestNode,46);
    assert.deepEqual(createTreasure(missionId,keyNode,version,cat),oldTreasure(missionId,keyNode,46));
    assert.deepEqual(createTreasure(missionId,chestNode,version,{kind:'cat',rank:'C'}),prior);
    assert.deepEqual(createTreasure(missionId,chestNode,version),prior);
    for (const context of [cat,herb]) {
      const current = createTreasure(missionId,chestNode,version,context);
      assert.equal(current.tier,prior.tier);
      assert.ok(Object.keys(current.contents.equipment||{}).length<=1);
      assert.ok(slotCount(current.contents)>0);
      if (current.tier==='Gold') assert.deepEqual(current,prior);
      else if (current.tier==='Bronze') {
        assert.equal(slotCount(current.contents),1);
        if (current.contents.equipment) assert.deepEqual(current.contents.items,{});
      } else {
        assert.deepEqual(current.contents.items,prior.contents.items);
        assert.equal(current.contents.equipment?.['trail-boots'],prior.contents.equipment?.['trail-boots']);
        assert.ok(slotCount(current.contents)<=3);
      }
    }
  }
  for (const context of [cat,herb]) assert.deepEqual(odds('Gold',version,context),odds('Gold',46));
});

function activeRoute(context,routeVersion = version) {
  return {fieldInventory:{keys:{Bronze:1,Silver:1}},missions:{activeMission:{
    id:'wayside-pilot-700', rank:context.rank,
    [context.kind]:{
      routeMap:{version:routeVersion,kind:context.kind,visited:[],active:null,outcome:null,
        nodes:[{...chestNode,stage:1,lane:0,next:[]}]},
      inventory:{'first-aid-kit':7},carriedPacks:{[opener.id]:{'first-aid-kit':7}},actors:[opener],
      loot:[],log:[],
    }
  }}};
}

for (const [context,signature] of [[cat,'calico-scout-hood'],[herb,'silverleaf-hand-wraps']]) {
  test(`${context.kind}: entry and opening can pack the Bronze signature with just one free slot`, () => {
    assert.equal(equipmentById(signature)?.id,signature);
    const run = activeRoute(context);
    const result = enterRouteNode(run,chestNode.id);
    assert.ok(result.ok,result.reason);
    const entered = result.run;
    const found = routeFieldState(entered).treasures[chestNode.id];
    assert.equal(found.tier,'Bronze');
    assert.deepEqual(found.contents.items,{});
    assert.deepEqual(found.contents.equipment,{[signature]:1});
    const preview = chestLootPreview(entered,chestNode);
    assert.equal(preview.length,11);
    assert.ok(preview.every(row=>row.label==='???' && row.itemId===null && row.art===null));
    assert.equal(preview.at(-1).percent,0.25);
    const opened = resolveTreasure(entered,{mode:'open-chest',actorId:opener.id},chestNode);
    assert.ok(opened.ok,opened.reason);
    const field = routeFieldState(opened.run), find = field.pendingFinds[0];
    const collect = decideFieldFind(opened.run,{findId:find.id,mode:'collect',actorId:opener.id});
    assert.ok(collect.ok,collect.reason);
    assert.deepEqual(routeFieldState(collect.run).carriedCacheGear[opener.id],{[signature]:1});
    assert.deepEqual(collect.run.chestLootDiscoveries,[`gear:${signature}`]);
    assert.equal(collect.run.fieldInventory.keys.Bronze,0);
    assert.equal(chestLootPreview(collect.run,chestNode).find(row=>row.itemId===`gear:${signature}`).percent,0.25);
  });
}

test('opening a saved chest keeps its original outcome, and deployments advance only the loot route version', () => {
  const run = activeRoute(cat,46);
  const field = routeFieldState(run);
  const old = oldTreasure(run.missions.activeMission.id,chestNode,46);
  field.treasures = {[chestNode.id]:old};
  const entered = enterRouteNode(JSON.parse(JSON.stringify(run)),chestNode.id);
  assert.ok(entered.ok,entered.reason);
  assert.deepEqual(routeFieldState(entered.run).treasures[chestNode.id],old);
  assert.deepEqual(chestLootPreview(entered.run,chestNode).map(r=>r.percent),[30,30,20,10,10]);
  assert.equal(createMissionRoute('sample','cat',{treasure:true,fundamentals:true}).version,GOLD_SIGNATURE_ROUTE_VERSION);
  assert.equal(createMissionRoute('sample','herb',{treasure:true,fundamentals:true}).version,GOLD_SIGNATURE_ROUTE_VERSION);
  assert.equal(createMissionRoute('sample','cat',{treasure:true}).version,42);
  assert.equal(createMissionRoute('sample').version,33);
});

test('only new D-rank Silver rolls use 20/10/10, while saved chests and version-47 routes keep their roll', () => {
  const legacy = CHEST_PILOT_ROUTE_VERSION, current = SILVER_REBALANCE_ROUTE_VERSION;
  const keyNode = {...chestNode,event:'key'};
  for (const context of [cat,herb]) {
    assert.deepEqual(odds('Silver',current,context), {...odds('Silver',legacy,context),
      'gear:trail-boots':20,'gear:field-staff':10,'gear:scout-cloak':10});
    assert.deepEqual(odds('Silver',current,{...context,rank:'C'}),odds('Silver',legacy,{...context,rank:'C'}));
    for (let i=0; i<2_000; i++) {
      const seed = 'silver-cutover-' + i;
      assert.deepEqual(createTreasure(seed,keyNode,current,context),createTreasure(seed,keyNode,legacy,context));
      const previous = createTreasure(seed,chestNode,legacy,context);
      const next = createTreasure(seed,chestNode,current,context);
      if (previous.tier !== 'Silver') assert.deepEqual(next,previous);
      else {
        assert.equal(next.tier,previous.tier);
        assert.deepEqual(next.contents.items,previous.contents.items);
        assert.ok(slotCount(next.contents)<=3);
      }
    }
    for (const version of [legacy,current]) {
      const run = activeRoute(context,version);
      const mission = run.missions.activeMission;
      mission.id = 'silver-study:54';
      const entered = enterRouteNode(JSON.parse(JSON.stringify(run)),chestNode.id);
      assert.ok(entered.ok,entered.reason);
      const state = routeFieldState(entered.run);
      const reward = version===legacy ? 'weatherproof-cloak' : 'scout-cloak';
      assert.deepEqual(state.treasures[chestNode.id].contents.equipment,{[reward]:1});
      assert.equal(chestLootPreview({...entered.run,chestLootDiscoveries:['gear:scout-cloak']},chestNode)
        .find(item=>item.itemId==='gear:scout-cloak').percent,version===legacy?7.5:10);
    }
    const reloaded = activeRoute(context,current);
    const savedChest = createTreasure('silver-study:54',chestNode,legacy,context);
    routeFieldState(reloaded).treasures = {[chestNode.id]:savedChest};
    reloaded.missions.activeMission.id = 'silver-study:54';
    const entered = enterRouteNode(JSON.parse(JSON.stringify(reloaded)),chestNode.id);
    assert.ok(entered.ok,entered.reason);
    assert.deepEqual(routeFieldState(entered.run).treasures[chestNode.id],savedChest);
  }
});
