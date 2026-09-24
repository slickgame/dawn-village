import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {catContract,acceptCat,deployCat,actCat,catKey,catChoices,catReport,fileCat} from '../src/catMission.js';
const fixture=(seed='cat-18')=>ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:7,squadNumber:1,trainingBlock:0,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Ninja Tools'},squad:generateSquad(seed)}));
// These regression cases model already-deployed V18 saves; new searches are tested in V23.
const deploy=seed=>{const r=deployCat(acceptCat(fixture(seed)).run).run;delete r.missions.activeMission.cat.searchPlan;return r;};
function act(run,id){const s=run.missions.activeMission.cat,r=actCat(run,id,s.actors.find(a=>a.id!=='player-jonin'&&a.hp>0).id,catKey(s),s.actors[0].id);assert.ok(r.ok,r.reason);return JSON.parse(JSON.stringify(r.run));}
test('cat contract accepts safely; deployment preserves input and prior saves',()=>{let r=fixture(),before=JSON.stringify(r);const a=acceptCat(r);assert.ok(a.ok);assert.equal(JSON.stringify(r),before);assert.equal(acceptCat(a.run).ok,false);const d=deployCat(a.run);assert.ok(d.ok);assert.deepEqual(deployCat(d.run).run,d.run);assert.deepEqual(deployCat(JSON.parse(JSON.stringify(a.run))),d);});
test('three search routes open different recovery options and narrative consequences',()=>{
 const tracks=act(deploy(),'tracks'),shop=act(deploy(),'shop');
 assert.ok(catChoices(tracks).some(c=>c.id==='stairs'));assert.ok(!catChoices(tracks).some(c=>c.id==='lure'));
 assert.ok(catChoices(shop).some(c=>c.id==='lure'));assert.equal(shop.missions.activeMission.cat.minutes,20);
 for(const [r,id] of [[tracks,'stairs'],[shop,'lure']]){const end=act(r,id),rep=catReport(end);assert.equal(rep.recovered,true);assert.equal(rep.reward.gross,110);assert.equal(rep.reward.squad,77);assert.ok(rep.log.at(-1).text.length>40);}
});
test('roof check persists across reload, cannot reroll stale decisions, and repairs cost time',()=>{
 let run=deploy('roof-fixed');run.missions.activeMission.cat.actors.filter(a=>a.id!=='player-jonin').forEach(a=>{a.stats={Agility:0,Control:0};a.fieldSkills={};});
 const s=run.missions.activeMission.cat,key=catKey(s),id=s.actors.find(a=>a.id!=='player-jonin').id,before=JSON.stringify(run);
 const result=actCat(run,'roof',id,key);assert.ok(result.ok);assert.equal(JSON.stringify(run),before);assert.deepEqual(result,actCat(JSON.parse(before),'roof',id,key));assert.equal(actCat(result.run,'roof',id,key).ok,false);
 assert.equal(result.run.missions.activeMission.cat.damaged,true);const end=act(result.run,'patience');assert.equal(catReport(end).repair,30);assert.equal(catReport(end).minutes,120);
});
test('clone application requires real known technique, spends Chakra once, and opens quiet stairs',()=>{
 let run=act(deploy(),'roof');const s=run.missions.activeMission.cat;s.actors.forEach(a=>a.techniques=[]);assert.ok(!catChoices(run).some(c=>c.id==='clone'));
 const a=s.actors[0];a.techniques=['Clone Technique'];a.chakra=3;assert.ok(!catChoices(run).some(c=>c.id==='clone'));a.chakra=4;
 const after=act(run,'clone'),n=after.missions.activeMission.cat;assert.equal(n.actors[0].chakra,0);assert.equal(n.recovered,false);assert.equal(n.safeRoute,true);assert.ok(catChoices(after).some(c=>c.id==='stairs'));assert.ok(!catChoices(after).some(c=>c.id==='clone'));assert.equal(actCat(after,'clone',n.actors[1].id,catKey(n)).ok,false);
});
test('failed reach offers different guaranteed approaches instead of repeat-roll loops',()=>{
 let run=act(deploy('reach-fail'),'roof');const s=run.missions.activeMission.cat;s.actors.forEach(a=>{a.stats={Resolve:0,Perception:0};a.fieldSkills={};});s.position=false;
 run=act(run,'reach');assert.equal(run.missions.activeMission.cat.recovered,false);assert.ok(!catChoices(run).some(c=>c.id==='reach'));assert.ok(catChoices(run).some(c=>c.id==='patience'));assert.equal(catReport(act(run,'patience')).recovered,true);
});
test('report files once, preserves unrelated fields, awards practice and offers a new attempt',()=>{
 let run=act(act(deploy(),'shop'),'lure');run.customSaveField={keep:true};const snapshot=JSON.stringify(run);const f=fileCat(run);assert.ok(f.ok);assert.equal(JSON.stringify(run),snapshot);assert.equal(f.run.ryo,84);assert.equal(f.run.villageTreasury,33);assert.equal(f.run.day,2);assert.deepEqual(f.run.customSaveField,{keep:true});assert.equal(fileCat(f.run).ok,false);assert.notEqual(catContract(f.run).id,run.missions.activeMission.id);assert.equal(f.run.lastMissionReport.log.length,2);assert.ok(f.run.squad[0].fieldSkills['Animal Handling']);
 const withdrawn=fileCat(act(deploy(),'withdraw'));assert.equal(withdrawn.run.ryo,7);assert.equal(withdrawn.run.lastMissionReport.reward.gross,0);
});
