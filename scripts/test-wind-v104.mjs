import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview,getAvailableActions} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {bandPairChoice,validBandTargets,chooseBandTargets,commitBandTargets,remainingBandTargets} from '../src/bandTargets.js';
import {gustStepPlan,pullDestination,windPullChance,moveThroughWindPath} from '../src/windMovement.js';
import {applyCondition,meterSpeed} from '../src/combatConditions.js';
const get=(s,id)=>s.combatants.find(a=>a.id===id);
const draft=ids=>({...freshCreator(),name:'Wind test',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Wind',selectedTechniqueIds:ids});
const chains=[['wind-blade','cutting-gale','vacuum-spear'],['gust-step','vacuum-pull','gale-front']];
function fixed(fn,roll=.1){const old=Math.random;Math.random=()=>roll;try{return fn();}finally{Math.random=old;}}
function fixture(id){
 const ids=chains.find(ids=>ids.includes(id)),j=finalizeCreator(draft(ids));
 const s=createCombat({jonin:j,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin'),es=s.combatants.filter(x=>x.side==='enemy');
 for(const c of s.combatants){c.hp=c.maxHp=c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}
 es.forEach((c,i)=>c.formationBand=['Front','Mid','Back'][i]);
 const ally={...structuredClone(a),id:'partner',name:'Partner',actions:a.actions.filter(t=>t.id==='guard')};s.combatants.push(ally);
 s.order=[a.id,ally.id,...es.map(e=>e.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:c.id===ally.id?.001:100])),turns:{}};
 return {s,a,es,ally,t:creationTechnique(id)};
}
test('all six Wind entries hydrate with legal chains, affinity/rank gates and numeric signs',()=>{
 for(const ids of chains){const j=finalizeCreator(draft(ids));assert.equal(j.creationPointsSpent,ids===chains[0]?9:10);
  const s=createCombat({jonin:JSON.parse(JSON.stringify(j)),squad:[]});
  for(const id of ids){const t=creationTechnique(id);assert.ok(s.combatants.find(a=>a.kind==='jonin').actions.some(a=>a.id===id));assert.ok(Number.isInteger(t.handSigns));assert.equal(techniqueReason(draft(ids),t),'');assert.match(techniqueReason({...draft(ids),affinity:'Fire'},t),/affinity/);}
  assert.match(techniqueReason({...draft(ids),primary:'Taijutsu',secondary:'Ninjutsu'},creationTechnique(ids[2])),/Primary Ninjutsu/);
 }
 assert.match(techniqueReason(draft(['vacuum-pull']),creationTechnique('vacuum-pull')),/Gust Step/);
 assert.match(techniqueReason(draft(['vacuum-spear']),creationTechnique('vacuum-spear')),/Cutting Gale/);
});
test('Cutting Gale accepts only the chosen adjacent pair, max three distinct enemies, no hidden targets/allies',()=>{
 const {s,a,es,ally,t}=fixture('cutting-gale');const ids=es.map(e=>e.id);
 assert.deepEqual(bandPairChoice(a,t),['Front','Mid']);assert.ok(validBandTargets(s,a,t,ids.slice(0,2)));
 for(const bad of [[ids[0],ids[2]],ids,[ids[0],ids[0]],[ally.id]])assert.equal(validBandTargets(s,a,t,bad),false);
 a.bandPairSelections={[t.id]:'Mid+Back'};assert.ok(validBandTargets(s,a,t,ids.slice(1)));es[2].hidden=true;assert.equal(validBandTargets(s,a,t,ids.slice(1)),false);
 es[2].detectedBy=[a.side];assert.ok(validBandTargets(s,a,t,ids.slice(1)));
});
test('saved two-band commitment retains pair and target IDs; moved-out targets drop without replacement',()=>{
 const {s,a,es,t}=fixture('cutting-gale');a.bandTargetSelections={[t.id]:es.slice(0,2).map(e=>e.id)};
 const committed=JSON.parse(JSON.stringify(commitBandTargets(s,a,t)));assert.deepEqual(committed.committedBands,['Front','Mid']);
 a.bandPairSelections={[t.id]:'Mid+Back'};es[0].formationBand='Mid';es[1].formationBand='Back';
 assert.deepEqual(remainingBandTargets(s,a,committed),[es[0].id]);
});
test('Cutting Gale damages selected occupants across both bands, charges once and preview is read-only',()=>{
 const {s,a,es,t}=fixture('cutting-gale');a.bandTargetSelections={[t.id]:es.slice(0,2).map(e=>e.id)};
 const before=JSON.stringify(s),p=getActionPreview(s,a.id,t.id,es[0].id);assert.ok(p.minDamage>0);assert.equal(JSON.stringify(s),before);
 const out=fixed(()=>resolveSingleAction(s,a.id,t.id,es[0].id));for(const e of es.slice(0,2))assert.ok(get(out,e.id).hp<1000);assert.equal(get(out,es[2].id).hp,1000);assert.equal(a.chakra-get(out,a.id).chakra,p.action.cost);assert.equal(JSON.stringify(s),before);
});
test('Gust Step spends one action, one payment, no ordinary formation recovery and has cooldown',()=>{
 const {s,a,t}=fixture('gust-step');a.gustStepBandChoice='Back';const p=getActionPreview(s,a.id,t.id,a.id);assert.match(p.supportLabel,/0 ordinary recovery/);
 const out=fixed(()=>playerAct(s,t.id,a.id));const moved=get(out,a.id);
 assert.equal(moved.formationBand,'Back');assert.equal(a.chakra-moved.chakra,p.action.cost);assert.equal(moved.cooldowns[t.id],1);assert.equal(moved.conditionTurn,1);
 assert.ok(Math.abs(out.gauge.readyAt[a.id]-100/meterSpeed(moved))<1e-8);
});
test('Gust Step honors Bind, two-band allowance and all crossed boundaries without spending on invalid moves',()=>{
 for(const mode of ['bind','limit','first-boundary','second-boundary']){
  const {s,a,t}=fixture('gust-step');a.gustStepBandChoice='Back';
  if(mode==='bind')Object.assign(a,applyCondition(a,'bind','illusion',{turns:1}));
  if(mode==='limit')a.formationShiftBandsThisTurn=1;
  if(mode.includes('boundary'))s.formationBlockedBoundaries=[{side:a.side,from:mode==='first-boundary'?'Front':'Mid',to:mode==='first-boundary'?'Mid':'Back'}];
  assert.equal(gustStepPlan(s,a),null);assert.equal(getActionPreview(s,a.id,t.id,a.id),null);assert.equal(playerAct(s,t.id,a.id),s);
 }
 const {s,a,t}=fixture('gust-step');a.gustStepBandChoice='Front';assert.equal(getAvailableActions(a,s).find(x=>x.id===t.id).disabled,false,'menu remains selectable to choose another destination');
});
test('Gust Step crosses hazards in order, stops at KO, and preserves separate distortion recovery',()=>{
 const {s,a,t}=fixture('gust-step');a.gustStepBandChoice='Back';s.formationBoundaryHazards=[{side:a.side,from:'Front',to:'Mid',damage:7},{side:a.side,from:'Mid',to:'Back',damage:11}];
 Object.assign(a,applyCondition(a,'distance-distortion','illusion',{power:15,movementRecovery:10,turns:2}));
 const out=fixed(()=>resolveSingleAction(s,a.id,t.id,a.id));assert.equal(get(out,a.id).hp,982);assert.equal(get(out,a.id).pendingFormationRecovery,20);
 a.hp=5;const ko=fixed(()=>resolveSingleAction(s,a.id,t.id,a.id));assert.equal(get(ko,a.id).hp,0);assert.equal(get(ko,a.id).formationBand,'Mid');assert.equal(get(ko,a.id).formationShiftBandsThisTurn,1);
});
test('Vacuum Pull allows up to two in one band and contests each target separately',()=>{
 const {s,a,es,t}=fixture('vacuum-pull');for(const e of es)e.formationBand='Back';assert.ok(validBandTargets(s,a,t,es.slice(0,2).map(e=>e.id)));assert.equal(validBandTargets(s,a,t,es.map(e=>e.id)),false);
 a.bandTargetSelections={[t.id]:es.slice(0,2).map(e=>e.id)};const out=fixed(()=>resolveSingleAction(s,a.id,t.id,es[0].id));assert.equal(get(out,es[0].id).formationBand,'Mid');assert.equal(get(out,es[1].id).formationBand,'Mid');assert.equal(get(out,es[2].id).formationBand,'Back');
 const small=windPullChance(a,es[0]);assert.ok(windPullChance(a,{...es[0],summonSize:'Large',anchored:true})<small);
});
test('Vacuum Pull fallback respects cap and resistance; no Delay on miss or resisted Pull',()=>{
 const {s,a,es:[e],t}=fixture('vacuum-pull');a.bandTargetSelections={[t.id]:[e.id]};e.externalDelay={turn:0,points:30};
 let out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(out,e.id).externalDelay.points,35);assert.equal(get(out,e.id).formationBand,'Front');
 e.controlImmune=true;out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),0);assert.equal(get(out,e.id).externalDelay.points,30);
 e.controlImmune=false;out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),.999);assert.equal(get(out,e.id).externalDelay.points,30);
 e.formationBand='Back';e.anchored=true;assert.equal(pullDestination(s,e),null);out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),0);assert.equal(get(out,e.id).formationBand,'Back');assert.equal(get(out,e.id).externalDelay.points,35);
});
test('Barrier can stop HP damage but not Pull; Substitution cancels displacement and Delay',()=>{
 const {s,a,es:[e],t}=fixture('vacuum-pull');e.formationBand='Mid';a.bandTargetSelections={[t.id]:[e.id]};Object.assign(e,applyCondition(e,'barrier','support',{integrity:999,turns:2}));
 let out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(out,e.id).hp,1000);assert.equal(get(out,e.id).formationBand,'Front');
 e.conditions={};e.substitutionPrepared={mode:'next',expiresAt:10};out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(out,e.id).formationBand,'Mid');assert.equal(get(out,e.id).externalDelay,undefined);
});
test('Gale Front needs positive HP damage to push and never uses blocked-movement fallback',()=>{
 const {s,a,es:[e],t}=fixture('gale-front');a.bandTargetSelections={[t.id]:[e.id]};
 let out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(out,e.id).formationBand,'Mid');
 e.anchored=true;out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(out,e.id).formationBand,'Front');assert.equal(get(out,e.id).externalDelay,undefined);
 e.anchored=false;Object.assign(e,applyCondition(e,'barrier','support',{integrity:999,turns:2}));out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(out,e.id).formationBand,'Front');
});
test('Cutting Gale casts through JSON reload with committed targets and one payment',()=>fixed(()=>{
 const {s,a,es,ally,t}=fixture('cutting-gale');a.jonin.handSignSpeed=20;a.bandTargetSelections={[t.id]:es.slice(0,2).map(e=>e.id)};
 let out=playerAct(s,t.id,es[0].id);assert.ok(get(out,a.id).casting);const paid=get(out,a.id).chakra;out=JSON.parse(JSON.stringify(out));get(out,es[1].id).formationBand='Back';get(out,a.id).bandPairSelections={[t.id]:'Mid+Back'};
 for(let step=0;step<10&&get(out,a.id).casting;step++)out=playerAct(out,'guard',null);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,paid);assert.ok(get(out,es[0].id).hp<1000);assert.equal(get(out,es[1].id).hp,1000);assert.ok(get(out,a.id).cooldowns[t.id]>0);
}));
