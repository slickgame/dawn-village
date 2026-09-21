import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptRelay,deployRelay,actRelay,relayReport,fileRelay,relayContract,CAMP_FOCUSES} from '../src/relayMission.js';
import {resolveCheck,checkPreview,addPractice,skillProfile} from '../src/fieldChecks.js';
const fixture=(seed='relay-15')=>ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:7,squadNumber:1,trainingBlock:0,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Ninja Tools'},squad:generateSquad(seed)}));
const deploy=seed=>deployRelay(acceptRelay(fixture(seed)).run).run;
function act(run,action,mode='lead'){const s=run.missions.activeMission.relay;const r=actRelay(run,action,s.actors.find(a=>!a.isJonin).id,mode,`${s.stage}:${s.attempt}`);assert.ok(r.ok,r.reason);return JSON.parse(JSON.stringify(r.run));}
test('planning formula, bounded chance, deterministic checks and one-tier advancement',()=>{
 const actor={stats:{Control:30,Perception:25},fieldSkills:{Technical:{tier:'Trained',progress:0}}};
 assert.equal(checkPreview(actor,'Technical',{modifier:3}).capability,37.25);
 assert.equal(checkPreview(actor,'Technical',{modifier:3}).chance,85.5);
 assert.deepEqual(resolveCheck('a','b',actor,'Technical'),resolveCheck('a','b',actor,'Technical'));
 assert.equal(checkPreview(actor,'Technical',{modifier:1000}).chance,95);
 const p=addPractice({Technical:{tier:'Familiar',progress:90}},{Technical:250});
 assert.equal(p.Technical.tier,'Trained');assert.equal(p.Technical.progress,240);
});
test('acceptance and deployment preserve input and seed; saved profile ignores artwork',()=>{
 const run=fixture(),before=JSON.stringify(run),accepted=acceptRelay(run);assert.ok(accepted.ok);assert.equal(JSON.stringify(run),before);
 const a=deployRelay(accepted.run).run,b=deployRelay(JSON.parse(JSON.stringify(accepted.run))).run;assert.deepEqual(a,b);
 assert.equal(acceptRelay(a).ok,false);
 assert.deepEqual(skillProfile(run.squad[0],run.seed),skillProfile({...run.squad[0],visualSet:'other'},run.seed));
});
test('stale decisions cannot reroll or duplicate rewards; full route resumes and files once',()=>{
 let run=deploy('relay-success');run=act(run,'road');
 const saved=JSON.stringify(run),s=run.missions.activeMission.relay,id=s.actors.find(a=>!a.isJonin).id,key=`${s.stage}:${s.attempt}`;
 const first=actRelay(run,'check',id,'takeover',key);assert.equal(JSON.stringify(run),saved);assert.ok(first.ok);
 assert.deepEqual(first,actRelay(JSON.parse(saved),'check',id,'takeover',key));
 assert.equal(actRelay(first.run,'check',id,'takeover',key).ok,false);run=first.run;
 for(let i=0;i<12&&run.missions.activeMission.relay.stage!=='return';i++){
  const x=run.missions.activeMission.relay;
  run=act(run,x.stage==='camp'?'rest':x.stage==='optional'&&(x.parts===0||x.hours>=28)?'skip':x.stage==='repair'&&(x.parts===0||x.hours>=28)?'leave':'check','takeover');
 }
 const report=relayReport(run);assert.equal(report.outcome,'Success');assert.equal(report.reward.gross,360);assert.equal(report.reward.squad,252);assert.equal(report.reward.dawn,108);
 const filed=fileRelay(run);assert.ok(filed.ok);assert.equal(filed.run.ryo,259);assert.equal(filed.run.villageTreasury,108);assert.equal(fileRelay(filed.run).ok,false);assert.notEqual(relayContract(filed.run).id,run.missions.activeMission.id);
 assert.equal(filed.run.squad[0].development.fieldService.filter(c=>c.mode==='takeover').some(c=>c.independent),false);
});
test('camp focuses resolve once, preserve injuries, and have distinct effects',()=>{
 for(const f of CAMP_FOCUSES){let run=deploy('camp');const s=run.missions.activeMission.relay;s.stage='camp';s.actors.forEach(a=>{a.hp=Math.floor(a.maxHp/2);a.chakra=0;});const before=structuredClone(s);run=act(run,f.id);const next=run.missions.activeMission.relay;assert.equal(next.stage,'investigate');assert.equal(next.hours,8);next.actors.forEach((a,i)=>{assert.equal(a.hp,before.actors[i].hp);assert.equal(a.chakra,Math.round(a.maxChakra*f.recovery/100));});assert.equal(actRelay(run,f.id,next.actors.find(a=>!a.isJonin).id,'lead','camp:0').ok,false);}
});
test('failed repair consumes supplies; partial and zero-pay returns are explicit',()=>{
 let run=deploy('failure');run=act(run,'withdraw');assert.equal(relayReport(run).reward.gross,0);
 run=deploy('partial');run.missions.activeMission.relay.mainRestored=true;run=act(run,'withdraw');assert.equal(relayReport(run).outcome,'Partial success');assert.equal(relayReport(run).reward.gross,150);
 run=deploy('empty');run.missions.activeMission.relay.stage='repair';run.missions.activeMission.relay.parts=0;
 const s=run.missions.activeMission.relay;assert.equal(actRelay(run,'check',s.actors.find(a=>!a.isJonin).id,'lead','repair:0').ok,false);
});
