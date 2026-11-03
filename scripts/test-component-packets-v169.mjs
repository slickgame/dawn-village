import test from 'node:test';
test('critical multiplier applies once before barriers for all migrated components',()=>{for(const id of ids){const f=fixture(id);f.a.actions=[{...f.m,criticalChance:0}];const normal=1000-get(run(f),f.t.id).hp;f.a.actions=[{...f.m,criticalChance:100}];const critical=1000-get(run(f),f.t.id).hp;assert.ok(Math.abs(critical-normal*1.5)<=1);}});
test('Flame Arc Wet snapshot blocks Burn even though positive Fire damage dries Wet',()=>{const f=fixture('flame-arc');f.t.conditions.wet={remaining:2};const out=fixed(()=>resolveSingleAction(f.s,f.a.id,f.m.id,f.t.id),0),t=get(out,f.t.id);assert.ok(t.hp<1000);assert.equal(t.conditions.wet,undefined);assert.equal(t.conditions.burn,undefined);});
test('preview does not spend medical mitigation, Guard, barrier or substitution',()=>{const f=fixture('chain-arc');f.t.guarding=true;f.t.substitutionPrepared={mode:'next'};f.t.conditions={barrier:{remaining:2,integrity:10},'pain-suppression':{remaining:2,hits:2}};const before=JSON.stringify(f.s);for(let i=0;i<4;i++)getActionPreview(f.s,f.a.id,f.m.id,f.t.id);assert.equal(JSON.stringify(f.s),before);});
import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique} from '../src/joninCreation.js';
import {createCombat,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
const ids=['chain-arc','cutting-gale','flame-arc','kunai-fan'];
const fixed=(fn,r=.5)=>{const old=Math.random;Math.random=()=>r;try{return fn();}finally{Math.random=old;}};
const get=(s,id)=>s.combatants.find(a=>a.id===id);
function fixture(id){
 const j=finalizeCreator({...freshCreator(),name:'Packet test',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Fire',selectedTechniqueIds:[]});
 const s=createCombat({jonin:j,squad:[]}),a=s.combatants.find(a=>a.kind==='jonin'),m=creationTechnique(id);
 for(const c of s.combatants){c.hp=c.maxHp=1000;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';c.stats={...a.stats};c.elementBarrier=null;c.training={};}
 a.actions=[m];a.equipment=['Kunai'];a.jonin={...a.jonin,priorityWeapons:['Kunai'],specialty:'Ninja Tools'};a.priorityWeapon=a.weaponPriority='Kunai';a.supplies={Kunai:12};a.tool=a.toolsProficiency=70;
 const es=s.combatants.filter(c=>c.side==='enemy');a.bandTargetSelections={[id]:[es[0].id]};
 s.order=[a.id,...es.map(e=>e.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,0])),turns:{}};
 return {s,a,t:es[0],es,m};
}
const run=f=>fixed(()=>resolveSingleAction(f.s,f.a.id,f.m.id,f.t.id));
for(const id of ids){
 test(id+': preview agrees with landed shared-packet damage and is read-only',()=>{
  const f=fixture(id);f.t.guarding=true;f.t.conditions.barrier={remaining:2,integrity:10};const before=JSON.stringify(f.s);
  const p=getActionPreview(f.s,f.a.id,id,f.t.id),out=run(f),damage=1000-get(out,f.t.id).hp;
  assert.ok(p);assert.ok(damage>=p.minDamage&&damage<=p.maxDamage,JSON.stringify({damage,p}));
  assert.equal(JSON.stringify(f.s),before);assert.ok(damage>0);
 });
 test(id+': ordinary Guard is30%, not50%',()=>{
  const f=fixture(id),dry=1000-get(run(f),f.t.id).hp;f.t.guarding=true;const guarded=1000-get(run(f),f.t.id).hp;
  assert.ok(Math.abs(guarded-dry*.7)<=1);assert.equal(get(run(f),f.t.id).guarding,false);
 });
 test(id+': full personal barrier preserves prepared defenses and consumes raw budget',()=>{
  const f=fixture(id);f.t.guarding=true;f.t.substitutionPrepared={mode:'next'};f.t.conditions.barrier={remaining:2,integrity:1000};
  const p=getActionPreview(f.s,f.a.id,id,f.t.id),out=run(f),t=get(out,f.t.id);
  assert.equal(p.maxDamage,0);assert.equal(t.hp,1000);assert.ok(t.guarding);assert.ok(t.substitutionPrepared);assert.ok(t.conditions.barrier.integrity<1000);
 });
 test(id+': shared wall wears before personal Guard',()=>{
  const f=fixture(id);f.s.bandWalls={'enemy:Front':{element:'Earth',band:'Front',integrity:1000,expiresAt:10}};
  const dry=run(f).bandWalls['enemy:Front'].integrity;f.t.guarding=true;const out=run(f);
  assert.equal(out.bandWalls['enemy:Front'].integrity,dry);assert.ok(get(out,f.t.id).guarding);
 });
 test(id+': Substitution cancels HP without double damage or payment',()=>{
  const f=fixture(id);f.t.substitutionPrepared={mode:'next'};const p=getActionPreview(f.s,f.a.id,id,f.t.id),out=run(f);
  assert.equal(p.maxDamage,0);assert.equal(get(out,f.t.id).hp,1000);assert.equal(get(out,f.a.id).chakra,1000-p.action.cost);if(id==='kunai-fan')assert.equal(get(out,f.a.id).supplies.Kunai,9);
 });
 test(id+': packet state survives JSON without preview mutations',()=>{
  const f=fixture(id);f.t.conditions={'pain-suppression':{remaining:2,hits:2},barrier:{remaining:2,integrity:10.25}};f.t.guarding=true;
  const out=run(f),restored=JSON.parse(JSON.stringify(out));assert.deepEqual(restored,JSON.parse(JSON.stringify(out)));assert.equal(get(restored,f.t.id).conditions['pain-suppression'].hits,1);
 });
}
test('Flame Arc weather modifies outgoing packet and preview before barriers',()=>{const f=fixture('flame-arc'),dry=1000-get(run(f),f.t.id).hp;f.s.environment={rain:'heavy'};const p=getActionPreview(f.s,f.a.id,f.m.id,f.t.id),out=run(f),d=1000-get(out,f.t.id).hp;assert.ok(Math.abs(d-dry*.5)<=1);assert.ok(d>=p.minDamage&&d<=p.maxDamage);});
test('standing water cancels Flame Arc HP and Burn without consuming personal defenses',()=>{const f=fixture('flame-arc');f.s.environment={waterBands:['Front']};f.t.guarding=true;const p=getActionPreview(f.s,f.a.id,f.m.id,f.t.id),out=run(f),t=get(out,f.t.id);assert.equal(p.maxDamage,0);assert.equal(t.hp,1000);assert.equal(t.conditions.burn,undefined);assert.ok(t.guarding);});
test('physical Defense Up I applies to Kunai Fan but not pure chakra components',()=>{for(const id of ids){const f=fixture(id),dry=1000-get(run(f),f.t.id).hp;f.t.conditions['defense-up']={remaining:2,source:'physical'};const d=1000-get(run(f),f.t.id).hp;assert.ok(Math.abs(d-dry*(id==='kunai-fan'?.9:1))<=1);}});
test('Kunai Fan total budget stays bounded over three selected targets and pays once',()=>{const f=fixture('kunai-fan'),single=1000-get(run(f),f.t.id).hp;f.a.bandTargetSelections={[f.m.id]:f.es.slice(0,3).map(e=>e.id)};const out=run(f),total=f.es.reduce((n,t)=>n+1000-get(out,t.id).hp,0);assert.ok(Math.abs(total-single)<=3);assert.equal(get(out,f.a.id).supplies.Kunai,9);});

