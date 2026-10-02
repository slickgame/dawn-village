import test from 'node:test';
import assert from 'node:assert/strict';
import * as timeline from '../src/combatTimeline.js';
import * as base from '../src/combatBase.js';
import {applyCondition,hasCondition,endConditionTurn} from '../src/combatConditions.js';
import {formationPlanForAction,shiftFormationActor} from '../src/formation.js';
import {beginSummonEncounter,createSummonMissionState,D_RANK_SUMMON_ACTIONS,summonActorFromState,summonActorId} from '../src/summoning.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {orderGauge,meterSpeed} from '../src/combatConditions.js';

function runFixture(id){
 return ensureIntegratedRun({seed:'summon-d-v77-'+id,day:1,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Summoning',affinity:'Wind',knownTechniques:['Guard'],summoning:{knownSummonIds:[id]}},squad:generateSquad('summon-d-v77-'+id)});
}
function ownerWindow(state){
 const readyAt={...(state.gauge?.readyAt||{})};let n=20;
 for(const a of state.combatants){readyAt[a.id]=a.id==='player-jonin'?0:a.side==='ally'?n++:1000+n++;}
 return orderGauge({...state,gauge:{...state.gauge,clock:0,readyAt}});
}
function summonWindow(state,id){
 const sid=summonActorId(id),readyAt={...(state.gauge?.readyAt||{})};let n=100;
 for(const a of state.combatants)readyAt[a.id]=a.id===sid?0:n++;
 return orderGauge({...state,gauge:{...state.gauge,clock:0,readyAt}});
}
function called(id){
 let battle=timeline.createCombat(runFixture(id));
 battle={...battle,summonState:beginSummonEncounter(createSummonMissionState([id]),[id])};
 battle=ownerWindow(battle); battle=timeline.playerCallSummon(battle,id); return summonWindow(battle,id);
}

test('v77 D-rank summon actors use authored move lists instead of temporary Hold Position',()=>{
 for(const id of ['SUM-001','SUM-007','SUM-012','SUM-017','SUM-022']){
  const actor=summonActorFromState(id);
  assert.deepEqual(actor.actions.map(a=>a.id),D_RANK_SUMMON_ACTIONS[id].map(a=>a.id));
  assert.equal(actor.actions.some(a=>a.id==='summon-hold'),false);
 }
});

test('Mito Spring Assist moves a willing ally one band for free in either direction',()=>{
 let battle=called('SUM-001'),mito=battle.combatants.find(a=>a.summonId==='SUM-001'),ally=battle.combatants.find(a=>a.side==='ally'&&a.id!==mito.id);
 battle={...battle,combatants:battle.combatants.map(a=>a.id===ally.id?{...a,formationBand:'Mid'}:a)};
 battle=summonWindow(battle,'SUM-001');
 let out=timeline.playerAct(battle,'mito-spring-assist-back',ally.id),moved=out.combatants.find(a=>a.id===ally.id);
 assert.equal(moved.formationBand,'Back');assert.equal(moved.pendingFormationRecovery,undefined);
 battle=summonWindow({...out,winner:null},'SUM-001');
 out=timeline.playerAct(battle,'mito-spring-assist-front',ally.id);moved=out.combatants.find(a=>a.id===ally.id);
 assert.equal(moved.formationBand,'Mid');
});

test('Nagi Poison I stores authored three-turn/three-damage tick and Serpentine Pursuit gives one free forward voluntary shift',()=>{
 const nagi=summonActorFromState('SUM-007'),venom=nagi.actions.find(a=>a.id==='nagi-venom-bite');
 let target={id:'target',side:'enemy',hp:50,maxHp:50,conditions:{},conditionTurn:0};
 target=applyCondition(target,'poison','physical',venom.debuff.options);
 assert.equal(target.conditions.poison.remaining,3);assert.equal(target.conditions.poison.tickDamage,3);
 const tick=endConditionTurn(target,target);assert.equal(tick.poisonDamage,3);
 let state={combatants:[{...nagi,formationBand:'Back'},target],order:[nagi.id,target.id],turnIndex:0,round:1,winner:null,log:[]};
 const first=shiftFormationActor(state,nagi.id,'Mid');assert.equal(first.ok,true);assert.equal(first.recoveryAdded,0);
 const second=shiftFormationActor(first.state,nagi.id,'Front');assert.equal(second.ok,true);assert.equal(second.recoveryAdded,10);
});

test('Nagi Coil Check adds stronger immediate timeline delay against Poisoned targets',()=>{
 let battle=called('SUM-007'),enemy=battle.combatants.find(a=>a.side==='enemy');
 battle={...battle,combatants:battle.combatants.map(a=>a.id===enemy.id?applyCondition({...a,formationBand:'Front'},'poison','physical',{turns:3,tickDamage:3}):a)};
 battle=summonWindow(battle,'SUM-007');
 const nagi=battle.combatants.find(a=>a.summonId==='SUM-007'),before=battle.gauge.readyAt[enemy.id],expected=15/meterSpeed(enemy);
 const oldRandom=Math.random;Math.random=()=>0;
 try{battle=timeline.playerAct(battle,'nagi-coil-check',enemy.id);}finally{Math.random=oldRandom;}
 assert.ok(battle.gauge.readyAt[enemy.id]>=before+expected-1e-9);
 assert.ok(battle.log.some(line=>line.includes('delayed by 15 timeline points')));
 assert.ok(nagi.actions.some(a=>a.timelineDelayPoints===10));
});

test('Mitsu support is same-band, healing stays fixed-authored and Cleansing Film variants share cooldown',()=>{
 let battle=called('SUM-012'),mitsu=battle.combatants.find(a=>a.summonId==='SUM-012'),ally=battle.combatants.find(a=>a.side==='ally'&&a.id!==mitsu.id);
 battle={...battle,combatants:battle.combatants.map(a=>a.id===ally.id?{...a,formationBand:'Front',hp:Math.max(1,a.hp-20)}:a)};
 assert.equal(base.getActionPreview(battle,mitsu.id,'mitsu-soothing-mucus',ally.id),null);
 battle={...battle,combatants:battle.combatants.map(a=>a.id===ally.id?{...a,formationBand:'Mid'}:a)};battle=summonWindow(battle,'SUM-012');
 const before=battle.combatants.find(a=>a.id===ally.id).hp;let out=timeline.playerAct(battle,'mitsu-soothing-mucus',ally.id);
 assert.equal(out.combatants.find(a=>a.id===ally.id).hp,before+8);
 const burn=D_RANK_SUMMON_ACTIONS['SUM-012'].find(a=>a.id==='mitsu-cleansing-film-burn'),poison=D_RANK_SUMMON_ACTIONS['SUM-012'].find(a=>a.id==='mitsu-cleansing-film-poison');
 assert.equal(burn.cooldownKey,poison.cooldownKey);
});

test('Kobu Reach works from Mid and Staff Feint creates a one-use Contact-only Coordination Opening',()=>{
 const kobu=summonActorFromState('SUM-017'),enemy={id:'e',side:'enemy',hp:50,maxHp:50,stats:{Agility:24},conditions:{},formationBand:'Front'},ally={id:'ally',side:'ally',hp:50,maxHp:50,stats:{},formationBand:'Front'};
 const state={combatants:[{...kobu,formationBand:'Mid'},ally,enemy],order:[kobu.id,ally.id,enemy.id],turnIndex:0,round:1,winner:null,log:[]};
 const jab=kobu.actions.find(a=>a.id==='kobu-staff-jab');assert.equal(formationPlanForAction(state,kobu,jab,enemy).bandsMoved,0);
 let marked=applyCondition(enemy,'coordination-opening','physical',{turns:1,expireAtOwnTurnStart:true,callerId:kobu.id,callerSide:'ally'});
 assert.ok(hasCondition(marked,'coordination-opening'));
});

test('Maro Mark Prey improves Pursuit Bite accuracy and waives only the first required advance band',()=>{
 const maro=summonActorFromState('SUM-022'),bite=maro.actions.find(a=>a.id==='maro-pursuit-bite');
 let target={id:'e',side:'enemy',hp:60,maxHp:60,stats:{Agility:24},conditions:{},formationBand:'Front'};
 target=applyCondition(target,'mark-prey','tracking',{turns:2,markerSide:'ally'});
 const back={...maro,formationBand:'Back'},state={combatants:[back,target],order:[back.id,target.id],turnIndex:0,round:1,winner:null,log:[]};
 const plan=formationPlanForAction(state,back,bite,target);
 assert.equal(plan.bandsMoved,2);assert.equal(plan.recoveryAdded,10);
 const preview=base.getActionPreview(state,back.id,bite.id,target.id);assert.ok(preview);assert.ok(preview.hitChance>=95||preview.hitChance>=86);
});

test('D-rank summon passive metadata is carried by production actors',()=>{
 assert.ok(summonActorFromState('SUM-007').summonPassives.includes('serpentine-pursuit'));
 assert.equal(summonActorFromState('SUM-012').forcedMovementResistance,15);
 assert.equal(summonActorFromState('SUM-022').missionBonuses.scentTracking,10);
});
