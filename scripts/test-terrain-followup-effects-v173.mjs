import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FOLLOWUP_RECIPES, commitTerrainFollowup, followupKnowledgeKey,
  followupPairKey, previewTerrainFollowup, settleTerrainFollowup
} from '../src/terrainFollowups.js';
import {creationTechnique} from '../src/joninCreation.js';

function unit(id, side, formationBand) {
  return {
    id, name:id, side, formationBand, hp:200, maxHp:200, chakra:100, maxChakra:100,
    stats:{Strength:50, Control:50, Perception:50, Agility:50, Resolve:50},
    disciplines:{Ninjutsu:50}, conditions:{}, cooldowns:{}, conditionTurn:0, actions:[]
  };
}
function fixture(recipeId='CJ-002') {
  const recipe=FOLLOWUP_RECIPES[recipeId];
  const caster=unit('caster','ally','Back');
  caster.actions=[creationTechnique(recipe.component)];
  const water=unit('water','ally','Front');
  water.actions=[creationTechnique('slick-ground')];
  water.elementalFields=[{id:'slick',kind:'slick',ownerId:water.id,ownerSide:water.side,band:'Mid',expiresAt:500}];
  const guard=unit('guard','enemy','Mid');
  const target=unit('target','enemy','Mid');
  const last=unit('last','enemy','Back');
  const combatants=[caster,water,guard,target,last];
  const state={
    combatants, order:combatants.map(actor=>actor.id), turnIndex:0, log:[],
    gauge:{clock:0,readyAt:Object.fromEntries(combatants.map(actor=>[actor.id,100]))},
    comboKnowledge:{[followupKnowledgeKey(recipeId,caster.id,water.id)]:{learned:true,drill:20}},
    pairChemistry:{[followupPairKey(caster.id,water.id)]:30}
  };
  const request={recipeId,actorId:caster.id,fieldId:'slick',direction:'Back',targetIds:recipeId==='CJ-002'?[target.id,last.id]:[target.id]};
  return {state,request,caster,water,guard,target,last};
}
function committed(f, random=()=>0) {
  const result=commitTerrainFollowup(f.state,f.request,{random});
  assert.ok(result.ok,result.reason);
  return result;
}
function settled(c, options) {
  const result=settleTerrainFollowup(c.state,c.id,options);
  assert.ok(result.ok,result.reason);
  return result;
}
const get=(state,id)=>state.combatants.find(actor=>actor.id===id);

test('published 80 base accuracy is used for both pair synchronization rolls',()=>{
  for(const recipeId of ['CJ-002','CJ-004']){
    const f=fixture(recipeId), recipe=FOLLOWUP_RECIPES[recipeId];
    const preview=previewTerrainFollowup(f.state,f.request);
    assert.equal(preview.math.chance,80+50*.6+30*.25+20*.15-recipe.difficulty);
  }
});

test('enhanced Thunder uses real redirect reactions, critical damage, and hit interruption',()=>{
  const normal=fixture(), critical=fixture();
  for(const f of [normal,critical])f.target.conditions.protect={remaining:1,source:'loyal-rush',protectorId:f.guard.id};
  critical.caster.actions=[{...critical.caster.actions[0],criticalChance:100}];
  const a=settled(committed(normal)), b=settled(committed(critical));
  assert.equal(get(a.state,'target').hp,200);
  assert.equal(get(a.state,'target').conditions.protect,undefined);
  const guard=get(a.state,'guard');
  const criticalGuard=get(b.state,'guard');
  assert.equal(guard.interruptSource.actorId,'caster');
  assert.equal(guard.conditions.slow.power,.1);
  assert.equal(guard.externalDelay.points,15);
  assert.ok(Math.abs(200-criticalGuard.hp-(200-guard.hp)*1.5)<=1);
});

test('Thunder Current scales enemy hits with Chakra while sharing the ordinary Lightning defenses', () => {
  const run = (chakra, barrier = 0) => {
    const f = fixture();
    f.caster.stats.Chakra = chakra;
    f.caster.affinity = 'Lightning';
    f.caster.affinityKnown = true;
    f.water.formationBand = 'Mid';
    if (barrier) f.target.conditions.barrier = { remaining: 2, integrity: barrier };
    const result = settled(committed(f, () => .1));
    return { damage: 200 - get(result.state, f.target.id).hp, risk: result.receipt.risk };
  };
  const lower = run(40), higher = run(90);
  assert.ok(higher.damage > lower.damage);
  assert.deepEqual(higher.risk, lower.risk, 'Chakra scaling changes enemy hits, not conductive splash');
  assert.equal(run(90, 999).damage, 0);
});

test('a newly qualified Thunder pair has full Lightning output and keeps its fourth link', () => {
  const run = synchronized => {
    const f = fixture();
    const extra = unit('extra', 'enemy', 'Back');
    f.state.combatants.push(extra);
    f.request.targetIds = [f.target.id, f.guard.id, f.last.id, extra.id];
    let draw = 0;
    const result = settled(committed(f, () => draw++ === 0 && !synchronized ? .99 : .1));
    assert.equal(result.receipt.status, synchronized ? 'succeeded' : 'failed');
    return f.request.targetIds.map(id => 200 - get(result.state, id).hp);
  };
  const synchronized = run(true), ordinary = run(false);
  assert.ok(synchronized[0] > ordinary[0]);
  assert.ok(synchronized[1] > ordinary[1]);
  assert.ok(synchronized[3] > 0);
  assert.equal(ordinary[3], 0);
});

test('a paid Water field still supports a follow-up while its owner is casting or action locked',()=>{
  const f=fixture();
  f.water.casting={remaining:20};
  f.water.actionLocked=true;
  assert.equal(settled(committed(f)).receipt.status,'succeeded');
});

test('a broken chain that no longer reaches the wet band cannot splash allies',()=>{
  const f=fixture();
  f.target.formationBand='Front';
  f.last.formationBand='Mid';
  f.water.formationBand='Mid';
  const c=committed(f);
  get(c.state,'last').formationBand='Back';
  const r=settled(c);
  assert.equal(r.receipt.status,'failed');
  assert.equal(r.receipt.reason,'wet-lane-lost');
  assert.ok(get(r.state,'target').hp<200);
  assert.equal(get(r.state,'water').hp,200);
  assert.deepEqual(r.receipt.risk,[]);
});

test('only a chain that attempts the wet fourth link can conduct through it', () => {
  for (const synchronized of [true, false]) {
    const f = fixture();
    f.water.formationBand = 'Mid';
    f.guard.formationBand = f.target.formationBand = 'Front';
    f.last.formationBand = 'Mid';
    const third = unit('third', 'enemy', 'Front');
    f.state.combatants.push(third);
    f.request.targetIds = [f.target.id, f.guard.id, third.id, f.last.id];
    let draw = 0;
    const r = settled(committed(f, () => draw++ === 0 && !synchronized ? .99 : .1));
    assert.ok(get(r.state, third.id).hp < 200);
    assert.equal(r.receipt.status, synchronized ? 'succeeded' : 'failed');
    assert.equal(get(r.state, f.last.id).hp < 200, synchronized);
    assert.equal(get(r.state, f.water.id).hp < 200, synchronized);
    if (!synchronized) assert.equal(r.receipt.fallback, 'ordinary-chain-arc');
  }
});

test('a miss can conduct in its own wet band but does not reach a later wet link', () => {
  for (const missesInside of [false, true]) {
    const f = fixture();
    f.water.formationBand = 'Mid';
    f.target.formationBand = missesInside ? 'Mid' : 'Front';
    f.last.formationBand = 'Mid';
    let draw = 0;
    const r = settled(committed(f, () => draw++ === 0 ? .1 : .99));
    assert.equal(r.receipt.targets[0].outcome, 'miss');
    assert.equal(r.receipt.targets.length, 1);
    assert.equal(get(r.state, f.water.id).hp < 200, missesInside);
  }
});

test('Mudslide exposes actual friendly movement, honors boundaries, and preserves other wet fields',()=>{
  const f=fixture('CJ-004');
  f.water.formationBand='Mid';
  const blocked=unit('anchored-ally','ally','Mid');
  blocked.anchored=true;
  f.state.combatants.push(blocked);
  f.water.elementalFields.push({...f.water.elementalFields[0],id:'other',band:'Front'});
  const r=settled(committed(f));
  const after=get(r.state,'water');
  assert.equal(after.formationBand,'Back');
  assert.equal(after.hp,200);
  assert.equal(after.conditions.slow,undefined);
  assert.equal(get(r.state,blocked.id).formationBand,'Mid');
  assert.deepEqual(r.receipt.risk,[{id:'water',from:'Mid',to:'Back'}]);
  assert.deepEqual(after.elementalFields.map(field=>field.id),['other']);
  assert.equal(get(r.state,'target').interruptSource.actorId,'caster');
});

test('interrupting after payment is terminal without damage, collateral, refunds or replay',()=>{
  const f=fixture();
  f.water.formationBand='Mid';
  const c=committed(f);
  const r=settled(c,{interrupted:true,reason:'Target disarmed the cast.'});
  assert.equal(r.receipt.status,'interrupted');
  assert.equal(r.receipt.reason,'Target disarmed the cast.');
  assert.equal(r.receipt.draws,0);
  assert.deepEqual(r.state.combatants,c.state.combatants);
  const reloaded=JSON.parse(JSON.stringify(r.state));
  const replay=settled({state:reloaded,id:c.id});
  assert.equal(replay.alreadyApplied,true);
  assert.equal(replay.state,reloaded);
});
