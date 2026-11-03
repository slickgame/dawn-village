import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,creatorErrors,techniqueReason,techniqueSpent,includedIds,SUMMON_CALLS} from '../src/joninCreation.js';
import {createCombat,getAvailableActions,getActionPreview,playerAct,advanceEnemies} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {knownSummonIds,createSummonMissionState,summonActorFromState} from '../src/summoning.js';
import {techniqueById} from '../src/techniques.js';
import {handSignCountForAction} from '../src/handSignTimeline.js';
import {applyCondition,criticalDeteriorationPaused,meterSpeed} from '../src/combatConditions.js';
const draft=(extra={})=>({...freshCreator(),name:'Aki',...extra});
const med=(ids=[])=>draft({specialty:'Medical Arts',selectedTechniqueIds:ids});
function battle(ids=[]){let s=createCombat(ensureIntegratedRun({jonin:finalizeCreator(med(ids)),squad:[]}));let a=s.combatants.find(a=>a.kind==='jonin');a.actions=a.actions.map(x=>({...x,cost:techniqueById(x.id)?.cost??x.cost,proficiency:null}));a.formationBand='Front';a.chakra=a.maxChakra;let b={...structuredClone(a),id:'patient',name:'Patient',kind:'genin',hp:100,conditions:{},actions:[],maxHp:300};s.combatants.push(b);s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,100/meterSpeed(c)])),turns:{}};return {s,a,b};}
test('all available named calls finalize, hydrate and initialize mission records without deploying',()=>{
 for(const call of SUMMON_CALLS.filter(t=>!t.unavailableReason)){
  const j=finalizeCreator(draft({specialty:'Summoning',contractSpecies:call.contract,selectedTechniqueIds:[call.id]}));
  const run=ensureIntegratedRun(JSON.parse(JSON.stringify({jonin:j,squad:[]})));
  assert.deepEqual(knownSummonIds(run),[call.summonId]);assert.equal(j.creationPointsSpent,({D:1,C:2,B:3,A:5})[call.rank]);
  assert.ok(!j.knownTechniques.includes(call.label));assert.ok(summonActorFromState(call.summonId).actions.length>1);
  const mission=createSummonMissionState(knownSummonIds(run));assert.equal(mission.activeSummonId,null);assert.ok(mission.records[call.summonId]);
 }
 assert.equal(SUMMON_CALLS.filter(t=>!t.unavailableReason&&['D','C'].includes(t.rank)).length,10);
 assert.deepEqual(SUMMON_CALLS.filter(t=>!t.unavailableReason&&['B','A'].includes(t.rank)).map(t=>t.summonId),['SUM-003','SUM-004','SUM-009','SUM-010','SUM-014','SUM-015','SUM-019','SUM-020','SUM-024','SUM-025']);
});
test('contract switches and pending B/A/restricted calls block finalization',()=>{
 const d=draft({specialty:'Summoning',contractSpecies:'Snake',selectedTechniqueIds:['call-SUM-001']});assert.match(creatorErrors(d)[0].message,/Frog/);
 for(const t of SUMMON_CALLS.filter(t=>t.unavailableReason))assert.throws(()=>finalizeCreator(draft({specialty:'Summoning',contractSpecies:t.contract,selectedTechniqueIds:[t.id]})));
});
test('Medical foundations are free; paid prerequisite chain persists through save hydration',()=>{
 const d=med(['restorative-palm','cellular-mend','combat-stimulant','purifying-pulse','burn-treatment']);assert.equal(techniqueSpent(d),12);assert.deepEqual(includedIds(d).slice(-2),['healing-palm','emergency-stabilization']);
 const j=finalizeCreator(d),run=ensureIntegratedRun(JSON.parse(JSON.stringify({jonin:j,squad:[]})));assert.deepEqual(run.jonin.purchasedTechniqueIds,d.selectedTechniqueIds);
 const a=createCombat(run).combatants.find(a=>a.kind==='jonin');for(const id of [...d.selectedTechniqueIds,...includedIds(d)])assert.ok(a.actions.some(t=>t.id===id),id);
 assert.throws(()=>finalizeCreator(med(['cellular-mend'])));assert.throws(()=>finalizeCreator(med(['healing-palm'])));
});
test('budget, seven-purchase cap, nature A, specialty A and Flex restrictions',()=>{
 const ids=['restorative-palm','cellular-mend','combat-stimulant','purifying-pulse','adrenal-push','chakra-stimulus','burn-treatment'];assert.throws(()=>finalizeCreator(med(ids)));
 const nature={...creationTechnique('wind-cutter'),rank:'A'};assert.equal(techniqueReason(draft(),nature),'');assert.match(techniqueReason(draft({primary:'Taijutsu',secondary:'Ninjutsu'}),nature),/Primary Ninjutsu/);
 assert.equal(techniqueReason(med(),{...creationTechnique('burn-treatment'),rank:'A',tp:5}),'');
 assert.ok(techniqueReason(draft({specialty:'Generalist'}),creationTechnique('restorative-palm')));
 assert.throws(()=>finalizeCreator(med(['regenerative-surge'])));
});
test('reserve gear cannot unlock a technique requiring equipped weapon',()=>{
 const j=draft({specialty:'Ninja Tools',priorityWeapons:['Staff','Sword']});assert.match(techniqueReason(j,creationTechnique('crosscut')),/Sword/);
});
test('source signs, cooldown and base healing are reconciled, self heal uses 80%',()=>{
 const {s,a,b}=battle(['restorative-palm']);a.hp=100;
 assert.equal(handSignCountForAction(techniqueById('burn-treatment')),1);assert.equal(handSignCountForAction(techniqueById('chakra-stimulus')),0);assert.equal(techniqueById('healing-palm').cooldown,1);
 let r=resolveSingleAction(s,a.id,'healing-palm',a.id);assert.equal(r.combatants.find(c=>c.id===a.id).hp,126);
 r=resolveSingleAction(s,a.id,'restorative-palm',b.id);assert.equal(r.combatants.find(c=>c.id===b.id).hp,146);
 b.hp=0;assert.equal(getActionPreview(s,a.id,'healing-palm',b.id),null);
});
test('Medical support actually advances gauge, cleanses and buffs',()=>{
 const {s,a,b}=battle(['chakra-stimulus','adrenal-push','restorative-palm','cellular-mend','purifying-pulse','combat-stimulant']);
 let r=resolveSingleAction(s,a.id,'chakra-stimulus',b.id);assert.ok(Math.abs(r.gauge.readyAt[b.id]-Math.max(s.gauge.readyAt[a.id],s.gauge.readyAt[b.id]-15/meterSpeed(b)))<1e-8);
 Object.assign(b,applyCondition(applyCondition(b,'burn','physical'),'poison','physical'));
 r=resolveSingleAction(s,a.id,'purifying-pulse',b.id);assert.equal(Object.keys(r.combatants.find(c=>c.id===b.id).conditions).length,0);
 r=resolveSingleAction(s,a.id,'combat-stimulant',b.id);assert.equal(r.combatants.find(c=>c.id===b.id).conditions['speed-up'].power,.2);
 Object.assign(b,applyCondition(b,'slow','physical'));r=resolveSingleAction(s,a.id,'cellular-mend',b.id);assert.equal(r.combatants.find(c=>c.id===b.id).conditions.slow,undefined);
});
test('stabilization accepts same-band 0 HP, pauses only finite interval and never revives',()=>{
 const {s,a,b}=battle();b.hp=0;assert.ok(getActionPreview(s,a.id,'emergency-stabilization',b.id));
 const r=resolveSingleAction(s,a.id,'emergency-stabilization',b.id),patient=r.combatants.find(c=>c.id===b.id);
 assert.equal(patient.hp,0);assert.equal(criticalDeteriorationPaused(patient,0),true);assert.equal(criticalDeteriorationPaused(patient,patient.emergencyStabilizationUntil),false);
 assert.equal(getActionPreview(r,a.id,'emergency-stabilization',b.id),null);b.formationBand='Back';assert.equal(getActionPreview(s,a.id,'emergency-stabilization',b.id),null);
});
test('player timeline can execute Emergency Stabilization on a KO without restoring action access',()=>{
 const {s,a,b}=battle();b.hp=0;s.order=[a.id,...s.combatants.filter(c=>c.id!==a.id&&c.hp>0).map(c=>c.id)];s.turnIndex=0;
 a.jonin.handSignSpeed=100;
 const saved=Math.random;Math.random=()=>.5;
 let r;try{r=playerAct(s,'emergency-stabilization',b.id);}finally{Math.random=saved;}
 assert.equal(r.combatants.find(c=>c.id===b.id).hp,0);
 assert.ok(r.combatants.find(c=>c.id===b.id).emergencyStabilizationUsed,JSON.stringify(r.log));
 assert.ok(!r.order.includes(b.id));
});

