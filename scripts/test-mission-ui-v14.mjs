import assert from 'node:assert/strict';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState,acceptMission} from '../src/missionGeneration.js';
import {startMissionField} from '../src/fieldMission.js';
import {fieldChoicesForCurrentNode,resolveFieldChoice} from '../src/fieldMissionM41b.js';
import {initializeMissionResources,buildMissionReport,finalizeMission,acknowledgeMissionReport} from '../src/missionPersistence.js';
let run=ensureMissionState(ensureIntegratedRun({seed:'mission-ui-14',day:1,ryo:0,trainingBlock:0,squadNumber:1,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Wind',specialty:'Ninja Tools'},squad:generateSquad('mission-ui-14')}));
const original=JSON.stringify(run);const accepted=acceptMission(run,run.missions.board[0].id);assert.ok(accepted.ok);assert.equal(JSON.stringify(run),original);run=initializeMissionResources(startMissionField(accepted.run).run);
for(let i=0;i<20&&!run.missions.activeMission.fieldState.routeComplete;i++){const choices=fieldChoicesForCurrentNode(run),choice=choices.find(c=>c.available&&!c.requirement)||choices.find(c=>c.available);assert.ok(choice,'a usable field choice');const result=resolveFieldChoice(run,choice.id);assert.ok(result.ok,result.reason);run=JSON.parse(JSON.stringify(result.run));}
assert.ok(run.missions.activeMission.fieldState.routeComplete);const report=buildMissionReport(run);assert.notEqual(report.outcome,'Incomplete');const result=finalizeMission(run);assert.ok(result.ok,result.reason);assert.equal(result.run.lastMissionReport.reward.total,report.reward.total);assert.equal(result.run.missions.activeMission,null);const again=finalizeMission(result.run);assert.equal(again.ok,false);assert.deepEqual(again.run,result.run);const acknowledged=acknowledgeMissionReport(result.run);assert.equal(acknowledged.lastMissionReport.acknowledged,true);console.log('Mission flow: accept, immutable choices, JSON resume, terminal report, one-time filing and acknowledgement passed.');
