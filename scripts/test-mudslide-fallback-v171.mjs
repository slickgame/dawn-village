import test from 'node:test';
import assert from 'node:assert/strict';
import {commitTerrainFollowup,settleTerrainFollowup,followupPairKey,followupKnowledgeKey} from '../src/terrainFollowups.js';
import {creationTechnique} from '../src/joninCreation.js';
import {shiftGround} from '../src/elementalTerrain.js';
const get=(s,id)=>s.combatants.find(t=>t.id===id);
function fixture(){
 const unit=(id,side,formationBand)=>({id,name:id,side,formationBand,hp:1000,maxHp:1000,chakra:100,conditions:{},cooldowns:{},stats:{Control:50,Perception:50,Agility:50,Strength:50,Resolve:50},disciplines:{Ninjutsu:50},conditionTurn:0});
 const a=unit('a','ally','Back'),w=unit('w','ally','Front'),e=unit('e','enemy','Mid');
 a.actions=[creationTechnique('ground-shift')];w.actions=[creationTechnique('slick-ground')];
 w.elementalFields=[{id:'field',kind:'slick',ownerId:'w',ownerSide:'ally',band:'Mid',expiresAt:10},{id:'other',kind:'slick',ownerId:'w',ownerSide:'ally',band:'Front',expiresAt:10}];
 const s={combatants:[a,w,e],order:['a','w','e'],turnIndex:0,gauge:{clock:0},comboKnowledge:{[followupKnowledgeKey('CJ-004','a','w')]:{learned:true,drill:100}},pairChemistry:{[followupPairKey('a','w')]:100}};
 let n=0;const c=commitTerrainFollowup(s,{recipeId:'CJ-004',actorId:'a',fieldId:'field',targetIds:['e'],direction:'Back'},{random:()=>n++===0?.99:0});
 assert.ok(c.ok,c.reason);return c;
}
test('failed Mudslide runs real ordinary damage and one-step movement without an injected adapter',()=>{
 const c=fixture(),before=structuredClone(c.state),r=settleTerrainFollowup(c.state,c.id);
 assert.ok(r.ok,r.reason);assert.equal(r.receipt.status,'failed');assert.ok(get(r.state,'e').hp<1000);assert.equal(get(r.state,'e').formationBand,'Back');assert.equal(get(r.state,'e').conditions.slow,undefined);assert.equal(get(r.state,'e').conditions.bind,undefined);
 assert.deepEqual(c.state,before);assert.equal(get(r.state,'a').chakra,85);assert.deepEqual(get(r.state,'a').cooldowns,get(c.state,'a').cooldowns);assert.equal(get(r.state,'w').chakra,100);assert.equal(r.state.turnIndex,0);
});
test('fallback matches ordinary Ground Shift output and contest',()=>{
 const c=fixture(),expected=structuredClone(c.state),a=get(expected,'a');shiftGround(expected,a,{...a.actions[0],committedTerrain:{band:'Mid',side:'enemy',direction:'Back'}},[],()=>0);
 const r=settleTerrainFollowup(c.state,c.id);assert.deepEqual(get(r.state,'e'),get(expected,'e'));
});
test('only touched matching wet field is consumed',()=>{const c=fixture(),r=settleTerrainFollowup(c.state,c.id);assert.deepEqual(get(r.state,'w').elementalFields.map(f=>f.id),['other']);});
test('changed field provenance or geometry is not erased',()=>{for(const key of ['ownerId','band']){const c=fixture();get(c.state,'w').elementalFields[0][key]=key==='band'?'Back':'someone-else';const r=settleTerrainFollowup(c.state,c.id);assert.ok(r.ok);assert.equal(get(r.state,'w').elementalFields.length,2);}});
test('missing Water partner readiness does not suppress the ordinary caster',()=>{const c=fixture();get(c.state,'w').hp=0;const r=settleTerrainFollowup(c.state,c.id);assert.ok(r.ok);assert.ok(get(r.state,'e').hp<1000);});
test('incapacitated caster or unavailable ground fizzles without terrain consumption',()=>{for(const mode of ['ko','ground','air','unlearned']){const c=fixture();if(mode==='ko')get(c.state,'a').hp=0;if(mode==='ground')c.state.environment={groundAvailable:false};if(mode==='air')get(c.state,'a').airborne=true;if(mode==='unlearned')get(c.state,'a').actions=[];const r=settleTerrainFollowup(c.state,c.id);assert.ok(r.ok,r.reason);assert.equal(get(r.state,'e').hp,1000);assert.equal(get(r.state,'w').elementalFields.length,2);assert.equal(get(r.state,'a').chakra,85);}});
test('Substitution prevents ordinary damage and displacement',()=>{const c=fixture();get(c.state,'e').substitutionPrepared={mode:'next'};const r=settleTerrainFollowup(c.state,c.id);assert.ok(r.ok);assert.equal(get(r.state,'e').hp,1000);assert.equal(get(r.state,'e').formationBand,'Mid');});
test('blocked boundary preserves position while ordinary pressure still lands',()=>{const c=fixture();c.state.formationBlockedBoundaries=[{side:'enemy',from:'Mid',to:'Back'}];const r=settleTerrainFollowup(c.state,c.id);assert.ok(r.ok);assert.ok(get(r.state,'e').hp<1000);assert.equal(get(r.state,'e').formationBand,'Mid');});
test('movement crosses existing hazards exactly once',()=>{const c=fixture(),baseline=settleTerrainFollowup(c.state,c.id);c.state.formationBoundaryHazards=[{side:'enemy',from:'Mid',to:'Back',damage:7}];const r=settleTerrainFollowup(c.state,c.id);assert.equal(get(r.state,'e').hp,get(baseline.state,'e').hp-7);});
test('saved failure replay is deterministic and once-only',()=>{const c=fixture(),r=settleTerrainFollowup(c.state,c.id),saved=JSON.parse(JSON.stringify(c.state));assert.deepEqual(settleTerrainFollowup(saved,c.id),r);const done=JSON.parse(JSON.stringify(r.state));assert.equal(settleTerrainFollowup(done,c.id).state,done);assert.ok(settleTerrainFollowup(done,c.id).alreadyApplied);});
