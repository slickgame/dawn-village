import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat,actCat,catKey,catChoices,catReport,fileCat} from '../src/catMission.js';
import {beginCatContainment,withdrawCatEscalation,applyCatCombatResult,finishCatPacification,catMutationFor,catRelocationContract} from '../src/catEscalation.js';
import {createMissionCombat} from '../src/missionCombat.js';
import {advanceEnemies} from '../src/combatTimeline.js';
import {CAT_MOVES,MUTANT_CAT_ID,resolveMutantCatTurn} from '../src/mutantCat.js';
import {getEnemyAssetSet} from '../src/enemyAssets.js';
import {animationBeats,restingPose} from '../src/combatAnimation.js';
import {handSignCountForAction} from '../src/handSignTimeline.js';
import {combatCheckpointIdentity,saveCombatCheckpoint,loadCombatCheckpoint} from '../src/combatCheckpoint.js';
import fs from 'node:fs';
const fixture=(seed='cat-v21')=>ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:7,squadNumber:1,trainingBlock:0,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Ninja Tools'},squad:generateSquad(seed)}));
// Legacy deployed search saves keep their current flow.
const deployment=(relocation=true,seed)=>{const r=deployCat(acceptCat(fixture(seed),relocation).run).run;delete r.missions.activeMission.cat.searchPlan;return r;};
const search=run=>{const s=run.missions.activeMission.cat;return actCat(run,'tracks',s.actors[1].id,catKey(s)).run;};
const ready=()=>beginCatContainment(search(deployment())).run;
const battle=()=>{const run=ready();return createMissionCombat(run,run.missions.activeMission.encounterState.spec);};
const cat=b=>b.combatants.find(a=>a.aiType===MUTANT_CAT_ID);
function enemyTurn(b,roll=0){const prev=Math.random;try{Math.random=()=>roll;return advanceEnemies({...b,order:[cat(b).id,...b.combatants.filter(a=>a.side==='ally'&&a.hp>0).map(a=>a.id)],turnIndex:0});}finally{Math.random=prev;}}
test('D mutation is rare, seeded once; old deployed saves stay ordinary; C contract offers guaranteed encounter',()=>{
 const count=Array.from({length:10000},(_,i)=>catMutationFor(`cat-${i}`)).filter(Boolean).length;assert.ok(count>50&&count<170,count);
 const r=deployment(false);assert.deepEqual(deployCat(JSON.parse(JSON.stringify(r))).run,r);
 delete r.missions.activeMission.cat.mutation;assert.equal(search(r).missions.activeMission.cat.stage,'recovery');
 const c=search(deployment());assert.equal(c.missions.activeMission.cat.stage,'warning');assert.deepEqual(catChoices(c),[]);
 assert.equal(beginCatContainment(deployment()).ok,false);
});
test('warning gates combat; justified D withdrawal pays half posted fee once and cannot repeat',()=>{
 let seed;for(let i=0;i<2000;i++)if(catMutationFor(`cat-v18-rare-${i}`)){seed=`rare-${i}`;break;}
 assert.ok(seed);const r=search(deployment(false,seed)),before=JSON.stringify(r);assert.equal(r.missions.activeMission.cat.stage,'warning');
 const w=withdrawCatEscalation(r);assert.ok(w.ok);assert.equal(JSON.stringify(r),before);assert.equal(catReport(w.run).reward.gross,55);assert.equal(catReport(w.run).outcome,'Justified Withdrawal');
 const filed=fileCat(w.run);assert.equal(filed.run.ryo,46);assert.equal(fileCat(filed.run).ok,false);assert.equal(beginCatContainment(w.run).ok,false);
 assert.equal(catReport(withdrawCatEscalation(search(deployment())).run).reward.gross,0);
});
test('cat has only natural moves, all seven approved assets, fixed stats and no hand-sign delay',()=>{
 const b=battle(),a=cat(b);assert.equal(b.combatants.filter(a=>a.side==='enemy').length,1);assert.equal(a.maxHp,460);assert.equal(a.affinity,null);assert.deepEqual(a.equipment,[]);assert.deepEqual(a.actions.map(a=>a.id),CAT_MOVES.map(a=>a.id));
 assert.ok(a.actions.every(a=>handSignCountForAction(a)===0));const files=new Set(Object.values(getEnemyAssetSet(a)));assert.equal(files.size,7);for(const path of files)assert.ok(fs.existsSync(new URL(`../public${path}`,import.meta.url)));
});
test('windup deals no damage; pounce keeps target through HP changes; Guard reduces real resolver damage',()=>{
 let b=battle(),old=JSON.stringify(b);b=enemyTurn(b);assert.equal(JSON.stringify(battle()),old);
 const a=cat(b);assert.equal(a.catAI.phase,'pounce');assert.equal(restingPose(a),'pounceReady');
 const target=a.catAI.targetId,other=b.combatants.find(a=>a.side==='ally'&&a.id!==target);other.hp=1;
 const hit=enemyTurn(JSON.parse(JSON.stringify(b))),guarded=JSON.parse(JSON.stringify(b));guarded.combatants.find(a=>a.id===target).guarding=true;
 const guard=enemyTurn(guarded);const loss=x=>b.combatants.find(a=>a.id===target).hp-x.combatants.find(a=>a.id===target).hp;
 assert.ok(loss(hit)>0);assert.ok(loss(guard)<loss(hit));assert.equal(hit.combatants.find(a=>a.id===other.id).hp,1);assert.equal(cat(hit).chakra,a.chakra-6);assert.equal(cat(hit).catAI.phase,'swipe');
 assert.equal(animationBeats(b,hit).find(b=>b.action==='Chakra Pounce').actorPose,'pounce');
});
test('miss skips next action, then swipes; stale earlier miss does not turn later hit into recovery',()=>{
 let b=enemyTurn(battle()),miss=enemyTurn(b,.999);assert.equal(cat(miss).catAI.phase,'recover');const hp=miss.combatants.map(a=>a.hp);const rest=enemyTurn(miss);assert.deepEqual(rest.combatants.map(a=>a.hp),hp);assert.equal(cat(rest).catAI.phase,'swipe');
 const swipe=enemyTurn(rest);assert.equal(cat(swipe).catAI.phase,'stalk');assert.ok(swipe.log.some(l=>l.includes('uses Diagonal Claw Swipe')));
 b.log=[...miss.log];const hit=enemyTurn(b,0);assert.equal(cat(hit).catAI.phase,'swipe');
});
test('fallen marked target cancels pounce without retargeting; exhausted chakra permits only swipes',()=>{
 let b=enemyTurn(battle()),a=cat(b);b.combatants.find(x=>x.id===a.catAI.targetId).hp=0;const before=b.combatants.map(a=>a.hp),after=enemyTurn(b);assert.deepEqual(after.combatants.map(a=>a.hp),before);assert.equal(cat(after).catAI.phase,'recover');
 b=battle();cat(b).chakra=0;assert.equal(cat(enemyTurn(b)).catAI.phase,'stalk');
});
test('committed AI survives checkpoint roundtrip without target or phase reroll',()=>{
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 const run=ready(),b=enemyTurn(battle());assert.ok(combatCheckpointIdentity(run).startsWith('mission:'));assert.ok(saveCombatCheckpoint(run,{battle:b}));assert.deepEqual(loadCombatCheckpoint(run).battle,b);
 const before=JSON.stringify(b);resolveMutantCatTurn(b,cat(b),s=>s);assert.equal(JSON.stringify(b),before);
 delete globalThis.localStorage;
});
test('combat resource snapshot persists; recovery and payout are separate, idempotent stages',()=>{
 const run=ready(),b=battle(),allies=b.combatants.filter(a=>a.side==='ally').map(a=>({...a,hp:a.hp-10,chakra:0}));
 const report={id:'test-cat-report',missionId:run.missions.activeMission.id,missionEncounterId:b.missionEncounter.id,winner:'ally',endingState:{allies,inventory:{'smoke-bomb':0}}};
 assert.equal(applyCatCombatResult(run,{...report,missionId:'wrong'}),run);
 const won=applyCatCombatResult(run,report);assert.equal(won.missions.activeMission.cat.stage,'pacify');assert.equal(catReport(won).reward.gross,0);assert.equal(fileCat(won).ok,false);assert.equal(applyCatCombatResult(won,report),won);
 const finished=finishCatPacification(won);assert.ok(finished.ok);assert.equal(finishCatPacification(finished.run).ok,false);assert.equal(catReport(finished.run).reward.gross,330);
 const filed=fileCat(finished.run).run;assert.equal(filed.ryo,238);assert.equal(filed.fieldInventory.items['smoke-bomb'],filed.lastMissionReport.loot.reduce((n,d)=>n+(d.items['smoke-bomb']||0),0));assert.equal(filed.lastMissionReport.actors[0].chakra,0);assert.notEqual(catRelocationContract(filed).id,run.missions.activeMission.id);
 const lost=applyCatCombatResult(run,{...report,winner:'enemy'});assert.equal(lost.missions.activeMission.cat.stage,'return');assert.equal(catReport(lost).reward.gross,0);assert.equal(finishCatPacification(lost).ok,false);
});
