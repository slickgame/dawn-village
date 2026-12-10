import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat,fileCat} from '../src/catMission.js';
import {acceptHerb,deployHerb,fileHerb} from '../src/herbMission.js';
import {beginPacking,changePacking,packedTotals} from '../src/missionPacking.js';
import {createMissionRoute,enterRouteNode,resolveRouteNode,dismissRouteOutcome,withdrawRoute,routeStatus} from '../src/missionRoute.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {createTreasure,KEY_TIERS,keyCount} from '../src/fieldTreasure.js';
import {decideFieldFind,carriedCount,carrierLimit} from '../src/carriedSupplies.js';
function fresh(herb=false,full=false,packed=true,routePools=true){const seed='treasure-tests';let r=ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad(seed)}));r.fieldInventory={items:{'smoke-bomb':40},keys:{Bronze:2,Silver:2,Gold:2}};r=(herb?acceptHerb:acceptCat)(r).run;if(packed)r=beginPacking(r);if(full)for(const id of ['player-jonin',...r.squad.map(s=>s.id)])for(let n=0;n<carrierLimit(id);n++)r=changePacking(r,id,'smoke-bomb',1).run;return (herb?deployHerb:deployCat)(r,{branching:true,routePools}).run;}
function at(r,event,tier){const state=routeFieldState(r),node=state.routeMap.nodes.find(n=>routeStatus(state.routeMap,n)==='Reachable');node.event=event;if(tier){for(let i=0;i<500;i++){const value=createTreasure('tier-fixture'+i,node);if(value.tier===tier){state.treasures={[node.id]:value};break;}}}return enterRouteNode(r,node.id).run;}
const act=(r,mode,actorId='player-jonin')=>resolveRouteNode(r,{mode,actorId},routeFieldState(r).routeMap.active);
const reload=r=>JSON.parse(JSON.stringify(r));
function collect(r,mode='collect',discard={}){return decideFieldFind(r,{findId:routeFieldState(r).pendingFinds[0].id,mode,actorId:'player-jonin',discard});}
test('new packed routes discover keys/chests without changing old routes or 12-stage structure',()=>{
 let keys=0,chests=0;for(let i=0;i<80;i++){const r=createMissionRoute('treasure'+i,'cat',{treasure:true});assert.deepEqual(r,createMissionRoute('treasure'+i,'cat',{treasure:true}));assert.equal(r.nodes.length,32);assert.equal(r.nodes.filter(n=>n.stage===6).length,1);assert.equal(r.nodes.filter(n=>n.stage===12).length,1);keys+=r.nodes.filter(n=>n.event==='key').length;chests+=r.nodes.filter(n=>n.event==='chest').length;assert.ok(createMissionRoute('treasure'+i).nodes.every(n=>!['key','chest'].includes(n.event)));}assert.ok(keys&&chests);assert.equal(routeFieldState(fresh()).routeMap.version,45);assert.equal(routeFieldState(fresh(false,false,false)).routeMap.version,33);
});
test('keys save once, name the real finder, survive withdrawal/filing and remain on the next mission',()=>{
 for(const herb of [false,true]){let r=at(fresh(herb),'key'),s=routeFieldState(r),node=s.routeMap.active,t=s.treasures[node],before=keyCount(r,t.tier),original=JSON.stringify(r),result=act(r,'take-key',r.squad[0].id);assert.ok(result.ok);assert.equal(JSON.stringify(r),original);r=reload(result.run);assert.equal(keyCount(r,t.tier),before+1);assert.equal(routeFieldState(r).routeMap.outcome.finder.id,r.squad[0].id);assert.equal(resolveRouteNode(r,{mode:'take-key',actorId:r.squad[0].id},node).ok,false);r=(herb?fileHerb:fileCat)(withdrawRoute(r).run).run;assert.equal(keyCount(r,t.tier),before+1);assert.equal((herb?fileHerb:fileCat)(r).ok,false);r=beginPacking(acceptCat(r).run);r=deployCat(r,{branching:true}).run;assert.equal(keyCount(r,t.tier),before+1);}
});
test('all three tiers consume exactly one matching key and preserve contents through reload',()=>{
 for(const tier of KEY_TIERS){let r=at(fresh(),'chest',tier),s=routeFieldState(r),node=s.routeMap.active,t=structuredClone(s.treasures[node]),before=JSON.stringify(r);const opened=act(reload(r),'open-chest');assert.ok(opened.ok);assert.equal(JSON.stringify(r),before);r=reload(opened.run);s=routeFieldState(r);assert.equal(keyCount(r,tier),1);for(const other of KEY_TIERS.filter(x=>x!==tier))assert.equal(keyCount(r,other),2);assert.deepEqual(s.pendingFinds[0].items,t.contents.items);assert.equal(s.treasures[node].status,'opened');assert.equal(s.treasures[node].keySpent,true);assert.equal(resolveRouteNode(r,{mode:'open-chest',actorId:'player-jonin'},node).ok,false);assert.equal(s.inventory[Object.keys(t.contents.items)[0]]||0,0);r=collect(r).run;assert.equal(routeFieldState(r).treasures[node].status,'collected');assert.equal(keyCount(r,tier),1);}
});
test('receipts retain the actual key balance after spending, skipping and reloading',()=>{
  for(const herb of [false,true]){
    const run=at(fresh(herb),'chest','Silver');
    run.fieldInventory.keys.Silver=4;
    const skipped=act(run,'skip');
    assert.ok(skipped.ok);
    const skipReceipt=routeFieldState(reload(skipped.run)).routeMap.outcome;
    assert.deepEqual([skipReceipt.keyBefore,skipReceipt.keyAfter],[4,4]);

    const opened=act(run,'open-chest',run.squad[0].id);
    assert.ok(opened.ok);
    for(const mode of ['collect','leave']){
      const decided=collect(reload(opened.run),mode);
      assert.ok(decided.ok);
      const receipt=routeFieldState(reload(decided.run)).routeMap.outcome;
      assert.deepEqual([receipt.keyBefore,receipt.keyAfter],[4,3]);
      assert.equal(receipt.finder.id,run.squad[0].id);
      assert.equal(receipt.drop.carrier?.id,mode==='collect'?'player-jonin':undefined);
    }
  }
});
test('missing or higher-tier keys never substitute; leaving unopened changes no inventory',()=>{
 let r=at(fresh(),'chest','Bronze');r.fieldInventory.keys={Silver:4,Gold:4};const before=JSON.stringify(r);assert.equal(act(r,'open-chest').ok,false);assert.equal(JSON.stringify(r),before);const left=act(r,'skip');assert.ok(left.ok);assert.deepEqual(left.run.fieldInventory,r.fieldInventory);assert.deepEqual(routeFieldState(left.run).inventory,routeFieldState(r).inventory);assert.equal(routeFieldState(left.run).pendingFinds,undefined);
});
test('full-pack opening waits; explicit swap removes only selected supplies and cannot replay',()=>{
 let r=at(fresh(false,true),'chest','Gold');r=act(r,'open-chest').run;const s=routeFieldState(r),n=carriedCount(s.pendingFinds[0].items),id=s.pendingFinds[0].id;assert.equal(collect(r).ok,false);assert.equal(withdrawRoute(r).ok,false);assert.equal(dismissRouteOutcome(r).ok,false);const result=collect(reload(r),'collect',{'smoke-bomb':n});assert.ok(result.ok);r=result.run;assert.equal(routeFieldState(r).inventory['smoke-bomb'],26-n);assert.equal(keyCount(r,'Gold'),1);for(const [id,value]of Object.entries(routeFieldState(r).inventory))assert.equal(value,packedTotals(routeFieldState(r).carriedPacks)[id]||0);assert.equal(decideFieldFind(r,{findId:id,mode:'collect',actorId:'player-jonin'}).ok,false);
});
test('leaving opened contents never refunds the key or removes carried items; loss preserves unspent keys',()=>{
 for(const herb of [false,true]){let r=at(fresh(herb,true),'chest','Silver');r=act(r,'open-chest').run;const before=structuredClone(routeFieldState(r).inventory);r=collect(r,'leave').run;assert.deepEqual(routeFieldState(r).inventory,before);assert.equal(routeFieldState(r).loot.at(-1).status,'left');assert.equal(keyCount(r,'Silver'),1);routeFieldState(r).stage='return';routeFieldState(r).actors.forEach(a=>a.hp=0);r=(herb?fileHerb:fileCat)(r).run;assert.equal(keyCount(r,'Silver'),1);assert.equal(keyCount(r,'Gold'),2);assert.equal(r.fieldInventory.items['smoke-bomb'],40);}
});
test('invalid, stale and unconscious opener/finder actions do not spend keys or grant rewards',()=>{
 for(const event of ['key','chest']){const r=at(fresh(),event),before=JSON.stringify(r);assert.equal(act(r,'invented').ok,false);assert.equal(act(r,event==='key'?'take-key':'open-chest','missing').ok,false);assert.equal(JSON.stringify(r),before);const ko=reload(r);routeFieldState(ko).actors[0].hp=0;assert.equal(act(ko,event==='key'?'take-key':'open-chest',routeFieldState(ko).actors[0].id).ok,false);const left=act(r,'skip').run;assert.equal(resolveRouteNode(left,{mode:'open-chest',actorId:'player-jonin'},'1:0').ok,false);}
});
test('legacy deployment retains inventory and safely adapts unsupported treasure nodes',()=>{
 const r=at(fresh(false,false,false,false),'chest');assert.equal(routeFieldState(r).routeMap.nodes[0].event,'rest');assert.equal(routeFieldState(r).treasures,undefined);assert.deepEqual(r.fieldInventory.keys,{Bronze:2,Silver:2,Gold:2});
});
