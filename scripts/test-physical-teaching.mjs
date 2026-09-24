import {enterRouteNode,resolveRouteNode} from '../src/missionRoute.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat} from '../src/catMission.js';
import {previewPairedPractice,resolvePairedPractice} from '../src/pairedFieldPractice.js';
import {physicalTeacherQualified} from '../src/physicalTeaching.js';
const reload=x=>JSON.parse(JSON.stringify(x));
function fixture(){let r=ensureMissionState(ensureIntegratedRun({seed:'teaching-v61',day:1,jonin:{name:'Sensei',primary:'Taijutsu',knownTechniques:['Heel Pivot','Shoulder Check'],techniqueSources:{'Heel Pivot':[{type:'Self Discovery'}]},techniqueUsage:{'Heel Pivot':0}},squad:generateSquad('teaching-v61')}));r=deployCat(acceptCat(r).run,{branching:true}).run;for(const s of r.squad){s.development.proficiencies={Taijutsu:30};s.visible.techniques=['Straight Punch'];}for(const a of r.missions.activeMission.cat.actors)a.stats.Control=50;return r;}
const choice=r=>({mode:'spar',exercise:'coached',actorId:'player-jonin',partnerId:r.squad[0].id});
const node=(r,n)=>{r.missions.activeMission.cat.routeMap.active='practice-'+n;};
test('four safe sessions qualify a known Heel Pivot teacher, retain costs and unlock no learner technique',()=>{
 let r=fixture();const c=choice(r),lesson={mode:'teach',actorId:c.actorId,partnerId:c.partnerId,technique:'Heel Pivot'};assert.equal(previewPairedPractice(r,lesson).ok,false);
 const before=structuredClone(r.jonin);
 for(let i=1;i<=4;i++){node(r,i);const p=previewPairedPractice(r,c);assert.equal(p.teachingPractice[0].after,i);r=reload(resolvePairedPractice(r,c).run);assert.equal(physicalTeacherQualified(r,'player-jonin','Heel Pivot'),i===4);assert.ok(!r.squad[0].visible.techniques.includes('Heel Pivot'));}
 assert.equal(r.jonin.fatigue,8);assert.equal(r.squad[0].development.fatigue,12);assert.deepEqual(r.jonin.techniqueUsage,before.techniqueUsage);assert.equal(previewPairedPractice(r,lesson).ok,true);
 for(let i=1;i<=4;i++){r=reload(resolvePairedPractice(r,lesson).run);assert.equal(r.squad[0].visible.techniques.includes('Heel Pivot'),i===4);}
 assert.equal(r.jonin.physicalTeachingPractice['Heel Pivot'].length,4);
});
test('replaying a node, changing exercise or reloading cannot duplicate a teaching credit',()=>{
 let r=fixture();node(r,1);const c=choice(r);r=reload(resolvePairedPractice(r,c).run);assert.deepEqual(previewPairedPractice(r,c).teachingPractice,[]);r=resolvePairedPractice(r,c).run;assert.equal(r.jonin.physicalTeachingPractice['Heel Pivot'].length,1);
});
test('unknown moves and harder bouts do not grant teaching credits; capped safe students can practice',()=>{
 let r=fixture();const [a,b]=r.squad;node(r,1);const c={mode:'spar',exercise:'technical',actorId:a.id,partnerId:b.id};assert.deepEqual(previewPairedPractice(r,c).teachingPractice,[]);
 a.visible.techniques.push('Heel Pivot');a.development.proficiencies.Taijutsu=100;b.development.proficiencies.Taijutsu=100;
 assert.equal(previewPairedPractice(r,c).ok,true);assert.equal(previewPairedPractice(r,{...c,exercise:'hard'}).ok,false);
 r=resolvePairedPractice(r,c).run;assert.equal(r.squad[0].development.physicalTeachingPractice['Heel Pivot'].length,1);assert.equal(r.squad[0].development.proficiencies.Taijutsu,100);
});
test('old sixteen-use and starting-Jonin eligibility remains; other physical moves cannot use Heel Pivot credits',()=>{
 let r=fixture();r.jonin.techniqueUsage['Heel Pivot']=16;assert.ok(physicalTeacherQualified(r,'player-jonin','Heel Pivot'));delete r.jonin.techniqueSources['Heel Pivot'];r.jonin.techniqueUsage['Heel Pivot']=0;assert.ok(physicalTeacherQualified(r,'player-jonin','Heel Pivot'));
 r.jonin.techniqueSources['Shoulder Check']=[{type:'Self Discovery'}];r.jonin.physicalTeachingPractice={'Heel Pivot':['a','b','c','d']};assert.equal(physicalTeacherQualified(r,'player-jonin','Shoulder Check'),false);
});

test('capped safe-practice opportunity survives route entry and committed node cannot pay twice',()=>{
 let r=fixture();for(const s of r.squad)s.development.proficiencies.Taijutsu=100;
 const a=r.squad[0];a.visible.techniques.push('Heel Pivot');const n=r.missions.activeMission.cat.routeMap.nodes.find(n=>n.stage===1);n.event='spar';
 const entered=enterRouteNode(r,n.id);assert.ok(entered.ok);r=entered.run;assert.equal(r.missions.activeMission.cat.routeMap.nodes.find(x=>x.id===n.id).event,'spar');
 const c={mode:'spar',exercise:'technical',actorId:a.id,partnerId:r.squad[1].id};const out=resolveRouteNode(r,c,n.id);assert.ok(out.ok);r=reload(out.run);assert.equal(r.squad[0].development.physicalTeachingPractice['Heel Pivot'].length,1);assert.equal(resolveRouteNode(r,c,n.id).ok,false);
});
