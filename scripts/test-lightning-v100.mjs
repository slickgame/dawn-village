import test from 'node:test';import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCondition,endConditionTurn,meterSpeed} from '../src/combatConditions.js';
import {validBandTargets,chooseBandTargets,commitBandTargets,remainingBandTargets,chainScales} from '../src/bandTargets.js';
import {DISCIPLINE_EXPANSION} from '../src/disciplineExpansion.js';
const get=(s,id)=>s.combatants.find(a=>a.id===id);
const fixed=(f,r=.1)=>{const old=Math.random;Math.random=()=>r;try{return f();}finally{Math.random=old;}};
function fixture(id){
 const chain=[];let t=creationTechnique(id);while(t.requires){chain.unshift(t.requires);t=creationTechnique(t.requires);}
 const draft={...freshCreator(),name:'Lightning test',affinity:'Lightning',primary:'Ninjutsu',secondary:'Taijutsu',selectedTechniqueIds:[...chain,id]};
 const j=finalizeCreator(draft),s=createCombat({jonin:j,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin');
 for(const c of s.combatants){c.hp=c.maxHp=1000;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';c.stats={...a.stats};c.training={};c.elementBarrier=null;}
 const es=s.combatants.filter(c=>c.side==='enemy');es.forEach((e,i)=>e.formationBand=['Front','Mid','Back'][i]);
 const ally={...structuredClone(a),id:'patient',name:'Patient',kind:'genin'};s.combatants.push(ally);
 s.order=[a.id,ally.id,...es.map(e=>e.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:100])),turns:{}};
 return {s,a,es,ally,draft,t:creationTechnique(id)};
}
test('four new Lightning moves finalize with legal prerequisites, signs, costs, affinity and primary rank gates',()=>{
 for(const id of ['nerve-shock','chain-arc','disrupting-current','storm-circuit']){const {a,draft,t}=fixture(id);assert.equal(techniqueReason(draft,t),'');assert.ok(a.actions.some(x=>x.id===id));assert.ok(techniqueReason({...draft,selectedTechniqueIds:[id]},t));assert.match(techniqueReason({...draft,affinity:'Fire'},t),/affinity/);}
 assert.equal(DISCIPLINE_EXPANSION.filter(t=>t.element==='Lightning'&&t.combatUsable).length,4);
 const {draft,t}=fixture('storm-circuit');assert.match(techniqueReason({...draft,primary:'Taijutsu',secondary:'Ninjutsu'},t),/Primary/);
});
test('Chain Arc enforces ordered adjacent links, max three, no duplicates or allies',()=>{
 const {s,a,es,ally,t}=fixture('chain-arc'),ids=es.map(e=>e.id);
 assert.ok(validBandTargets(s,a,t,ids));assert.ok(validBandTargets(s,a,t,[...ids].reverse()));
 for(const bad of [[ids[0],ids[2]],[ids[0],ids[0]],[ally.id],[...ids,ally.id]])assert.equal(validBandTargets(s,a,t,bad),false);
 const committed=commitBandTargets(chooseBandTargets(s,a.id,t,ids),{...a,bandTargetSelections:{[t.id]:ids}},t,ids[0]);
 assert.deepEqual(committed.committedTargetIds,ids);
});
test('Chain Arc output falls each jump, costs once and respects Wet retention captured before consumption',()=>{
 for(const wet of [false,true]){const {s,a,es,t}=fixture('chain-arc');if(wet)for(const e of es)Object.assign(e,applyCondition(e,'wet','water',{turns:2}));
  a.bandTargetSelections={[t.id]:es.map(e=>e.id)};const scales=chainScales(s,t,es.map(e=>e.id));assert.equal(scales[es[1].id],wet?.85:.75);
  const previews=es.map(e=>getActionPreview(s,a.id,t.id,e.id));assert.ok(previews[0].maxDamage>previews[1].maxDamage);assert.ok(previews[1].maxDamage>previews[2].maxDamage);
  const out=fixed(()=>resolveSingleAction(s,a.id,t.id,es[0].id),.5),damage=es.map(e=>1000-get(out,e.id).hp);assert.ok(damage[0]>damage[1]);assert.ok(damage[1]>damage[2]);assert.equal(get(out,a.id).chakra,1000-previews[0].action.cost);assert.equal(out.turnIndex,1);
  for(let i=0;i<3;i++){assert.ok(damage[i]>=previews[i].minDamage&&damage[i]<=previews[i].maxDamage);if(wet)assert.equal(get(out,es[i].id).conditions.wet,undefined);}
 }
});
test('miss, Clone and Substitution stop later jumps; barrier absorbs without leaking statuses',()=>{
 for(const mode of ['miss','clone','substitution','barrier']){const {s,a,es,t}=fixture('chain-arc');a.bandTargetSelections={[t.id]:es.map(e=>e.id)};
  if(mode==='clone')es[0].cloneDecoy={expiresAt:3};if(mode==='substitution')es[0].substitutionPrepared={mode:'next',expiresAt:3};if(mode==='barrier')Object.assign(es[0],applyCondition(es[0],'barrier','support',{integrity:9999}));
  const out=fixed(()=>resolveSingleAction(s,a.id,t.id,es[0].id),mode==='miss'?.999:.1);assert.equal(get(out,es[0].id).hp,1000);
  if(mode==='barrier')assert.ok(get(out,es[1].id).hp<1000);else for(const e of es)assert.equal(get(out,e.id).hp,1000);
 }
});
test('saved chain commitment stops at a missing or out-of-range link without skipping to later targets',()=>{
 const {s,a,es,t}=fixture('chain-arc');a.bandTargetSelections={[t.id]:es.map(e=>e.id)};const action=JSON.parse(JSON.stringify(commitBandTargets(s,a,t,es[0].id)));
 es[1].hp=0;assert.deepEqual(remainingBandTargets(s,a,action),[es[0].id]);es[1].hp=1000;es[1].formationBand='Back';assert.deepEqual(remainingBandTargets(s,a,action),[es[0].id]);es[0].hp=0;assert.deepEqual(remainingBandTargets(s,a,action),[]);
});
test('Nerve Shock is contact-only and its Slow needs a positive HP hit plus separate contest',()=>{
 const {s,a,es,t}=fixture('nerve-shock');a.formationBand='Back';assert.equal(playerAct(s,t.id,es[2].id),s);
 for(const mode of ['hit','miss','barrier']){const f=fixture('nerve-shock');if(mode==='barrier')Object.assign(f.es[0],applyCondition(f.es[0],'barrier','support',{integrity:9999}));const out=fixed(()=>resolveSingleAction(f.s,f.a.id,t.id,f.es[0].id),mode==='miss'?.999:.1),target=get(out,f.es[0].id);if(mode==='hit'){assert.equal(target.conditions.slow.power,.2);assert.equal(target.conditions.slow.remaining,2);assert.equal(target.conditions.paralysis,undefined);}else assert.equal(target.conditions.slow,undefined);}
});
test('Disrupting Current applies exactly10 accuracy points, never overwrites a stronger/longer penalty',()=>{
 const {s,a,es,t}=fixture('disrupting-current');let out=fixed(()=>resolveSingleAction(s,a.id,t.id,es[0].id));assert.equal(get(out,es[0].id).conditions['accuracy-down'].power,10);assert.equal(get(out,es[0].id).conditions['accuracy-down'].remaining,2);
 Object.assign(es[0],applyCondition(es[0],'accuracy-down','illusion',{power:20,turns:4}));out=fixed(()=>resolveSingleAction(s,a.id,t.id,es[0].id));assert.equal(get(out,es[0].id).conditions['accuracy-down'].power,20);assert.equal(get(out,es[0].id).conditions['accuracy-down'].remaining,4);
});
test('Storm Circuit delivers individual capped Delay contests only after positive damage',()=>{
 for(const mode of ['hit','miss','barrier']){const {s,a,es,t}=fixture('storm-circuit');es.forEach(e=>e.formationBand='Front');a.bandTargetSelections={[t.id]:es.map(e=>e.id)};
  if(mode==='barrier')for(const e of es)Object.assign(e,applyCondition(e,'barrier','support',{integrity:9999}));for(const e of es)e.externalDelay={turn:e.conditionTurn||0,points:30};
  const out=fixed(()=>resolveSingleAction(s,a.id,t.id,es[0].id),mode==='miss'?.999:.1);for(const e of es){const after=get(out,e.id);assert.equal(after.externalDelay.points,mode==='hit'?35:30);assert.equal(after.conditions.paralysis,undefined);assert.equal(after.conditions['accuracy-down'],undefined);}
  assert.equal(get(out,a.id).chakra,1000-getActionPreview(s,a.id,t.id,es[0].id).action.cost);
 }
});
test('Chain Arc persists committed order and pays once across an actual delayed cast and reload',()=>{
 const {s,a,es,ally,t}=fixture('chain-arc');a.jonin.handSignSpeed=20;a.bandTargetSelections={[t.id]:es.map(e=>e.id)};ally.actions=[{id:'guard',label:'Guard',category:'Special',targetType:'self',effect:'guard',cost:0,combatUsable:true}];s.gauge.readyAt[ally.id]=.01;
 let out=fixed(()=>playerAct(s,t.id,es[0].id),.5);assert.ok(get(out,a.id).casting);assert.deepEqual(get(out,a.id).casting.rolledAction.committedTargetIds,es.map(e=>e.id));const chakra=get(out,a.id).chakra;
 out=JSON.parse(JSON.stringify(out));get(out,es[1].id).hp=0;for(let i=0;i<20&&get(out,a.id).casting;i++)out=fixed(()=>playerAct(out,'guard',null),.5);
 assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,chakra);assert.ok(get(out,es[0].id).hp<1000);assert.equal(get(out,es[2].id).hp,1000);assert.ok(get(out,a.id).cooldowns[t.id]>0);
});
test('a landed Lightning hit can fail its separate rider contest without losing damage',()=>{
 for(const id of ['nerve-shock','disrupting-current','storm-circuit']){
  const {s,a,es,t}=fixture(id);if(t.bandTargets)a.bandTargetSelections={[t.id]:[es[0].id]};
  const old=Math.random;const rolls=[.1,.5,.999];Math.random=()=>rolls.shift()??.999;let out;try{out=resolveSingleAction(s,a.id,id,es[0].id);}finally{Math.random=old;}
  const target=get(out,es[0].id);assert.ok(target.hp<1000,id);assert.equal(target.conditions.slow,undefined);assert.equal(target.conditions['accuracy-down'],undefined);assert.equal(target.externalDelay,undefined);
 }
});
