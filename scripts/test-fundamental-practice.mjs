import {attributeCeiling} from '../src/attributeGrowth.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat,fileCat} from '../src/catMission.js';
import {acceptHerb,deployHerb,fileHerb} from '../src/herbMission.js';
import {beginPacking,changePacking,packedTotals} from '../src/missionPacking.js';
import {routeFieldState} from '../src/routeFieldState.js';
import {enterRouteNode,resolveRouteNode,withdrawRoute,createMissionRoute} from '../src/missionRoute.js';
import {fundamentalChoices,previewFundamental} from '../src/fundamentalPractice.js';
import {createCombat} from '../src/combat.js';
function fresh(mode='throwing',herb=false,routePools=true){
 const seed='fundamental-tests';let r=ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu',priorities:{Control:'Exceptional'}},squad:generateSquad(seed)}));
 for(const s of r.squad){s.hidden.attributes.Control=50;s.hidden.toolFamiliarity={...s.hidden.toolFamiliarity,Kunai:40};s.visible.techniques=[...new Set([...s.visible.techniques,'Kunai Throw'])];}
 r.fieldInventory={items:{'first-aid-kit':4},keys:{Gold:1}};r=beginPacking((herb?acceptHerb:acceptCat)(r).run);r=changePacking(r,'player-jonin','first-aid-kit',1).run;r=(herb?deployHerb:deployCat)(r,{branching:true,routePools}).run;
 const s=routeFieldState(r);for(const a of s.actors)a.supplies={...a.supplies,Kunai:2};if(mode==='aid')s.actors[1].hp-=12;s.routeMap.nodes[0].event=mode;return enterRouteNode(r,'1:0').run;
}
const act=(r,c)=>resolveRouteNode(r,c,routeFieldState(r).routeMap.active);
const reload=r=>JSON.parse(JSON.stringify(r));
test('new packed departures include fundamentals; old route construction and mandatory stages remain stable',()=>{
 const old=createMissionRoute('same','cat',{treasure:true});assert.equal(old.version,42);assert.ok(!old.nodes.some(n=>['throwing','control','aid'].includes(n.event)));
 const r=fresh(),route=routeFieldState(r).routeMap;assert.equal(route.version,45);assert.equal(route.nodes.length,32);assert.equal(route.nodes.find(n=>n.stage===6).event,'midpoint');assert.equal(route.nodes.find(n=>n.stage===12).event,'finale');
 for(const event of ['throwing','control','aid'])assert.ok(Array.from({length:30},(_,i)=>createMissionRoute('new'+i,'cat',{fundamentals:true})).some(r=>r.nodes.some(n=>n.event===event)));
});
test('throwing requires carried tools, previews real caps, recovers ammunition and resolves once',()=>{
 for(const exercise of ['accuracy','pair','contest']){let r=fresh();const c=fundamentalChoices(r,'throwing',exercise).find(c=>c.tool==='Kunai');assert.ok(c);const before=JSON.stringify(r),supplies=routeFieldState(r).actors.map(a=>a.supplies),p=previewFundamental(r,c);assert.ok(p.ok);assert.equal(JSON.stringify(r),before);const result=act(r,c);assert.ok(result.ok);assert.deepEqual(act(reload(r),c),result);r=reload(result.run);assert.deepEqual(routeFieldState(r).actors.map(a=>a.supplies),supplies);assert.equal(act(r,c).ok,false);for(const x of routeFieldState(r).routeMap.outcome.changes){const n=r.squad.find(s=>s.id===x.id);assert.equal(n.hidden.toolFamiliarity.Kunai,x.after);assert.ok(x.after>=p.changes.find(a=>a.id===x.id).afterMin);}}
 let r=fresh(),c=fundamentalChoices(r,'throwing','accuracy')[0];routeFieldState(r).actors.find(a=>a.id===c.actorId).supplies={};assert.equal(act(r,c).ok,false);
 r=fresh();c=fundamentalChoices(r,'throwing','pair')[0];assert.equal(act(r,{...c,partnerId:c.actorId}).ok,false);assert.equal(act(r,{...c,tool:'Invented'}).ok,false);
});
test('control updates the existing attribute and live actor, caps progress, spends actual costs without injury',()=>{
 for(const exercise of ['edge','crossing','coached']){let r=fresh('control');const c=fundamentalChoices(r,'control',exercise)[0],p=previewFundamental(r,c),hp=routeFieldState(r).actors.map(a=>a.hp),before=JSON.stringify(r);assert.ok(p.ok);const result=act(r,c);assert.ok(result.ok);assert.equal(JSON.stringify(r),before);assert.deepEqual(act(reload(r),c),result);r=reload(result.run);const o=routeFieldState(r).routeMap.outcome,x=o.changes[0];assert.equal(r.squad.find(s=>s.id===x.id).hidden.attributes.Control,x.after);assert.equal(routeFieldState(r).actors.find(a=>a.id===x.id).stats.Control,x.after);assert.equal(createCombat(r).combatants.find(a=>a.id===x.id).stats.Control,x.after);assert.deepEqual(routeFieldState(r).actors.map(a=>a.hp),hp);for(const cost of o.costs)assert.equal(routeFieldState(r).actors.find(a=>a.id===cost.id).chakra,cost.chakraBefore-cost.chakra);assert.equal(act(r,c).ok,false);}
 let r=fresh('control');const ceiling=attributeCeiling(r.squad[0],'Control');r.squad[0].hidden.attributes.Control=ceiling-.25;routeFieldState(r).actors.find(a=>a.id===r.squad[0].id).stats.Control=ceiling-.25;const c={mode:'control',exercise:'edge',actorId:r.squad[0].id};assert.equal(previewFundamental(r,c).changes[0].after,ceiling);
});
test('invalid coach, unavailable actor and depleted resources never spend or grant anything',()=>{
 const r=fresh('control'),c=fundamentalChoices(r,'control','coached')[0];let changed=reload(r);routeFieldState(changed).actors.find(a=>a.id===c.partnerId).stats.Control=20;assert.equal(act(changed,c).ok,false);
 for(const reason of ['hp','chakra']){changed=reload(r);routeFieldState(changed).actors.find(a=>a.id===c.actorId)[reason]=0;const original=JSON.stringify(changed);assert.equal(act(changed,c).ok,false);assert.equal(JSON.stringify(changed),original);}
 changed=reload(r);changed.squad.find(s=>s.id===c.actorId).development.fatigue=100;assert.equal(act(changed,c).ok,false);assert.equal(act(r,{...c,mode:'throwing'}).ok,false);
});
test('ordinary first aid spends one packed kit, persists medicine practice and never grants medical techniques',()=>{
 for(const herb of [false,true]){let r=fresh('aid',herb),c=fundamentalChoices(r,'aid','bandage').find(c=>c.actorId!=='player-jonin'),before=JSON.stringify(r),techniques=r.squad.map(s=>s.visible.techniques);assert.ok(c);const p=previewFundamental(r,c),result=act(r,c);assert.ok(result.ok);assert.equal(JSON.stringify(r),before);r=reload(result.run);const state=routeFieldState(r),helper=r.squad.find(s=>s.id===c.actorId);assert.equal(state.inventory['first-aid-kit'],0);assert.equal(packedTotals(state.carriedPacks)['first-aid-kit']||0,0);assert.equal(state.actors.find(a=>a.id===c.partnerId).hp,p.healing.after);assert.deepEqual(r.squad.map(s=>s.visible.techniques),techniques);const skill=structuredClone(helper.fieldSkills['Field Medicine']);assert.equal(act(r,c).ok,false);r=(herb?fileHerb:fileCat)(withdrawRoute(r).run).run;assert.equal(r.fieldInventory.items['first-aid-kit'],3);assert.deepEqual(r.squad.find(s=>s.id===c.actorId).fieldSkills['Field Medicine'],skill);assert.deepEqual(r.fieldInventory.keys,{Gold:1});assert.equal((herb?fileHerb:fileCat)(r).ok,false);}
});
test('no kit, healthy patient, serious wound and self-treatment are rejected without changes',()=>{
 const r=fresh('aid'),c=fundamentalChoices(r,'aid','bandage')[0];for(const invalid of ['kit','healthy','serious','self']){const x=reload(r),s=routeFieldState(x),patient=s.actors.find(a=>a.id===c.partnerId);if(invalid==='kit')s.inventory['first-aid-kit']=0;if(invalid==='healthy')patient.hp=patient.maxHp;if(invalid==='serious')patient.hp=patient.maxHp-39;const before=JSON.stringify(x);assert.equal(act(x,invalid==='self'?{...c,partnerId:c.actorId}:c).ok,false);assert.equal(JSON.stringify(x),before);}
});
test('control and tool gains survive both withdrawal and failure without report duplication',()=>{
 for(const herb of [false,true])for(const mode of ['throwing','control'])for(const failure of [false,true]){let r=fresh(mode,herb),c=fundamentalChoices(r,mode,mode==='throwing'?'accuracy':'edge')[0];r=act(r,c).run;const n=r.squad.find(s=>s.id===c.actorId),attributes=structuredClone(n.hidden.attributes),tools=structuredClone(n.hidden.toolFamiliarity);if(failure){routeFieldState(r).stage='return';routeFieldState(r).actors.forEach(a=>a.hp=0);}else r=withdrawRoute(r).run;r=(herb?fileHerb:fileCat)(reload(r)).run;assert.deepEqual(r.squad.find(s=>s.id===c.actorId).hidden.attributes,attributes);assert.deepEqual(r.squad.find(s=>s.id===c.actorId).hidden.toolFamiliarity,tools);}
});
test('legacy unusable events adapt to rest and skipping consumes the opportunity without development',()=>{
 let r=fresh('throwing',false,false);let s=routeFieldState(r);s.routeMap.active=null;s.routeMap.nodes[0].event='aid';r=enterRouteNode(r,'1:0').run;assert.equal(routeFieldState(r).routeMap.nodes[0].event,'rest');
 r=fresh('control');const before=structuredClone(r.squad);r=act(r,{mode:'skip'}).run;assert.deepEqual(r.squad,before);assert.deepEqual(routeFieldState(r).routeMap.visited,['1:0']);assert.equal(act(r,{mode:'skip'}).ok,false);
});
