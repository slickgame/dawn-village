import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat,fileCat} from '../src/catMission.js';
import {acceptHerb,deployHerb,fileHerb,applyHerbCombatResult} from '../src/herbMission.js';
import {beginPacking,changePacking,packedTotals} from '../src/missionPacking.js';
import {carrierLimit,carriedCount,decideFieldFind,reconcileCarriedSupplies} from '../src/carriedSupplies.js';
import {grantFieldDrop,rollDrop} from '../src/missionRewards.js';
import {enterRouteNode,resolveRouteNode,dismissRouteOutcome,withdrawRoute} from '../src/missionRoute.js';
import {routeFieldState} from '../src/routeFieldState.js';
function fresh(herb=false,full=false){let r=ensureMissionState(ensureIntegratedRun({seed:'carried-review',day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad('carried-review')}));r.fieldInventory={items:{'smoke-bomb':40}};r=beginPacking((herb?acceptHerb:acceptCat)(r).run);if(full)for(const id of ['player-jonin',...r.squad.map(s=>s.id)])for(let i=0;i<carrierLimit(id);i++){const x=changePacking(r,id,'smoke-bomb',1);assert.ok(x.ok);r=x.run;}return (herb?deployHerb:deployCat)(r,{branching:true}).run;}
function offer(r){const m=r.missions.activeMission,s=routeFieldState(r),key=m.herb?'herb':'cat';let id;for(let i=0;i<100;i++){id='test:'+i;if(rollDrop(m.id,id,'field').rarity!=='None')break;}m[key]=grantFieldDrop(s,m.id,id);return r;}
function decide(r,mode='collect',actorId='player-jonin',discard={}){return decideFieldFind(r,{findId:routeFieldState(r).pendingFinds[0].id,mode,actorId,discard});}
function ledger(s){const totals=packedTotals(s.carriedPacks);for(const id of new Set([...Object.keys(s.inventory),...Object.keys(totals)]))assert.equal(s.inventory[id]||0,totals[id]||0,id);for(const [id,p]of Object.entries(s.carriedPacks))assert.ok(carriedCount(p)<=carrierLimit(id));}
test('packed finds wait for a real carrier, save a fixed offer and collect exactly once',()=>{
 for(const herb of [false,true]){const r=offer(fresh(herb)),s=routeFieldState(r),before=JSON.stringify(r),find=s.pendingFinds[0];assert.ok(Object.values(s.inventory).every(n=>n===0));assert.equal(s.loot[0].status,'pending');assert.deepEqual(grantFieldDrop(s,r.missions.activeMission.id,find.id.slice(r.missions.activeMission.id.length+1)),s);const result=decide(JSON.parse(before));assert.ok(result.ok);assert.equal(JSON.stringify(r),before);const after=routeFieldState(result.run);assert.equal(after.pendingFinds.length,0);assert.deepEqual(after.loot[0].items,find.items);assert.equal(after.loot[0].carrier.id,'player-jonin');ledger(after);assert.equal(decideFieldFind(result.run,{findId:find.id,mode:'collect',actorId:'player-jonin'}).ok,false);}
});
test('full packs block collection; explicit swaps atomically remove only the named carrier items',()=>{
 let r=offer(fresh(false,true)),s=routeFieldState(r),find=s.pendingFinds[0],needed=carriedCount(find.items),id=r.squad[0].id;assert.equal(decide(r,'collect',id).ok,false);const other=structuredClone(s.carriedPacks['player-jonin']),reserve=structuredClone(s.villageReserve);const result=decide(r,'collect',id,{'smoke-bomb':needed});assert.ok(result.ok);s=routeFieldState(result.run);assert.deepEqual(s.carriedPacks['player-jonin'],other);assert.deepEqual(s.villageReserve,reserve);assert.deepEqual(s.loot[0].discarded,{'smoke-bomb':needed});ledger(s);
});
test('invalid, stale, unconscious and overdrawn decisions leave every item unchanged',()=>{
 const r=offer(fresh(false,true)),find=routeFieldState(r).pendingFinds[0],before=JSON.stringify(r);for(const c of [{findId:'stale',mode:'collect',actorId:'player-jonin'},{findId:find.id,mode:'steal'},{findId:find.id,mode:'collect',actorId:'missing'},{findId:find.id,mode:'collect',actorId:'player-jonin',discard:{'smoke-bomb':99}},{findId:find.id,mode:'collect',actorId:'player-jonin',discard:{'smoke-bomb':-1}},{findId:find.id,mode:'collect',actorId:'player-jonin',discard:{'smoke-bomb':1.5}}])assert.equal(decideFieldFind(r,c).ok,false);assert.equal(JSON.stringify(r),before);const ko=structuredClone(r);routeFieldState(ko).actors[0].hp=0;assert.equal(decide(ko,'collect',routeFieldState(ko).actors[0].id).ok,false);
});
test('leaving a find preserves carried inventory and reserves and records no acquired items',()=>{
 const r=offer(fresh(true,true)),old=routeFieldState(r),result=decide(r,'leave'),s=routeFieldState(result.run);assert.deepEqual(s.inventory,old.inventory);assert.deepEqual(s.villageReserve,old.villageReserve);assert.deepEqual(s.loot[0].items,{});assert.equal(s.loot[0].status,'left');assert.equal(s.pendingFinds.length,0);ledger(s);
});
test('pending decisions block route progression, withdrawal and report filing; collected gains survive return',()=>{
 for(const herb of [false,true]){let r=offer(fresh(herb));assert.equal(enterRouteNode(r,'1:0').ok,false);assert.equal(resolveRouteNode(r,{mode:'skip'},'1:0').ok,false);assert.equal(dismissRouteOutcome(r).ok,false);assert.equal(withdrawRoute(r).ok,false);const premature=structuredClone(r);routeFieldState(premature).stage='return';assert.equal((herb?fileHerb:fileCat)(premature).ok,false);r=decide(r).run;const s=routeFieldState(r),expected={...s.villageReserve};for(const[id,n]of Object.entries(s.inventory))expected[id]=(expected[id]||0)+n;r=(herb?fileHerb:fileCat)(withdrawRoute(r).run).run;assert.deepEqual(r.fieldInventory.items,expected);}
});
test('combat consumption reconciles carrier counts, preserves KO belongings, and never refills spent units',()=>{
 let r=fresh(true,true),m=r.missions.activeMission,s=m.herb;s.stage='combat';m.encounterState={spec:{id:'carrier-fight'}};const remaining={...s.inventory,'smoke-bomb':s.inventory['smoke-bomb']-3};r=applyHerbCombatResult(r,{missionId:m.id,missionEncounterId:'carrier-fight',winner:'enemy',endingState:{allies:s.actors.map(a=>({...a,hp:0})),inventory:remaining}});s=routeFieldState(r);ledger(s);assert.equal(packedTotals(s.carriedPacks)['smoke-bomb'],23);const reconciled=reconcileCarriedSupplies(s);assert.deepEqual(reconciled,s);r=fileHerb(r).run;assert.equal(r.fieldInventory.items['smoke-bomb'],37);
});
test('pre-ledger saves keep existing automatic shared finds',()=>{
 const r=fresh(),s=routeFieldState(r);delete s.carriedPacks;offer(r);assert.equal(routeFieldState(r).pendingFinds,undefined);assert.ok(Object.values(routeFieldState(r).inventory).some(n=>n>0));
});

test('cat victory reconciles spent units before offering one saved reward and blocks pacification until collection',async()=>{
 const {applyCatCombatResult,finishCatPacification}=await import('../src/catEscalation.js');let r=fresh(false,true),m=r.missions.activeMission,s=m.cat;s.stage='combat';m.encounterState={spec:{id:'carrier-cat-fight'}};const report={missionId:m.id,missionEncounterId:'carrier-cat-fight',id:'report-carrier-cat',winner:'ally',endingState:{allies:s.actors,inventory:{...s.inventory,'smoke-bomb':s.inventory['smoke-bomb']-2}}};r=applyCatCombatResult(r,report);s=routeFieldState(r);ledger(s);assert.equal(s.inventory['smoke-bomb'],24);assert.deepEqual(applyCatCombatResult(r,report),r);if(s.pendingFinds?.length){assert.equal(finishCatPacification(r).ok,false);r=decide(r,'leave').run;}assert.equal(finishCatPacification(r).ok,true);
});
