// Controlled resolver drill, not the Friendly Bout UI or a mission-frequency estimate.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as combat from '../src/combatTimeline.js';
import {initializeGauge,hasCondition} from '../src/combatConditions.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {generateSquad,rngFromSeed} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat} from '../src/catMission.js';
import {previewPairedPractice,resolvePairedPractice} from '../src/pairedFieldPractice.js';
import {appendedCombatLogs,createCombatTelemetry,recordCombatResolution,finalizeCombatTelemetry,applyCombatGrowth} from '../src/combatGrowth.js';
const reload=x=>JSON.parse(JSON.stringify(x));
const hero=s=>s.combatants.find(a=>a.id==='player-jonin');
const originalRandom=Math.random;
function fixture(run,training=false){
 let s=combat.createCombat(run);const h=hero(s),enemies=s.combatants.filter(a=>a.side==='enemy').slice(0,training?1:2);
 s.combatants=[{...h,hp:10000,maxHp:10000},...enemies.map((e,index)=>({...e,role:'Practice partner',stats:{...h.stats,Agility:h.stats.Agility+(training?0:index*20)},disciplines:{...h.disciplines},hp:training?500:10000,maxHp:training?500:10000,actions:training?[T.Guard]:[T['Shoulder Check'],T['Straight Punch'],T.Guard]}))];
 delete s.gauge;s=initializeGauge({...s,order:[],turnIndex:0,winner:null});return combat.advanceEnemies(s);
}
try {
 Math.random=rngFromSeed('heel-pressure-learning-v59');
 let run=ensureIntegratedRun({seed:'heel-pressure-v59',day:1,jonin:{name:'Sensei',primary:'Taijutsu',knownTechniques:['Straight Punch','Shoulder Check','Guard']},squad:generateSquad('heel-pressure-v59')});
 assert.ok(!run.jonin.knownTechniques.includes('Heel Pivot'));
 let battle=fixture(run,true),telemetry=createCombatTelemetry(run,battle),uses=0,trainingCommands=0;
 while(!battle.winner&&trainingCommands<400){
  const a=combat.getCurrentActor(battle),moves=combat.getAvailableActions(a,battle);
  const move=uses<16?moves.find(m=>m.id==='shoulder-check'&&!m.disabled)||moves.find(m=>m.id==='guard'):moves.find(m=>m.id==='straight-punch');
  const target=battle.combatants.find(e=>e.side==='enemy'&&e.hp>0);
  const after=combat.playerAct(battle,move.id,target.id);assert.notDeepEqual(after,battle);
  telemetry=recordCombatResolution(telemetry,{actor:a,command:move,beforeState:battle,afterState:after,targetId:target.id,kind:'fight'});
  if(move.id==='shoulder-check')uses++;trainingCommands++;battle=reload(after);
 }
 assert.equal(battle.winner,'ally');assert.equal(uses,16);
 const report=finalizeCombatTelemetry(telemetry,battle),growth=applyCombatGrowth(run,report);run=reload(growth.run);
 assert.equal(run.jonin.techniqueUsage['Shoulder Check'],16);assert.ok(run.jonin.knownTechniques.includes('Heel Pivot'));assert.equal(applyCombatGrowth(run,report).duplicate,true);
 const learning={sourceUses:uses,commands:trainingCommands,progress:run.jonin.techniqueProgress['Heel Pivot'],source:run.jonin.techniqueSources['Heel Pivot'],scope:'Completed controlled battle, real commands and cooldowns, production telemetry and once-only settlement. High practice HP and guard-only opponent are fixture values; not a measure of real mission learning time.'};
 // Newly discovered knowledge alone is not yet transferable under the physical-teacher rule.
 const lessonFixture=r=>{const deployed=deployCat(acceptCat(ensureMissionState(r)).run,{branching:true}).run;const id=deployed.squad[0].id;deployed.squad[0].visible.techniques=['Straight Punch'];deployed.missions.activeMission.cat.actors.find(a=>a.id===id).stats.Control=50;return {run:deployed,choice:{mode:'teach',actorId:'player-jonin',partnerId:id,technique:'Heel Pivot'}};};
 const firstLesson=lessonFixture(run);assert.equal(previewPairedPractice(firstLesson.run,firstLesson.choice).ok,false);
 Math.random=rngFromSeed('heel-pressure-teacher-v59');
 let teachingBattle=fixture(run);Object.assign(hero(teachingBattle),{hp:100000,maxHp:100000});let teachingTelemetry=createCombatTelemetry(run,teachingBattle),teacherRecoveries=0,teacherCommands=0;
 while(!teachingBattle.winner&&teacherCommands<2000){
  const a=combat.getCurrentActor(teachingBattle),pivot=combat.getAvailableActions(a,teachingBattle).find(m=>m.id==='heel-pivot'&&!m.disabled);
  const move=pivot||combat.getAvailableActions(a,teachingBattle).find(m=>m.id==='straight-punch');
  const target=pivot?a:teachingBattle.combatants.find(e=>e.side==='enemy'&&e.hp>0);
  const after=combat.playerAct(teachingBattle,move.id,target.id);assert.notDeepEqual(after,teachingBattle);
  teachingTelemetry=recordCombatResolution(teachingTelemetry,{actor:a,command:move,beforeState:teachingBattle,afterState:after,targetId:target.id,kind:'fight'});
  if(pivot)teacherRecoveries++;teacherCommands++;teachingBattle=reload(after);
 }
 assert.equal(teachingBattle.winner,'ally');assert.ok(teacherRecoveries>=16);
 const teachingReport=finalizeCombatTelemetry(teachingTelemetry,teachingBattle),teacherGrowth=applyCombatGrowth(run,teachingReport);
 assert.equal(teacherGrowth.run.jonin.techniqueUsage['Heel Pivot'],teacherRecoveries);assert.equal(applyCombatGrowth(teacherGrowth.run,teachingReport).duplicate,true);
 const lesson=lessonFixture(reload(teacherGrowth.run));let lessonRun=lesson.run;const costs=[];
 for(let i=1;i<=4;i++){const preview=previewPairedPractice(lessonRun,lesson.choice);assert.ok(preview.ok,preview.reason);const out=resolvePairedPractice(lessonRun,lesson.choice);lessonRun=reload(out.run);costs.push(out.outcome.costs);assert.equal(lessonRun.squad[0].visible.techniques.includes('Heel Pivot'),i===4);}
 const teaching={newlyDiscoveredCanTeach:false,recordedRecoveries:teacherRecoveries,commands:teacherCommands,drillWinner:teachingBattle.winner,lessons:4,costs,scope:'Usage earned from an additional completed high-HP pressure fixture, then transferred through the existing deployed lesson API. Learner Control set to 50 solely to isolate teacher eligibility. No manually assigned usage or progress.'};
 const scenarios=[];
 for(let seed=0;seed<24;seed++){
  const pair=[];
  for(const policy of ['attack','recover-then-attack']){
   Math.random=rngFromSeed('heel-pressure-v59-'+seed);let s=fixture(run),windows=0,recoveries=0,blocked=0,protectedApplications=0,trace=[];
   for(let turn=0;turn<60;turn++){
    const a=combat.getCurrentActor(s);assert.equal(a.id,'player-jonin');assert.ok(!s.winner);
    if(hasCondition(a,'off-balance')&&a.conditions['off-balance'].source!=='illusion'){
     windows++;const pivot=combat.getAvailableActions(a,s).find(m=>m.id==='heel-pivot');
     if(policy==='recover-then-attack'){
      if(pivot.disabled){assert.ok(a.cooldowns['heel-pivot']>0);blocked++;}
      else {const recovered=combat.playerAct(s,pivot.id,a.id);assert.deepEqual(recovered.gauge,s.gauge);assert.deepEqual(recovered.inventory,s.inventory);assert.equal(hero(recovered).hp,a.hp);assert.equal(hero(recovered).chakra,a.chakra);assert.equal(combat.getCurrentActor(recovered).id,a.id);s=reload(recovered);recoveries++;}
     }
    }
    const target=s.combatants.find(e=>e.side==='enemy'&&e.hp>0);const before=s;s=reload(combat.playerAct(s,'straight-punch',target.id));protectedApplications+=appendedCombatLogs(before,s).filter(line=>line.includes('Footing blocks Off-Balance')).length;
    trace.push({hp:s.combatants.map(a=>a.hp),chakra:s.combatants.map(a=>a.chakra),clock:s.gauge.clock,turns:s.gauge.turns});
   }
   pair.push({policy,windows,recoveries,blocked,protectedApplications,trace});
  }
  // v60 intentionally replaces the v59 identical-outcome baseline with measured protection.
  const hpSaved=pair[1].trace.at(-1).hp[0]-pair[0].trace.at(-1).hp[0];
  scenarios.push({seed,ordinaryTurns:60,attack:((({trace,...rest})=>({...rest,final:trace.at(-1)}))(pair[0])),recovery:((({trace,...rest})=>({...rest,final:trace.at(-1)}))(pair[1])),hpSaved,protectedApplications:pair[1].protectedApplications});
 }
 const totals=scenarios.reduce((n,s)=>({windows:n.windows+s.recovery.windows,recoveries:n.recoveries+s.recovery.recoveries,blocked:n.blocked+s.recovery.blocked,protectedApplications:n.protectedApplications+s.protectedApplications,hpSaved:n.hpSaved+s.hpSaved}),{windows:0,recoveries:0,blocked:0,protectedApplications:0,hpSaved:0});
 assert.ok(totals.recoveries>16);assert.ok(totals.blocked>0);assert.ok(totals.protectedApplications>0);assert.ok(totals.hpSaved>0);
 const result={scope:'24 paired 60-own-turn controlled resolver drills. High HP extends the drill; two practice opponents (second has +20 Agility to stagger pressure) use real Shoulder Check, Straight Punch and Guard. No condition injection and no forced status successes. Same seeded random stream for each pair. Not authored Friendly Bout gameplay, not mission prevalence, not a human usability test.',learning,teaching,totals,finding:'Footing now blocks real follow-up physical Off-Balance applications and reduces aggregate incoming damage in this controlled pressure sample. The prior v59 no-benefit evidence remains archived. Individual fights can diverge; this is not population balance calibration.',limits:'Does not prove equivalence for every cast, reaction or future condition duration. Teacher transfer costs remain an independent access concern. The harness measures the v60 one-use protection; it does not tune game values.',scenarios};
 fs.mkdirSync('docs/balance-review-v60',{recursive:true});fs.writeFileSync('docs/balance-review-v60/heel-pressure.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({learning,teaching,totals,pairedTraces:scenarios.length},null,2));
} finally {Math.random=originalRandom;}
