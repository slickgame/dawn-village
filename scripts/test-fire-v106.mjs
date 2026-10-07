import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {createCombat,getActionPreview,playerAct} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {validBandTargets,commitBandTargets,remainingBandTargets} from '../src/bandTargets.js';
import {applyCondition} from '../src/combatConditions.js';
const ids=['ember-shot','flame-arc','furnace-wave','flamebreak-wave'];
const draft=()=>({...freshCreator(),name:'Fire test',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Fire',selectedTechniqueIds:ids});
const get=(s,id)=>s.combatants.find(a=>a.id===id);
function fixed(fn,r=.1){const old=Math.random;Math.random=()=>r;try{return fn();}finally{Math.random=old;}}
function fixture(id){const s=createCombat({jonin:finalizeCreator(draft()),squad:[]}),a=s.combatants.find(a=>a.kind==='jonin'),es=s.combatants.filter(a=>a.side==='enemy');for(const c of s.combatants){c.hp=c.maxHp=c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}es.forEach((e,i)=>e.formationBand=['Front','Mid','Back'][i]);const ally={...structuredClone(a),id:'partner',name:'Partner',actions:a.actions.filter(t=>t.id==='guard')};s.combatants.push(ally);s.order=[a.id,ally.id,...es.map(e=>e.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===a.id?0:c.id===ally.id?.001:100])),turns:{}};return {s,a,es,ally,t:creationTechnique(id)};}
test('complete Fire area chain costs11 TP, hydrates, and enforces prerequisites/affinity/Primary A rank',()=>{
 const j=finalizeCreator(draft());assert.equal(j.creationPointsSpent,11);const s=createCombat({jonin:JSON.parse(JSON.stringify(j)),squad:[]});for(const id of ids){assert.ok(s.combatants.find(a=>a.kind==='jonin').actions.some(t=>t.id===id));assert.match(techniqueReason({...draft(),affinity:'Wind'},creationTechnique(id)),/affinity/);}
 for(const id of ids.slice(1))assert.match(techniqueReason({...draft(),selectedTechniqueIds:[id]},creationTechnique(id)),/Requires/);
 assert.match(techniqueReason({...draft(),primary:'Taijutsu',secondary:'Ninjutsu'},creationTechnique('flamebreak-wave')),/Primary/);
});
test('Flame Arc permits only frontmost occupied enemy band, including deeper bands when Front is empty',()=>{
 const {s,a,es,t}=fixture('flame-arc');assert.ok(validBandTargets(s,a,t,[es[0].id]));assert.equal(validBandTargets(s,a,t,[es[1].id]),false);assert.equal(getActionPreview(s,a.id,t.id,es[1].id),null);es[0].hp=0;assert.ok(validBandTargets(s,a,t,[es[1].id]));assert.ok(getActionPreview(s,a.id,t.id,es[1].id));
 a.bandTargetSelections={[t.id]:[es[1].id]};const committed=commitBandTargets(s,a,t);es[0].hp=100;assert.deepEqual(remainingBandTargets(s,a,committed),[]);
});
test('Furnace Wave supports four targets across chosen adjacent pair, with no duplicates or Front+Back',()=>{
 const {s,a,es,t}=fixture('furnace-wave');const fourth={...structuredClone(es[0]),id:'fourth',formationBand:'Mid'};s.combatants.push(fourth);es[2].formationBand='Mid';const chosen=[...es.map(e=>e.id),fourth.id];assert.ok(validBandTargets(s,a,t,chosen));assert.equal(validBandTargets(s,a,t,[...chosen,chosen[0]]),false);es[2].formationBand='Back';assert.equal(validBandTargets(s,a,t,chosen),false);a.bandPairSelections={[t.id]:'Mid+Back'};assert.ok(validBandTargets(s,a,t,[es[1].id,es[2].id]));
});
test('three area moves apply correct Burn duration only after positive HP damage, pay once and preserve input',()=>{
 for(const id of ids.slice(1)){const {s,a,es:[e],t}=fixture(id);a.bandTargetSelections={[t.id]:[e.id]};const before=JSON.stringify(s),p=getActionPreview(s,a.id,t.id,e.id);assert.match(p.debuffLabel,new RegExp(`${t.debuff.options.turns} target turns`));const out=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.ok(get(out,e.id).hp<1000);assert.equal(get(out,e.id).conditions.burn.remaining,t.debuff.options.turns);assert.equal(a.chakra-get(out,a.id).chakra,p.action.cost);assert.equal(JSON.stringify(s),before);
 Object.assign(e,applyCondition(e,'barrier','support',{integrity:999,turns:2}));const blocked=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(blocked,e.id).hp,1000);assert.equal(get(blocked,e.id).conditions.burn,undefined);
 }
});
test('Wet prevents Burn and weakens Fire; Substitution cancels riders; misses do not ignite',()=>{
 const {s,a,es:[e],t}=fixture('flamebreak-wave');a.bandTargetSelections={[t.id]:[e.id]};const dry=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));Object.assign(e,applyCondition(e,'wet','water',{turns:3}));const wet=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.ok(get(wet,e.id).hp>get(dry,e.id).hp);assert.equal(get(wet,e.id).conditions.burn,undefined);assert.equal(get(wet,e.id).conditions.wet,undefined);
 e.conditions={};e.substitutionPrepared={mode:'next',expiresAt:10};const escaped=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id));assert.equal(get(escaped,e.id).hp,1000);assert.equal(get(escaped,e.id).conditions.burn,undefined);e.substitutionPrepared=null;const miss=fixed(()=>resolveSingleAction(s,a.id,t.id,e.id),.999);assert.equal(get(miss,e.id).conditions.burn,undefined);
});
test('shorter Burn applications do not shorten existing longer Burn',()=>{const {a}=fixture('flame-arc');let target=applyCondition(a,'burn','chakra',{turns:4});target=applyCondition(target,'burn','chakra',{turns:2});assert.equal(target.conditions.burn.remaining,4);});
test('Furnace cast preserves target pair through reload and pays once; departed target is not replaced',()=>fixed(()=>{
 const {s,a,es,t}=fixture('furnace-wave');a.jonin.handSignSpeed=20;a.bandTargetSelections={[t.id]:es.slice(0,2).map(e=>e.id)};let out=playerAct(s,t.id,es[0].id);assert.ok(get(out,a.id).casting);const paid=get(out,a.id).chakra;out=JSON.parse(JSON.stringify(out));get(out,es[1].id).formationBand='Back';get(out,a.id).bandPairSelections={[t.id]:'Mid+Back'};
 for(let i=0;i<10&&get(out,a.id).casting;i++)out=playerAct(out,'guard',null);assert.equal(get(out,a.id).casting,null);assert.equal(get(out,a.id).chakra,paid);assert.ok(get(out,es[0].id).hp<1000);assert.equal(get(out,es[1].id).hp,1000);assert.equal(get(out,es[2].id).hp,1000);assert.ok(get(out,a.id).cooldowns[t.id]>0);
}));
