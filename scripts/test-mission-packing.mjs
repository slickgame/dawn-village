import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat, deployCat, fileCat} from '../src/catMission.js';
import {acceptHerb, deployHerb, fileHerb, applyHerbCombatResult} from '../src/herbMission.js';
import {beginPacking, changePacking, clearPacking, packedTotals, packingActors, validatePacking} from '../src/missionPacking.js';
import {createCombatItemInventory} from '../src/fieldInventory.js';
import {withdrawRoute} from '../src/missionRoute.js';
const fresh = herb => (herb ? acceptHerb : acceptCat)(ensureMissionState(ensureIntegratedRun({seed:'packing-review',day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad('packing-review')}))).run;
const add = (r,id,item='first-aid-kit') => {const x=changePacking(r,id,item,1);assert.ok(x.ok,x.reason);return x.run;};

test('packs start empty, edits do not spend stock, reload persists and clear returns all selections',()=>{
 let r=fresh(false),original=JSON.stringify(r);r=beginPacking(r);assert.deepEqual(packedTotals(r.missions.activeMission.packing.packs),{});const id=packingActors(r)[1].id,stock=createCombatItemInventory(r);r=add(r,id);assert.deepEqual(createCombatItemInventory(r),stock);assert.equal(JSON.stringify(fresh(false)),original);
 const restored=ensureIntegratedRun(JSON.parse(JSON.stringify(r)));assert.equal(validatePacking(restored).ok,true);assert.equal(restored.missions.activeMission.packing.packs[id]['first-aid-kit'],1);r=clearPacking(restored);assert.deepEqual(packedTotals(r.missions.activeMission.packing.packs),{});assert.deepEqual(createCombatItemInventory(r),stock);
});
test('stock is shared across carriers, quantities cannot underflow and unavailable members cannot pack',()=>{
 let r=beginPacking(fresh(false)),ids=packingActors(r).map(a=>a.id);r=add(r,ids[0]);r=add(r,ids[1]);const before=JSON.stringify(r);assert.equal(changePacking(r,ids[2],'first-aid-kit',1).ok,false);assert.equal(changePacking(r,ids[2],'first-aid-kit',-1).ok,false);assert.equal(changePacking(r,'missing','smoke-bomb',1).ok,false);assert.equal(changePacking(r,ids[0],'invented',1).ok,false);assert.equal(changePacking(r,ids[0],'smoke-bomb',1.5).ok,false);assert.equal(JSON.stringify(r),before);
});
test('each consumable counts toward per-ninja limit; moving a unit frees room without duplication',()=>{
 let r=fresh(false);r.fieldInventory={items:{'first-aid-kit':20}};r=beginPacking(r);const [jonin,genin]=packingActors(r);for(let n=0;n<genin.capacity;n++)r=add(r,genin.id);assert.equal(changePacking(r,genin.id,'first-aid-kit',1).ok,false);r=changePacking(r,genin.id,'first-aid-kit',-1).run;r=add(r,jonin.id);assert.equal(packedTotals(r.missions.activeMission.packing.packs)['first-aid-kit'],genin.capacity);assert.equal(validatePacking(r).ok,true);
});
test('deployment revalidates tampered quantities, depleted stock, over-capacity and removed carrier',()=>{
 const base=add(beginPacking(fresh(false)),'player-jonin');
 for(const mutate of [r=>r.missions.activeMission.packing.packs['player-jonin']['first-aid-kit']=-1,r=>r.missions.activeMission.packing.packs['player-jonin']['first-aid-kit']=1.5,r=>r.missions.activeMission.packing.packs['player-jonin']['first-aid-kit']=9,r=>r.fieldInventory={items:{'first-aid-kit':0}},r=>r.missions.activeMission.packing.packs.absent={'smoke-bomb':1}]){const r=structuredClone(base);mutate(r);assert.equal(deployCat(r,{branching:true}).ok,false);}
});
test('cat and herb deploy only selected stock; withdrawal returns reserves plus remaining finds exactly once',()=>{
 for(const herb of [false,true]){let r=beginPacking(fresh(herb)),stock=createCombatItemInventory(r);r=add(r,'player-jonin');const deploy=herb?deployHerb:deployCat,file=herb?fileHerb:fileCat,key=herb?'herb':'cat';r=deploy(r,{branching:true}).run;const s=r.missions.activeMission[key];assert.equal(s.inventory['first-aid-kit'],1);assert.equal(s.inventory['smoke-bomb'],0);assert.equal(s.villageReserve['first-aid-kit'],stock['first-aid-kit']-1);assert.equal(changePacking(r,'player-jonin','smoke-bomb',1).ok,false);assert.deepEqual(deploy(r,{branching:true}).run,r);
 // Simulate one consumed carried kit and one earned item through the field ledger.
 s.inventory['first-aid-kit']=0;s.inventory['field-medicine']=1;
 r=withdrawRoute(r).run;r=file(r).run;assert.equal(r.fieldInventory.items['first-aid-kit'],stock['first-aid-kit']-1);assert.equal(r.fieldInventory.items['smoke-bomb'],stock['smoke-bomb']);assert.equal(r.fieldInventory.items['field-medicine'],1);assert.equal(file(r).ok,false);
 }
});
test('empty pack deployment is intentional and does not destroy village stock; legacy missions retain defaults',()=>{
 for(const herb of [false,true]){const deploy=herb?deployHerb:deployCat,file=herb?fileHerb:fileCat,key=herb?'herb':'cat';let r=beginPacking(fresh(herb)),stock=createCombatItemInventory(r);r=deploy(r,{branching:true}).run;assert.ok(Object.values(r.missions.activeMission[key].inventory).every(n=>n===0));r=file(withdrawRoute(r).run).run;assert.deepEqual(r.fieldInventory.items,stock);const legacy=deploy(fresh(herb),{branching:true}).run;assert.deepEqual(legacy.missions.activeMission[key].inventory,stock);}
});
test('combat loss keeps village reserves and spent carried items remain spent after filing',()=>{
 let r=add(beginPacking(fresh(true)),'player-jonin');r=deployHerb(r,{branching:true}).run;const m=r.missions.activeMission,s=m.herb;s.stage='combat';m.encounterState={spec:{id:'packing-fight'}};r=applyHerbCombatResult(r,{missionId:m.id,missionEncounterId:'packing-fight',winner:'enemy',endingState:{allies:s.actors,inventory:{...s.inventory,'first-aid-kit':0}}});assert.equal(r.missions.activeMission.herb.villageReserve['first-aid-kit'],1);r=fileHerb(r).run;assert.equal(r.fieldInventory.items['first-aid-kit'],1);assert.equal(r.fieldInventory.items['smoke-bomb'],2);
});
