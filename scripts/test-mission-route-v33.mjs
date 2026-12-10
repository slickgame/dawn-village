import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateSquad,rngFromSeed} from '../src/generator.js';
import {GENIN_ART_POOL} from '../src/geninRoster.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {beginMissionDeployment, setMissionDeploymentLeader, setMissionDeploymentSlot} from '../src/missionDeployment.js';
import {trailKnotPartners} from '../src/trailKnotDrills.js';
import {acceptCat,deployCat,fileCat,catReport} from '../src/catMission.js';
import {createMissionRoute,routeStatus,enterRouteNode,resolveRouteNode,dismissRouteOutcome,withdrawRoute} from '../src/missionRoute.js';
import {previewFieldPractice,resolveFieldPractice,fieldLearners} from '../src/fieldPractice.js';
import {actCatSearch,CAT_LOCATIONS} from '../src/catSearch.js';
import {beginCatContainment} from '../src/catEscalation.js';
import {resolveCheck} from '../src/fieldChecks.js';
import {FIELD_ENCOUNTER_TITLES} from '../src/fieldEncounterTitles.js';
const fresh=(seed='route33',options={})=>deployCat(acceptCat(ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad(seed)}))).run,{branching:true,...options}).run;
const state=r=>r.missions.activeMission.cat;
function enter(r,event){const s=state(r),n=s.routeMap.nodes.find(n=>routeStatus(s.routeMap,n)==='Reachable'&&(!event||n.event===event));assert.ok(n);const x=enterRouteNode(r,n.id);assert.ok(x.ok);return x.run;}
function skip(r){const x=resolveRouteNode(r,{mode:'skip'},state(r).routeMap.active);assert.ok(x.ok);return dismissRouteOutcome(x.run).run;}
function toMid(r){for(let i=0;i<5;i++)r=skip(enter(r));return enter(r);}
function toFinal(r){for(let i=0;i<5;i++)r=skip(enter(r));return enter(r);}
test('routes have twelve visited stages, cross-lane links, mandatory midpoint and no shortcuts across many seeds',()=>{
 for(let i=0;i<80;i++){const r=createMissionRoute('seed'+i);assert.equal(r.nodes.length,32);const paths=n=>{if(!n.next.length){assert.equal(n.stage,12);return;}for(const id of n.next){const next=r.nodes.find(x=>x.id===id);assert.equal(next.stage,n.stage+1);}};r.nodes.forEach(paths);assert.equal(r.nodes.filter(n=>n.stage===6).length,1);assert.equal(r.nodes.filter(n=>n.stage===12).length,1);assert.deepEqual(r,createMissionRoute('seed'+i));}
 const r=createMissionRoute('status');r.visited=['1:0'];assert.equal(routeStatus(r,r.nodes.find(n=>n.id==='2:2')),'Unreachable');assert.equal(routeStatus(r,r.nodes.find(n=>n.id==='3:2')),'Future');assert.equal(routeStatus(r,r.nodes[0]),'You are here');
});
test('reopening, invalid IDs, wrong exercise, stale confirmation and skipping cannot duplicate costs or development',()=>{
 let r=fresh();state(r).routeMap.nodes[0].event='hands';r=enter(r,'hands');const old=JSON.stringify(r),id=state(r).routeMap.active,actorId=r.squad[0].id;
 const choice={mode:'hands',actorId};assert.equal(resolveRouteNode(r,{mode:'rest'},id).ok,false);assert.equal(resolveRouteNode(r,choice,'bad').ok,false);
 const x=resolveRouteNode(r,choice,id);assert.ok(x.ok);assert.equal(JSON.stringify(r),old);assert.equal(resolveRouteNode(x.run,choice,id).ok,false);assert.deepEqual(resolveRouteNode(JSON.parse(old),choice,id),x);
 const d=x.run.squad[0].development;assert.equal(d.handSignSpeed,r.squad[0].development.handSignSpeed+1);assert.equal(state(x.run).actors[0].chakra,state(r).actors[0].chakra);
 const hydrated=ensureIntegratedRun(JSON.parse(JSON.stringify(x.run)));assert.equal(hydrated.squad[0].development.handSignSpeed,d.handSignSpeed);assert.ok(state(hydrated).routeMap.outcome);
 const after=dismissRouteOutcome(hydrated).run;assert.equal(enterRouteNode(after,id).ok,false);assert.equal(enterRouteNode(after,'12:0').ok,false);
});
test('eligibility and costs use actual deployed participants; nature and learning remain separate and survive filing',()=>{
 let r=fresh();const id=r.squad[0].id,nature=r.squad[0].hidden.affinity;r.squad[0].development.natureProficiencies={[nature]:14};
 assert.equal(previewFieldPractice(r,{mode:'nature',actorId:id,element:'not-an-element'}).ok,false);
 const p=previewFieldPractice(r,{mode:'nature',actorId:id,element:nature});assert.ok(p.ok);assert.equal(p.before,14);assert.equal(p.after,16);
 let x=resolveFieldPractice(r,{mode:'nature',actorId:id,element:nature});assert.ok(x.ok);assert.equal(state(x.run).actors.find(a=>a.id===id).chakra,state(r).actors.find(a=>a.id===id).chakra-6);assert.equal(x.run.squad[0].development.natureProficiencies[nature],16);
 state(r).actors.find(a=>a.id===id).hp=0;assert.equal(previewFieldPractice(r,{mode:'hands',actorId:id}).ok,false);assert.ok(!fieldLearners(r).some(a=>a.id===id));
 const done=fileCat(withdrawRoute(x.run).run);assert.ok(done.ok);assert.equal(done.run.squad[0].development.natureProficiencies[nature],16);assert.equal(fileCat(done.run).ok,false);
});
test('midpoint clues survive the next five stages; correct finale enters existing recovery or containment',()=>{
 let r=toMid(fresh('midpoint33'));const s=state(r),id=r.squad[0].id;
 s.actors[0].stats={...s.actors[0].stats,Resolve:100,Perception:100,Control:100};
 for(const mode of ['witness','prints','survey']){const x=resolveRouteNode(r,{mode,actorId:id},'6:0');assert.ok(x.ok);r=x.run;assert.equal(state(r).stage,'route');}
 assert.ok(state(r).searchPlan.clues.length);assert.equal(resolveRouteNode(r,{mode:'witness',actorId:id},'6:0').ok,false);
 r=dismissRouteOutcome(resolveRouteNode(r,{mode:'leave'},'6:0').run).run;assert.equal(state(r).routeMap.visited.length,6);assert.equal(state(r).fish,true);
 r=toFinal(r);assert.equal(state(r).stage,'deduction');assert.equal(state(r).routeMap.visited.length,11);
 const key=`deduction:${state(r).step}`,answer=state(r).searchPlan.location;
 state(r).mutation=true;const x=actCatSearch(r,'location:'+answer,id,key);assert.ok(x.ok);assert.equal(state(x.run).stage,'warning');assert.equal(beginCatContainment(x.run).ok,true);
 assert.equal(catReport(x.run).routeMap.visited.length,12);
 const wrong=CAT_LOCATIONS.find(l=>l.id!==answer);const failed=actCatSearch(r,'location:'+wrong.id,id,key);assert.equal(catReport(failed.run).outcome,'Failure');assert.equal(fileCat(failed.run).run.lastMissionReport.routeMap.visited.length,12);
});
test('no evidence fails even for the correct answer; skipped opportunities are not repeatable',()=>{
 let r=toMid(fresh('no-clue'));r=dismissRouteOutcome(resolveRouteNode(r,{mode:'leave'},'6:0').run).run;r=toFinal(r);
 const x=actCatSearch(r,'location:'+state(r).searchPlan.location,r.squad[0].id,`deduction:${state(r).step}`);assert.equal(state(x.run).stage,'return');assert.equal(state(x.run).searchFailed,true);
});
test('Water Jet research continues after reload without granting an undefined combat move',()=>{
 let r=fresh();const id='player-jonin',choice={mode:'learn',element:'Water',actorId:id};
 const p=previewFieldPractice(r,choice);assert.equal(p.ok,true);assert.equal(p.after,25);
 const x=resolveFieldPractice(r,choice);assert.equal(x.run.jonin.techniqueProgress['Water Jet'],25);assert.ok(!x.run.jonin.knownTechniques.includes('Water Jet'));
 r=ensureIntegratedRun(JSON.parse(JSON.stringify(x.run)));assert.equal(previewFieldPractice(r,choice).before,25);assert.equal(previewFieldPractice(r,choice).after,50);
});
test('primary affinity is visible on generation and hydration without changing seeds or awarding progress',()=>{
 const squad=generateSquad('known');for(const s of squad)assert.equal(s.visible.affinity,s.hidden.affinity);
 let r=fresh();r.squad[0].visible.affinity='Untested';const affinity=r.squad[0].hidden.affinity;const restored=ensureIntegratedRun(r);assert.equal(restored.squad[0].hidden.affinity,affinity);assert.equal(restored.squad[0].visible.affinity,affinity);assert.equal(restored.squad[0].development.handSignSpeed,r.squad[0].development.handSignSpeed);
});
test('known jutsu practice feeds combat proficiency without duplicate unlocks or changing known techniques',()=>{
 let r=fresh();const id='player-jonin';r.jonin.techniqueSources={'Water Bullet':[{type:'Scroll'}]};r.jonin.knownTechniques=['Water Bullet'];
 const p=previewFieldPractice(r,{mode:'known',actorId:id,element:'Water',technique:'Water Bullet'});assert.ok(p.ok);assert.ok(p.after>p.before);
 const x=resolveFieldPractice(r,{mode:'known',actorId:id,element:'Water',technique:'Water Bullet'});assert.equal(x.run.jonin.techniquePracticeXp['Water Bullet'],3);assert.deepEqual(x.run.jonin.knownTechniques,['Water Bullet']);
 assert.equal(previewFieldPractice(r,{mode:'known',actorId:id,element:'Fire',technique:'Water Bullet'}).ok,false);
});
test('depleted squad gets recovery instead of an unusable practice event on an older opening',()=>{
 let r=fresh('route33',{routePools:false});r.jonin.fatigue=100;for(const n of r.squad)n.development.fatigue=100;
 state(r).routeMap.nodes[0].event='hands';r=enter(r,'hands');const s=state(r),node=s.routeMap.nodes.find(n=>n.id===s.routeMap.active);assert.equal(node.event,'rest');assert.equal(node.adapted,true);
 const x=resolveRouteNode(r,{mode:'rest'},node.id);assert.ok(x.ok);assert.equal(x.run.squad[0].development.fatigue,95);
});

test('sparring applies both previews to real combat development once and survives withdrawal',async()=>{
 const {previewPairedPractice}=await import('../src/pairedFieldPractice.js');
 const {trainingCombatBonuses}=await import('../src/trainingIntegration.js');
 let r=fresh('paired');state(r).routeMap.nodes[0].event='spar';r=enterRouteNode(r,'1:0').run;
 const c={mode:'spar',actorId:r.squad[0].id,partnerId:r.squad[1].id},p=previewPairedPractice(r,c),before=JSON.stringify(r);
 assert.ok(p.ok);assert.equal(previewPairedPractice(r,{...c,partnerId:c.actorId}).ok,false);
 const x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);assert.equal(JSON.stringify(r),before);
 assert.equal(state(x.run).routeMap.outcome.kind,'paired');assert.deepEqual(state(x.run).routeMap.outcome.changes,p.changes);assert.deepEqual(state(x.run).routeMap.outcome.costs,p.costs);
 for(const cost of state(x.run).routeMap.outcome.costs){assert.equal(state(x.run).actors.find(a=>a.id===cost.id).chakra,cost.chakraBefore-cost.chakra);assert.equal(x.run.squad.find(s=>s.id===cost.id).development.fatigue,cost.fatigueBefore+cost.fatigue);}
 for(const change of p.changes){const s=x.run.squad.find(s=>s.id===change.id);assert.equal(s.development.proficiencies.Taijutsu,change.after);assert.equal(trainingCombatBonuses(s).disciplines.Taijutsu,2);}
 assert.equal(resolveRouteNode(x.run,c,'1:0').ok,false);
 const saved=ensureIntegratedRun(JSON.parse(JSON.stringify(x.run)));assert.deepEqual(saved.squad[0].development.combatTrainingGains,x.run.squad[0].development.combatTrainingGains);
 const filed=fileCat(withdrawRoute(saved).run);assert.ok(filed.ok);assert.equal(filed.run.squad[0].development.proficiencies.Taijutsu,p.changes[0].after);
});
test('Jonin teaching enforces affinity, control, costs and keeps learning distinct from known moves',async()=>{
 const {previewPairedPractice}=await import('../src/pairedFieldPractice.js');
 let r=fresh('teaching'),id=r.squad[0].id;r.jonin.knownTechniques=['Water Bullet'];r.squad[0].hidden.affinity='Water';r.squad[0].visible.techniques=[];
 state(r).actors.find(a=>a.id===id).stats.Control=50;state(r).routeMap.nodes[0].event='teach';r=enterRouteNode(r,'1:0').run;
 const c={mode:'teach',actorId:'player-jonin',partnerId:id,technique:'Water Bullet'};assert.ok(previewPairedPractice(r,c).ok);
 const wrong=structuredClone(r);wrong.squad[0].hidden.affinity='Fire';assert.match(previewPairedPractice(wrong,c).reason,/Water affinity/);
 const tired=structuredClone(r);tired.jonin.fatigue=99;assert.equal(previewPairedPractice(tired,c).ok,false);
 assert.equal(previewPairedPractice(r,{...c,technique:'Mutant Cat Form: Swipe'}).ok,false);
 const x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);assert.equal(x.run.squad[0].development.techniqueProgress['Water Bullet'],25);assert.ok(!x.run.squad[0].visible.techniques.includes('Water Bullet'));
 assert.equal(state(x.run).routeMap.outcome.changes[0].learning,true);assert.equal(state(x.run).routeMap.outcome.changes[0].learned,false);
 assert.equal(state(x.run).actors.find(a=>a.id===id).chakra,state(r).actors.find(a=>a.id===id).chakra-4);
 assert.deepEqual(resolveRouteNode(JSON.parse(JSON.stringify(r)),c,'1:0'),x);assert.equal(resolveRouteNode(x.run,c,'1:0').ok,false);
});
test('qualified peer can finish instruction, unqualified or undeployed teachers cannot',async()=>{
 const {previewPairedPractice}=await import('../src/pairedFieldPractice.js');
 let r=fresh('peer'),teacher=r.squad[0],learner=r.squad[1];teacher.visible.techniques=['Water Bullet'];teacher.hidden.affinity='Water';learner.hidden.affinity='Water';learner.visible.techniques=[];
 state(r).actors.find(a=>a.id===learner.id).stats.Control=50;learner.development.techniqueProgress={'Water Bullet':95};
 const c={mode:'teach',actorId:teacher.id,partnerId:learner.id,technique:'Water Bullet'};
 assert.equal(previewPairedPractice(r,c).ok,false);teacher.development.techniquePracticeXp={'Water Bullet':1000};assert.ok(previewPairedPractice(r,c).ok);
 state(r).routeMap.nodes[0].event='teach';r=enterRouteNode(r,'1:0').run;const x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);assert.ok(x.run.squad[1].visible.techniques.includes('Water Bullet'));assert.ok(state(x.run).actors.find(a=>a.id===learner.id).techniques.includes('Water Bullet'));
 assert.equal(state(x.run).routeMap.outcome.changes[0].learned,true);assert.equal(state(x.run).routeMap.outcome.changes[0].after,100);assert.match(state(x.run).routeMap.outcome.rows[0],/technique learned/);
 const absent=structuredClone(r);state(absent).actors=state(absent).actors.filter(a=>a.id!==teacher.id);assert.equal(previewPairedPractice(absent,c).ok,false);
});
test('unavailable teaching changes to recovery without changing older saved routes',()=>{
 let r=fresh('no-teacher',{routePools:false});r.jonin.knownTechniques=['Straight Punch'];for(const s of r.squad)s.visible.techniques=['Straight Punch'];state(r).routeMap.nodes[0].event='teach';const old=JSON.stringify(r);const x=enterRouteNode(r,'1:0');assert.ok(x.ok);assert.equal(state(x.run).routeMap.nodes[0].event,'rest');assert.equal(JSON.stringify(r),old);
});

import {acceptHerb,deployHerb,actHerb,herbKey,herbReport,fileHerb,applyHerbCombatResult} from '../src/herbMission.js';
const hs=r=>r.missions.activeMission.herb;
function herbRun(rank='D',seed='herb-route',options={}){
 const base=ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad(seed)}));
 const r=deployHerb(acceptHerb(base).run,{branching:true,...options}).run;hs(r).rank=rank;return r;
}
function herbEnter(r){const route=hs(r).routeMap,n=route.nodes.find(n=>routeStatus(route,n)==='Reachable');const x=enterRouteNode(r,n.id);assert.ok(x.ok,x.reason);return x.run;}
function herbSkip(r){r=herbEnter(r);const x=resolveRouteNode(r,{mode:'skip'},hs(r).routeMap.active);assert.ok(x.ok,x.reason);return dismissRouteOutcome(x.run).run;}
function herbMid(r){for(let i=0;i<5;i++)r=herbSkip(r);return herbEnter(r);}
function herbFinal(r){for(let i=0;i<5;i++)r=herbSkip(r);return herbEnter(r);}
const herbAct=(r,id)=>{const x=actHerb(r,id,null,herbKey(hs(r)));assert.ok(x.ok,x.reason);return x.run;};
test('herb route enforces twelve stages, midpoint survey and an ordinary verified harvest',()=>{
 let r=herbMid(herbRun());assert.equal(hs(r).routeMap.nodes.find(n=>n.id==='6:0').event,'herbSurvey');
 assert.equal(enterRouteNode(r,'12:0').ok,false);
 const id=r.squad[0].id,x=resolveRouteNode(r,{mode:'leaves',actorId:id},'6:0');assert.ok(x.ok);r=x.run;
 assert.equal(hs(r).stage,'route');assert.equal(hs(r).minutes,0);assert.equal(resolveRouteNode(r,{mode:'leaves',actorId:id},'6:0').ok,false);
 r=dismissRouteOutcome(resolveRouteNode(r,{mode:'leave'},'6:0').run).run;r=herbFinal(JSON.parse(JSON.stringify(r)));
 assert.equal(hs(r).stage,'harvest');if(!hs(r).identified)r=herbAct(r,'chart');r=herbAct(r,'pluck');
 assert.equal(herbReport(r).routeMap.visited.length,12);const filed=fileHerb(r);assert.ok(filed.ok);assert.equal(filed.run.lastMissionReport.leaves,4);assert.equal(fileHerb(filed.run).ok,false);
});
test('the herb survey report records the investigators and carries verified findings into the harvest',()=>{
 let run=herbMid(herbRun());
 const choices=[
  {mode:'leaves',skill:'Field Medicine',actor:hs(run).actors[1]},
  {mode:'soil',skill:'Survival',actor:hs(run).actors[0]},
  {mode:'tracks',skill:'Reconnaissance',actor:hs(run).actors[2]},
 ];
 for(const {actor} of choices)actor.stats={...actor.stats,Control:95,Perception:95,Resolve:95,Agility:95};
 run.missions.activeMission.id=Array.from({length:40},(_,index)=>`survey-success-${index}`).find(id=>
  choices.every(({mode,skill,actor})=>resolveCheck(id,mode,actor,skill,{difficulty:24,partial:false}).progress>=2));
 assert.ok(run.missions.activeMission.id);
 const before=JSON.stringify(run);
 for(const {mode,skill,actor} of choices){
  const check={mode,actorId:actor.id},result=resolveRouteNode(run,check,'6:0');
  assert.ok(result.ok,result.reason);
  if(mode==='leaves')assert.equal(JSON.stringify(run),before);
  run=JSON.parse(JSON.stringify(result.run));
  const entry=hs(run).routeMap.surveyChecks[mode];
  assert.deepEqual(entry,{actorId:actor.id,name:actor.name,text:hs(run).routeMap.investigation,verified:true});
  assert.ok(entry.text.startsWith(actor.name));
  assert.equal(hs(run).gains[actor.id][skill],10);
  assert.equal(resolveRouteNode(run,check,'6:0').ok,false);
 }
 const filedSurvey=resolveRouteNode(run,{mode:'leave'},'6:0');
 assert.ok(filedSurvey.ok,filedSurvey.reason);
 const restored=JSON.parse(JSON.stringify(filedSurvey.run));
 const state=hs(restored);
 assert.equal(state.routeMap.outcome.kind,'herbSurvey');
 assert.deepEqual(state.routeMap.outcome.surveyChecks,state.routeMap.surveyChecks);
 assert.deepEqual(state.clues,['leaves','soil','tracks']);
 assert.equal(state.minutes,0);
 assert.equal(state.leaves,0);
 assert.equal(state.cover,true);
 assert.equal(resolveRouteNode(restored,{mode:'leave'},'6:0').ok,false);
 const harvested=herbAct(herbFinal(dismissRouteOutcome(restored).run),'pluck');
 const {run:finished}=fileHerb(harvested);
 assert.equal(finished.lastMissionReport.leaves,4);
 assert.ok(Object.values(finished.worldLeads).some(lead=>lead.type==='Reusable herb node'));
});
test('an unverified survey check stays distinct from a finding and the clinic chart is available at harvest',()=>{
 const run=herbMid(herbRun()),actor=hs(run).actors[1];
 actor.stats={...actor.stats,Control:0,Perception:0};
 run.missions.activeMission.id=Array.from({length:40},(_,index)=>`survey-failure-${index}`).find(id=>
  resolveCheck(id,'leaves',actor,'Field Medicine',{difficulty:24,partial:false}).progress===0);
 assert.ok(run.missions.activeMission.id);
 const check=resolveRouteNode(run,{mode:'leaves',actorId:actor.id},'6:0');
 assert.ok(check.ok,check.reason);
 const failed=hs(check.run);
 assert.equal(failed.routeMap.surveyChecks.leaves.verified,false);
 assert.deepEqual(failed.clues,[]);
 assert.equal(failed.gains[actor.id]['Field Medicine'],10);
 assert.ok(!failed.identified);
 const report=resolveRouteNode(check.run,{mode:'leave'},'6:0');
 assert.ok(report.ok);
 assert.equal(hs(report.run).routeMap.outcome.surveyChecks.leaves.verified,false);
 const harvest=herbFinal(dismissRouteOutcome(report.run).run);
 assert.equal(hs(harvest).identified,false);
 assert.ok(hs(herbAct(harvest,'chart')).identified);
});
test('herb Nao threat stays at finale; sharing preserves quantities and story memory',()=>{
 let r=herbMid(herbRun('C'));
 for(const mode of ['leaves','soil','tracks']){const x=resolveRouteNode(r,{mode,actorId:r.squad[0].id},'6:0');assert.ok(x.ok);r=x.run;assert.equal(hs(r).stage,'route');assert.equal(hs(r).threatRevealed,false);}
 r=dismissRouteOutcome(resolveRouteNode(r,{mode:'leave'},'6:0').run).run;r=herbFinal(r);
 assert.equal(hs(r).stage,'claimant');assert.equal(hs(r).threatRevealed,true);r=herbAct(herbAct(r,'listen'),'share');
 const filed=fileHerb(r).run;assert.equal(filed.lastMissionReport.leaves,2);assert.equal(filed.lastMissionReport.naoLeaves,2);assert.equal(filed.missionContacts.nao.helped,true);assert.equal(filed.lastMissionReport.routeMap.visited.length,12);
});
test('herb practice, finds and string journal survive withdrawal without a cat save slot',()=>{
 let r=herbRun();hs(r).routeMap.nodes[0].event='hands';r=herbEnter(r);const id=r.squad[0].id,before=r.squad[0].development.handSignSpeed;
 const x=resolveRouteNode(r,{mode:'hands',actorId:id},'1:0');assert.ok(x.ok);r=dismissRouteOutcome(x.run).run;
 hs(r).routeMap.nodes.find(n=>n.id==='2:0').event='herbSupplies';r=herbEnter(r);r=resolveRouteNode(r,{mode:'search',actorId:id},'2:0').run;
 assert.ok(hs(r).log.every(t=>typeof t==='string'));assert.equal(r.missions.activeMission.cat,undefined);
 const filed=fileHerb(withdrawRoute(r).run).run;assert.equal(filed.squad[0].development.handSignSpeed,before+1);assert.equal(filed.lastMissionReport.outcome,'Withdrawn');assert.equal(filed.lastMissionReport.reward.gross,0);assert.ok(filed.lastMissionReport.loot.length);
});
test('herb finale combat retains practice costs and settled Nao stays out of new deployments',()=>{
 let r=herbRun('C');hs(r).actors[0].chakra-=6;const chakra=hs(r).actors[0].chakra;
 r=herbMid(r);r=dismissRouteOutcome(resolveRouteNode(r,{mode:'leave'},'6:0').run).run;r=herbFinal(r);
 r=herbAct(herbAct(herbAct(r,'listen'),'fight'),'engage');const m=r.missions.activeMission;assert.equal(m.resources.allies[hs(r).actors[0].id].chakra,chakra);
 r=applyHerbCombatResult(r,{missionId:m.id,missionEncounterId:m.encounterState.spec.id,winner:'enemy',endingState:{allies:hs(r).actors,inventory:hs(r).inventory}});assert.equal(hs(r).stage,'return');assert.equal(herbReport(r).routeMap.visited.length,12);
 const base=fileHerb(r).run;base.missionContacts.nao={residence:'Dawn',brotherResidence:'Dawn',brotherHealed:true,encounterRetired:true};const next=deployHerb(acceptHerb(base).run,{branching:true}).run;assert.equal(hs(next).rank,'D');
});

import {relationshipEdge,ensureRelationshipState,applyFieldRelationshipEvent} from '../src/relationships.js';
function relationshipNode(r){const field=r.missions.activeMission.herb||r.missions.activeMission.cat;field.routeMap.nodes[0].event='relationship';const x=enterRouteNode(r,'1:0');assert.ok(x.ok);return x.run;}
function legacyPeerNode(run) {
 // Saves from before student ambitions and the two-Genin encounter path remain playable.
 for(const student of run.squad)delete student.hidden.goal;
 delete (run.missions.activeMission.herb||run.missions.activeMission.cat).routeMap.minimumRecoveryStage;
 return relationshipNode(run);
}
test('relationship participants and response persist across reload; gains survive withdrawal without duplicate memories',()=>{
 for(let r of [fresh('social'),herbRun()]){
  r=legacyPeerNode(r);const field=r.missions.activeMission.herb||state(r),m=field.routeMap.moment;
  m.kind='help';const original=JSON.stringify(r),before=relationshipEdge(r,m.fromId,m.towardId);
  const x=resolveRouteNode(r,{mode:'natural'},'1:0');assert.ok(x.ok);assert.equal(JSON.stringify(r),original);
  assert.deepEqual(resolveRouteNode(JSON.parse(original),{mode:'natural'},'1:0'),x);
  const after=relationshipEdge(x.run,m.fromId,m.towardId);assert.ok(after.trust>before.trust);assert.equal(resolveRouteNode(x.run,{mode:'natural'},'1:0').ok,false);
  const hydrated=ensureRelationshipState(JSON.parse(JSON.stringify(x.run)));assert.equal(relationshipEdge(hydrated,m.fromId,m.towardId).trust,after.trust);
  const back=withdrawRoute(hydrated).run,filed=back.missions.activeMission.herb?fileHerb(back):fileCat(back);assert.ok(filed.ok);assert.equal(relationshipEdge(filed.run,m.fromId,m.towardId).trust,after.trust);
 }
});
test('relationship moments reject invalid responses and unavailable pairs; refocusing makes no changes',()=>{
 let r=legacyPeerNode(fresh('space')),m=state(r).routeMap.moment;
 assert.equal(resolveRouteNode(r,{mode:'fake'},'1:0').ok,false);
 const before=relationshipEdge(r,m.fromId,m.towardId);const x=resolveRouteNode(r,{mode:'space'},'1:0');assert.deepEqual(relationshipEdge(x.run,m.fromId,m.towardId),before);
 state(r).actors.find(a=>a.id===m.fromId).hp=0;assert.equal(resolveRouteNode(r,{mode:'guide'},'1:0').ok,false);
 const alone=fresh();state(alone).actors=state(alone).actors.filter(a=>a.id==='player-jonin'||a.id===alone.squad[0].id);const adapted=legacyPeerNode(alone);assert.equal(state(adapted).routeMap.nodes[0].event,'rest');
});
test('loose strap uses practical options with its original seeded guide results and never transfers rations',()=>{
 assert.equal(FIELD_ENCOUNTER_TITLES.help, 'A Loose Strap');
 assert.equal(FIELD_ENCOUNTER_TITLES.handoff, 'A Hand Without Asking');
 const scene=readFileSync(new URL('../src/BetweenSquadmates.jsx',import.meta.url),'utf8');
 assert.match(scene,/help:\s*\{[^\n]*sceneKind: 'strap'/);
 assert.match(scene,/handoff:\s*\{[^\n]*sceneKind: 'help'/);
 for(const herb of [false,true]){
  const guideCases=new Set();
  for(let i=0;i<30 && guideCases.size<2;i++){
   const seed='strap-practical-'+i;
   const active=legacyPeerNode(herb?herbRun('D',seed):fresh(seed));
   const field=fieldOf(active),m=field.routeMap.moment;
   if(m?.kind!=='help')continue;
   const student=active.squad.find(s=>s.id===m.fromId);
   student.hidden.coreTrait='Curious';
   student.visible.coreTrait='Curious';
   student.coreTrait='Curious';
   field.inventory={...field.inventory,'chakra-ration':2};
   field.carriedPacks={[m.fromId]:{'chakra-ration':2},[m.towardId]:{}};
   const opts=relationshipChoicesFor(m);
   assert.deepEqual(opts.map(c=>[c.id,c.title]),[['guide','Show a sturdier knot'],['natural','Let them finish'],['space','Call the squad onward']]);
   assert.doesNotMatch(opts.map(c=>c.title+' '+c.detail).join(' '),/hear both sides|resolve|tension|handoff/i);
   const before=relationshipEdge(active,m.fromId,m.towardId),reverse=relationshipEdge(active,m.towardId,m.fromId);
   const mentor=relationshipEdge(active,m.fromId,mentorId);
   const expectedGuide=rngFromSeed(m.id+':response')()<Math.max(.1,Math.min(.9,.6+(mentor.trust-50)*.004-before.friction*.004));
   guideCases.add(expectedGuide);
   const original=JSON.stringify(active);
   for(const [mode,expected,copy] of [
    ['guide',expectedGuide?'professional-respect':null,expectedGuide?/sturdier knot/i:/usual knot/i],
    ['natural','protective-trust',/finishes fastening the strap/i],
    ['space',null,/cinches the strap/i]
   ]){
    const reply=resolveRouteNode(JSON.parse(original),{mode},'1:0');
    assert.ok(reply.ok,reply.reason);
    const now=fieldOf(reply.run),result=now.routeMap.outcome;
    assert.match(result.text,copy);
    assert.doesNotMatch(result.text,/tension|conversation unfinished|does not take the suggestion|took over the rations/i);
    assert.equal(result.response,mode);
    assert.equal(now.routeMap.packHandoff,undefined);
    assert.deepEqual(now.carriedPacks,field.carriedPacks);
    assert.deepEqual(now.inventory,field.inventory);
    assert.deepEqual(now.actors,field.actors);
    assert.deepEqual(reply.run.squad.map(s=>s.development.fatigue),active.squad.map(s=>s.development.fatigue));
    const after=relationshipEdge(reply.run,m.fromId,m.towardId);
    if(expected){
     assert.equal(after.memories.length,before.memories.length+1);
     assert.equal(after.memories.at(-1).type,expected);
     const delta=['trust','respect','familiarity','friction','rivalry'].map(k=>after[k]-before[k]);
     assert.deepEqual(delta,expected==='professional-respect'?[1,4,2,0,0]:[4,2,2,0,0]);
    }else assert.deepEqual(after,before);
    assert.deepEqual(relationshipEdge(reply.run,m.towardId,m.fromId),reverse);
    assert.equal(resolveRouteNode(reply.run,{mode},'1:0').ok,false);
   }
   assert.equal(JSON.stringify(active),original);
  }
  assert.deepEqual([...guideCases].sort(),[false,true]);
 }
});
test('competitive personality and prior trust turn disagreement into rivalry instead of forced friendship',()=>{
 let r=legacyPeerNode(fresh('rivalry')),m=state(r).routeMap.moment;m.kind='disagreement';r.squad.find(s=>s.id===m.fromId).hidden.coreTrait='Competitive';r=ensureRelationshipState(r);
 const edge=Object.values(r.relationships.edges).find(e=>e.fromId===m.fromId&&e.towardId===m.towardId);edge.trust=60;
 const x=resolveRouteNode(r,{mode:'natural'},'1:0');assert.ok(x.ok);assert.ok(relationshipEdge(x.run,m.fromId,m.towardId).rivalry>edge.rivalry);assert.match((state(x.run).routeMap.outcome.text),/challenges/);
});

import {createFieldMoment, hasFieldMomentPair, relationshipChoicesFor} from '../src/fieldRelationships.js';
import {buildStudentDevelopmentRecord} from '../src/ninjaDevelopment.js';
const momentRoute = run => (run.missions.activeMission.herb || state(run)).routeMap;

const mentorId = 'player-jonin';
const fieldOf = run => run.missions.activeMission.herb || state(run);

function signInvestigation(kind, seed, investigators, prepare = () => {}) {
 const herb = kind === 'herb';
 let run = herb ? herbMid(herbRun('D',seed)) : toMid(fresh(seed));
 const modes = herb ? ['leaves','soil','tracks'] : ['witness','prints','survey'];
 prepare(run);
 investigators.forEach((investigator,i) => {
  const actorId = investigator === mentorId ? mentorId : run.squad[investigator].id;
  const result=resolveRouteNode(run,{mode:modes[i],actorId},'6:0');
  assert.ok(result.ok,result.reason);
  run=result.run;
 });
 const signed=resolveRouteNode(run,{mode:'leave'},'6:0');
 assert.ok(signed.ok,signed.reason);
 return signed.run;
}

function discussNewNote(signed) {
 const run=dismissRouteOutcome(signed).run;
 const stage=momentRoute(run).nodes.find(node=>routeStatus(momentRoute(run),node)==='Reachable');
 stage.event='relationship';
 const result=enterRouteNode(run,stage.id);
 assert.ok(result.ok,result.reason);
 return result.run;
}

function enterContestTestStop(run, event) {
 const route = momentRoute(run);
 const node = route.nodes.find(item => routeStatus(route, item) === 'Reachable');
 node.event = event;
 const result = enterRouteNode(run, node.id);
 assert.ok(result.ok, result.reason);
 return result.run;
}

function completeContestTestStop(run, choice) {
 const result = resolveRouteNode(run, choice, momentRoute(run).active);
 assert.ok(result.ok, result.reason);
 return result.run;
}

test('both routes record a real paired drill and apply each friendly contest response exactly once', () => {
 for (const run of [fresh('contest-cat'), herbRun('D','contest-herb')]) {
  const [a,b,c] = run.squad.map(student => student.id);
  run.squad[0].development.fatigue = 13;
  run.squad[1].development.fatigue = 9;
  const camp = enterContestTestStop(run, 'rest');
  const practice = {mode:'trail-knots', fromId:a, towardId:b};
  const original = JSON.stringify(camp);
  for (const wrong of [{...practice,towardId:a}, {...practice,fromId:mentorId,towardId:mentorId}, {...practice,towardId:'missing'}]) {
   assert.equal(resolveRouteNode(camp, wrong, momentRoute(camp).active).ok, false);
  }
  for (const mode of ['rest','skip']) {
   const rested = completeContestTestStop(camp, {mode});
   assert.equal(rested.relationships?.trailKnotDrills, undefined);
   assert.notEqual(createFieldMoment(rested, '2:0').kind, 'contest');
  }
  const practiced = completeContestTestStop(camp, practice);
  assert.equal(JSON.stringify(camp), original);
  assert.deepEqual(completeContestTestStop(JSON.parse(original), practice), practiced);
  const source = practiced.relationships.trailKnotDrills[0];
  assert.deepEqual(momentRoute(practiced).outcome.trailKnotDrill, source);
  assert.deepEqual([source.fromId,source.towardId], [a,b]);
  assert.equal(resolveRouteNode(practiced, practice, '1:0').ok, false);
  const invitation = enterContestTestStop(dismissRouteOutcome(practiced).run, 'relationship');
  const moment = momentRoute(invitation).moment;
  assert.equal(moment.kind, 'contest');
  assert.deepEqual([moment.sourceDrillId,moment.fromId,moment.towardId], [source.id,a,b]);
  assert.ok(moment.sourceLabel.includes(source.mission));
  assert.deepEqual(relationshipChoicesFor(moment).map(choice => choice.id), ['match','team','decline']);
  const before = JSON.stringify(invitation);
  for (const mode of ['match','team','decline']) {
   const saved = completeContestTestStop(invitation, {mode});
   assert.equal(JSON.stringify(invitation), before);
   assert.deepEqual(completeContestTestStop(JSON.parse(before), {mode}), saved);
   assert.equal(resolveRouteNode(saved, {mode}, momentRoute(invitation).active).ok, false);
   assert.equal(saved.relationships.trailKnotDrills[0].response, mode);
   assert.equal(saved.relationships.trailKnotDrills[0].id, source.id);
   assert.notEqual(createFieldMoment(saved, '3:0').kind, 'contest');
   const rows = momentRoute(saved).outcome.rows;
   for (const id of [a,b,c]) {
    const old = invitation.squad.find(member => member.id === id);
    const actual = saved.squad.find(member => member.id === id);
    const cost = mode !== 'decline' && id !== c ? 1 : 0;
    assert.equal(actual.development.fatigue, old.development.fatigue + cost);
    if (cost) assert.ok(rows.some(row => row.includes(actual.name) && row.includes('Fatigue ' + old.development.fatigue + ' → ' + actual.development.fatigue)));
   }
   const af = relationshipEdge(saved,a,b), bf = relationshipEdge(saved,b,a);
   if (mode === 'match') {
    assert.deepEqual(af, relationshipEdge(invitation,a,b));
    assert.equal(bf.memories.at(-1).type, 'rivalry-inspiration');
    assert.equal(bf.memories.at(-1).sourceMemoryId, source.id);
    assert.ok(bf.rivalry > relationshipEdge(invitation,b,a).rivalry);
   } else if (mode === 'team') {
    assert.equal(af.memories.at(-1).type, 'shared-responsibility');
    assert.equal(af.memories.at(-1).sourceMemoryId, source.id);
    assert.equal(bf.memories.at(-1).sourceMemoryId, source.id);
    assert.ok(af.trust > relationshipEdge(invitation,a,b).trust);
    assert.ok(bf.trust > relationshipEdge(invitation,b,a).trust);
   } else {
    assert.deepEqual(af, relationshipEdge(invitation,a,b));
    assert.deepEqual(bf, relationshipEdge(invitation,b,a));
    assert.deepEqual(rows, ['No relationship values changed.']);
   }
   const ended = withdrawRoute(saved).run;
   const filed = ended.missions.activeMission.herb ? fileHerb(ended) : fileCat(ended);
   assert.ok(filed.ok, filed.reason);
   assert.deepEqual(filed.run.relationships.trailKnotDrills, saved.relationships.trailKnotDrills);
  }
 }
});

test('a friendly round rechecks the source, the deployment and both Genin at confirmation', () => {
 const base = fresh('contest-gates');
 const [a,b] = base.squad.map(member => member.id);
 const camp = enterContestTestStop(base, 'rest');
 const done = completeContestTestStop(camp, {mode:'trail-knots',fromId:a,towardId:b});
 const invitation = enterContestTestStop(dismissRouteOutcome(done).run, 'relationship');
 const drill = run => run.relationships.trailKnotDrills[0];
 for (const change of [
  run => { drill(run).response = 'decline'; },
  run => { drill(run).id += '-other'; },
  run => { drill(run).task = 'packing'; },
  run => { drill(run).day += 1; },
  run => { momentRoute(run).visited = []; },
  run => { drill(run).fromId = b; },
  run => { state(run).actors = state(run).actors.filter(actor => actor.id !== a); },
  run => { state(run).actors.find(actor => actor.id === b).hp = 0; },
  run => { run.squad[0].hospitalized = true; },
  run => { run.squad[1].rank = 'Chūnin'; },
  run => { run.squad[1].development.fatigue = 100; }
 ]) {
  const run = structuredClone(invitation);
  change(run);
  const before = JSON.stringify(run);
  assert.equal(resolveRouteNode(run, {mode:'match'}, momentRoute(run).active).ok, false);
  assert.notEqual(createFieldMoment(run, '3:0')?.kind, 'contest');
  assert.equal(JSON.stringify(run), before);
 }
});

test('the latest eligible drill leads this outing, passing defers it, and filing requires fresh practice', () => {
 const run = fresh('contest-callbacks');
 const [a,b,c] = run.squad.map(member => member.id);
 const first = completeContestTestStop(enterContestTestStop(run,'rest'), {mode:'trail-knots',fromId:a,towardId:b});
 const secondCamp = enterContestTestStop(dismissRouteOutcome(first).run, 'rest');
 const second = completeContestTestStop(secondCamp, {mode:'trail-knots',fromId:c,towardId:b});
 const [older,newer] = second.relationships.trailKnotDrills;
 const invited = enterContestTestStop(dismissRouteOutcome(second).run, 'relationship');
 assert.equal(momentRoute(invited).moment.sourceDrillId, newer.id);
 const passed = completeContestTestStop(invited,{mode:'skip'});
 assert.equal(passed.relationships.trailKnotDrills[1].response, undefined);
 const again = enterContestTestStop(dismissRouteOutcome(passed).run, 'relationship');
 assert.equal(momentRoute(again).moment.sourceDrillId,newer.id);
 const declined = completeContestTestStop(again,{mode:'decline'});
 assert.equal(createFieldMoment(declined,'5:0').sourceDrillId,older.id);
 const filed = fileCat(withdrawRoute(declined).run).run;
 const herb = deployHerb(acceptHerb(filed).run,{branching:true}).run;
 assert.notEqual(createFieldMoment(herb, '1:0').kind, 'contest');
 const newDrill = completeContestTestStop(enterContestTestStop(herb,'rest'), {mode:'trail-knots',fromId:a,towardId:b});
 const newMoment = createFieldMoment(newDrill, '2:0');
 assert.equal(newMoment.kind,'contest');
 assert.notEqual(newMoment.sourceDrillId,older.id);
});

function deployKnotPair(kind, {id: artSetId, gender} = GENIN_ART_POOL[0]) {
 const seed = 'mentor-contest-' + kind + '-' + artSetId;
 const squad = generateSquad(seed);
 const student = squad[0];
 student.gender = gender;
 student.visualProfile.artSetId = artSetId;
 delete student.hidden.goal; // Isolate the contest from an existing ambition encounter.
 const base = ensureMissionState(ensureIntegratedRun({seed,day:1,squad,
  jonin:{name:'Mika Tsuru',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu',fatigue:13}
 }));
 base.squad[0].development.fatigue = 9;
 const accepted = (kind === 'cat' ? acceptCat : acceptHerb)(base);
 assert.ok(accepted.ok,accepted.reason);
 let draft = beginMissionDeployment(accepted.run);
 for (const [index,id] of [mentorId,student.id].entries()) {
  const slot = setMissionDeploymentSlot(draft,index,id);
  assert.ok(slot.ok,slot.reason);
  draft = slot.run;
 }
 const leader = setMissionDeploymentLeader(draft,mentorId);
 assert.ok(leader.ok,leader.reason);
 const deployed = (kind === 'cat' ? deployCat : deployHerb)(leader.run,{branching:true});
 assert.ok(deployed.ok,deployed.reason);
 assert.deepEqual(fieldOf(deployed.run).actors.map(actor => actor.id),[mentorId,student.id]);
 return deployed.run;
}

for (const kind of ['cat','herb']) test(`${kind}: all nine Genin can practice and settle trail knots with the deployed Jōnin in both role orders`, () => {
 for (const appearance of GENIN_ART_POOL) for (const mentorFirst of [false,true]) {
  const run = deployKnotPair(kind,appearance);
  assert.equal(run.squad[0].visualProfile.artSetId,appearance.id);
  assert.deepEqual(new Set(trailKnotPartners(run).map(actor => actor.id)),new Set([mentorId,run.squad[0].id]));
  assert.equal(hasFieldMomentPair(run),false);
  const [student, reserve] = run.squad;
  const ids = mentorFirst ? [mentorId, student.id] : [student.id, mentorId];
  const names = mentorFirst ? [run.jonin.name, student.name] : [student.name, run.jonin.name];
  const camp = enterContestTestStop(run,'rest');
  const practice = {mode:'trail-knots',fromId:ids[0],towardId:ids[1]};
  const ordinary = completeContestTestStop(camp,{mode:'rest'});
  assert.equal(hasFieldMomentPair(ordinary),false);
  assert.equal(resolveRouteNode(camp,{...practice,towardId:reserve.id},momentRoute(camp).active).ok,false);
  const practiced = completeContestTestStop(camp,practice);
  const [source] = practiced.relationships.trailKnotDrills;
  assert.deepEqual([source.fromId,source.towardId],ids);
  assert.deepEqual([source.fromName,source.towardName],names);
  assert.deepEqual(momentRoute(practiced).outcome.trailKnotDrill,source);
  assert.deepEqual(momentRoute(practiced).outcome.recovery,momentRoute(ordinary).outcome.recovery);
  assert.deepEqual(practiced.squad,ordinary.squad);
  assert.deepEqual(practiced.jonin,ordinary.jonin);
  assert.deepEqual(practiced.relationships.edges,ensureRelationshipState(ordinary).relationships.edges);

  const restored = ensureRelationshipState(JSON.parse(JSON.stringify(practiced)));
  assert.equal(hasFieldMomentPair(restored),true);
  const invitation = enterContestTestStop(dismissRouteOutcome(restored).run,'relationship');
  const {active,moment} = momentRoute(invitation);
  assert.equal(moment.kind,'contest');
  assert.equal(moment.sourceDrillId,source.id);
  assert.deepEqual([moment.fromId,moment.towardId],ids);
  assert.deepEqual([moment.fromName,moment.towardName],names);
  assert.ok(moment.sourceLabel.includes(source.mission));
  assert.ok(names.every(name => moment.sourceIncident.includes(name)));
  assert.deepEqual(relationshipChoicesFor(moment).map(choice => choice.id),['match','team','decline']);

  const before = JSON.stringify(invitation);
  const forwardEdge = relationshipEdge(invitation,...ids);
  const reverseIds = [...ids].reverse();
  const reverseEdge = relationshipEdge(invitation,...reverseIds);
  for (const mode of ['match','team','decline']) {
   const saved = completeContestTestStop(invitation,{mode});
   const receipt = momentRoute(saved).outcome;
   const [resolvedDrill] = saved.relationships.trailKnotDrills;
   assert.equal(JSON.stringify(invitation),before);
   assert.deepEqual(completeContestTestStop(JSON.parse(before),{mode}),saved);
   assert.deepEqual(resolvedDrill,{...source,response:mode});
   assert.equal(resolveRouteNode(saved,{mode},active).ok,false);
   assert.equal(hasFieldMomentPair(saved),false);
   const fatigueCost = Number(mode !== 'decline');
   assert.equal(saved.jonin.fatigue,invitation.jonin.fatigue+fatigueCost);
   assert.equal(saved.squad[0].development.fatigue,invitation.squad[0].development.fatigue+fatigueCost);
   assert.deepEqual(saved.squad.slice(1),invitation.squad.slice(1));
   const forward = relationshipEdge(saved,...ids);
   const reverse = relationshipEdge(saved,...reverseIds);
   if (fatigueCost) {
    for (const owner of [invitation.jonin,invitation.squad[0]]) {
     const fatigue = owner.development?.fatigue ?? owner.fatigue;
     assert.ok(receipt.rows.includes(`${owner.name} · Fatigue ${fatigue} → ${fatigue+1}`));
    }
   }
   if (mode === 'match') {
    assert.deepEqual(forward,forwardEdge);
    assert.equal(reverse.memories.at(-1).type,'rivalry-inspiration');
    assert.equal(reverse.memories.at(-1).sourceMemoryId,source.id);
    assert.ok(reverse.rivalry > reverseEdge.rivalry);
   } else if (mode === 'team') {
    for (const [edge,original] of [[forward,forwardEdge],[reverse,reverseEdge]]) {
     assert.equal(edge.memories.at(-1).type,'shared-responsibility');
     assert.equal(edge.memories.at(-1).sourceMemoryId,source.id);
     assert.ok(edge.trust > original.trust);
    }
   } else {
    assert.deepEqual(forward,forwardEdge);
    assert.deepEqual(reverse,reverseEdge);
    assert.deepEqual(receipt.rows,['No relationship values changed.']);
   }
   const filed = (kind === 'cat' ? fileCat : fileHerb)(withdrawRoute(saved).run);
   assert.ok(filed.ok,filed.reason);
   assert.deepEqual(filed.run.relationships.trailKnotDrills,[resolvedDrill]);
   for (const [direction,edge] of [[ids,forward],[reverseIds,reverse]]) {
    assert.deepEqual(relationshipEdge(filed.run,...direction),edge);
   }
  }
 }
});

test('a mentor contest rechecks both available participants and the original Recovery at offer and confirmation', () => {
 for (const kind of ['cat','herb']) {
  const run = deployKnotPair(kind);
  const first = enterContestTestStop(run,'rest');
  const studentId = run.squad[0].id;
  const practice = {mode:'trail-knots',fromId:mentorId,towardId:studentId};
  const loseMentor = [
   save => { fieldOf(save).actors = fieldOf(save).actors.filter(actor => actor.id !== mentorId); },
   save => { fieldOf(save).actors.find(actor => actor.id === mentorId).hp = 0; },
   save => { save.jonin.hospitalized = true; },
   save => { save.jonin.injury = true; },
   save => { save.jonin.dead = true; }
  ];
  for (const invalidate of loseMentor) {
   const save = structuredClone(first);
   invalidate(save);
   assert.ok(!trailKnotPartners(save).some(actor => actor.id === mentorId));
   assert.equal(resolveRouteNode(save,practice,momentRoute(save).active).ok,false);
  }
  const practiced = completeContestTestStop(first,practice);
  const ready = dismissRouteOutcome(practiced).run;
  const opened = enterContestTestStop(structuredClone(ready),'relationship');
  assert.equal(momentRoute(opened).moment.kind,'contest');

  const passed = completeContestTestStop(opened,{mode:'skip'});
  assert.equal(passed.relationships.trailKnotDrills[0].response,undefined);
  assert.equal(enterContestTestStop(dismissRouteOutcome(passed).run,'relationship')
   .missions.activeMission[kind].routeMap.moment.sourceDrillId,practiced.relationships.trailKnotDrills[0].id);

  for (const invalidate of [...loseMentor,
   save => { save.squad[0].rank = 'Chūnin'; },
   save => { save.jonin.fatigue = 100; },
   save => { save.relationships.trailKnotDrills[0].missionId += '-previous'; },
   save => { momentRoute(save).nodes[0].event = 'supplies'; }
  ]) {
   const pending = structuredClone(ready), active = structuredClone(opened);
   invalidate(pending);
   invalidate(active);
   assert.equal(hasFieldMomentPair(pending),false);
   assert.notEqual(createFieldMoment(pending,'2:0')?.kind,'contest');
   const snapshot = structuredClone(active);
   const result = resolveRouteNode(active,{mode:'match'},momentRoute(active).active);
   assert.equal(result.ok,false);
   assert.deepEqual(active,snapshot);
  }
 }
});

test('the signed investigation records actual investigators and gates credit disputes by the saved byline on both contracts', () => {
 for (const kind of ['cat','herb']) {
  const missed = kind === 'cat' ? 'field-credit-qa-cat-5' : 'field-credit-qa-herb-0';
  const shared = 'field-credit-qa-'+kind+'-1';
  const signed=signInvestigation(kind,missed,[0,1]);
  const [note]=signed.relationships.fieldCreditNotes;
  assert.equal(note.findings.length,2);
  assert.deepEqual(note.findings.map(x=>x.actorId),[note.fromId,note.towardId]);
  assert.deepEqual(note.creditedIds,[note.towardId]);
  assert.deepEqual(momentRoute(signed).outcome.fieldCreditNote,note);
  assert.ok(momentRoute(signed).outcome.text.includes(note.writtenText));
  const active=discussNewNote(signed), map=momentRoute(active);
  assert.equal(map.moment.kind,'credit');
  assert.equal(map.moment.sourceNoteId,note.id);
  assert.deepEqual(map.moment.sourceContributions,[note.fromContribution,note.towardContribution]);
  assert.equal(map.moment.sourceByline,note.writtenText);
  const expected=['both','explain','pass'];
  assert.deepEqual(relationshipChoicesFor(map.moment).map(item=>item.id),expected);
  for(const mode of expected){
   const result=resolveRouteNode(active,{mode},map.active);
   assert.ok(result.ok,result.reason);
   const saved=ensureRelationshipState(JSON.parse(JSON.stringify(result.run)));
   const record=saved.relationships.fieldCreditNotes[0],receipt=momentRoute(saved).outcome;
   assert.equal(record.response,mode);
   assert.equal(receipt.response,mode);
   assert.deepEqual(record.findings,note.findings);
   assert.deepEqual(relationshipEdge(saved,note.towardId,note.fromId),relationshipEdge(active,note.towardId,note.fromId));
   const before=relationshipEdge(active,note.fromId,note.towardId),after=relationshipEdge(saved,note.fromId,note.towardId);
   if(mode==='both'){
    assert.deepEqual(record.creditedIds,[note.fromId,note.towardId]);
    assert.equal(record.originalWrittenText,note.writtenText);
    assert.ok(record.writtenText.includes(note.fromName) && record.writtenText.includes(note.towardName));
    assert.ok(receipt.text.includes(record.writtenText));
    assert.equal(after.respect,before.respect+4);assert.equal(after.friction,before.friction-2);
   }else{
    assert.deepEqual(record.creditedIds,note.creditedIds);assert.equal(record.writtenText,note.writtenText);
    if(mode==='explain'){assert.equal(after.respect,before.respect+4);assert.equal(after.friction,before.friction);}
    else assert.deepEqual(after,before);
   }
   assert.deepEqual(momentRoute(signed).outcome.fieldCreditNote,note);
   assert.equal(resolveRouteNode(saved,{mode},map.active).ok,false);
   assert.notEqual(createFieldMoment(saved,'9:0').kind,'credit');
  }
  const fair=signInvestigation(kind,shared,[0,1]);
  assert.equal(fair.relationships.fieldCreditNotes[0].creditedIds.length,2);
  assert.notEqual(momentRoute(discussNewNote(fair)).moment.kind,'credit');
  assert.equal(signInvestigation(kind,missed,[0,0]).relationships?.fieldCreditNotes,undefined);
 }
});

const creditSeeds = {cat:'field-credit-qa-cat-5', herb:'field-credit-qa-herb-0'};
function focusMentorInvestigation(run) {
 const student = run.squad[0];
 const mentor = fieldOf(run).actors.find(actor => actor.id === mentorId);
 run.jonin.name = mentor.name = 'Mika Tsuru';
 run.jonin.coreTrait = 'Proud';
 student.hidden.coreTrait = 'Patient';
 delete student.hidden.goal;
 fieldOf(run).actors = fieldOf(run).actors.filter(actor => actor.id === mentor.id || actor.id === student.id);
 for (const actor of fieldOf(run).actors) {
  for (const stat of ['Perception','Control','Resolve','Agility']) actor.stats[stat] = 100;
 }
}

test('both D-rank investigation logs can produce a playable credit dispute in either mentor/student direction', () => {
 for (const kind of ['cat','herb']) {
  for (const mentorFirst of [false,true]) {
   const order = mentorFirst ? [mentorId,0] : [0,mentorId];
   const signed = signInvestigation(kind,creditSeeds[kind],order,focusMentorInvestigation);
   const [note] = signed.relationships.fieldCreditNotes;
   const expectedIds = order.map(member => member === mentorId ? mentorId : signed.squad[member].id);
   const expectedNames = order.map(member => member === mentorId ? signed.jonin.name : signed.squad[member].name);
   const expectedActions = kind === 'cat' ? ['witness','prints'] : ['leaves','soil'];
   assert.deepEqual([note.fromId,note.towardId],expectedIds);
   assert.deepEqual([note.fromName,note.towardName],expectedNames);
   assert.deepEqual(note.findings.map(check => [check.actorId,check.action]),
    expectedIds.map((id,i) => [id,expectedActions[i]]));
   assert.deepEqual(note.creditedIds,[note.towardId]);
   assert.ok(note.writtenText.includes(note.towardName) && !note.writtenText.includes(note.fromName));
   assert.deepEqual(momentRoute(signed).outcome.fieldCreditNote,note);

   const quiet = structuredClone(signed);
   quiet.relationships.fieldCreditNotes = [];
   assert.equal(hasFieldMomentPair(quiet),false);
   assert.equal(hasFieldMomentPair(signed),true);
   const active = discussNewNote(signed);
   const map = momentRoute(active);
   const scene = map.moment;
   assert.equal(scene.kind,'credit');
   assert.deepEqual([scene.fromId,scene.towardId],[note.fromId,note.towardId]);
   assert.deepEqual([scene.fromName,scene.towardName],expectedNames);
   assert.equal(scene.sourceNoteId,note.id);
   assert.deepEqual(scene.sourceContributions,[note.fromContribution,note.towardContribution]);
   assert.equal(scene.sourceByline,note.writtenText);
   assert.deepEqual(relationshipChoicesFor(scene).map(choice => choice.id),['both','explain','pass']);

   const before = relationshipEdge(active,note.fromId,note.towardId);
   const reverse = relationshipEdge(active,note.towardId,note.fromId);
   const snapshot = JSON.stringify(active);
   for (const mode of ['both','explain','pass','skip']) {
    const reply = resolveRouteNode(active,{mode},map.active);
    assert.ok(reply.ok,reply.reason);
    assert.equal(JSON.stringify(active),snapshot);
    assert.deepEqual(resolveRouteNode(JSON.parse(snapshot),{mode},map.active),reply);
    const saved = ensureRelationshipState(JSON.parse(JSON.stringify(reply.run)));
    const updated = saved.relationships.fieldCreditNotes[0];
    const receipt = momentRoute(saved).outcome;
    assert.deepEqual(updated.findings,note.findings);
    assert.equal(updated.response,mode === 'skip' ? undefined : mode);
    assert.deepEqual(updated.creditedIds,mode === 'both' ? expectedIds : note.creditedIds);
    assert.deepEqual(receipt,momentRoute(reply.run).outcome);
    assert.deepEqual(relationshipEdge(saved,note.towardId,note.fromId),reverse);
    const after = relationshipEdge(saved,note.fromId,note.towardId);
    if (mode === 'both') {
     assert.equal(updated.originalWrittenText,note.writtenText);
     assert.ok(expectedNames.every(name => updated.writtenText.includes(name)));
     assert.equal(updated.writtenText,note.heading + ' · All verified findings credited to ' + expectedNames.join(' and ') + '.');
     assert.equal(after.respect,before.respect+4);
     assert.equal(after.friction,before.friction-2);
    } else {
     assert.equal(updated.writtenText,note.writtenText);
     if (mode === 'explain') {
      assert.equal(after.respect,before.respect+4);
      assert.equal(after.friction,before.friction);
     } else assert.deepEqual(after,before);
    }
    assert.equal(resolveRouteNode(saved,{mode},map.active).ok,false);
    assert.deepEqual(signed.relationships.fieldCreditNotes[0],note);
    const filed = (kind === 'cat' ? fileCat : fileHerb)(withdrawRoute(saved).run);
    assert.ok(filed.ok,filed.reason);
    const [held] = filed.run.relationships.fieldCreditNotes;
    assert.deepEqual(held,updated);
    assert.deepEqual(relationshipEdge(filed.run,note.fromId,note.towardId),after);
   }
  }
 }
});

test('mentor credit checks deployment, rank, the two actual contributors and the saved byline at confirmation', () => {
 for (const kind of ['cat','herb']) {
  const signed = signInvestigation(kind,creditSeeds[kind],[0,mentorId],focusMentorInvestigation);
  const original = signed.relationships.fieldCreditNotes[0];
  const note = run => run.relationships.fieldCreditNotes[0];
  const studentId = signed.squad[0].id;
  for (const invalidate of [
   run => { fieldOf(run).actors = fieldOf(run).actors.filter(actor => actor.id !== mentorId); },
   run => { fieldOf(run).actors.find(actor => actor.id === studentId).hp = 0; },
   run => { run.jonin.hospitalized = true; },
   run => { run.squad[0].rank = 'Chūnin'; },
   run => { note(run).creditedIds.push(studentId); },
   run => { delete note(run).findings; },
   run => { note(run).findings[1].actorId = run.squad[1].id; },
   run => { note(run).findings.push({...note(run).findings[0],actorId:run.squad[1].id}); }
  ]) {
   const active = discussNewNote(signed), beforeDraw = structuredClone(signed);
   invalidate(active);
   invalidate(beforeDraw);
   const untouched = JSON.stringify(active);
   assert.equal(resolveRouteNode(active,{mode:'both'},momentRoute(active).active).ok,false);
   assert.equal(JSON.stringify(active),untouched);
   assert.equal(hasFieldMomentPair(beforeDraw),false);
   assert.notEqual(createFieldMoment(beforeDraw,'8:0')?.sourceNoteId,original.id);
  }
  const shared = signInvestigation(kind,'field-credit-qa-'+kind+'-1',[0,mentorId],focusMentorInvestigation);
  assert.equal(shared.relationships.fieldCreditNotes[0].creditedIds.length,2);
  assert.equal(hasFieldMomentPair(shared),false);
  const alone = signInvestigation(kind,creditSeeds[kind],[mentorId,mentorId],focusMentorInvestigation);
  assert.equal(alone.relationships?.fieldCreditNotes,undefined);
 }
});

test('a Proud student remembers the precise omitted work on a later mission, while skipping leaves the original note unanswered', () => {
 const signed=signInvestigation('cat','field-credit-qa-cat-8',[1,0]);
 const active=discussNewNote(signed), moment=momentRoute(active).moment;
 assert.equal(active.squad.find(s=>s.id===moment.fromId).hidden.coreTrait,'Proud');
 for(const mode of ['pass','skip']){
  const result=resolveRouteNode(active,{mode},momentRoute(active).active);assert.ok(result.ok,result.reason);
  const note=result.run.relationships.fieldCreditNotes[0];
  assert.equal(note.response,mode==='pass'?'pass':undefined);
  assert.notEqual(createFieldMoment(result.run,'10:0').kind,'credit');
  const filed=fileCat(withdrawRoute(dismissRouteOutcome(result.run).run).run).run;
  const returned=relationshipNode(deployHerb(acceptHerb(filed).run,{branching:true}).run);
  const callback=momentRoute(returned).moment;
  assert.deepEqual([callback.fromId,callback.towardId],[note.fromId,note.towardId]);
  if(mode==='skip'){assert.equal(callback.kind,'credit');assert.equal(callback.sourceNoteId,note.id);continue;}
  const edge=relationshipEdge(returned,note.fromId,note.towardId),dispute=edge.openDisagreements[0];
  assert.equal(dispute.sourceMemoryId,note.id);assert.equal(dispute.positive,false);
  assert.equal(callback.kind,'reconciliation');assert.equal(callback.sourceMemoryId,dispute.id);
  assert.ok(callback.sourceIncident.includes(note.fromContribution) && callback.sourceIncident.includes(note.writtenText));
  const closure=resolveRouteNode(returned,{mode:'mediate'},'1:0');
  assert.ok(closure.ok,closure.reason);assert.match(momentRoute(closure.run).outcome.text,/missing name/);
  assert.equal(relationshipEdge(closure.run,note.fromId,note.towardId).openDisagreements.length,0);
  assert.deepEqual(closure.run.relationships.fieldCreditNotes[0],note);
 }
});

test('the credit response rechecks the original note and both available deployed Genin at confirmation', () => {
 const signed=signInvestigation('cat','field-credit-qa-cat-5',[0,1]);
 for(const change of [
  run=>{run.relationships.fieldCreditNotes=[];},
  run=>{run.relationships.fieldCreditNotes[0].findings.pop();},
  run=>{run.relationships.fieldCreditNotes[0].creditedIds.push(run.squad[0].id);},
  run=>{run.squad[0].hospitalized=true;},
  run=>{state(run).actors.find(a=>a.id===run.squad[1].id).hp=0;},
  run=>{run.squad[0].rank='Chūnin';}
 ]){
  const run=discussNewNote(signed);change(run);
  const serialized=JSON.stringify(run);
  assert.equal(resolveRouteNode(run,{mode:'both'},momentRoute(run).active).ok,false);
  assert.equal(JSON.stringify(run),serialized);
  const beforeDraw=structuredClone(signed);change(beforeDraw);
  assert.notEqual(createFieldMoment(beforeDraw,'8:0')?.kind,'credit');
 }
});

function priorDisagreement(run, suffix = 'first') {
 const [a,b] = run.squad;
 return {id:'earlier:repeat:2:' + suffix, type:'field-disagreement', positive:false, trigger:'disagreement',
  fromId:a.id, fromName:a.name, towardId:b.id, towardName:b.name, missionId:'earlier:repeat:2',
  mission:'A previous patrol', day:1, incident:'They disagreed about the count at the footbridge.',
  note:'Neither was ready to yield.'};
}

test('a real unresolved disagreement follows the same deployed students into another contract with its original account', () => {
 const first = relationshipNode(fresh('real-quarrel-16'));
 const quarrel = momentRoute(first).moment;
 assert.equal(quarrel.kind,'disagreement');
 const result = resolveRouteNode(first,{mode:'natural'},'1:0');
 assert.ok(result.ok);
 const source = relationshipEdge(result.run,quarrel.fromId,quarrel.towardId).openDisagreements[0];
 assert.equal(source.incident,quarrel.text);
 assert.equal(source.missionId,first.missions.activeMission.id);
 assert.notEqual(createFieldMoment(result.run,'2:0').kind,'reconciliation');
 const filed = fileCat(withdrawRoute(result.run).run).run;
 const herb = deployHerb(acceptHerb(filed).run,{branching:true}).run;
 const later = relationshipNode(herb);
 const scene = momentRoute(later).moment;
 assert.equal(scene.kind,'reconciliation');
 assert.equal(scene.sourceMemoryId,source.id);
 assert.deepEqual([scene.fromId,scene.towardId],[quarrel.fromId,quarrel.towardId]);
 assert.equal(scene.sourceIncident,quarrel.text);
 assert.match(scene.sourceLabel,/Missing Cat Recovery/);
 const legacy = structuredClone(herb);
 const edge = legacy.relationships.edges[quarrel.fromId + '=>' + quarrel.towardId];
 delete edge.openDisagreements;
 const old = edge.memories.find(entry => entry.id === source.id);
 delete old.incident;
 delete old.missionId;
 assert.equal(createFieldMoment(legacy,'1:0').sourceIncident,quarrel.text);
 legacy.missions.history=[];
 assert.equal(createFieldMoment(legacy,'1:0').sourceIncident,old.note);
});

test('both routes apply only real directed reconciliation changes, remember gradual repair and settle only the selected incident', () => {
 for (const base of [fresh('repair-cat'),herbRun()]) {
  const source=priorDisagreement(base);
  base.squad[1].hidden.coreTrait='Patient';
  const withSource=applyFieldRelationshipEvent(base,[source]);
  const active=relationshipNode(withSource);
  const scene=momentRoute(active).moment;
  assert.equal(scene.sourceMemoryId,source.id);
  assert.deepEqual(relationshipChoicesFor(scene).map(choice=>choice.id),['space','mediate','cooperate','separate']);
  const [a,b]=[scene.fromId,scene.towardId];
  const before=relationshipEdge(active,a,b), reverse=relationshipEdge(active,b,a);
  for (const mode of ['space','mediate','cooperate','separate','skip']) {
   const result=resolveRouteNode(active,{mode},'1:0');
   assert.ok(result.ok,result.reason);
   const saved=ensureRelationshipState(JSON.parse(JSON.stringify(result.run)));
   const forward=relationshipEdge(saved,a,b), back=relationshipEdge(saved,b,a), receipt=momentRoute(saved).outcome;
   assert.equal(resolveRouteNode(saved,{mode},'1:0').ok,false);
   assert.deepEqual(forward.memories.find(memory=>memory.id===source.id),before.memories[0]);
   if (mode==='mediate') {
    assert.equal(forward.friction,before.friction-2);
    assert.equal(back.friction,reverse.friction-1);
    assert.equal(forward.respect,before.respect+4);
    assert.equal(forward.openDisagreements.length,0);
    assert.equal(back.memories.at(-1).sourceMemoryId,source.id);
   } else if (mode==='cooperate') {
    assert.equal(forward.friction,before.friction-1);
    assert.equal(back.friction,reverse.friction);
    assert.ok(back.familiarity>reverse.familiarity);
    assert.deepEqual(forward.openDisagreements[0].steps,['cooperate']);
   } else if (mode==='space') {
    assert.equal(forward.friction,before.friction);
    assert.equal(back.friction,reverse.friction-1);
   } else {
    assert.deepEqual(forward,before);
    assert.deepEqual(back,reverse);
   }
   if (!['separate','skip'].includes(mode)) assert.ok(receipt.rows.some(row=>row.includes('friction ')));
   const done=dismissRouteOutcome(saved).run;
   assert.notEqual(createFieldMoment(done,'2:0').sourceMemoryId,source.id);
   const filed=(base.missions.activeMission.herb?fileHerb:fileCat)(withdrawRoute(done).run).run;
   const repeat=(base.missions.activeMission.herb?deployCat(acceptCat(filed).run,{branching:true}):deployHerb(acceptHerb(filed).run,{branching:true})).run;
   const newStop=relationshipNode(repeat);
   if(mode==='mediate') assert.notEqual(momentRoute(newStop).moment.kind,'reconciliation');
   else {
    assert.equal(momentRoute(newStop).moment.sourceMemoryId,source.id);
    if (mode==='space'||mode==='cooperate') {
     const repeated=resolveRouteNode(newStop,{mode},'1:0').run;
     assert.deepEqual(momentRoute(repeated).outcome.rows,['No relationship values changed.']);
     assert.equal(relationshipEdge(repeated,a,b).memories.length,relationshipEdge(newStop,a,b).memories.length);
    }
   }
  }
  const declined=structuredClone(active);
  declined.squad[1].hidden.coreTrait='Reserved';
  const quiet=resolveRouteNode(declined,{mode:'space'},'1:0').run;
  assert.deepEqual(relationshipEdge(quiet,a,b),before);
  assert.deepEqual(momentRoute(quiet).outcome.rows,['No relationship values changed.']);
  const second=priorDisagreement(active,'second');
  const mixed=applyFieldRelationshipEvent(active,[second]);
  const answered=resolveRouteNode(mixed,{mode:'mediate'},'1:0').run;
  assert.deepEqual(relationshipEdge(answered,a,b).openDisagreements.map(row=>row.id),[second.id]);
 }
});

test('reconciliation requires the actual earlier incident and currently available Genin, and survives the recent-memory limit', () => {
 const base=fresh('repair-gates');
 const source=priorDisagreement(base);
 const key=source.fromId+'=>'+source.towardId;
 const setup=applyFieldRelationshipEvent(base,[source]);
 const current=base.missions.activeMission.id;
 for (const change of [
  run=>{run.squad[0].hospitalized=true;},
  run=>{state(run).actors.find(person=>person.id===source.towardId).hp=0;},
  run=>{state(run).actors=state(run).actors.filter(person=>person.id!==source.fromId);},
  run=>{run.squad[1].rank='Chūnin';},
  run=>{run.relationships.edges[key].openDisagreements=[];},
  run=>{run.relationships.edges[key].openDisagreements[0].missionId=current;},
  run=>{run.relationships.edges[key].openDisagreements[0].day=999;}
 ]) {
  const active=relationshipNode(structuredClone(setup));
  const freshCopy=structuredClone(setup);
  change(active);change(freshCopy);
  const original=JSON.stringify(active);
  assert.notEqual(createFieldMoment(freshCopy,'1:0')?.kind,'reconciliation');
  assert.equal(resolveRouteNode(active,{mode:'mediate'},'1:0').ok,false);
  assert.equal(JSON.stringify(active),original);
 }
 const unrelated=applyFieldRelationshipEvent(base,[{...source,type:'shared-pressure'}]);
 unrelated.relationships.edges[key].friction=90;
 assert.notEqual(createFieldMoment(unrelated,'1:0').kind,'reconciliation');
 const oldSetup=structuredClone(setup);
 const oldEdge=oldSetup.relationships.edges[key];
 delete oldEdge.openDisagreements;
 delete oldEdge.memories[0].missionId;
 oldEdge.memories[0].id=current+':2:1:resolved';
 assert.notEqual(createFieldMoment(oldSetup,'1:0').kind,'reconciliation');
 oldEdge.memories[0].id=current+':repeat:2:2:1:resolved';
 assert.equal(createFieldMoment(oldSetup,'1:0').sourceMemoryId,oldEdge.memories[0].id);
 const many=Array.from({length:22},(_,i)=>({...source,id:'routine-'+i,type:'professional-respect',positive:true}));
 const later=applyFieldRelationshipEvent(setup,many);
 assert.ok(!relationshipEdge(later,source.fromId,source.towardId).memories.some(memory=>memory.id===source.id));
 assert.equal(createFieldMoment(JSON.parse(JSON.stringify(later)),'1:0').sourceMemoryId,source.id);
});

test('a real mentor handoff dispute returns on the other D-rank route in its original direction', () => {
 const routes = [
  {contract:'cat',seed:'mentor-organic-13',start:'1:1',mentorFirst:true, path:['1:0','2:0','3:0','4:1']},
  {contract:'cat',seed:'mentor-organic-55',start:'1:2',mentorFirst:false,path:['1:2']},
  {contract:'herb',seed:'mentor-organic-19',start:'1:1',mentorFirst:false,path:['1:0','2:1']},
  {contract:'herb',seed:'mentor-organic-50',start:'1:1',mentorFirst:true,path:['1:0','2:0','3:0','4:1']}
 ];
 for (const {contract,seed,start,mentorFirst,path} of routes) {
  const fixture = {branching:true, routePools:false};
  const prior = contract === 'cat' ? fresh(seed,fixture) : herbRun('D',seed,fixture);
  const entered = enterRouteNode(prior,start);
  assert.ok(entered.ok,entered.reason);
  const active = entered.run, scene = momentRoute(active).moment;
  assert.equal(scene.kind,'disagreement');
  assert.equal(mentorFirst ? scene.fromId : scene.towardId,'player-jonin');
  for (const mode of ['guide','space']) {
   const settled = resolveRouteNode(active,{mode},start);
   assert.ok(settled.ok,settled.reason);
   assert.equal(relationshipEdge(settled.run,scene.fromId,scene.towardId).openDisagreements?.length || 0,0);
  }
  const refused = resolveRouteNode(active,{mode:'natural'},start);
  assert.ok(refused.ok,refused.reason);
  const [source] = relationshipEdge(refused.run,scene.fromId,scene.towardId).openDisagreements;
  assert.equal(source.missionId,active.missions.activeMission.id);
  assert.equal(source.incident,scene.text);
  assert.notEqual(createFieldMoment(refused.run,'3:0')?.sourceMemoryId,source.id);
  const filed = (contract === 'cat' ? fileCat : fileHerb)(withdrawRoute(refused.run).run);
  assert.ok(filed.ok,filed.reason);
  const loaded = JSON.parse(JSON.stringify(filed.run));
  const next = contract === 'cat' ? deployHerb(acceptHerb(loaded).run,fixture) : deployCat(acceptCat(loaded).run,fixture);
  assert.ok(next.ok,next.reason);
  let run = next.run;
  // Keep the original authored test stops and trail to these story seeds.
  // Procedural stop and graph generation are tested in the route suite.
  for (let i = 0; i < path.length - 1; i++) {
   const current = momentRoute(run).nodes.find(node => node.id === path[i]);
   current.next = [...new Set([...current.next,path[i+1]])];
  }
  for (const node of path) {
   const arrived = enterRouteNode(run,node);
   assert.ok(arrived.ok,arrived.reason);
   run = arrived.run;
   if (node === path.at(-1)) break;
   const passed = resolveRouteNode(run,{mode:'skip'},node);
   assert.ok(passed.ok,passed.reason);
   run = dismissRouteOutcome(passed.run).run;
  }
  const later = momentRoute(run).moment;
  assert.equal(later.kind,'reconciliation');
  assert.deepEqual([later.fromId,later.towardId,later.sourceMemoryId,later.sourceIncident],
                   [scene.fromId,scene.towardId,source.id,scene.text]);
  const talked = resolveRouteNode(run,{mode:'mediate'},path.at(-1));
  assert.ok(talked.ok,talked.reason);
  assert.equal(relationshipEdge(talked.run,later.fromId,later.towardId).openDisagreements.length,0);
  assert.equal(resolveRouteNode(talked.run,{mode:'mediate'},path.at(-1)).ok,false);
 }
});

function mentorReconciliationFixture(base, mentorFirst) {
 const field = base.missions.activeMission.herb || state(base);
 const student = base.squad[0], mentor = field.actors.find(actor => actor.id === 'player-jonin');
 base.jonin.name = mentor.name = 'Mika';
 base.jonin.coreTrait = student.hidden.coreTrait = 'Patient';
 // A single deployed student can revisit the incident even without an ambition to share.
 field.actors = field.actors.filter(actor => actor.id === student.id || actor.id === mentor.id);
 delete student.hidden.goal;
 const [from,toward] = mentorFirst ? [mentor,student] : [student,mentor];
 const incident = {...priorDisagreement(base), fromId:from.id, fromName:from.name, towardId:toward.id, towardName:toward.name};
 return {run:applyFieldRelationshipEvent(base,[incident]), incident};
}

test('Jōnin and Genin can each initiate a saved reconciliation on either D-rank route', () => {
 for (const contract of ['cat','herb']) {
  for (const mentorFirst of [false,true]) {
   const base = contract === 'cat' ? fresh('mentor-repair-cat') : herbRun('D','mentor-repair-herb');
   const {run,incident} = mentorReconciliationFixture(base,mentorFirst);
   const active = relationshipNode(run);
   const scene = momentRoute(active).moment;
   const {fromId,towardId} = incident;
   assert.equal(scene.kind,'reconciliation');
   assert.deepEqual([scene.fromId,scene.towardId,scene.fromName,scene.towardName],
                    [fromId,towardId,incident.fromName,incident.towardName]);
   assert.equal(scene.sourceMemoryId,incident.id);
   assert.equal(scene.sourceIncident,incident.incident);
   assert.deepEqual(relationshipChoicesFor(scene).map(choice => choice.id),['space','mediate','cooperate','separate']);
   const forward = relationshipEdge(active,fromId,towardId), reverse = relationshipEdge(active,towardId,fromId);
   for (const mode of ['space','mediate','cooperate','separate','skip']) {
    const result = resolveRouteNode(active,{mode},'1:0');
    assert.ok(result.ok,result.reason);
    assert.deepEqual(resolveRouteNode(JSON.parse(JSON.stringify(active)),{mode},'1:0'),result);
    const saved = ensureRelationshipState(JSON.parse(JSON.stringify(result.run)));
    const after = relationshipEdge(saved,fromId,towardId), back = relationshipEdge(saved,towardId,fromId);
    if (mode === 'mediate') {
     assert.equal(after.respect,forward.respect+4);
     assert.equal(after.friction,forward.friction-2);
     assert.equal(back.friction,reverse.friction-1);
     assert.equal(after.openDisagreements.length,0);
     assert.equal(back.memories.at(-1).sourceMemoryId,incident.id);
    } else if (mode === 'cooperate') {
     assert.equal(after.friction,forward.friction-1);
     assert.deepEqual(after.openDisagreements[0].steps,['cooperate']);
    } else if (mode === 'space') {
     assert.equal(back.friction,reverse.friction-1);
     assert.deepEqual(after.openDisagreements[0].steps,['space']);
    } else {
     assert.deepEqual(after,forward);
     assert.deepEqual(back,reverse);
    }
    assert.equal(resolveRouteNode(saved,{mode},'1:0').ok,false);
    assert.notEqual(createFieldMoment(dismissRouteOutcome(saved).run,'2:0')?.sourceMemoryId,incident.id);
    const filed = (contract === 'cat' ? fileCat : fileHerb)(withdrawRoute(saved).run);
    assert.ok(filed.ok,filed.reason);
    assert.deepEqual(filed.run.lastMissionReport.routeMap.outcome,momentRoute(saved).outcome);
    const ledger = relationshipEdge(filed.run,fromId,towardId);
    assert.deepEqual(ledger.openDisagreements,after.openDisagreements);
    assert.equal(mentorFirst ? ledger.fromName : ledger.towardName,'Mika');
   }
  }
 }
});

test('mentor reconciliation rechecks both deployed participants and the original directed incident before resolving', () => {
 for (const mentorFirst of [true,false]) {
  const {run,incident} = mentorReconciliationFixture(fresh('mentor-repair-gates'),mentorFirst);
  const edge = held => held.relationships.edges[incident.fromId+'=>'+incident.towardId];
  const studentId = run.squad[0].id;
  for (const invalidate of [
   held => { state(held).actors = state(held).actors.filter(actor => actor.id !== 'player-jonin'); },
   held => { state(held).actors.find(actor => actor.id === studentId).hp = 0; },
   held => { held.jonin.hospitalized = true; },
   held => { state(held).actors = state(held).actors.filter(actor => actor.id !== studentId); },
   held => { held.squad[0].rank = 'Chūnin'; },
   held => { edge(held).openDisagreements = []; },
   held => { edge(held).openDisagreements[0].missionId = held.missions.activeMission.id; },
   held => { edge(held).openDisagreements[0].day = 999; }
  ]) {
   const active = relationshipNode(structuredClone(run)), candidate = structuredClone(run);
   invalidate(active); invalidate(candidate);
   const before = JSON.stringify(active);
   assert.notEqual(createFieldMoment(candidate,'1:0')?.kind,'reconciliation');
   assert.equal(resolveRouteNode(active,{mode:'mediate'},'1:0').ok,false);
   assert.equal(JSON.stringify(active),before);
  }
  const stale = relationshipNode(structuredClone(run));
  const scene = momentRoute(stale).moment;
  [scene.fromId,scene.towardId] = [scene.towardId,scene.fromId];
  assert.equal(resolveRouteNode(stale,{mode:'mediate'},'1:0').ok,false);
 }
});

function ambitionPair(run) {
 const field = run.missions.activeMission.herb || state(run);
 const student = run.squad[0];
 field.actors = field.actors.filter(person => person.id === student.id || person.id === 'player-jonin');
 student.hidden.goal = 'protect their family';
 student.development.discoveries = {...student.development.discoveries, previous:{status:'Confirmed', label:'Earlier insight', read:'Curious'}};
 return run;
}

function repeatPatrol(run, herb) {
 const accepted = (herb ? acceptHerb : acceptCat)(run);
 assert.ok(accepted.ok,accepted.reason);
 const deployed = (herb ? deployHerb : deployCat)(accepted.run,{branching:true});
 assert.ok(deployed.ok,deployed.reason);
 return deployed.run;
}

test('both D-rank routes resolve every ambition reply once, with the existing goal and directional memory', () => {
 for (const initial of [fresh('ambition-cat'), herbRun()]) {
  const run = ambitionPair(initial);
  const student = run.squad[0];
  const field = run.missions.activeMission.herb || state(run);
  field.actors.find(person => person.id === 'player-jonin').name = 'Mika';
  const active = relationshipNode(run);
  const moment = momentRoute(active).moment;
  assert.equal(moment.kind,'ambition');
  assert.equal(moment.fromId,student.id);
  assert.equal(moment.towardId,'player-jonin');
  assert.equal(moment.goal,student.hidden.goal);
  assert.match(moment.text,/I want to protect my family/);
  assert.match(moment.text,/Mika/);
  assert.deepEqual(relationshipChoicesFor(moment).map(choice=>choice.id),['listen','support','advice','privacy']);
  assert.equal(active.squad[0].development.discoveries.ambition,undefined);
  assert.equal(resolveRouteNode(active,{mode:'guide'},'1:0').ok,false);

  for (const {id} of relationshipChoicesFor(moment)) {
   const before = relationshipEdge(active,student.id,'player-jonin');
   const reverse = relationshipEdge(active,'player-jonin',student.id);
   const resolved = resolveRouteNode(active,{mode:id},'1:0');
   assert.ok(resolved.ok,resolved.reason);
   assert.deepEqual(resolveRouteNode(JSON.parse(JSON.stringify(active)),{mode:id},'1:0'),resolved);
   const saved = ensureRelationshipState(JSON.parse(JSON.stringify(resolved.run)));
   const outcome = momentRoute(saved).outcome;
   const after = relationshipEdge(saved,student.id,'player-jonin');
   assert.equal(outcome.response,id);
   const discovery=saved.squad[0].development.discoveries.ambition;
   assert.equal(discovery.read,'protect their family');
   assert.equal(discovery.response,id);
   const record=buildStudentDevelopmentRecord(saved,saved.squad[0]);
   assert.ok(record.discoveries.some(entry=>entry.label==='Personal ambition' && entry.read==='protect their family'));
   assert.deepEqual(saved.squad[0].development.discoveries.previous,student.development.discoveries.previous);
   assert.deepEqual(relationshipEdge(saved,'player-jonin',student.id),reverse);
   if(id==='privacy') {
    assert.deepEqual(after,before);
    assert.deepEqual(outcome.rows,['No relationship values changed.']);
   } else {
    const respectGain=id==='support'?4:3;
    assert.equal(after.trust-before.trust,id==='support'?1:3);
    assert.equal(after.respect-before.respect,respectGain);
    assert.equal(after.familiarity-before.familiarity,2);
    assert.equal(after.memories.length,before.memories.length+1);
    assert.equal(outcome.rows.length,1);
    assert.ok(outcome.rows[0].startsWith(student.name+' toward Mika: '));
   }
   assert.equal(resolveRouteNode(saved,{mode:id},'1:0').ok,false);
   const fieldDone = dismissRouteOutcome(saved).run;
   assert.equal(createFieldMoment(fieldDone,'2:0'),null);
   const filed = (saved.missions.activeMission.herb ? fileHerb : fileCat)(withdrawRoute(fieldDone).run);
   assert.ok(filed.ok);
   assert.equal(filed.run.squad[0].development.discoveries.ambition.read,student.hidden.goal);
   fieldDone.squad[0].hidden.goal='join the medical corps';
   assert.equal(createFieldMoment(fieldDone,'2:0'),null);
   const nextPatrol=repeatPatrol(filed.run,Boolean(saved.missions.activeMission.herb));
   fieldOf(nextPatrol).actors=fieldOf(nextPatrol).actors.filter(actor=>[student.id,mentorId].includes(actor.id));
   nextPatrol.squad[0].hidden.goal='join the medical corps';
   const secondConversation=relationshipNode(nextPatrol);
   assert.equal(momentRoute(secondConversation).moment.goal,'join the medical corps');
   const secondResult=resolveRouteNode(secondConversation,{mode:'privacy'},'1:0').run;
   const newInsight=secondResult.squad[0].development.discoveries.ambition;
   assert.equal(newInsight.read,'join the medical corps');
   assert.equal(newInsight.previous[0].response,id);
   secondResult.squad[0].hidden.goal='protect their family';
   assert.equal(createFieldMoment(secondResult,'3:0'),null);
  }
  const passed = resolveRouteNode(active,{mode:'skip'},'1:0').run;
  assert.equal(passed.squad[0].development.discoveries.ambition,undefined);
  assert.equal(createFieldMoment(dismissRouteOutcome(passed).run,'2:0'),null);
 }
});

test('the first opened ambition consumes the patrol slot across reload and Pass by without rewriting shared goals',()=>{
 for(const [herb,seed,secondNodeId] of [[false,'repeat-ambition-45','2:1'],[true,'repeat-ambition-24','2:0']]){
  const unopened=herb?herbRun('D',seed):fresh(seed), goals='travel beyond the northern valleys';
  const genin=unopened.squad.slice(0,2);
  const missionId=unopened.missions.activeMission.id;
  fieldOf(unopened).actors=fieldOf(unopened).actors.filter(a=>[mentorId,...genin.map(s=>s.id)].includes(a.id));
  for(const student of genin) student.hidden.goal=goals;
  momentRoute(unopened).nodes.find(n=>n.id===secondNodeId).event='relationship';
  const firstNode = momentRoute(unopened).nodes.find(n=>n.id==='1:0');
  firstNode.next = [...new Set([...firstNode.next,secondNodeId])];
  assert.equal(createFieldMoment(unopened,'1:0').kind,'ambition');
  const originalOther= createFieldMoment(unopened,secondNodeId);
  assert.equal(originalOther.kind,'ambition');
  assert.notEqual(originalOther.fromId,createFieldMoment(unopened,'1:0').fromId,'fixed seeds would otherwise deal both students the same line');

  const entered=relationshipNode(unopened);
  const saved=ensureIntegratedRun(JSON.parse(JSON.stringify(entered)));
  const first=momentRoute(saved).moment.fromId,other=originalOther.fromId;
  assert.equal(momentRoute(unopened).ambitionOfferedAt,undefined);
  assert.equal(momentRoute(saved).ambitionOfferedAt,'1:0');
  assert.notEqual(createFieldMoment(saved,secondNodeId).kind,'ambition');
  for(const mode of ['listen','skip']){
   const reply=resolveRouteNode(saved,{mode},'1:0');
   assert.ok(reply.ok,reply.reason);
   const continued=dismissRouteOutcome(ensureIntegratedRun(JSON.parse(JSON.stringify(reply.run)))).run;
   assert.equal(momentRoute(continued).ambitionOfferedAt,'1:0');
   assert.deepEqual(continued.squad.slice(0,2).map(s=>s.hidden.goal),[goals,goals]);
   const otherDiscovery=continued.squad.find(s=>s.id===other).development.discoveries?.ambition;
   assert.equal(otherDiscovery,undefined);
   if(mode==='skip') assert.equal(continued.squad.find(s=>s.id===first).development.discoveries?.ambition,undefined);
   const alternate=enterRouteNode(continued,secondNodeId);
   assert.ok(alternate.ok,alternate.reason);
   assert.ok(['help','disagreement'].includes(momentRoute(alternate.run).moment.kind));

   const filed=(herb?fileHerb:fileCat)(withdrawRoute(continued).run);
   assert.ok(filed.ok,filed.reason);
   assert.equal(filed.run.lastMissionReport.routeMap.ambitionOfferedAt,'1:0');
   const nextPatrol=repeatPatrol(filed.run,herb);
   assert.notEqual(nextPatrol.missions.activeMission.id,missionId);
   assert.equal(momentRoute(nextPatrol).ambitionOfferedAt,undefined);
   fieldOf(nextPatrol).actors=fieldOf(nextPatrol).actors.filter(a=>[mentorId,other].includes(a.id));
   const later=relationshipNode(nextPatrol);
   assert.equal(momentRoute(later).moment.kind,'ambition');
   assert.equal(momentRoute(later).moment.fromId,other);
   assert.equal(momentRoute(later).moment.goal,goals);
  }
 }
});

test('an older save can finish its open ambition and recover the patrol cap from the saved scene or memory',()=>{
 for(const base of [fresh('legacy-ambition-cap'),herbRun('D','legacy-ambition-cap')]){
  const entered=relationshipNode(ambitionPair(base));
  const nextId=momentRoute(entered).nodes[0].next[0];
  momentRoute(entered).nodes.find(node=>node.id===nextId).event='relationship';
  delete momentRoute(entered).ambitionOfferedAt;
  delete momentRoute(entered).minimumRecoveryStage; // Earlier itineraries keep their original fallback.
  for(const mode of ['privacy','skip','listen']){
   const reply=resolveRouteNode(ensureIntegratedRun(JSON.parse(JSON.stringify(entered))),{mode},'1:0');
   assert.ok(reply.ok,reply.reason);
   const continued=dismissRouteOutcome(reply.run).run;
   if(mode==='listen')delete momentRoute(continued).moment; // The older scene may have been replaced since filing its memory.
   assert.equal(createFieldMoment(continued,nextId),null);
   const resumed=enterRouteNode(continued,nextId);
   assert.ok(resumed.ok,resumed.reason);
   const next=momentRoute(resumed.run).nodes.find(node=>node.id===nextId);
   assert.equal(next.event,'rest');
   assert.equal(next.adapted,true);
   assert.equal(momentRoute(resumed.run).ambitionOfferedAt,'1:0');
  }
 }
});

test('ambition checks the actual mentor, conscious student and saved goal at selection and confirmation', () => {
 const full=fresh('ambition-availability'), original=JSON.stringify(full);
 const families=new Set(Array.from({length:48},(_,i)=>createFieldMoment(full,String(i)).kind));
 assert.ok(families.has('ambition') && families.size>1);
 assert.equal(JSON.stringify(full),original);
 function removeActor(run,id) { state(run).actors=state(run).actors.filter(person=>person.id!==id); }
 const changes=[
  run=>removeActor(run,'player-jonin'), run=>removeActor(run,run.squad[0].id),
  run=>{state(run).actors.find(a=>a.id==='player-jonin').hp=0;},
  run=>{state(run).actors.find(a=>a.id===run.squad[0].id).hp=0;},
  run=>{run.squad[0].hospitalized=true;}, run=>{run.jonin.deceased=true;},
  run=>{run.squad[0].development.injury={severity:'moderate'};},
  run=>{run.squad[0].hidden.goal='';}
 ];
 for(const change of changes) {
  const before=ambitionPair(fresh('absence',{routePools:false}));
  const active=relationshipNode(structuredClone(before));
  change(before);
  assert.equal(createFieldMoment(before,'1:0'),null);
  assert.equal(relationshipNode(before).missions.activeMission.cat.routeMap.nodes[0].event,'rest');
  change(active);
  const original=JSON.stringify(active);
  assert.equal(resolveRouteNode(active,{mode:'listen'},'1:0').ok,false);
  assert.equal(JSON.stringify(active),original);
 }
 const changed=relationshipNode(ambitionPair(fresh('changed-goal')));
 changed.squad[0].hidden.goal='lead a squad someday';
 assert.equal(resolveRouteNode(changed,{mode:'support'},'1:0').ok,false);
});

test('each generated ambition receives advice about that goal, and custom goals use an open question', () => {
 const goals = ['earn recognition in Dawn', 'protect their family', 'become a Jonin', 'invent a personal technique',
  'travel beyond the northern valleys', 'become stronger than an older sibling', 'join the medical corps',
  'lead a squad someday', 'prove they belong in Dawn', 'simply become dependable', 'look after the old footbridge'];
 const base=ambitionPair(fresh('specific-advice'));
 const replies=new Set();
 for (const goal of goals) {
  const fixture=structuredClone(base);
  fixture.squad[0].hidden.goal=goal;
  const active=relationshipNode(fixture);
  const result=resolveRouteNode(active,{mode:'advice'},'1:0');
  assert.ok(result.ok);
  const outcome=momentRoute(result.run).outcome;
  if(goal==='become a Jonin')assert.match(outcome.text,/brief our next patrol/);
  if(goal==='join the medical corps')assert.match(outcome.text,/village clinic/);
  if(goal==='look after the old footbridge')assert.match(outcome.text,/one small part of that goal/);
  assert.deepEqual(result.run.squad[0].visible.techniques,fixture.squad[0].visible.techniques);
  replies.add(outcome.text);
 }
 assert.equal(replies.size,goals.length);
});

test('faster hand signs preview honest ranges and resolve deterministically, atomically and once',()=>{
 for(let i=0;i<16;i++){
  let r=fresh('push'+i);state(r).routeMap.nodes[0].event='hands';r=enterRouteNode(r,'1:0').run;
  const c={mode:'hands',exercise:'push',actorId:r.squad[0].id},p=previewFieldPractice(r,c),before=JSON.stringify(r);
  assert.ok(p.ok);assert.equal(p.afterMin-p.before,.5);assert.equal(p.after-p.before,3);assert.equal(p.fatigueMin,4);assert.equal(p.fatigue,6);
  const x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);assert.equal(JSON.stringify(r),before);
  assert.deepEqual(resolveRouteNode(JSON.parse(before),c,'1:0'),x);
  const o=state(x.run).routeMap.outcome;assert.ok(o.after>=p.afterMin&&o.after<=p.after);assert.ok(o.fatigue>=4&&o.fatigue<=6);
  assert.equal(state(x.run).actors[0].chakra,state(r).actors[0].chakra);
  assert.equal(resolveRouteNode(JSON.parse(JSON.stringify(x.run)),c,'1:0').ok,false);
  const saved=ensureIntegratedRun(JSON.parse(JSON.stringify(x.run)));assert.equal(saved.squad[0].development.handSignSpeed,o.after);
  assert.equal(fileCat(withdrawRoute(saved).run).run.squad[0].development.handSignSpeed,o.after);
 }
});
test('paired hand signs use two distinct available participants, capped smaller gains, no chakra and saved outcome rows',()=>{
 let r=fresh('pairhands');state(r).routeMap.nodes[0].event='hands';r=enterRouteNode(r,'1:0').run;
 const c={mode:'hands',exercise:'pair',actorId:'player-jonin',partnerId:r.squad[0].id};r.jonin.handSignSpeed=99.75;
 const p=previewFieldPractice(r,c);assert.ok(p.ok);assert.equal(p.participants.length,2);assert.equal(p.participants[0].after,100);assert.equal(p.participants[1].after-p.participants[1].before,.5);
 assert.equal(previewFieldPractice(r,{...c,partnerId:c.actorId}).ok,false);
 const old=JSON.stringify(r),x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);assert.equal(JSON.stringify(r),old);
 for(const cost of p.participants){const d=cost.actorId==='player-jonin'?x.run.jonin:x.run.squad.find(s=>s.id===cost.actorId).development;assert.equal(d.handSignSpeed,cost.after);assert.equal(d.fatigue,cost.fatigueBefore+2);assert.equal(state(x.run).actors.find(a=>a.id===cost.actorId).chakra,cost.chakraBefore);}
 assert.equal(state(x.run).routeMap.outcome.participants.length,2);assert.equal(resolveRouteNode(x.run,c,'1:0').ok,false);
 assert.deepEqual(resolveRouteNode(JSON.parse(old),c,'1:0'),x);
 r.squad[0].development.fatigue=99;assert.equal(resolveRouteNode(r,c,'1:0').ok,false);
 r.squad[0].development.fatigue=0;state(r).actors.find(a=>a.id===c.partnerId).hp=0;assert.equal(resolveRouteNode(r,c,'1:0').ok,false);
 assert.equal(previewFieldPractice(r,{...c,exercise:'invalid'}).ok,false);
});
test('paired rapport is conditional, uses actual relationship changes and persists once',async()=>{
 const {relationshipEdge,applyFieldRelationshipEvent}=await import('../src/relationships.js');
 let changed=false,unchanged=false;
 for(let i=0;i<20;i++){
  let r=fresh('bond'+i);state(r).routeMap.nodes[0].event='hands';r=enterRouteNode(r,'1:0').run;
  const c={mode:'hands',exercise:'pair',actorId:r.squad[0].id,partnerId:r.squad[1].id};
  const x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);const o=state(x.run).routeMap.outcome;
  if(o.relationships.length){changed=true;assert.ok(relationshipEdge(x.run,c.actorId,c.partnerId).trust>=relationshipEdge(r,c.actorId,c.partnerId).trust);const filed=fileCat(withdrawRoute(x.run).run);assert.ok(filed.ok);assert.deepEqual(relationshipEdge(filed.run,c.actorId,c.partnerId).memories,relationshipEdge(x.run,c.actorId,c.partnerId).memories);}
  else unchanged=true;
  r=applyFieldRelationshipEvent(r,[{id:'tension',type:'field-disagreement',intensity:20,positive:false,fromId:c.actorId,towardId:c.partnerId}]);
  const tense=resolveRouteNode(r,c,'1:0');assert.ok(tense.ok);assert.equal(state(tense.run).routeMap.outcome.relationships.length,0);assert.match(state(tense.run).routeMap.outcome.text,/tension/);
 }
 assert.ok(changed);assert.ok(unchanged);
});

test('hand-sign entry preserves an eligible low-fatigue pair and checks resources again at confirmation',()=>{
 let r=fresh('tired-pair');r.jonin.fatigue=98;for(const s of r.squad)s.development.fatigue=98;
 state(r).routeMap.nodes[0].event='hands';r=enterRouteNode(r,'1:0').run;
 assert.equal(state(r).routeMap.nodes[0].event,'hands');
 const c={mode:'hands',exercise:'pair',actorId:'player-jonin',partnerId:r.squad[0].id};assert.ok(previewFieldPractice(r,c).ok);
 assert.equal(previewFieldPractice(r,{...c,exercise:'steady'}).ok,false);
 r.jonin.fatigue=99;const before=JSON.stringify(r);assert.equal(resolveRouteNode(r,c,'1:0').ok,false);assert.equal(JSON.stringify(r),before);
 r.jonin.fatigue=98;const x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);assert.equal(x.run.jonin.fatigue,100);
});

test('hard sparring discloses bounds, preserves input, resolves per actor once and applies HP cost',async()=>{
 const {previewPairedPractice}=await import('../src/pairedFieldPractice.js');let hits=0;
 for(let n=0;n<25;n++){
  let r=fresh('hard'+n);state(r).routeMap.nodes[0].event='spar';r=enterRouteNode(r,'1:0').run;
  const c={mode:'spar',exercise:'hard',actorId:r.squad[0].id,partnerId:r.squad[1].id},p=previewPairedPractice(r,c),before=JSON.stringify(r);
  assert.ok(p.ok);const x=resolveRouteNode(r,c,'1:0');assert.equal(JSON.stringify(r),before);assert.deepEqual(resolveRouteNode(JSON.parse(before),c,'1:0'),x);assert.equal(resolveRouteNode(x.run,c,'1:0').ok,false);
  const reversed=resolveRouteNode(r,{...c,actorId:c.partnerId,partnerId:c.actorId},'1:0');
  for(const cost of state(x.run).routeMap.outcome.costs){const actual=state(x.run).actors.find(a=>a.id===cost.id);assert.equal(actual.hp,cost.hpBefore-cost.hpLoss);assert.ok(actual.hp>0);assert.ok(cost.fatigue>=6&&cost.fatigue<=8);assert.equal(cost.hpRisk,Math.ceil(actual.maxHp*.03));if(cost.hpLoss)hits++;assert.equal(state(reversed.run).actors.find(a=>a.id===cost.id).hp,actual.hp);}
  for(const gain of state(x.run).routeMap.outcome.changes){const range=p.changes.find(a=>a.id===gain.id);assert.ok(gain.after>=range.afterMin&&gain.after<=range.after);}
  const saved=ensureIntegratedRun(JSON.parse(JSON.stringify(x.run)));assert.deepEqual(state(saved).routeMap.outcome,state(x.run).routeMap.outcome);assert.equal(fileCat(withdrawRoute(saved).run).run.squad[0].development.proficiencies.Taijutsu,x.run.squad[0].development.proficiencies.Taijutsu);
 }
 assert.ok(hits>0);
});
test('sparring rechecks maximum fatigue, HP, injury, distinct slots and coaching qualification',async()=>{
 const {previewPairedPractice,pairedChoices}=await import('../src/pairedFieldPractice.js');let r=fresh('spar-gates');
 const c={mode:'spar',exercise:'hard',actorId:r.squad[0].id,partnerId:r.squad[1].id};
 r.squad[0].development.fatigue=93;assert.equal(previewPairedPractice(r,c).ok,false);r.squad[0].development.fatigue=0;
 const a=state(r).actors.find(a=>a.id===c.actorId);a.hp=1;assert.equal(previewPairedPractice(r,c).ok,false);a.hp=a.maxHp;
 r.squad[0].development.injury='Sprain';assert.equal(previewPairedPractice(r,c).ok,false);r.squad[0].development.injury=null;
 assert.equal(previewPairedPractice(r,{...c,partnerId:c.actorId}).ok,false);assert.equal(previewPairedPractice(r,{...c,exercise:'invalid'}).ok,false);
 const coach={mode:'spar',exercise:'coached',actorId:'player-jonin',partnerId:c.actorId};assert.ok(previewPairedPractice(r,coach).ok);r.jonin.secondary='Genjutsu';assert.equal(previewPairedPractice(r,coach).ok,false);r.jonin.proficiencies={Taijutsu:75};assert.ok(previewPairedPractice(r,coach).ok);
 r.squad[0].development.proficiencies.Taijutsu=75;assert.equal(previewPairedPractice(r,coach).ok,false);r.squad[0].development.proficiencies.Taijutsu=30;
 // Only one student remains: qualified coaching must prevent an unnecessary recovery fallback.
 state(r).actors=state(r).actors.filter(a=>[coach.actorId,coach.partnerId].includes(a.id));state(r).routeMap.nodes[0].event='spar';r=enterRouteNode(r,'1:0').run;assert.equal(state(r).routeMap.nodes[0].event,'spar');assert.ok(pairedChoices(r,'spar').every(c=>c.exercise==='coached'));
 const x=resolveRouteNode(r,coach,'1:0');assert.ok(x.ok);assert.equal(x.run.jonin.fatigue,2);assert.equal(x.run.jonin.proficiencies.Taijutsu,75);assert.equal(x.run.squad[0].development.fatigue,3);assert.equal(x.run.squad[0].development.proficiencies.Taijutsu,33);
});
test('sparring rapport and rivalry require grounded causes, preserve tension and record actual changes once',async()=>{
 const {relationshipEdge,ensureRelationshipState}=await import('../src/relationships.js');let rival=0,rapport=0;
 for(let i=0;i<20;i++)for(const exercise of ['technical','hard']){
  let r=fresh('bond'+i);r.squad[0].hidden.coreTrait=exercise==='hard'?'Competitive':'Patient';r.squad[1].hidden.coreTrait='Reserved';for(const s of r.squad)s.development.proficiencies.Taijutsu=30;
  state(r).routeMap.nodes[0].event='spar';r=enterRouteNode(r,'1:0').run;const c={mode:'spar',exercise,actorId:r.squad[0].id,partnerId:r.squad[1].id},x=resolveRouteNode(r,c,'1:0');
  for(const row of state(x.run).routeMap.outcome.relationships){assert.ok(row.cause);assert.ok(row.changes.every(c=>c.before!==c.after));if(exercise==='hard'){rival++;assert.ok(row.changes.some(c=>c.label==='rivalry'));assert.equal(relationshipEdge(x.run,c.actorId,c.partnerId).friction,relationshipEdge(r,c.actorId,c.partnerId).friction);}else rapport++;}
  r=ensureRelationshipState(r);r.relationships.edges[c.actorId+'=>'+c.partnerId].friction=60;const tense=resolveRouteNode(r,c,'1:0');assert.deepEqual(state(tense.run).routeMap.outcome.relationships,[]);assert.match(state(tense.run).routeMap.outcome.text,/tension remains/);
 }
 assert.ok(rival>0&&rapport>0);
});

test('field breakthrough pool reuses real D-rank prerequisites and excludes known, ongoing and unavailable learning',async()=>{
 const {eligibleFieldBreakthroughs}=await import('../src/fieldBreakthroughs.js');const r=fresh('breakthrough-eligibility'),s=r.squad[0];s.visible.techniques=[];state(r).actors.find(a=>a.id===s.id).techniques=['Straight Punch'];s.hidden.disciplineAptitudes.Taijutsu=60;s.development.techniqueUsage={'Straight Punch':19,'Sweeping Kick':14};
 assert.deepEqual(eligibleFieldBreakthroughs(r,s.id),[]);s.development.techniqueUsage['Straight Punch']=20;assert.deepEqual(eligibleFieldBreakthroughs(r,s.id).map(x=>x.technique),['Driving Strike']);
 s.visible.techniques=['Sweeping Kick'];assert.deepEqual(eligibleFieldBreakthroughs(r,s.id).map(x=>x.technique),['Driving Strike','Guard Break']);s.hidden.disciplineAptitudes.Taijutsu=54;assert.deepEqual(eligibleFieldBreakthroughs(r,s.id).map(x=>x.technique),['Driving Strike']);
 s.hidden.disciplineAptitudes.Taijutsu=60;s.development.techniqueProgress={'Driving Strike':1};s.visible.techniques.push('Guard Break');assert.deepEqual(eligibleFieldBreakthroughs(r,s.id),[]);
 s.development.techniqueProgress={};s.development.injury='Sprain';assert.deepEqual(eligibleFieldBreakthroughs(r,s.id),[]);s.development.injury=null;state(r).actors=state(r).actors.filter(a=>a.id!==s.id);assert.deepEqual(eligibleFieldBreakthroughs(r,s.id),[]);assert.deepEqual(eligibleFieldBreakthroughs(r,'player-jonin'),[]);
});
test('field breakthroughs begin learning alongside normal rewards, save once, survive withdrawal and never reroll by exercise or slot',async()=>{
 const {previewPairedPractice}=await import('../src/pairedFieldPractice.js');let found=0,misses=0;
 for(let i=0;i<150;i++){
  let r=fresh('discovery'+i);for(const s of r.squad){s.visible.techniques=[];state(r).actors.find(a=>a.id===s.id).techniques=['Straight Punch'];s.hidden.disciplineAptitudes.Taijutsu=60;s.development.techniqueUsage={'Straight Punch':20};}
  state(r).routeMap.nodes[0].event='spar';r=enterRouteNode(r,'1:0').run;
  const c={mode:'spar',exercise:'technical',actorId:r.squad[0].id,partnerId:r.squad[1].id},original=JSON.stringify(r),p=previewPairedPractice(r,c);assert.equal(p.breakthroughPreview.length,2);assert.equal(p.breakthroughPreview[0].chance,.05);
  const x=resolveRouteNode(r,c,'1:0'),d=state(x.run).routeMap.outcome.discoveries;assert.equal(JSON.stringify(r),original);assert.deepEqual(resolveRouteNode(JSON.parse(original),c,'1:0'),x);assert.equal(resolveRouteNode(x.run,c,'1:0').ok,false);
  assert.deepEqual(resolveRouteNode(r,{...c,exercise:'hard'},'1:0').run.missions.activeMission.cat.routeMap.outcome.discoveries,d);
  assert.deepEqual(resolveRouteNode(r,{...c,actorId:c.partnerId,partnerId:c.actorId},'1:0').run.missions.activeMission.cat.routeMap.outcome.discoveries.map(x=>x.id).sort(),d.map(x=>x.id).sort());
  if(!d.length)misses++;for(const item of d){found++;assert.equal(item.before,0);assert.equal(item.after,28);const s=x.run.squad.find(s=>s.id===item.id);assert.equal(s.development.techniqueProgress['Driving Strike'],28);assert.ok(!s.visible.techniques.includes('Driving Strike'));assert.ok(!state(x.run).actors.find(a=>a.id===s.id).techniques.includes('Driving Strike'));assert.equal(s.development.techniqueSources['Driving Strike'].length,1);assert.equal(s.development.combatTrainingGains.Taijutsu,2);const filed=fileCat(withdrawRoute(JSON.parse(JSON.stringify(x.run))).run).run;assert.equal(filed.squad.find(s=>s.id===item.id).development.techniqueProgress['Driving Strike'],28);}
  assert.equal(x.run.squad[2].development.techniqueProgress['Driving Strike'],undefined);
 }
 assert.ok(found>0&&misses>0);
});
test('skipping has no discovery and coached practice only offers its actual learner a breakthrough',async()=>{
 const {previewPairedPractice}=await import('../src/pairedFieldPractice.js');let r=fresh('coach-discovery');for(const s of r.squad){s.visible.techniques=[];state(r).actors.find(a=>a.id===s.id).techniques=['Straight Punch'];s.hidden.disciplineAptitudes.Taijutsu=60;s.development.techniqueUsage={'Straight Punch':20};}state(r).routeMap.nodes[0].event='spar';r=enterRouteNode(r,'1:0').run;
 const c={mode:'spar',exercise:'coached',actorId:'player-jonin',partnerId:r.squad[0].id};const p=previewPairedPractice(r,c);assert.deepEqual(p.breakthroughPreview.map(x=>x.id),[c.partnerId]);const skipped=resolveRouteNode(r,{mode:'skip'},'1:0');assert.deepEqual(skipped.run.squad.map(s=>s.development),r.squad.map(s=>s.development));
});

test('supply outcomes record the real finder and before/after inventory; empty finds and collected items survive reload once',()=>{
 let found=0,empty=0;
 for(let i=0;i<20;i++){let r=fresh('loot-screen'+i);state(r).routeMap.nodes[0].event='supplies';r=enterRouteNode(r,'1:0').run;const before=structuredClone(state(r).inventory),c={mode:'search',actorId:r.squad[0].id},original=JSON.stringify(r),x=resolveRouteNode(r,c,'1:0');assert.ok(x.ok);assert.equal(JSON.stringify(r),original);const o=state(x.run).routeMap.outcome;assert.equal(o.kind,'loot');assert.equal(o.finder.id,c.actorId);assert.deepEqual(o.inventoryBefore,before);assert.deepEqual(o.inventoryAfter,state(x.run).inventory);for(const [id,n]of Object.entries(o.drop.items))assert.equal(o.inventoryAfter[id],(before[id]||0)+n);if(o.drop.rarity==='None')empty++;else found++;assert.equal(resolveRouteNode(x.run,c,'1:0').ok,false);assert.deepEqual(state(JSON.parse(JSON.stringify(x.run))).routeMap.outcome,o);const filed=fileCat(withdrawRoute(x.run).run);assert.deepEqual(filed.run.fieldInventory.items,o.inventoryAfter);}
 assert.ok(found>0&&empty>0);
});
test('supply search rejects unrelated modes and unavailable finders without consuming the route opportunity',()=>{
 let r=fresh('loot-gates');state(r).routeMap.nodes[0].event='supplies';r=enterRouteNode(r,'1:0').run;const id=r.squad[0].id;assert.equal(resolveRouteNode(r,{mode:'rest',actorId:id},'1:0').ok,false);state(r).actors.find(a=>a.id===id).hp=0;assert.equal(resolveRouteNode(r,{mode:'search',actorId:id},'1:0').ok,false);assert.equal(state(r).routeMap.visited.length,0);const x=resolveRouteNode(r,{mode:'skip'},'1:0');assert.ok(x.ok);assert.deepEqual(state(x.run).inventory,state(r).inventory);
});
