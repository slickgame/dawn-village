import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../src/combatBase.js';
import * as timeline from '../src/combatTimeline.js';
import { meterSpeed, orderGauge } from '../src/combatConditions.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import {
  beginSummonEncounter, callSummonIntoBattle, createSummonMissionState, dismissSummonFromBattle,
  summonActorId, syncSummonStateFromBattle
} from '../src/summoning.js';

function runFixture(ids=['SUM-022']) {
 return ensureIntegratedRun({seed:'summon-actors-v75',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Summoning',affinity:'Wind',knownTechniques:['Guard'],summoning:{knownSummonIds:ids}},squad:generateSquad('summon-actors-v75')});
}
function ownerWindow(state){
 const readyAt={...(state.gauge?.readyAt||{})};let offset=10;
 for(const actor of state.combatants){if(actor.id==='player-jonin')readyAt[actor.id]=0;else if(actor.side==='ally')readyAt[actor.id]=offset++;else readyAt[actor.id]=1000+offset++;}
 return orderGauge({...state,gauge:{...state.gauge,clock:0,readyAt}});
}
function fixture(ids=['SUM-022']){
 const run=runFixture(ids);let battle=timeline.createCombat(run);
 battle={...battle,summonState:beginSummonEncounter(createSummonMissionState(ids),ids)};
 return {run,battle:ownerWindow(battle)};
}
const summonActor=(state,id='SUM-022')=>state.combatants.find(actor=>actor.id===summonActorId(id));

test('v75 call bridge creates a real targetable summon actor and spends the owner turn/cost',()=>{
 const {battle}=fixture(),before=battle.combatants.find(a=>a.id==='player-jonin'),out=timeline.playerCallSummon(battle,'SUM-022');
 const owner=out.combatants.find(a=>a.id==='player-jonin'),maro=summonActor(out);assert.ok(maro);
 assert.equal(maro.kind,'summon');assert.equal(maro.side,'ally');assert.equal(maro.hp,44);assert.equal(maro.maxHp,44);assert.equal(maro.chakra,12);assert.equal(maro.stats.Agility,34);assert.equal(maro.stats.Perception,36);assert.equal(maro.summonTempoMult,.85);
 assert.equal(owner.chakra,before.chakra-6);assert.ok(Number(out.gauge?.turns?.['player-jonin']||0)>=1);assert.equal(out.summonState.activeSummonId,'SUM-022');assert.ok(out.order.includes(maro.id));
 const enemy=out.combatants.find(a=>a.side==='enemy'),attack=enemy.actions.find(a=>a.targetType==='enemy');assert.ok(attack);assert.ok(base.getActionPreview(out,enemy.id,attack.id,maro.id));
});

test('summon size tempo participates in the production gauge speed',()=>{
 const {battle}=fixture(),called=callSummonIntoBattle(battle,'SUM-022',{ownerId:'player-jonin',ownerTurnToken:'actor-test'});assert.ok(called.ok);
 const maro=summonActor(called.state),raw=maro.stats.Agility+maro.stats.Perception*.35;assert.ok(Math.abs(meterSpeed(maro)-raw*.85)<1e-9);
});

test('temporary Hold Position remains on unmigrated C+ summons and does not restore Chakra',()=>{
 const {battle}=fixture(['SUM-023']),called=callSummonIntoBattle(battle,'SUM-023',{ownerId:'player-jonin',ownerTurnToken:'hold-test'}),rinbo=summonActor(called.state,'SUM-023');assert.ok(called.ok);
 const isolated={...called.state,gauge:null,order:[rinbo.id,rinbo.id],turnIndex:0,winner:null},out=base.playerAct(isolated,'summon-hold',rinbo.id),after=summonActor(out,'SUM-023');
 assert.equal(after.chakra,18);assert.equal(after.guarding,true);assert.ok(out.log.some(line=>line.includes('Hold Position')));
});

test('free dismiss stores exact live state and blocks same-turn re-call',()=>{
 const {battle}=fixture();let out=timeline.playerCallSummon(battle,'SUM-022');out=ownerWindow(out);
 out={...out,combatants:out.combatants.map(a=>a.summonId==='SUM-022'?{...a,hp:31,chakra:4,cooldowns:{'scent-mark':1},conditions:{poison:{remaining:2,source:'test'}},summonPerTurnFlags:{pursuitUsed:true},summonEncounterFlags:{markTrigger:false}}:a)};
 const turns=Number(out.gauge?.turns?.['player-jonin']||0),dismissed=timeline.playerDismissSummon(out);
 assert.equal(summonActor(dismissed),undefined);assert.equal(dismissed.summonState.records['SUM-022'].currentHP,31);assert.equal(dismissed.summonState.records['SUM-022'].currentChakra,4);
 assert.deepEqual(dismissed.summonState.records['SUM-022'].suspendedEncounterState.cooldowns,{'scent-mark':1});
 assert.deepEqual(dismissed.summonState.records['SUM-022'].suspendedEncounterState.statuses,{poison:{remaining:2,source:'test'}});
 assert.equal(Number(dismissed.gauge?.turns?.['player-jonin']||0),turns);assert.equal(summonActor(timeline.playerCallSummon(dismissed,'SUM-022')),undefined);
});

test('later summoner turn pays to re-call exact suspended actor state',()=>{
 const {battle}=fixture();let out=timeline.playerCallSummon(battle,'SUM-022');out=ownerWindow(out);
 out={...out,combatants:out.combatants.map(a=>a.summonId==='SUM-022'?{...a,hp:30,chakra:3,cooldowns:{'scent-mark':2},conditions:{burn:{remaining:2,source:'test'}}}:a)};
 let dismissed=timeline.playerDismissSummon(out);
 dismissed={...dismissed,gauge:{...dismissed.gauge,turns:{...(dismissed.gauge?.turns||{}),'player-jonin':Number(dismissed.gauge?.turns?.['player-jonin']||0)+1}}};dismissed=ownerWindow(dismissed);
 const ownerBefore=dismissed.combatants.find(a=>a.id==='player-jonin').chakra,recalled=timeline.playerCallSummon(dismissed,'SUM-022'),maro=summonActor(recalled);assert.ok(maro);
 assert.equal(maro.hp,30);assert.equal(maro.chakra,3);assert.deepEqual(maro.cooldowns,{'scent-mark':2});assert.deepEqual(maro.conditions,{burn:{remaining:2,source:'test'}});
 assert.equal(recalled.combatants.find(a=>a.id==='player-jonin').chakra,ownerBefore-6);
});


test('dismissed summon freezes remaining timeline delay rather than an obsolete absolute clock',()=>{
 const {battle}=fixture(),called=callSummonIntoBattle(battle,'SUM-022',{ownerId:'player-jonin',ownerTurnToken:'delay-1'});assert.ok(called.ok);
 const actorId=summonActorId('SUM-022');
 let active={...called.state,gauge:{...called.state.gauge,clock:20,readyAt:{...called.state.gauge.readyAt,[actorId]:65}}};
 const domainDismissed=dismissSummonFromBattle(active,{ownerTurnToken:'delay-1'});
 assert.ok(domainDismissed.ok);assert.equal(domainDismissed.state.summonState.records['SUM-022'].suspendedEncounterState.timelineDelay,45);
 const later={...domainDismissed.state,gauge:{...domainDismissed.state.gauge,clock:200,readyAt:{...domainDismissed.state.gauge.readyAt,'player-jonin':200}}};
 const recalled=callSummonIntoBattle(later,'SUM-022',{ownerId:'player-jonin',ownerTurnToken:'delay-2'});assert.ok(recalled.ok);
 assert.equal(recalled.state.gauge.readyAt[actorId],245);
});

test('live summon actor resources synchronize into mission telemetry',()=>{
 const {run,battle}=fixture(),called=callSummonIntoBattle(battle,'SUM-022',{ownerId:'player-jonin',ownerTurnToken:'telemetry-test'});
 let state={...called.state,combatants:called.state.combatants.map(a=>a.summonId==='SUM-022'?{...a,hp:25,chakra:2,formationBand:'Back',cooldowns:{'scent-mark':1},conditions:{poison:{remaining:1,source:'test'}}}:a)};
 const synced=syncSummonStateFromBattle(state);assert.equal(synced.records['SUM-022'].currentHP,25);assert.equal(synced.records['SUM-022'].currentChakra,2);assert.equal(synced.activeEncounterState.formationBand,'Back');
 const telemetry=createCombatTelemetry(run,state);state={...state,winner:'ally'};const report=finalizeCombatTelemetry(telemetry,state);
 assert.equal(report.endingState.summons.records['SUM-022'].currentHP,25);assert.equal(report.endingState.summons.records['SUM-022'].currentChakra,2);assert.equal(report.endingState.summons.activeEncounterState.formationBand,'Back');
});

test('0-HP targetable summon actor synchronizes to mission lockout',()=>{
 const {battle}=fixture(),called=callSummonIntoBattle(battle,'SUM-022',{ownerId:'player-jonin',ownerTurnToken:'defeat-test'});
 const state={...called.state,combatants:called.state.combatants.map(a=>a.summonId==='SUM-022'?{...a,hp:0}:a)},synced=syncSummonStateFromBattle(state);
 assert.equal(synced.activeSummonId,null);assert.equal(synced.records['SUM-022'].currentHP,0);assert.equal(synced.records['SUM-022'].missionAvailable,false);assert.equal(synced.records['SUM-022'].defeatedThisMission,true);
});

test('non-summoning battles retain their previous combat shape',()=>{
 const run=ensureIntegratedRun({seed:'summon-actors-v75-legacy',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Sensory Arts',affinity:'Wind',knownTechniques:['Guard']},squad:generateSquad('summon-actors-v75-legacy')});
 const state=timeline.createCombat(run);assert.equal(state.summonState,undefined);assert.equal(state.combatants.some(a=>a.kind==='summon'),false);
});
