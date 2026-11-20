import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique} from '../src/joninCreation.js';
import {createCombat,playerAct,playerUseItem,playerCallSummon,playerShiftFormation,getCurrentActor} from '../src/combatTimeline.js';
import {comboPairKey,comboTeamKey,primeFirestorm,completeFirestorm} from '../src/firestormReservation.js';
import {actFirestorm,updateFirestorms} from '../src/firestormCombat.js';
import {settleFirestorms} from '../src/firestormEffects.js';
import {latestFirestormEnd} from '../src/firestormOutcome.js';
import {applyTierBurn,activeFirestormZones,exposeFirestormZone} from '../src/firestormZone.js';
import {burnTick,applyCondition,endConditionTurn} from '../src/combatConditions.js';
import {trainFirestormDay} from '../src/firestormTraining.js';
import {resolveTrainingDay,SQUAD_ACTIVITIES} from '../src/trainingDiscovery.js';
import {applyToolEntry} from '../src/toolFields.js';
import {activeFireWalls} from '../src/fireWall.js';
import {playerAct as productionAct} from '../src/combat.js';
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
test('full timeline prime/complete spends two actions once, applies damage/Pull/BurnII/zone',()=>{const f=fixture();const primed=fixed(()=>playerAct(f.s,'firestorm-prime'));assert.equal(primed.firestormReservations[0].status,'primed');assert.equal(getCurrentActor(primed).id,'wind');const done=fixed(()=>playerAct(primed,'firestorm-complete'));const target=done.combatants.find(a=>a.id===f.enemy.id);assert.ok(target.hp<1000);assert.equal(target.conditions.burn.tier,2);assert.equal(target.formationBand,'Front');assert.equal(done.combatants.find(a=>a.id===f.a.id).chakra,1000-primed.firestormReservations[0].primerCost);assert.equal(done.combatants.find(a=>a.id==='wind').chakra,1000-primed.firestormReservations[0].partnerCost);assert.ok(done.firestormEffectReceipts['CJ-001:1']);assert.equal(done.firestormZones.length,1);});
test('save reload completion and repeated settlement do not repay or redamage',()=>{const f=prepared(),done=actFirestorm(JSON.parse(JSON.stringify(f.s)),'wind','firestorm-complete');const before=JSON.stringify(done);assert.equal(settleFirestorms(done),done);assert.equal(JSON.stringify(actFirestorm(done,'wind','firestorm-complete')),before);});
test('miss never applies BurnII or Pull; zone does not bypass the miss',()=>{const f=prepared();f.s.firestormReservations[0].randomTape[1]=.99;const done=actFirestorm(f.s,'wind','firestorm-complete'),t=done.combatants.find(a=>a.id===f.enemy.id);assert.equal(t.hp,1000);assert.equal(t.formationBand,'Mid');assert.equal(t.conditions.burn,undefined);});
test('Wet, Substitution and full absorption block BurnII without zone bypass',()=>{for(const patch of [{conditions:{wet:{remaining:2}}},{substitutionPrepared:{mode:'next'}},{conditions:{barrier:{remaining:2,integrity:500}}}]){const f=prepared();Object.assign(f.s.combatants.find(a=>a.id===f.enemy.id),patch);const done=actFirestorm(f.s,'wind','firestorm-complete');assert.equal(done.combatants.find(a=>a.id===f.enemy.id).conditions.burn,undefined);}});
test('BurnII ticks7 for2 turns and normal reapplication does not downgrade it',()=>{let a={hp:50,maxHp:100,conditions:{}};applyTierBurn(a,2);assert.equal(burnTick(a),7);a=applyCondition(a,'burn','chakra',{turns:2});assert.equal(a.conditions.burn.tier,2);const ended=endConditionTurn(a,a);assert.equal(ended.burnDamage,7);assert.equal(ended.actor.hp,43);});
test('legacy untiered Burn keeps legacy tick, Wet and puppet immunity respected',()=>{const a={hp:100,maxHp:100,conditions:{burn:{remaining:2}}};assert.equal(burnTick(a),2);for(const patch of [{kind:'puppet'},{burnImmune:true},{conditions:{wet:{remaining:2}}}]){const t={hp:100,conditions:{},...patch};assert.equal(applyTierBurn(t,2),false);}});
test('zone burns first allied exposure only, persists reload and expires by owner turn',()=>{const f=prepared(),done=actFirestorm(f.s,'wind','firestorm-complete');const ally=done.combatants.find(a=>a.id===f.a.id);ally.formationBand='Mid';applyToolEntry(done,ally,'Front','Mid',[],()=>.9);assert.equal(ally.conditions.burn.tier,1);delete ally.conditions.burn;exposeFirestormZone(done,ally);assert.equal(ally.conditions.burn,undefined);const saved=JSON.parse(JSON.stringify(done));saved.combatants.find(a=>a.id==='wind').conditionTurn=2;assert.equal(activeFirestormZones(saved).length,0);});
test('failed synchronization resolves reduced components without vortex/BurnII',()=>{const f=prepared();f.s.firestormReservations[0].randomTape[0]=.99;const done=actFirestorm(f.s,'wind','firestorm-complete');assert.equal(done.firestormSettlements[0].status,'failed');assert.equal(done.firestormZones,undefined);assert.ok(done.combatants.find(a=>a.id===f.a.id).fireWalls[0].power>0);const t=done.combatants.find(a=>a.id===f.enemy.id);assert.ok(t.hp<1000&&t.hp>980);assert.notEqual(t.conditions.burn?.tier,2);});

test('reduced Vacuum Pull uses the first two still-committed targets after a departure', () => {
 const {s,a,b}=fixture();
 const enemies=s.combatants.filter(member=>member.side==='enemy').slice(0,3);
 assert.equal(enemies.length,3);
 for(const enemy of enemies)enemy.formationBand='Mid';
 a.firestormChoice.targetIds=enemies.map(enemy=>enemy.id);
 let roll=0;
 const primed=actFirestorm(s,a.id,'firestorm-prime',{random:()=>roll++===0?.99:.1});
 const restored=JSON.parse(JSON.stringify(primed));
 restored.turnIndex=1;
 restored.combatants.find(member=>member.id===enemies[0].id).formationBand='Front';
 const done=actFirestorm(restored,b.id,'firestorm-complete');
 const [settlement]=done.firestormSettlements;
 assert.equal(settlement.status,'failed');
 assert.deepEqual(settlement.payload.targetIds,enemies.slice(1).map(enemy=>enemy.id));
 assert.equal(done.combatants.find(member=>member.id===enemies[0].id).hp,1000);
 for(const enemy of enemies.slice(1)){
  const target=done.combatants.find(member=>member.id===enemy.id);
  assert.ok(target.hp<1000);
 }
 assert.deepEqual(done.firestormEffectReceipts[settlement.id].releasedComponents,['fire-wall','vacuum-pull']);
 assert.ok(done.log.some(line=>line.includes('HP from reduced Vacuum Pull')));
 const saved=JSON.parse(JSON.stringify(done));
 assert.match(latestFirestormEnd(saved).detail,/Fire Wall and Vacuum Pull released/);
 assert.equal(settleFirestorms(saved),saved);
 assert.equal(latestFirestormEnd({...saved,dismissedFirestormOutcomeId:settlement.id}),null);
});

test('interrupted Firestorm persists the reduced primer effect and unspent partner Chakra', () => {
 const {s,a,b}=prepared();
 const damaged=structuredClone(s);
 damaged.combatants.find(member=>member.id===a.id).hp-=100;
 const resolved=JSON.parse(JSON.stringify(updateFirestorms(s,damaged)));
 const [settlement]=resolved.firestormSettlements;
 assert.equal(settlement.reason,'interrupted');
 assert.equal(settlement.paidPartner,0);
 assert.deepEqual(resolved.firestormEffectReceipts[settlement.id].releasedComponents,['fire-wall']);
 assert.equal(resolved.combatants.find(member=>member.id===b.id).chakra,1000);
 const notice=latestFirestormEnd(resolved);
 assert.equal(notice.title,'Firestorm Vortex interrupted');
 assert.match(notice.detail,/Fire Wall released at reduced strength/);
 assert.equal(notice.resources,`${settlement.paidPrimer} primer Chakra spent · ${s.firestormReservations[0].partnerCost} partner Chakra unspent`);
});

test('a reduced Fire Wall lasts through one subsequent Fire turn in either prime order', () => {
 for(const windPrimes of [false,true]){
  const {s,a,b}=fixture();
  if(windPrimes){
   b.firestormChoice={...a.firestormChoice,partnerId:a.id,component:'vacuum-pull'};
   [s.order[0],s.order[1]]=[b.id,a.id];
   [s.gauge.readyAt[b.id],s.gauge.readyAt[a.id]]=[0,.001];
  }
  const primed=fixed(()=>playerAct(s,'firestorm-prime'),.99);
  const resolved=fixed(()=>playerAct(primed,'firestorm-complete'),.99);
  const fire=resolved.combatants.find(member=>member.id===a.id);
  assert.equal(resolved.firestormSettlements[0].status,'failed');
  const [wall]=activeFireWalls(resolved);
  assert.equal(wall.until,fire.conditionTurn+1);
  fire.conditionTurn++;
  assert.deepEqual(activeFireWalls(resolved),[]);
 }
});
test('cancel releases partner hold, retains primer cost and does not apply partner',()=>{const f=prepared(),done=actFirestorm(f.s,'wind','firestorm-cancel');assert.equal(done.combatants.find(a=>a.id==='wind').chakra,1000);assert.equal(done.combatants.find(a=>a.id===f.enemy.id).hp,1000);assert.ok(done.combatants.find(a=>a.id===f.a.id).fireWalls.length);});
test('damage interruption consumes stored random decision and safely cancels',()=>{const f=prepared(),after=structuredClone(f.s);after.combatants.find(a=>a.id===f.a.id).hp-=100;const done=updateFirestorms(f.s,after);assert.equal(done.firestormReservations[0].status,'cancelled');assert.ok(done.firestormEffectReceipts['CJ-001:1']);});
test('primer next action expiry, KO and component loss settle without free moves',()=>{for(const change of [s=>s.turnIndex=0,s=>s.combatants.find(a=>a.id==='wind').hp=0,s=>s.combatants.find(a=>a.id==='wind').actions=[]]){const f=prepared();change(f.s);assert.equal(updateFirestorms(f.s,f.s).firestormReservations[0].status,'cancelled');}});
test('non-Fight spending paths reject held participant until cancellation',()=>{const f=prepared();for(const fn of [s=>playerUseItem(s,'ration','wind'),s=>playerCallSummon(s,'SUM-001',{ownerId:'wind'}),s=>playerShiftFormation(s,'Back')])assert.equal(fn(f.s),f.s);});
test('ordinary Fight action explicitly abandons queued fusion',()=>{const f=prepared();const done=fixed(()=>playerAct(f.s,'guard'));assert.equal(done.firestormReservations[0].status,'cancelled');assert.equal(done.combatants.find(a=>a.id==='wind').chakra,1000);});
test('pull triggers authored boundary hazard through explicit RNG path',()=>{const f=prepared();f.s.formationBoundaryHazards=[{side:'enemy',from:'Mid',to:'Front',damage:9}];const done=actFirestorm(f.s,'wind','firestorm-complete'),t=done.combatants.find(a=>a.id===f.enemy.id);assert.ok(t.hp<960);assert.equal(t.formationBand,'Front');});
test('control immunity and successful anchored prevention stop displacement',()=>{for(const patch of [{controlImmune:true},{conditions:{'sealing-anchor':{remaining:2}}}]){const f=prepared();Object.assign(f.s.combatants.find(a=>a.id===f.enemy.id),patch);const done=actFirestorm(f.s,'wind','firestorm-complete');assert.equal(done.combatants.find(a=>a.id===f.enemy.id).formationBand,'Mid');}});
test('paid training breakthrough then drill is pair-specific, capped and replay-safe',()=>{const run={seed:1,jonin:{knownTechniques:['Fire Wall']},squad:[{id:'wind',visible:{techniques:['Vacuum Pull']}}],pairChemistry:{[comboPairKey('player-jonin','wind')]:34}};const learned=trainFirestormDay(run,1,()=>0);const key=comboTeamKey('player-jonin','wind');assert.equal(learned.comboKnowledge[key].learned,true);assert.equal(learned.comboKnowledge[key].drill,0);assert.equal(trainFirestormDay(learned,1),learned);let trained=learned;for(let d=2;d<=5;d++)trained=trainFirestormDay(trained,d);assert.equal(trained.comboKnowledge[key].drill,20);assert.equal(run.comboKnowledge,undefined);});
test('training does not grant components or unlock absent/fatigued pairs',()=>{for(const squad of [[],[{id:'wind',visible:{techniques:[]}}],[{id:'wind',visible:{techniques:['Vacuum Pull']},development:{fatigue:90}}]]){const r=trainFirestormDay({jonin:{knownTechniques:['Fire Wall']},squad},1,()=>0);assert.deepEqual(r.comboKnowledge,{});}});
test('real planner exposes dedicated full-day drill, advances day and preserves recipe state',()=>{assert.equal(SQUAD_ACTIVITIES.find(a=>a.id==='firestorm').consumesDay,true);const f=fixture();const r=resolveTrainingDay({seed:1,day:1,jonin:f.jonin,squad:[],teamwork:0}, {},'firestorm');assert.equal(r.run.day,2);assert.match(r.report.squadNote,/No rested pair/);});
test('combat hydration only copies earned knowledge; never grants recipe',()=>{const f=fixture();const blank=createCombat({jonin:f.jonin,squad:[]});assert.deepEqual(blank.comboKnowledge,{});const earned=createCombat({jonin:f.jonin,squad:[],comboKnowledge:f.s.comboKnowledge,pairChemistry:f.s.pairChemistry});assert.deepEqual(earned.comboKnowledge,f.s.comboKnowledge);});
test('production relationship/fix wrappers execute the complete combo',()=>{const f=fixture();const primed=fixed(()=>productionAct(f.s,'firestorm-prime'));assert.equal(primed.firestormReservations[0].status,'primed');const done=fixed(()=>productionAct(primed,'firestorm-complete'));assert.ok(done.firestormEffectReceipts['CJ-001:1']);assert.equal(done.combatants.find(a=>a.id===f.enemy.id).conditions.burn.tier,2);});
test('Mid-Back vortex does not pull an occupant already at its Mid center to Front',()=>{const f=fixture();f.a.firestormChoice.boundary='Mid-Back';let s=actFirestorm(f.s,f.a.id,'firestorm-prime',{random:()=>.1});assert.equal(s.firestormReservations[0].status,'primed');s.turnIndex=1;const done=actFirestorm(s,'wind','firestorm-complete');assert.equal(done.combatants.find(a=>a.id===f.enemy.id).formationBand,'Mid');});
