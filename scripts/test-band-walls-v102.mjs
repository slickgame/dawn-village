import test from 'node:test';import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason,techniqueSpent} from '../src/joninCreation.js';
import {createCombat,playerAct,getAvailableActions,getActionPreview} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {createBandWall,absorbBandWall,wallFor,wallRows,wallAction} from '../src/bandWalls.js';
import {decorateActorActions} from '../src/jutsuProficiency.js';
import {applyCondition} from '../src/combatConditions.js';
const get=(s,id)=>s.combatants.find(a=>a.id===id);
const fixed=(f,r=.5)=>{const old=Math.random;Math.random=()=>r;try{return f();}finally{Math.random=old;}};
function fixture(id='water-wall'){
 const t=creationTechnique(id),chain=[];let current=t;while(current.requires){chain.unshift(current.requires);current=creationTechnique(current.requires);}
 const draft={...freshCreator(),name:'Wall test',primary:'Ninjutsu',secondary:'Taijutsu',affinity:t.element,selectedTechniqueIds:[...chain,id]};
 const s=createCombat({jonin:finalizeCreator(draft),squad:[]}),a=s.combatants.find(a=>a.kind==='jonin'),es=s.combatants.filter(a=>a.side==='enemy');
 for(const c of s.combatants){c.hp=c.maxHp=500;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}
 const b={...structuredClone(a),id:'b',name:'B',kind:'genin'},c={...structuredClone(b),id:'c',name:'C'};s.combatants.push(b,c);s.order=[a.id,b.id,c.id,...es.map(e=>e.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(x=>[x.id,x.id===a.id?0:100])),turns:{}};
 return {s,a,b,c,es,t,draft};
}
test('five defenses have legal affinity/prerequisite chains and fit creator budget',()=>{
 for(const id of ['water-wall','earth-wall','flowing-bulwark','bastion-shell','rampart-enclosure']){const {a,draft,t}=fixture(id);assert.equal(techniqueReason(draft,t),'');assert.ok(a.actions.some(x=>x.id===id));assert.ok(techniqueReason({...draft,affinity:t.element==='Water'?'Fire':'Wind'},t));if(t.requires)assert.ok(techniqueReason({...draft,selectedTechniqueIds:[id]},t));}
 assert.equal(techniqueSpent(fixture('rampart-enclosure').draft),10);
});
test('Water Wall uses a single32 pool across occupants and dynamically follows band occupancy',()=>{
 const {s,a,b,c,t}=fixture();a.wallBandChoice='Back';let out=resolveSingleAction(s,a.id,t.id,a.id);assert.equal(out.bandWalls['ally:Back'].integrity,32);assert.equal(get(out,a.id).conditions.barrier,undefined);
 b.formationBand=c.formationBand='Back';const attack={basePower:20,formula:'weapon',tags:['Ranged']};assert.equal(absorbBandWall(out.bandWalls,b,attack,20,0),0);assert.equal(out.bandWalls['ally:Back'].integrity,12);assert.equal(absorbBandWall(out.bandWalls,c,attack,20,0),8);
 assert.equal(out.bandWalls['ally:Back'].integrity,0);const walls={};createBandWall(walls,a,t,s);b.formationBand='Mid';assert.equal(absorbBandWall(walls,b,attack,20,0),20);b.formationBand='Back';assert.equal(absorbBandWall(walls,b,attack,20,0),0);
});
test('Water/Earth modifiers, contact exceptions, explicit bypass and zone exclusions are deterministic',()=>{
 for(const [element,hitElement,multiplier] of [['Water','Fire',.5],['Water','Lightning',1.5],['Water','Earth',1.5],['Earth','Lightning',1.5]]){const {s,a,t}=fixture(element==='Water'?'water-wall':'earth-wall'),walls={};createBandWall(walls,a,t,s);absorbBandWall(walls,a,{basePower:10,element:hitElement,tags:['Ranged']},10,0);assert.equal(walls['ally:Front'].integrity,t.wallIntegrity-10*multiplier);}
 const {s,a,t}=fixture(),walls={};createBandWall(walls,a,t,s);for(const attack of [{basePower:10,formula:'taijutsu',tags:['Contact']},{basePower:10,tags:['Ranged'],bypassWall:true},{basePower:10,tags:['Ranged'],zone:true}])assert.equal(absorbBandWall(walls,a,attack,10,0),10);
});
test('walls expire on their saved timeline deadline even if the caster is incapacitated',()=>{
 const {s,a,t}=fixture(),walls={};const w=createBandWall(walls,a,t,s);a.hp=0;const restored=JSON.parse(JSON.stringify({...s,bandWalls:walls}));restored.gauge.clock=w.expiresAt;assert.deepEqual(wallRows(restored),[]);assert.equal(wallFor(restored.bandWalls,a,{basePower:10,tags:['Ranged']},w.expiresAt),null);
});
test('recasting or replacing walls never adds shared pools or shortens the current deadline',()=>{
 const {s,a,t}=fixture(),walls={};createBandWall(walls,a,t,s);walls['ally:Front'].integrity=20;const expiry=walls['ally:Front'].expiresAt;createBandWall(walls,a,creationTechnique('earth-wall'),s);assert.equal(walls['ally:Front'].integrity,40);createBandWall(walls,a,t,s);assert.equal(walls['ally:Front'].integrity,40);assert.equal(walls['ally:Front'].element,'Earth');assert.ok(walls['ally:Front'].expiresAt>=expiry);
});
test('dry Water surcharge matches preview/payment and Earth rejects unsuitable ground without payment',()=>{
 const {s,a,t}=fixture();const dry=getAvailableActions(a,s).find(x=>x.id===t.id),wet=getAvailableActions(a,{...s,environment:{waterSource:true}}).find(x=>x.id===t.id);assert.ok(dry.cost>wet.cost);
 const out=resolveSingleAction(s,a.id,t.id,a.id);assert.equal(get(out,a.id).chakra,1000-dry.cost);assert.equal(wallAction(wallAction(t,s),s).cost,16);
 const f=fixture('earth-wall');f.s.environment.groundAvailable=false;assert.match(getAvailableActions(f.a,f.s).find(x=>x.id===f.t.id).disabledReason,/ground/);assert.equal(playerAct(f.s,f.t.id,f.a.id),f.s);
});
test('real incoming hits drain a shared pool before personal Barrier; misses and previews do not spend it',()=>{
 const {s,a,b,es,t}=fixture('earth-wall');let out=resolveSingleAction(s,a.id,t.id,a.id);Object.assign(get(out,b.id),applyCondition(b,'barrier','support',{turns:2,integrity:20}));
 const attack={id:'wall-hit',label:'Wall Hit',basePower:18,accuracyBase:100,formula:'weapon',targetType:'enemy',cost:0,tags:['Ranged']};get(out,es[0].id).actions=[attack];const snapshot=JSON.stringify(out.bandWalls);getActionPreview(out,es[0].id,attack.id,b.id);assert.equal(JSON.stringify(out.bandWalls),snapshot);
 const miss=fixed(()=>resolveSingleAction(out,es[0].id,attack.id,b.id),.999);assert.deepEqual(miss.bandWalls,out.bandWalls);
 const hit=fixed(()=>resolveSingleAction(out,es[0].id,attack.id,b.id));assert.ok(hit.bandWalls['ally:Front'].integrity<40);assert.ok(hit.combatants.find(x=>x.id===b.id).conditions.barrier.integrity<=20);assert.equal(out.bandWalls['ally:Front'].integrity,40);
});
test('Flowing Bulwark reaches remote allies, Bastion is same-band, Rampart grants34 individually',()=>{
 for(const id of ['flowing-bulwark','bastion-shell','rampart-enclosure']){const {s,a,b,c,t}=fixture(id);b.formationBand=c.formationBand='Back';if(id==='bastion-shell'){assert.equal(playerAct(s,id,b.id),s);b.formationBand='Front';}
 if(t.bandTargets)a.bandTargetSelections={[id]:[b.id,c.id]};const out=resolveSingleAction(s,a.id,id,b.id);assert.equal(get(out,b.id).conditions.barrier.integrity,t.barrierValue);if(t.bandTargets)assert.equal(get(out,c.id).conditions.barrier.integrity,34);assert.deepEqual(out.bandWalls,{});
 }
});
test('wall preparation can select an empty band and survives production action/save flow',()=>fixed(()=>{
 const {s,a,b,t}=fixture();a.wallBandChoice='Back';b.actions=[{id:'guard',label:'Guard',targetType:'self',category:'Special',effect:'guard',cost:0,combatUsable:true}];s.gauge.readyAt[b.id]=.01;
 const cost=getAvailableActions(a,s).find(x=>x.id===t.id).cost;let out=playerAct(s,t.id,a.id);out=JSON.parse(JSON.stringify(out));assert.equal(out.bandWalls['ally:Back'].integrity,32);assert.equal(get(out,a.id).chakra,1000-cost);assert.ok(get(out,a.id).cooldowns[t.id]>0);
}));

test('rehydrated wall actions recalculate the environmental surcharge on every preparation',()=>{
 const {s,a,t}=fixture();const first=getAvailableActions(a,s).find(x=>x.id===t.id);const prepared=wallAction(a.actions.find(x=>x.id===t.id),s);
 const restored=decorateActorActions({...a,actions:[prepared]});const second=getAvailableActions(restored,s)[0];assert.equal(first.cost,second.cost);
 const source=getAvailableActions(restored,{...s,environment:{waterSource:true}})[0];assert.ok(source.cost<second.cost);
});
