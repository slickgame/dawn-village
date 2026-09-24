import {test} from 'node:test';import assert from 'node:assert/strict';
import {generateSquad} from '../src/generator.js';import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';import {acceptCat,deployCat,fileCat} from '../src/catMission.js';import {beginPacking} from '../src/missionPacking.js';import {routeFieldState} from '../src/routeFieldState.js';import {resolveRouteNode,withdrawRoute,createMissionRoute} from '../src/missionRoute.js';
import {resolveFieldPractice,previewFieldPractice,ELEMENT_EXERCISES} from '../src/fieldPractice.js';
import {previewFundamental,resolveFundamental} from '../src/fundamentalPractice.js';
import {attributeCeiling,attributeGain,grantAttributeMilestone,ensureAttributeGrowth} from '../src/attributeGrowth.js';
import {getTrainingProjection,resolveTrainingDay} from '../src/trainingDiscovery.js';
import {D_ROUTE_WEIGHTS,TREASURE_TIER_WEIGHTS,CHEST_TABLES,weightedChoice} from '../src/dRankBalance.js';import {createTreasure} from '../src/fieldTreasure.js';import {DROP_RATES,DROP_POOLS} from '../src/missionRewards.js';import {FIELD_ITEM_LIBRARY} from '../src/fieldInventory.js';
import {createCombat,getActionPreview,playerAct,getCurrentActor,completeManualTurn} from '../src/combat.js';import {techniqueByLabel,buildGeninCombatProfile} from '../src/techniques.js';import {resolveJoninInstruction} from '../src/techniqueLearning.js';
const clone=x=>JSON.parse(JSON.stringify(x));
function fresh(event='element'){
 let r=ensureMissionState(ensureIntegratedRun({seed:'balance45',day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Medical Arts',priorities:{Control:'Exceptional'}},squad:generateSquad('balance45')}));
 r=deployCat(beginPacking(acceptCat(r).run),{branching:true}).run;const s=routeFieldState(r);s.routeMap.nodes[0].event=event;s.routeMap.active='1:0';for(const a of s.actors){a.chakra=100;a.maxChakra=100;a.stats.Control=50;a.supplies={Kunai:3,Shuriken:3,Senbon:3};}for(const n of r.squad){n.hidden.attributes.Control=50;n.hidden.specialtyAptitudes['Medical Arts']=60;n.hidden.toolFamiliarity.Shuriken=60;}return r;
}
test('all five elemental lessons preview and persist 25 points, unlock at 100 and enter real combat profiles',()=>{
 for(const [element,{technique}] of Object.entries(ELEMENT_EXERCISES)){
  let r=fresh(),n=r.squad[0];n.hidden.affinity=element;n.visible.techniques=n.visible.techniques.filter(t=>t!==technique);n.development.techniqueProgress[technique]=0;const c={mode:'learn',element,actorId:n.id};
  for(let i=1;i<=4;i++){const before=JSON.stringify(r),p=previewFieldPractice(r,c);assert.ok(p.ok);assert.equal(p.after,i*25);const x=resolveFieldPractice(r,c);assert.equal(JSON.stringify(r),before);r=clone(x.run);assert.equal(r.squad[0].visible.techniques.includes(technique),i===4);}
  assert.equal(techniqueByLabel(technique).rank,'D');assert.ok(buildGeninCombatProfile(r.squad[0]).actions.some(a=>a.label===technique));assert.equal(previewFieldPractice(r,c).ok,false);
 }
});
test('existing 90-point research finishes without losing progress; route replay and report cannot award it twice',()=>{
 let r=fresh();r.jonin.techniqueProgress['Water Jet']=90;const c={mode:'learn',element:'Water',actorId:'player-jonin'};r=resolveRouteNode(r,c,'1:0').run;assert.equal(r.jonin.techniqueProgress['Water Jet'],100);assert.ok(r.jonin.knownTechniques.includes('Water Jet'));assert.equal(resolveRouteNode(clone(r),c,'1:0').ok,false);const filed=fileCat(withdrawRoute(clone(r)).run).run;assert.equal(filed.jonin.techniqueProgress['Water Jet'],100);assert.equal(filed.jonin.techniqueSources['Water Jet'].length,1);
});
test('rank and innate ceilings survive saves, legacy values never decrease, D-rank gains diminish independently of proficiency',()=>{
 const n=generateSquad('caps45')[0],s=ensureAttributeGrowth(n);assert.deepEqual(s.hidden.attributePotential,ensureAttributeGrowth(clone(s)).hidden.attributePotential);const g=attributeCeiling(s,'Control'),c=attributeCeiling({...s,rank:'Chūnin'},'Control'),j=attributeCeiling({...s,rank:'Jōnin'},'Control');assert.equal(c-g,17);assert.equal(j-c,15);
 for(const [value,multiplier]of [[50,1],[55,.5],[65,.25],[75,.1]]){const x={...s,rank:'Jonin',hidden:{...s.hidden,attributes:{...s.hidden.attributes,Control:value}}};assert.ok(Math.abs(attributeGain(x,'Control',2,{missionRank:'D'}).gain-2*multiplier)<1e-9);}
 s.hidden.attributes.Control=98;assert.equal(attributeGain(s,'Control',5).after,98);const r=ensureIntegratedRun({squad:[s],jonin:{},day:1});assert.equal(getTrainingProjection(r,s.id,{activityId:'control',method:'solo',intensity:'hard'}).projectedGains[0].max,0);const after=resolveTrainingDay(r,{[s.id]:{activityId:'control',method:'solo',intensity:'hard'}},'none').run;assert.equal(after.squad[0].hidden.attributes.Control,98);
 const bonus=grantAttributeMilestone(s,'Control','test-event');assert.equal(attributeCeiling(bonus,'Control'),g+2);assert.deepEqual(grantAttributeMilestone(clone(bonus),'Control','test-event'),bonus);
});
test('five successful crossings grant one saved Control ceiling milestone and preserve capped gain preview',()=>{
 let found=false;for(let i=0;i<20&&!found;i++){let r=fresh('control');r.missions.activeMission.id='cross45'+i;r.squad[0].development.successfulCrossings=4;const c={mode:'control',exercise:'crossing',actorId:r.squad[0].id};const x=resolveFundamental(r,c);if(!x.outcome.milestone)continue;found=true;assert.equal(attributeCeiling(x.run.squad[0],'Control'),attributeCeiling(r.squad[0],'Control')+2);const y=resolveFundamental(clone(x.run),c);assert.equal(y.outcome.milestone,undefined);assert.equal(attributeCeiling(y.run.squad[0],'Control'),attributeCeiling(x.run.squad[0],'Control'));}assert.ok(found);
});
test('throwing lessons require real ammunition and foundations, preserve stock and learn Shuriken Fan gradually',()=>{
 let r=fresh('throwing'),c={mode:'throwing',exercise:'learn',actorId:r.squad[0].id,tool:'Shuriken'};r.squad[0].visible.techniques=r.squad[0].visible.techniques.filter(t=>t!=='Shuriken Fan');const initial=clone(routeFieldState(r).actors[1].supplies);
 let bad=clone(r);routeFieldState(bad).actors[1].supplies.Shuriken=2;assert.equal(previewFundamental(bad,c).ok,false);bad=clone(r);bad.squad[0].hidden.toolFamiliarity.Shuriken=54;assert.equal(previewFundamental(bad,c).ok,false);
 for(let i=1;i<=4;i++){r=resolveFundamental(r,c).run;assert.equal(r.squad[0].development.techniqueProgress['Shuriken Fan'],i*25);assert.deepEqual(routeFieldState(r).actors[1].supplies,initial);}assert.ok(r.squad[0].visible.techniques.includes('Shuriken Fan'));
});
test('medical learning needs a qualified actual teacher; known practice heals without spending a kit or reviving',()=>{
 let r=fresh('aid'),c={mode:'aid',exercise:'learn',actorId:r.squad[0].id,partnerId:'player-jonin'};assert.ok(previewFundamental(r,c).ok);let bad=clone(r);bad.squad[0].hidden.specialtyAptitudes['Medical Arts']=49;assert.equal(previewFundamental(bad,c).ok,false);assert.ok(resolveJoninInstruction(bad.squad[0],bad.jonin,'Healing Palm').error);bad=clone(r);bad.jonin.knownTechniques=['Water Bullet'];assert.equal(previewFundamental(bad,c).ok,false);
 for(let i=1;i<=4;i++){r=clone(resolveFundamental(r,c).run);assert.equal(r.squad[0].development.techniqueProgress['Healing Palm'],i*25);}
 const patient=routeFieldState(r).actors[2];patient.hp-=30;const practice={mode:'aid',exercise:'medical',actorId:r.squad[0].id,partnerId:patient.id},before=clone(routeFieldState(r).inventory),p=previewFundamental(r,practice);assert.ok(p.ok);const x=resolveFundamental(r,practice);assert.equal(routeFieldState(x.run).actors[2].hp,patient.hp+20);assert.deepEqual(routeFieldState(x.run).inventory,before);patient.hp=0;assert.equal(previewFundamental(r,practice).ok,false);
});
test('Healing Palm has a truthful combat preview, rejects enemy targets and heals a conscious ally through the timeline',()=>{
 const r=fresh(),battle=createCombat(r);battle.order=['player-jonin',...battle.order.filter(id=>id!=='player-jonin')];battle.turnIndex=0;const healer=battle.combatants.find(a=>a.id==='player-jonin'),patient=battle.combatants.find(a=>a.side==='ally'&&a.id!=='player-jonin'),enemy=battle.combatants.find(a=>a.side==='enemy');patient.hp-=30;const preview=getActionPreview(battle,healer.id,'healing-palm',patient.id);assert.equal(preview.healing,20);assert.equal(getActionPreview(battle,healer.id,'healing-palm',enemy.id),null);const invalid=playerAct(battle,'healing-palm',enemy.id);assert.equal(invalid.turnIndex,battle.turnIndex);assert.deepEqual(invalid.combatants.map(a=>[a.id,a.hp,a.chakra,a.casting]),battle.combatants.map(a=>[a.id,a.hp,a.chakra,a.casting]));
 let state=playerAct(battle,'healing-palm',patient.id);for(let i=0;i<12&&state.combatants.find(a=>a.id===healer.id).casting;i++){const a=getCurrentActor(state);const before=state;state=playerAct(state,'wait',null);state=completeManualTurn(before,state);}assert.ok(state.log.some(l=>l.includes('recovers 20 HP')),state.log.join('\n'));
});
test('loot tables total exactly, use real items with bounded quantities, and deterministic saved treasure remains compatible',()=>{
 assert.equal(Object.values(D_ROUTE_WEIGHTS).reduce((a,b)=>a+b,0),100);assert.equal(Object.values(TREASURE_TIER_WEIGHTS).reduce((a,b)=>a+b,0),100);
 for(const row of Object.values(DROP_RATES))assert.equal(Object.values(row).reduce((a,b)=>a+b,0),10000);
 for(const pool of Object.values(CHEST_TABLES)){assert.equal(pool.reduce((a,r)=>a+r.weight,0),100);for(const r of pool){assert.ok(Object.values(r.items).reduce((a,b)=>a+b,0)<=3);for(const [id,n]of Object.entries(r.items)){assert.ok(FIELD_ITEM_LIBRARY[id]);assert.ok(Number.isInteger(n)&&n>0);}}}
 for(let i=0;i<100;i++){const route=createMissionRoute('balance'+i,'cat',{treasure:true,fundamentals:true});assert.equal(route.version,45);assert.equal(route.nodes.length,32);for(const stage of [1,2,3])assert.equal(new Set(route.nodes.filter(n=>n.stage===stage).map(n=>n.event)).size,3);const n=route.nodes.find(n=>n.event==='chest');if(n)assert.deepEqual(createTreasure('balance'+i,n,45),clone(createTreasure('balance'+i,n,45)));}
});
