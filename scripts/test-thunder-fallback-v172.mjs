import test from 'node:test';
import assert from 'node:assert/strict';
import {commitTerrainFollowup,settleTerrainFollowup,followupPairKey,followupKnowledgeKey} from '../src/terrainFollowups.js';
import {creationTechnique} from '../src/joninCreation.js';
import {resolveSingleAction,resolvePrepaidChainArc} from '../src/combatBaseCore.js';
const get=(s,id)=>s.combatants.find(t=>t.id===id);
function fixture(roll=.1){
 const unit=(id,side,formationBand)=>({id,name:id,side,formationBand,hp:1000,maxHp:1000,chakra:100,maxChakra:100,conditions:{},cooldowns:{},stats:{Control:50,Perception:50,Agility:50,Strength:50,Resolve:50,Vitality:50,Chakra:50},disciplines:{Ninjutsu:50},conditionTurn:0,actions:[]});
 const a=unit('a','ally','Back'),w=unit('w','ally','Front'),es=['Front','Mid','Mid','Back'].map((b,i)=>unit('e'+i,'enemy',b));
 a.actions=[creationTechnique('chain-arc')];w.actions=[creationTechnique('slick-ground')];
 w.elementalFields=[{id:'field',kind:'slick',ownerId:'w',ownerSide:'ally',band:'Mid',expiresAt:10}];
 const s={combatants:[a,w,...es],log:[],order:['a','w',...es.map(e=>e.id)],turnIndex:0,gauge:{clock:0,readyAt:Object.fromEntries([a,w,...es].map(t=>[t.id,t.id===a.id?0:100]))},comboKnowledge:{[followupKnowledgeKey('CJ-002','a','w')]:{learned:true,drill:100}},pairChemistry:{[followupPairKey('a','w')]:100}};
 let n=0;const c=commitTerrainFollowup(s,{recipeId:'CJ-002',actorId:'a',fieldId:'field',targetIds:es.map(e=>e.id)},{random:()=>n++===0?.99:roll});
 assert.ok(c.ok,c.reason);return c;
}
const settle=c=>{const r=settleTerrainFollowup(c.state,c.id);assert.ok(r.ok,r.reason);return r;};
test('ordinary failure damages at most three targets, no enhanced Slow or Delay, one payment',()=>{
 const c=fixture(),before=structuredClone(c.state),r=settle(c);assert.equal(r.receipt.status,'failed');
 for(const id of ['e0','e1','e2']){assert.ok(get(r.state,id).hp<1000);assert.equal(get(r.state,id).conditions.slow,undefined);assert.equal(r.state.gauge.readyAt[id],100);}
 assert.equal(get(r.state,'e3').hp,1000);assert.equal(get(r.state,'a').chakra,82);assert.deepEqual(get(r.state,'a').cooldowns,get(c.state,'a').cooldowns);assert.equal(get(r.state,'w').chakra,100);assert.equal(r.state.turnIndex,0);assert.deepEqual(c.state,before);assert.deepEqual(get(r.state,'w').elementalFields,get(c.state,'w').elementalFields);
});
test('matches production Chain Arc damage, Wet retention, barriers and Guard',()=>{for(const wet of [false,true]){
 const c=fixture();for(const id of ['e0','e1','e2']){const t=get(c.state,id);t.guarding=true;t.conditions={barrier:{remaining:2,integrity:5},...(wet?{wet:{remaining:2}}:{})};}
 const ordinary=structuredClone(c.state),a=get(ordinary,'a');a.cooldowns={};a.bandTargetSelections={'chain-arc':['e0','e1','e2']};const old=Math.random;let expected;try{Math.random=()=>.1;expected=resolveSingleAction(ordinary,'a','chain-arc','e0');}finally{Math.random=old;}
 const r=settle(c);for(const id of ['e0','e1','e2'])assert.deepEqual(get(r.state,id),get(expected,id));
}});
test('Substitution stops ordinary chain without reaching later targets',()=>{const c=fixture();get(c.state,'e0').substitutionPrepared={mode:'next'};const r=settle(c);for(const id of ['e0','e1','e2','e3'])assert.equal(get(r.state,id).hp,1000);});
test('ordinary miss stops chain',()=>{const c=fixture(.99),r=settle(c);for(const id of ['e0','e1','e2','e3'])assert.equal(get(r.state,id).hp,1000);});
test('invalid first target cannot retarget another enemy',()=>{for(const mode of ['dead','hidden']){const c=fixture();if(mode==='dead')get(c.state,'e0').hp=0;else get(c.state,'e0').side='ally';const r=settle(c);for(const id of ['e1','e2','e3'])assert.equal(get(r.state,id).hp,1000);}});
test('broken later link stops at that link',()=>{const c=fixture();get(c.state,'e1').formationBand='Back';const r=settle(c);assert.ok(get(r.state,'e0').hp<1000);assert.equal(get(r.state,'e1').hp,1000);assert.equal(get(r.state,'e2').hp,1000);});
test('caster KO or lost component fizzles and produces no conductive damage',()=>{for(const mode of ['ko','unlearned']){const c=fixture();get(c.state,'w').formationBand='Mid';if(mode==='ko')get(c.state,'a').hp=0;else get(c.state,'a').actions=[];const r=settle(c);assert.equal(get(r.state,'w').hp,1000);assert.equal(get(r.state,'e0').hp,1000);assert.deepEqual(r.receipt.risk,[]);}});
test('missing Water readiness still permits ordinary Chain Arc',()=>{const c=fixture();get(c.state,'w').hp=0;assert.ok(get(settle(c).state,'e0').hp<1000);});
test('failed synchronization retains grounded allied conductive risk',()=>{const c=fixture();get(c.state,'w').formationBand='Mid';const r=settle(c);assert.ok(get(r.state,'w').hp<1000);assert.ok(r.receipt.risk.some(t=>t.id==='w'));});
test('already-paid caster can resolve with no remaining chakra',()=>{const c=fixture();get(c.state,'a').chakra=0;const r=settle(c);assert.ok(get(r.state,'e0').hp<1000);assert.equal(get(r.state,'a').chakra,0);});
test('JSON reload is deterministic and receipt prevents duplicate damage',()=>{const c=fixture(),r=settle(c);assert.deepEqual(settle(JSON.parse(JSON.stringify(c))),r);const saved=JSON.parse(JSON.stringify(r.state)),again=settleTerrainFollowup(saved,c.id);assert.ok(again.alreadyApplied);assert.equal(again.state,saved);});
test('exhausted RNG rolls back and restores ambient randomness',()=>{const c=fixture(),before=structuredClone(c.state),old=Math.random;assert.throws(()=>resolvePrepaidChainArc(c.state,'a',get(c.state,'a').actions[0],['e0'],()=>{throw Error('tape exhausted');}),/tape exhausted/);assert.equal(Math.random,old);assert.deepEqual(c.state,before);});
test('Clone diversion consumes decoy and stops the ordinary chain',()=>{const c=fixture(0);get(c.state,'e0').cloneDecoy={expiresAt:3};const r=settle(c);for(const id of ['e0','e1','e2','e3'])assert.equal(get(r.state,id).hp,1000);assert.equal(get(r.state,'e0').cloneDecoy,null);});
