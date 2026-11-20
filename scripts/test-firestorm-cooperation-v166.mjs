import test from 'node:test';
import { generateSquad } from '../src/generator.js';
import { recordStudentTechniqueUse } from '../src/techniqueLearning.js';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique} from '../src/joninCreation.js';
import {createCombat,advanceEnemies,getCurrentActor} from '../src/combatTimeline.js';
import {comboPairKey,comboTeamKey} from '../src/firestormReservation.js';
import {actFirestorm} from '../src/firestormCombat.js';
import {chooseFirestormIntent,runFirestormAI,firestormRisk} from '../src/firestormAI.js';
import {recordFirestormOverlap,applyFirestormBattleLearning,trainFirestormMentorDay,firestormLearningEvidence} from '../src/firestormLearning.js';
import {fireEnvironment,fireIntensity} from '../src/fireEnvironment.js';
import {placeFireWall,applyFireCrossing,activeFireWalls} from '../src/fireWall.js';
import {placeOil} from '../src/oilTerrain.js';
import {exposeFirestormZone} from '../src/firestormZone.js';
import {createMissionCombat} from '../src/missionCombat.js';
import {resolveTrainingDay} from '../src/trainingDiscovery.js';
import {createCombatTelemetry,finalizeCombatTelemetry,applyCombatGrowth} from '../src/combatGrowth.js';
import {playerAct as resolveBase} from '../src/combatBase.js';
const fixed=(fn,value=.1)=>{const old=Math.random;Math.random=()=>value;try{return fn();}finally{Math.random=old;}};
function fixture(){
 const jonin=finalizeCreator({...freshCreator(),name:'Fire',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Fire',selectedTechniqueIds:['ember-shot','fire-wall']});
 const s=createCombat({jonin,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin');
 for(const c of s.combatants){c.hp=c.maxHp=c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';c.affinityKnown=false;c.stats={Strength:50,Vitality:50,Agility:50,Chakra:50,Control:50,Perception:50,Resolve:50};c.disciplines={Ninjutsu:50,Taijutsu:50,Genjutsu:50};}
 const b={...structuredClone(a),id:'wind',name:'Wind',actions:[{...creationTechnique('vacuum-pull')},...a.actions.filter(m=>['guard','wait'].includes(m.id))]};s.combatants.push(b);
 const enemy=s.combatants.find(c=>c.side==='enemy');enemy.formationBand='Mid';
 a.firestormChoice={partnerId:b.id,component:'fire-wall',boundary:'Front-Mid',targetBand:'Mid',targetIds:[enemy.id]};
 s.comboKnowledge={[comboTeamKey(a.id,b.id)]:{learned:true,drill:50}};s.pairChemistry={[comboPairKey(a.id,b.id)]:50};
 s.order=[a.id,b.id,...s.combatants.filter(a=>a.side==='enemy').map(a=>a.id)];s.turnIndex=0;
 s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:c.id===b.id?.001:100])),turns:{}};
 return {s,a,b,enemy,jonin};
}
function prepared(value=.1){const f=fixture();f.s=actFirestorm(f.s,f.a.id,'firestorm-prime',{random:()=>value});f.s.combatants.find(a=>a.id===f.a.id).conditionTurn=Number(f.s.combatants.find(a=>a.id===f.a.id).conditionTurn||0)+1;f.s.turnIndex=1;return f;}

function aiFixture(){const f=fixture();for(const a of f.s.combatants){a.side=a.id===f.a.id||a.id===f.b.id?'enemy':'ally';a.actions=a.actions.filter(m=>['fire-wall','vacuum-pull','guard','wait'].includes(m.id));if(a.side==='ally'){a.formationBand='Mid';f.s.gauge.readyAt[a.id]=.01;}}return f;}
function runFixture(){const f=fixture();return {seed:2,day:1,jonin:f.jonin,squad:[{id:'wind',name:'Wind',visible:{techniques:['Vacuum Pull']}}],pairChemistry:{[comboPairKey('player-jonin','wind')]:40}};}
const report=id=>({id,completed:true,firestormLearning:{overlaps:[{fireId:'player-jonin',windId:'wind'}],successes:[]}});
test('AI primes a legal learned pair against a visible cluster without mutation',()=>{const f=aiFixture(),before=JSON.stringify(f.s),intent=chooseFirestormIntent(f.s,f.a);assert.equal(intent?.command,'firestorm-prime');assert.equal(JSON.stringify(f.s),before);});
test('AI never grants knowledge or bypasses components',()=>{const f=aiFixture();f.s.comboKnowledge={};assert.equal(chooseFirestormIntent(f.s,f.a),null);});
test('AI refuses allied zone exposure and low-health interruption risk',()=>{const f=aiFixture();f.b.formationBand='Mid';assert.match(firestormRisk(f.s,f.a,f.b,'Mid'),/Allied/);f.b.formationBand='Front';f.b.hp=100;assert.equal(chooseFirestormIntent(f.s,f.a),null);});
test('AI rejects high-value separate attacks and single-target overkill',()=>{const f=aiFixture();f.a.actions.push({id:'strong',basePower:100,cost:0});assert.equal(chooseFirestormIntent(f.s,f.a),null);f.a.actions.pop();for(const a of f.s.combatants.filter(a=>a.side==='ally'))a.hp=1;assert.equal(chooseFirestormIntent(f.s,f.a),null);});
test('AI accounts for visible intervening enemies, not hidden knowledge',()=>{const f=aiFixture(),t=f.s.combatants.find(a=>a.side==='ally');f.s.gauge.readyAt[t.id]=.0005;assert.match(firestormRisk(f.s,f.a,f.b,'Mid'),/Hostile/);});
test('AI completes with two paid actions through production enemy timeline',()=>{const f=aiFixture(),done=fixed(()=>advanceEnemies(f.s));assert.ok(done.firestormEffectReceipts?.['CJ-001:1']);assert.equal(done.firestormSettlements[0].status,'succeeded');assert.equal(getCurrentActor(done).side,'ally');});
test('AI rechecks ally risk before completion and cancels without partner payment',()=>{const f=aiFixture();let s=fixed(()=>runFirestormAI(f.s,f.a).state);s.turnIndex=1;s.combatants.find(a=>a.id===f.a.id).formationBand='Mid';const outcome=runFirestormAI(s,s.combatants.find(a=>a.id==='wind'));assert.equal(outcome.spentAction,false);assert.equal(outcome.state.firestormReservations[0].status,'cancelled');assert.equal(outcome.state.combatants.find(a=>a.id==='wind').chakra,1000);});
test('real wall crossing records one eligible overlap per action, not self synergy',()=>{const f=fixture();placeFireWall(f.a,{committedFireBoundary:'Front-Mid'});recordFirestormOverlap(f.s,f.b,f.enemy,'Mid','Front');recordFirestormOverlap(f.s,f.b,f.enemy,'Mid','Front');assert.equal(f.b.firestormOverlapEvents.length,1);recordFirestormOverlap(f.s,f.a,f.enemy,'Mid','Front');assert.equal(f.a.firestormOverlapEvents,undefined);});
test('battlefield opportunities are pair-specific and replay-safe',()=>{const r=runFixture(),next=applyFirestormBattleLearning(r,report('one'));assert.equal(next.pairChemistry[comboPairKey('player-jonin','wind')],42);assert.equal(applyFirestormBattleLearning(next,report('one')),next);assert.equal(r.firestormFieldPractice,undefined);});
test('rare battlefield breakthrough is reachable and grants no components or Drill',()=>{const r=runFixture();let learned;for(let i=0;i<200;i++){const next=applyFirestormBattleLearning(r,report('try-'+i));if(next.comboKnowledge[comboTeamKey('player-jonin','wind')]?.learned){learned=next;break;}}assert.ok(learned);assert.equal(learned.comboKnowledge[comboTeamKey('player-jonin','wind')].drill,0);assert.deepEqual(learned.squad,r.squad);});
test('three distinct field reports earn a mentor referral; two days teach, not mastery',()=>{let r=runFixture();const key=comboTeamKey('player-jonin','wind');for(let i=0;i<3;i++){let n=i;while(true){const candidate=applyFirestormBattleLearning(r,report('mentor-'+i+'-'+n++));if(!candidate.comboKnowledge[key]?.learned){r=candidate;break;}}}assert.equal(r.firestormMentorOffers[key].accepted,true);r=trainFirestormMentorDay(r,4);assert.equal(r.comboKnowledge[key],undefined);const again=trainFirestormMentorDay(r,4);assert.equal(again,r);r=trainFirestormMentorDay(r,5);assert.equal(r.comboKnowledge[key].route,'advanced-mentor');assert.equal(r.comboKnowledge[key].drill,0);});
test('mentor never grants without referral, components or chemistry',()=>{let r=runFixture();assert.deepEqual(trainFirestormMentorDay(r,1).comboKnowledge,{});r.firestormMentorOffers={[comboTeamKey('player-jonin','wind')]:{teacherId:'advanced-elemental-team-mentor',accepted:true,progress:1}};r.squad=[];assert.deepEqual(trainFirestormMentorDay(r,1).comboKnowledge,{});});
test('successful earned combo improves per-pair mastery once per report',()=>{const r=runFixture(),key=comboTeamKey('player-jonin','wind');r.comboKnowledge={[key]:{learned:true,drill:20}};const rep=report('success');rep.firestormLearning.overlaps=[];rep.firestormLearning.successes=[{fireId:'wind',windId:'player-jonin'},{fireId:'wind',windId:'player-jonin'}];const next=applyFirestormBattleLearning(r,rep);assert.equal(next.comboKnowledge[key].drill,22);});
test('a fresh qualified Fire Genin learns Fire Wall through recorded Ember Shot uses', () => {
 const student=generateSquad('firstlight-river-000049').find(member=>member.hidden.affinity==='Fire'&&member.visible.techniques.includes('Ember Shot'));
 assert.ok(student);
 assert.ok(!student.visible.techniques.includes('Fire Wall'));
 const useEmberShot=(member,count)=>{
  for(let use=1;use<=count;use++)member=recordStudentTechniqueUse(member,'Ember Shot',{day:use,roll:()=>.99}).student;
  return member;
 };
 const almost=useEmberShot(student,15);
 assert.equal(almost.development.techniqueProgress['Fire Wall'],75);
 assert.ok(!almost.visible.techniques.includes('Fire Wall'));
 const learned=useEmberShot(JSON.parse(JSON.stringify(almost)),1);
 assert.ok(learned.visible.techniques.includes('Fire Wall'));
 assert.equal(learned.development.techniqueSources['Fire Wall'].at(-1).sourceName,'Ember Shot');
 const otherNature={...student,hidden:{...student.hidden,affinity:'Wind'}};
 const lowerAptitude={...student,hidden:{...student.hidden,disciplineAptitudes:{...student.hidden.disciplineAptitudes,Ninjutsu:34}}};
 for(const member of [otherNature,lowerAptitude])assert.equal(useEmberShot(member,16).development.techniqueProgress['Fire Wall'],undefined);
});
test('completed telemetry carries real overlap evidence and growth persists it once',()=>{const f=fixture();placeFireWall(f.a,{committedFireBoundary:'Front-Mid'});recordFirestormOverlap(f.s,f.b,f.enemy,'Mid','Front');const run=runFixture(),tele=createCombatTelemetry(run,f.s);f.s.winner='ally';const rep=finalizeCombatTelemetry(tele,f.s);assert.equal(rep.firestormLearning.overlaps.length,1);const result=applyCombatGrowth(run,rep);assert.equal(result.applied,true);assert.equal(result.run.firestormFieldPractice[comboTeamKey('player-jonin','wind')],1);assert.equal(applyCombatGrowth(result.run,rep).applied,false);});
test('oil amplifies fusion once and is consumed atomically across reload',()=>{const f=prepared();const oil=f.s.combatants.find(a=>a.id===f.a.id);placeOil(oil,{committedOil:{side:'enemy',band:'Mid'}});const done=actFirestorm(f.s,'wind','firestorm-complete');assert.equal(done.combatants.find(a=>a.id===f.a.id).summonEncounterFlags.oilSlick,null);assert.ok(done.firestormEffectReceipts['CJ-001:1']);});
test('miss does not ignite oil',()=>{const f=prepared();placeOil(f.s.combatants[0],{committedOil:{side:'enemy',band:'Mid'}});f.s.firestormReservations[0].randomTape[1]=.99;const done=actFirestorm(f.s,'wind','firestorm-complete');assert.ok(done.combatants[0].summonEncounterFlags.oilSlick);});
test('standing water blocks Fire HP/Burn and zone exposure but preserves Wind Pull',()=>{const f=prepared();f.s.environment={waterBands:['Mid']};const done=actFirestorm(f.s,'wind','firestorm-complete'),t=done.combatants.find(a=>a.id===f.enemy.id);assert.equal(t.hp,1000);assert.equal(t.conditions.burn,undefined);assert.equal(t.formationBand,'Front');const ally=done.combatants[0];ally.formationBand='Mid';exposeFirestormZone(done,ally);assert.equal(ally.conditions.burn,undefined);});
test('rain reduces Fire and gusty weather shortens Fire Wall lifetime',()=>{const f=fixture();placeFireWall(f.a,{committedFireBoundary:'Front-Mid'});const dry=structuredClone(f.s),rain=structuredClone(f.s);rain.environment={rain:'heavy'};applyFireCrossing(dry,dry.combatants.find(a=>a.id===f.enemy.id),'Mid','Front',[],()=>.99);applyFireCrossing(rain,rain.combatants.find(a=>a.id===f.enemy.id),'Mid','Front',[],()=>.99);assert.ok(rain.combatants.find(a=>a.id===f.enemy.id).hp>dry.combatants.find(a=>a.id===f.enemy.id).hp);rain.combatants[0].conditionTurn=2;assert.equal(activeFireWalls(rain).length,0);});
test('authored environment normalizes and survives mission creation/reload',()=>{assert.deepEqual(fireEnvironment({rain:'bogus',waterBands:['Mid','Mid','bad']}),{rain:'none',wind:'calm',waterBands:['Mid']});const f=fixture(),s=createMissionCombat({jonin:f.jonin,squad:[]},{id:'test',environment:{rain:'rain',waterBands:['Back']}});assert.equal(fireIntensity(JSON.parse(JSON.stringify(s)),'Back'),0);assert.equal(fireIntensity(s,'Mid'),.75);});
test('ordinary Vacuum Pull creates battlefield evidence through the real resolver',()=>{const f=fixture();placeFireWall(f.a,{committedFireBoundary:'Front-Mid'});f.s.turnIndex=1;f.b.bandTargetIds=[f.enemy.id];const done=fixed(()=>resolveBase(f.s,'vacuum-pull',f.enemy.id),0);assert.equal(done.combatants.find(a=>a.id==='wind').firestormOverlapEvents?.length,1);assert.equal(f.b.firestormOverlapEvents,undefined);});
test('mentor planner rejects missing referrals and advances a paid eligible day',()=>{const f=fixture();assert.throws(()=>resolveTrainingDay({seed:1,day:1,jonin:f.jonin,squad:[]},{},'firestorm-mentor'),/referral/);const run=runFixture();run.firestormMentorOffers={[comboTeamKey('player-jonin','wind')]:{teacherId:'advanced-elemental-team-mentor',accepted:true,progress:0}};const trained=resolveTrainingDay(run,{},'firestorm-mentor');assert.equal(trained.run.day,2);assert.equal(trained.run.firestormMentorOffers[comboTeamKey('player-jonin','wind')].progress,1);});
test('oil changes actual damage, not just metadata',()=>{const a=prepared(),b=prepared();placeOil(b.s.combatants[0],{committedOil:{side:'enemy',band:'Mid'}});const dry=actFirestorm(a.s,'wind','firestorm-complete'),oily=actFirestorm(b.s,'wind','firestorm-complete');assert.ok(oily.combatants.find(t=>t.id===b.enemy.id).hp<dry.combatants.find(t=>t.id===a.enemy.id).hp);});

