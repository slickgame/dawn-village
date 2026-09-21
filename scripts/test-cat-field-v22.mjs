import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat,actCat,catKey,fileCat} from '../src/catMission.js';
import {beginCatContainment,applyCatCombatResult,finishCatPacification,withdrawCatEscalation} from '../src/catEscalation.js';
import {catFieldChoices,applyCatFieldChoice} from '../src/catFieldChoices.js';
import {createMissionCombat} from '../src/missionCombat.js';
import {advanceEnemies} from '../src/combatTimeline.js';
function setup(){let r=ensureMissionState(ensureIntegratedRun({seed:'field22',day:1,ryo:0,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Ninja Tools'},squad:generateSquad('field22')}));r=deployCat(acceptCat(r,true).run).run;delete r.missions.activeMission.cat.searchPlan;const s=r.missions.activeMission.cat;return actCat(r,'tracks',s.actors[1].id,catKey(s)).run;}
const choose=(r,id)=>applyCatFieldChoice(r,id,catKey(r.missions.activeMission.cat),r.missions.activeMission.cat.actors[0].id);
const make=r=>{const started=beginCatContainment(r).run;return createMissionCombat(started,started.missions.activeMission.encounterState.spec);};
const cat=b=>b.combatants.find(a=>a.aiType);
function turn(b){let old=Math.random;try{Math.random=()=>0;return advanceEnemies({...b,order:[cat(b).id,...b.combatants.filter(a=>a.side==='ally').map(a=>a.id)],turnIndex:0});}finally{Math.random=old;}}
test('field choices spend real resources once, reject stale clicks and unknown techniques, preserve input',()=>{
 let r=setup();r.missions.activeMission.cat.actors.forEach(a=>a.techniques=[]);assert.equal(choose(r,'decoy').ok,false);
 const a=r.missions.activeMission.cat.actors[0];a.techniques=['Clone Technique'];a.chakra=4;const before=JSON.stringify(r),result=choose(r,'decoy');assert.ok(result.ok);assert.equal(JSON.stringify(r),before);assert.equal(result.run.missions.activeMission.cat.actors[0].chakra,0);assert.equal(choose(result.run,'decoy').ok,false);
 r=choose(result.run,'screen').run;assert.equal(r.missions.activeMission.cat.inventory['smoke-bomb'],1);assert.equal(choose(r,'screen').ok,false);assert.deepEqual(JSON.parse(JSON.stringify(r)),r);
});
test('observation grants real Guard and clone absorbs first pounce with no ally damage, then disappears',()=>{
 let r=setup();r.missions.activeMission.cat.actors[0].techniques=['Clone Technique'];r=choose(choose(r,'observe').run,'decoy').run;
 let b=make(r);assert.equal(b.combatants.filter(a=>a.guarding).length,1);b=turn(b);assert.equal(cat(b).catAI.targetId,'field-clone');const hp=b.combatants.filter(a=>a.side==='ally').map(a=>a.hp),chakra=cat(b).chakra;
 b=turn(JSON.parse(JSON.stringify(b)));assert.deepEqual(b.combatants.filter(a=>a.side==='ally').map(a=>a.hp),hp);assert.equal(cat(b).fieldDecoy,false);assert.equal(cat(b).catAI.phase,'recover');assert.equal(cat(b).chakra,chakra-6);
 b=turn(turn(turn(b)));assert.notEqual(cat(b).catAI.targetId,'field-clone');
});
test('smoke weakens first landed strike through existing damage resolver and is consumed even after withdrawal',()=>{
 const ordinary=turn(turn(make(setup()))),smoked=turn(turn(make(choose(setup(),'screen').run)));
 const target=ordinary.combatants.filter(a=>a.side==='ally').sort((a,b)=>a.id.localeCompare(b.id))[0];assert.ok(smoked.combatants.find(a=>a.id===target.id).hp>target.hp);assert.equal(cat(smoked).weakened,0);
 const r=withdrawCatEscalation(choose(setup(),'screen').run).run;assert.equal(fileCat(r).run.fieldInventory.items['smoke-bomb'],1);
});
test('investigation preserves an actionable lead only when chosen, and files it once without bonus money',()=>{
 const run=beginCatContainment(setup()).run,b=make(setup());const won=applyCatCombatResult(run,{id:'r22',missionId:run.missions.activeMission.id,missionEncounterId:b.missionEncounter.id,winner:'ally',endingState:{allies:b.combatants.filter(a=>a.side==='ally'),inventory:b.inventory}});
 assert.equal(choose(setup(),'investigate').ok,false);assert.equal(catFieldChoices(won)[0].id,'investigate');
 const found=choose(won,'investigate').run;assert.equal(choose(found,'investigate').ok,false);const report=fileCat(finishCatPacification(found).run).run;
 assert.equal(Object.keys(report.worldLeads).length,1);assert.equal(report.ryo,231);assert.match(report.lastMissionReport.contaminationLead.evidence,/cracked seal/i);assert.equal(fileCat(report).ok,false);
 assert.equal(fileCat(finishCatPacification(won).run).run.worldLeads,undefined);
});
