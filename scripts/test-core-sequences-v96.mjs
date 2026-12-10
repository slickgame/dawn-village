import test from 'node:test';
import assert from 'node:assert/strict';
import {creationTechnique,freshCreator,finalizeCreator,techniqueReason} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview,getCurrentActor} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,hasCondition} from '../src/combatConditions.js';
import {bandChoices,chooseBandTargets,validBandTargets,commitBandTargets,remainingBandTargets} from '../src/bandTargets.js';
import {defenseVulnerability} from '../src/expansionCombat.js';
import {techniqueById} from '../src/techniques.js';
import {animationBeats} from '../src/combatAnimation.js';

function fixed(fn,roll=.1){const old=Math.random;Math.random=()=>roll;try{return fn();}finally{Math.random=old;}}
function fixture(id){
 const t=creationTechnique(id),j=finalizeCreator({...freshCreator(),name:'Sequence test',primary:t.category,secondary:t.category==='Taijutsu'?'Ninjutsu':'Taijutsu',affinity:t.element||'Fire',selectedTechniqueIds:[...(t.requires?[t.requires]:[]),id]});
 const s=createCombat({jonin:j,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin');
 for(const c of s.combatants){c.hp=c.maxHp=1000;c.chakra=c.maxChakra=1000;c.formationBand='Front';c.conditions={};}
 const enemies=s.combatants.filter(c=>c.side==='enemy');
 s.order=[a.id,...enemies.map(c=>c.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:100])),turns:{}};
 return {s,a,t,enemies};
}
const get=(s,id)=>s.combatants.find(c=>c.id===id);
test('four moves finalize as real attacks with A-rank prerequisite chains',()=>{
 for(const id of ['breaker-combination','relentless-combination','crashing-current','faultline-break']){
  const {a,t}=fixture(id);assert.ok(a.actions.some(x=>x.id===id));
  if(t.requires)assert.match(techniqueReason({...freshCreator(),primary:t.category,secondary:t.category==='Taijutsu'?'Ninjutsu':'Taijutsu',affinity:t.element||'Fire',selectedTechniqueIds:[id]},t),/Requires/);
 }
});
test('two/four strikes animate separately, share one payment and scale total power once',()=>{
 for(const id of ['breaker-combination','relentless-combination']){
  const {s,a,t,enemies:[e]}=fixture(id),p=getActionPreview(s,a.id,id,e.id);
  const before=JSON.stringify(s);const out=fixed(()=>resolveSingleAction(s,a.id,id,e.id),.5);
  assert.equal(JSON.stringify(s),before,'input is immutable');
  const beats=animationBeats(s,out).filter(b=>b.type==='attack'&&b.action===t.label);
  assert.equal(beats.length,t.hitCount);assert.ok(beats.every(b=>b.damage>0));
  const damage=1000-get(out,e.id).hp;assert.ok(damage>=p.minDamage&&damage<=p.maxDamage);
  assert.equal(out.turnIndex,1);assert.equal(a.chakra-get(out,a.id).chakra,p.action.cost);
  assert.ok(damage<110,'stats must not be added independently for each hit');
 }
});
test('Breaker checks its physical-only 10% vulnerability once after positive HP damage',()=>{
 const {s,a,t,enemies:[e]}=fixture('breaker-combination');let calls=0,old=Math.random;Math.random=()=>{calls++;return .1;};
 let out;try{out=resolveSingleAction(s,a.id,t.id,e.id);}finally{Math.random=old;}
 assert.equal(calls,7,'2 accuracy, 2 critical, 2 damage, 1 status');
 const target=get(out,e.id);assert.equal(target.conditions['defense-down'].power,.1);assert.equal(target.conditions['defense-down'].remaining,2);
 assert.equal(defenseVulnerability(target,{formula:'ninjutsu'}),0);assert.equal(defenseVulnerability(target,{formula:'taijutsu'}),.1);
 const strong=applyCondition(e,'defense-down','physical',{turns:3});assert.equal(applyCondition(strong,'defense-down','physical',t.debuff.options),strong);
});
test('Guard protects first strike; Barrier spans hits; clone and Substitution stop the sequence',()=>{
 for(const mode of ['guard','barrier','clone','substitution','miss']){
  const {s,a,t,enemies:[e]}=fixture('breaker-combination');
  if(mode==='guard'){e.guarding=true;e.guardSource='guard';}
  if(mode==='barrier')Object.assign(e,applyCondition(e,'barrier','support',{integrity:1000,turns:2}));
  if(mode==='clone')e.cloneDecoy={expiresAt:20};
  if(mode==='substitution')e.substitutionPrepared={mode:'next',expiresAt:20};
  const p=getActionPreview(s,a.id,t.id,e.id),out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),mode==='miss'?.999:.1),after=get(out,e.id);
  if(mode==='guard'){const beats=animationBeats(s,out).filter(b=>b.type==='attack');assert.equal(beats.length,2);assert.ok(beats[0].damage<beats[1].damage);assert.ok(1000-after.hp>=p.minDamage&&1000-after.hp<=p.maxDamage);}
  else{assert.equal(after.hp,1000,mode);assert.equal(after.conditions['defense-down'],undefined,mode);}
 }
});
test('band selection rejects duplicates, allies, hidden, mixed bands, airborne and more than three',()=>{
 const {s,a,t,enemies}=fixture('faultline-break'),ids=enemies.map(e=>e.id);
 assert.ok(validBandTargets(s,a,t,ids));assert.ok(!validBandTargets(s,a,t,[ids[0],ids[0]]));assert.ok(!validBandTargets(s,a,t,[a.id]));
 enemies[1].formationBand='Mid';assert.ok(!validBandTargets(s,a,t,ids));enemies[1].formationBand='Front';
 enemies[1].airborne=true;assert.ok(!validBandTargets(s,a,t,ids));enemies[1].airborne=false;
 enemies[1].hidden=true;assert.ok(!validBandTargets(s,a,t,ids));enemies[1].hidden=false;
 s.combatants.push({...enemies[0],id:'fourth'});assert.ok(!validBandTargets(s,a,t,[...ids,'fourth']));
});
test('band attacks hit selected enemies once, do not hit allies/outsiders, and grant exact riders',()=>{
 for(const id of ['crashing-current','faultline-break']){
  const {s,a,t,enemies}=fixture(id),chosen=enemies.slice(0,2).map(e=>e.id);
  const selected=chooseBandTargets(s,a.id,t,chosen),out=fixed(()=>resolveSingleAction(selected,a.id,id,chosen[0]));
  for(const e of enemies.slice(0,2)){const after=get(out,e.id);assert.ok(after.hp<1000);assert.equal(after.conditions[id==='crashing-current'?'wet':'slow'].remaining,2);if(id==='crashing-current')assert.equal(after.formationBand,'Mid');else assert.equal(after.conditions.slow.source,'physical');}
  assert.equal(get(out,enemies[2].id).hp,1000);assert.equal(get(out,a.id).hp,1000);
  assert.equal(out.turnIndex,1);assert.equal(animationBeats(selected,out).filter(b=>b.type==='attack').length,2);
  assert.equal(a.chakra-get(out,a.id).chakra,getActionPreview(selected,a.id,id,chosen[0]).action.cost);
 }
});
test('fully absorbed and substituted band hits give no riders; blocked push has no Delay fallback',()=>{
 for(const id of ['crashing-current','faultline-break'])for(const mode of ['barrier','substitution']){
  const {s,a,t,enemies:[e]}=fixture(id);if(mode==='barrier')Object.assign(e,applyCondition(e,'barrier','support',{integrity:9999}));else e.substitutionPrepared={mode:'next',expiresAt:10};
  const out=fixed(()=>resolveSingleAction(s,a.id,id,e.id));assert.equal(get(out,e.id).hp,1000);assert.equal(get(out,e.id).conditions.wet,undefined);assert.equal(get(out,e.id).conditions.slow,undefined);assert.equal(get(out,e.id).formationBand,'Front');
 }
 for(const block of ['Back','bound','anchored','immune','boundary']){
  const {s,a,t,enemies:[e]}=fixture('crashing-current');if(block==='Back')e.formationBand='Back';if(block==='bound')e.formationMovementBlocked=true;if(block==='anchored')e.conditions.anchored={remaining:1};if(block==='immune')e.forcedMovementImmune=true;if(block==='boundary')s.formationBlockedBoundaries=[{side:e.side,from:'Front',to:'Mid'}];
  const out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(out,e.id).formationBand,e.formationBand);assert.equal(out.gauge.readyAt[e.id],s.gauge.readyAt[e.id]);assert.ok(hasCondition(get(out,e.id),'wet'));
 }
});
test('committed band/IDs survive JSON and exclude targets that leave or become ineligible',()=>{
 const {s,a,t,enemies}=fixture('faultline-break'),ids=enemies.map(e=>e.id),selected=chooseBandTargets(s,a.id,t,ids);
 const action=JSON.parse(JSON.stringify(commitBandTargets(selected,get(selected,a.id),t,ids[0])));
 enemies[0].formationBand='Back';enemies[1].airborne=true;
 assert.deepEqual(remainingBandTargets(s,a,action),[ids[2]]);
 assert.deepEqual(bandChoices(JSON.parse(JSON.stringify(selected)),get(selected,a.id),t),ids);
});
test('real cast survives save/load and still hits remaining targets after its first target leaves',()=>fixed(()=>{
 const {s,a,t,enemies}=fixture('faultline-break');a.jonin.handSignSpeed=20;
 const partner={...structuredClone(a),id:'partner',name:'Partner',actions:[techniqueById('guard')],coreTrait:'Calm'};
 s.combatants.push(partner);s.order=[a.id,partner.id,...enemies.map(e=>e.id)];s.gauge.readyAt[partner.id]=.01;
 let out=chooseBandTargets(s,a.id,t,enemies.slice(0,2).map(e=>e.id));out=playerAct(out,t.id,enemies[0].id);
 assert.ok(get(out,a.id).casting);const paid=get(out,a.id).chakra;
 out=JSON.parse(JSON.stringify(out));get(out,enemies[0].id).formationBand='Back';
 assert.deepEqual(get(out,a.id).casting.rolledAction.committedTargetIds,enemies.slice(0,2).map(e=>e.id));
 assert.equal(getCurrentActor(out).id,partner.id);
 for(let step=0;step<6&&get(out,a.id).casting;step++)out=playerAct(out,'guard',null);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,paid);
 assert.equal(get(out,enemies[0].id).hp,1000);assert.ok(get(out,enemies[1].id).hp<1000);assert.equal(get(out,enemies[2].id).hp,1000);
 assert.ok(get(out,a.id).cooldowns[t.id]>0);
}));
test('invalid empty selection is rejected before chakra, cooldown or timeline changes',()=>{
 const {s,a,t,enemies:[e]}=fixture('crashing-current');
 const none=chooseBandTargets(s,a.id,t,[]);assert.equal(playerAct(none,t.id,e.id),none);
 assert.equal(get(none,a.id).chakra,1000);assert.equal(get(none,a.id).cooldowns?.[t.id],undefined);
});

test('Faultline respects the physical Slow ward and preserves a longer existing Slow',()=>{
 for(const ward of [false,true]){
  const {s,a,t,enemies:[e]}=fixture('faultline-break');
  Object.assign(e,applyCondition(e,ward?'slow-ward':'slow','physical',{turns:4}));
  const out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id)),after=get(out,e.id);
  assert.ok(after.hp<1000);
  if(ward){assert.equal(after.conditions.slow,undefined);assert.equal(after.conditions['slow-ward'],undefined);}
  else assert.equal(after.conditions.slow.remaining,4);
 }
});
test('a cast with no remaining committed targets dissipates without hitting replacements',()=>fixed(()=>{
 const {s,a,t,enemies}=fixture('faultline-break');a.jonin.handSignSpeed=20;
 const partner={...structuredClone(a),id:'partner',name:'Partner',actions:[techniqueById('guard')],coreTrait:'Calm'};
 s.combatants.push(partner);s.order=[a.id,partner.id,...enemies.map(e=>e.id)];s.gauge.readyAt[partner.id]=.01;
 let out=chooseBandTargets(s,a.id,t,[enemies[0].id]);out=playerAct(out,t.id,enemies[0].id);
 const paid=get(out,a.id).chakra;get(out,enemies[0].id).formationBand='Back';
 for(let step=0;step<6&&get(out,a.id).casting;step++)out=playerAct(out,'guard',null);
 assert.equal(get(out,a.id).casting,null);assert.ok(get(out,a.id).chakra>paid);
 assert.ok(enemies.every(e=>get(out,e.id).hp===1000));
}));

