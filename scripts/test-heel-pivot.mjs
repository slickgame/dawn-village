import test from 'node:test';
import assert from 'node:assert/strict';
import * as combat from '../src/combat.js';
import * as timeline from '../src/combatTimeline.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {applyCondition,hasCondition} from '../src/combatConditions.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {recordJoninTechniqueUse} from '../src/techniqueLearning.js';
import {animationBeats} from '../src/combatAnimation.js';
import {actionReadout} from '../src/combatReadability.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptCat,deployCat} from '../src/catMission.js';
import {previewPairedPractice,resolvePairedPractice} from '../src/pairedFieldPractice.js';
function run(){return ensureIntegratedRun({seed:'heel-v57',day:1,jonin:{name:'Sensei',primary:'Taijutsu',knownTechniques:['Heel Pivot','Straight Punch','Shoulder Check']},squad:generateSquad('heel-v57')});}
function fixture(){const s=combat.createCombat(run()),a=s.combatants.find(a=>a.kind==='jonin');s.combatants=s.combatants.map(b=>({...b,hp:1000,maxHp:1000,coreTrait:'Calm',relationshipEffects:[],...(b.id===a.id?{conditions:applyCondition(b,'off-balance').conditions}:{} )}));s.order=[a.id,...s.order.filter(id=>id!==a.id)];s.turnIndex=0;s.gauge.readyAt[a.id]=0;return s;}
const actor=s=>s.combatants.find(a=>a.kind==='jonin');
function fixed(fn){const old=Math.random;Math.random=()=>.1;try{return fn();}finally{Math.random=old;}}
test('Heel Pivot recovers physical footing and retains the same action window without ticking anything else',()=>fixed(()=>{
 const s=fixture(),a=actor(s);Object.assign(a,applyCondition(applyCondition(a,'burn'),'poison'));a.cooldowns={'shoulder-check':2};a.relationshipEffects=[{type:'test-preservation',remaining:2}];
 const enemy=s.combatants.find(a=>a.side==='enemy');enemy.casting={remainingSteps:2,label:'Pending cast'};
 const saved=structuredClone(s),out=combat.playerAct(s,'heel-pivot',null),b=actor(out);
 assert.deepEqual(s,saved);assert.equal(hasCondition(b,'off-balance'),false);assert.equal(b.hp,a.hp);assert.equal(b.chakra,a.chakra);assert.deepEqual(out.gauge,s.gauge);assert.equal(out.turnIndex,s.turnIndex);assert.equal(out.round,s.round);assert.equal(b.conditionTurn,a.conditionTurn);assert.equal(combat.getCurrentActor(out).id,a.id);
 for(const id of ['burn','poison'])assert.deepEqual(b.conditions[id],a.conditions[id]);
 assert.deepEqual(out.inventory,s.inventory);assert.deepEqual(b.supplies,a.supplies);assert.deepEqual(b.relationshipEffects,a.relationshipEffects);assert.equal(b.cooldowns['shoulder-check'],2);assert.equal(b.cooldowns['heel-pivot'],3);assert.deepEqual(out.combatants.filter(x=>x.id!==a.id),s.combatants.filter(x=>x.id!==a.id));
 const beats=animationBeats(s,out);assert.equal(beats.length,1);assert.equal(beats[0].recovery,true);assert.equal(beats[0].type,'recovery');assert.equal(beats[0].actorPose,'dodge');assert.match(actionReadout(beats[0],out.combatants,'impact').detail,/ACT AGAIN/);
}));
test('only physical Off-Balance is eligible; healthy, illusion, cooldown, casting and KO cannot gain an action',()=>{
 for(const mode of ['healthy','illusion','cooldown','casting','ko']){
  const s=fixture(),a=actor(s);if(mode==='healthy')a.conditions={};if(mode==='illusion')a.conditions['off-balance'].source='illusion';if(mode==='cooldown')a.cooldowns={'heel-pivot':2};if(mode==='casting')a.casting={remainingSteps:2};if(mode==='ko')a.hp=0;
  const saved=JSON.stringify(s),out=timeline.playerAct(s,'heel-pivot',null);assert.equal(JSON.stringify(s),saved);assert.ok(!out.log.some(l=>l.includes('uses Heel Pivot')));
  if(['healthy','illusion','cooldown'].includes(mode))assert.ok(combat.getAvailableActions(a,s).find(x=>x.id==='heel-pivot').disabled);
 }
});
test('reload retains recovery and cooldown; only completed ordinary own turns reduce the lockout',()=>fixed(()=>{
 let s=fixture();delete s.gauge;s.order=[actor(s).id,actor(s).id];s=timeline.playerAct(s,'heel-pivot',null);s=JSON.parse(JSON.stringify(s));let a=actor(s);assert.equal(hasCondition(a,'off-balance'),false);assert.equal(timeline.getCurrentActor(s).id,a.id);
 const step=()=>{s.order=[a.id,a.id];s.turnIndex=0;s=timeline.playerAct(s,'guard',null);a=actor(s);};
 // Completing the retained action starts the two subsequent own-turn cooldown.
 step();assert.equal(a.cooldowns['heel-pivot'],2);
 Object.assign(a,applyCondition(a,'off-balance'));assert.equal(timeline.playerAct(s,'heel-pivot',null),s);
 step();assert.equal(a.cooldowns['heel-pivot'],1);step();assert.equal(a.cooldowns['heel-pivot'],undefined);
 Object.assign(a,applyCondition(a,'off-balance'));assert.equal(hasCondition(actor(timeline.playerAct(s,'heel-pivot',null)),'off-balance'),false);
}));
test('retained normal action ticks poison once and advances pending casting once',()=>fixed(()=>{
 let s=fixture();delete s.gauge;const a=actor(s);s.order=[a.id,a.id];Object.assign(a,applyCondition(a,'poison'));
 const pending=s.combatants.find(x=>x.side==='ally'&&x.id!==a.id);pending.casting={remainingSteps:5,label:'Pending cast'};
 s=timeline.playerAct(s,'heel-pivot',null);assert.equal(actor(s).hp,1000);assert.equal(s.combatants.find(x=>x.id===pending.id).casting.remainingSteps,5);
 s=timeline.playerAct(s,'guard',null);assert.equal(actor(s).hp,996);assert.equal(actor(s).conditions.poison.remaining,3);assert.equal(s.combatants.find(x=>x.id===pending.id).casting.remainingSteps,4);
}));
test('four source-use milestones learn Heel Pivot without changing existing techniques or supplies',()=>{
 let j={knownTechniques:['Shoulder Check','Driving Strike'],affinity:'Fire',techniqueProgress:{'Guard Break':30},supplies:{Kunai:7}};
 for(let i=1;i<=16;i++){j=recordJoninTechniqueUse(j,'Shoulder Check',{roll:()=>1}).jonin;assert.equal(j.knownTechniques.includes('Heel Pivot'),i===16);if(i%4===0)assert.equal(j.techniqueProgress['Heel Pivot'],i/4*25);}
 assert.ok(j.knownTechniques.includes('Driving Strike'));assert.equal(j.techniqueProgress['Guard Break'],30);assert.deepEqual(j.supplies,{Kunai:7});assert.equal(T['Heel Pivot'].cost,0);
});
test('existing physical instruction learns Heel Pivot gradually and enforces teacher experience',()=>{
 let r=deployCat(acceptCat(ensureMissionState(run())).run,{branching:true}).run;const id=r.squad[0].id;r.squad[0].visible.techniques=['Straight Punch'];r.missions.activeMission.cat.actors.find(a=>a.id===id).stats.Control=50;
 const c={mode:'teach',actorId:'player-jonin',partnerId:id,technique:'Heel Pivot'};
 r.jonin.techniqueSources={'Heel Pivot':[{type:'Self Discovery'}]};r.jonin.techniqueUsage={'Heel Pivot':15};assert.equal(previewPairedPractice(r,c).ok,false);r.jonin.techniqueUsage['Heel Pivot']=16;
 for(let i=1;i<=4;i++){assert.equal(previewPairedPractice(r,c).ok,true);const out=resolvePairedPractice(r,c);r=out.run;assert.equal(r.squad[0].development.techniqueProgress['Heel Pivot'],i*25);assert.equal(r.squad[0].visible.techniques.includes('Heel Pivot'),i===4);}
 assert.equal(previewPairedPractice(r,c).ok,false);
});
test('Footing blocks one successful physical balance application, preserves damage state and bypasses illusions',()=>{
 const s=fixed(()=>combat.playerAct(fixture(),'heel-pivot',null));const a=JSON.parse(JSON.stringify(actor(s)));
 assert.deepEqual(a.footingProtection,{armedAt:Number(a.conditionTurn||0)});assert.ok(!a.guarding);
 const poisoned=applyCondition(a,'poison');assert.deepEqual(poisoned.footingProtection,a.footingProtection);
 const illusion=applyCondition(a,'off-balance','illusion');assert.ok(hasCondition(illusion,'off-balance'));assert.deepEqual(illusion.footingProtection,a.footingProtection);
 const damaged={...a,hp:a.hp-17},blocked=applyCondition(damaged,'off-balance');assert.equal(blocked.hp,damaged.hp);assert.equal(blocked.footingProtection,null);assert.ok(!hasCondition(blocked,'off-balance'));
 assert.ok(hasCondition(applyCondition(blocked,'off-balance'),'off-balance'));
});
test('Footing survives retained action reload but expires at the next own action window',()=>fixed(()=>{
 let s=fixture();delete s.gauge;const a=actor(s);s.order=[a.id,a.id];s=timeline.playerAct(s,'heel-pivot',null);s=JSON.parse(JSON.stringify(s));assert.ok(actor(s).footingProtection);
 s=timeline.playerAct(s,'guard',null);assert.equal(actor(s).footingProtection,null);assert.equal(actor(s).cooldowns['heel-pivot'],2);
}));
