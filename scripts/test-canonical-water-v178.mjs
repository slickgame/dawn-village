import assert from 'node:assert/strict';
import test from 'node:test';
import { CANONICAL_WATER, FLOWING_GUARD_CURRENT, SURGING_CURRENT, WATER_BULLET, WATER_PRISON, WATER_WHIP } from '../src/canonicalWater.js';
import { getAvailableActions, resolveSingleAction } from '../src/combatBaseCore.js';
import { advanceEnemies, getActionPreview, playerAct, playerShiftFormation, playerUseItem } from '../src/combatTimelineCore.js';
import { applyCondition, defenseReduction } from '../src/combatConditions.js';
import { formationMovementBlocked } from '../src/formation.js';
import { techniqueById } from '../src/techniques.js';
import { buildJoninCombatProfile } from '../src/techniques.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';

const stats={Strength:66, Agility:66, Vitality:70, Chakra:80, Control:80, Perception:70, Resolve:65};
const jab=techniqueById('straight-punch'), guard=techniqueById('guard');
const actor=(id,side,more={})=>({id,name:id,kind:side==='ally'?'genin':'enemy',side,formationBand:'Front',hp:300,maxHp:300,
  chakra:100,maxChakra:100,stats,disciplines:{Taijutsu:60,Genjutsu:60,Ninjutsu:60},actions:[jab,guard],conditions:{},cooldowns:{},conditionTurn:0,equipment:[],supplies:{},...more});
const member=(state,id)=>state.combatants.find(who=>who.id===id);
const fixture=(...combatants)=>({combatants,order:combatants.map(who=>who.id),turnIndex:0,round:1,
  gauge:{clock:0,turns:{},readyAt:Object.fromEntries(combatants.map((who,index)=>[who.id,index*.7]))},inventory:{},log:[],winner:null});
const random=(roll,fn)=>{const previous=Math.random;Math.random=()=>roll;try{return fn()}finally{Math.random=previous}};
const resolve=(state,source,move,target,roll=0)=>random(roll,()=>resolveSingleAction(state,source,move,target));

test('five canonical Water rows match workbook rank, TP and source values without replacing D Flowing Guard',()=>{
  assert.deepEqual(CANONICAL_WATER.map(({sourceId,rank,tp,cost,cooldown})=>[sourceId,rank,tp,cost,cooldown]),[
    ['NIN-202','C',2,8,1],['NIN-210','D',1,6,0],['NIN-211','C',2,10,1],['NIN-214','B',3,16,2],['NIN-215','C',2,10,2],
  ]);
  assert.equal(techniqueById('flowing-guard').rank,'D');
  assert.equal(techniqueById('flowing-guard').effect,'guard');
  const draft={...freshCreator(),name:'Water creator',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu',selectedTechniqueIds:CANONICAL_WATER.map(move=>move.id)};
  const jonin=JSON.parse(JSON.stringify(finalizeCreator(draft)));
  assert.equal(jonin.creationPointsSpent,10);
  assert.equal(buildJoninCombatProfile(jonin).actions.filter(a=>a.canonicalWater).length,5);
});

test('Water Bullet pays once, applies Wet and douses mild but not intensive Burn',()=>{
  assert.equal(WATER_BULLET.id,'water-bullet');
  assert.equal(WATER_BULLET.basePower,14);
  const caster=actor('caster','ally',{actions:[WATER_BULLET]});
  for(const tier of [1,3]){
    const target=applyCondition(actor('target','enemy'),'burn','chakra',{tier,turns:4});
    const state=fixture(caster,target);
    const preview=getActionPreview(state,caster.id,WATER_BULLET.id,target.id);
    assert.match(preview.interactionLabel,/minor Burn/);
    const after=resolve(state,caster.id,WATER_BULLET.id,target.id);
    assert.equal(member(after,caster.id).chakra,94);
    assert.equal(member(after,target.id).conditions.wet.remaining,3);
    assert.equal(member(after,target.id).conditions.burn?.tier,tier===1?undefined:tier);
    assert.equal(target.conditions.burn.tier,tier);
  }
});

test('Flowing Guard protects a nearby ally from ranged and Fire pressure only',()=>{
  const caster=actor('caster','ally',{actions:[FLOWING_GUARD_CURRENT]});
  const friend=applyCondition(actor('friend','ally',{formationBand:'Mid'}),'burn','chakra',{tier:1});
  const enemy=actor('enemy','enemy');
  const state=fixture(caster,friend,enemy);
  const after=resolve(state,caster.id,FLOWING_GUARD_CURRENT.id,friend.id);
  const protectedActor=member(after,friend.id);
  assert.equal(member(after,caster.id).chakra,92);
  assert.equal(protectedActor.conditions.burn,undefined);
  assert.equal(defenseReduction(protectedActor,WATER_BULLET),.25);
  assert.equal(defenseReduction(protectedActor,jab),0);
  assert.equal(defenseReduction(protectedActor,{...jab,element:'Fire'}),.25);
  assert.equal(getActionPreview(state,caster.id,FLOWING_GUARD_CURRENT.id,enemy.id),null);
  const far=fixture(caster,{...friend,formationBand:'Back'},enemy);
  assert.equal(resolve(far,caster.id,FLOWING_GUARD_CURRENT.id,friend.id),far);
});

test('Water Whip commits Strike or a zero-damage Tether with movement and anchored Delay',()=>{
  const caster=actor('caster','ally',{actions:[WATER_WHIP]});
  const target=actor('target','enemy',{formationBand:'Mid'});
  const strike=resolve(fixture(caster,target),caster.id,WATER_WHIP.id,target.id);
  assert.ok(member(strike,target.id).hp<target.hp);
  assert.equal(member(strike,target.id).formationBand,'Mid');
  const tetherCaster={...caster,waterWhipMode:'tether'};
  const tether=resolve(fixture(tetherCaster,target),caster.id,WATER_WHIP.id,target.id);
  assert.equal(member(tether,target.id).hp,target.hp);
  assert.equal(member(tether,target.id).formationBand,'Front');
  assert.equal(member(tether,target.id).conditions.wet.remaining,3);
  assert.equal(member(tether,caster.id).chakra,90);
  const anchored={...target,anchored:true};
  assert.equal(member(resolve(fixture(tetherCaster,anchored),caster.id,WATER_WHIP.id,target.id),target.id).externalDelay.points,10);
});

test('Surging Current hits two chosen targets, resolves displacement independently and pays once',()=>{
  const caster=actor('caster','ally',{actions:[SURGING_CURRENT],bandTargetSelections:{[SURGING_CURRENT.id]:['a','b']}});
  const a=actor('a','enemy',{formationBand:'Mid'}), b=actor('b','enemy',{formationBand:'Mid',anchored:true}), c=actor('c','enemy',{formationBand:'Front'});
  const after=resolve(fixture(caster,a,b,c),caster.id,SURGING_CURRENT.id,a.id);
  assert.equal(member(after,a.id).formationBand,'Back');
  assert.equal(member(after,b.id).formationBand,'Mid');
  assert.equal(member(after,b.id).externalDelay.points,10);
  assert.equal(member(after,a.id).conditions.wet.remaining,3);
  assert.equal(member(after,b.id).conditions.wet.remaining,3);
  assert.equal(member(after,c.id).hp,c.hp);
  assert.equal(member(after,caster.id).chakra,90);
});

test('Water Prison restricts movement and other commands across reload and pays maintenance only when chosen',()=>{
  const caster=actor('caster','ally',{actions:[WATER_PRISON,jab]});
  const target=actor('target','enemy',{formationBand:'Mid'});
  const state=fixture(caster,target);
  const after=resolve(state,caster.id,WATER_PRISON.id,target.id);
  const restored=JSON.parse(JSON.stringify({...after,turnIndex:0}));
  assert.equal(member(restored,caster.id).chakra,84);
  assert.ok(formationMovementBlocked(member(restored,caster.id)));
  assert.ok(formationMovementBlocked(member(restored,target.id)));
  assert.deepEqual(getAvailableActions(member(restored,caster.id),restored).map(action=>action.id),['maintain-water-prison','release-water-prison']);
  assert.deepEqual(getAvailableActions(member(restored,target.id),restored).map(action=>action.id),['escape-water-prison']);
  assert.equal(playerShiftFormation(restored,'Mid'),restored);
  assert.equal(playerUseItem(restored,'field-medicine',caster.id),restored);
  assert.equal(resolve(restored,caster.id,jab.id,target.id),restored);
  const maintained=resolve(restored,caster.id,'maintain-water-prison');
  assert.equal(member(maintained,caster.id).chakra,80);
  assert.equal(member(maintained,target.id).conditions['water-prison'].remaining,3);
  const failed=resolve(maintained,target.id,'escape-water-prison',null,.99);
  assert.equal(member(failed,target.id).conditions['water-prison'].attempts,1);
  const escaped=resolve(failed,target.id,'escape-water-prison');
  assert.equal(member(escaped,target.id).conditions['water-prison'],undefined);
  assert.equal(member(escaped,caster.id).conditions['water-prison-channel'],undefined);
  const released=resolve(maintained,caster.id,'release-water-prison');
  assert.equal(member(released,caster.id).chakra,80);
  assert.equal(member(released,target.id).conditions['water-prison'],undefined);
});

test('Water Prison uses the timeline for cast commitment and enemy Escape opportunities',()=>{
  const caster=actor('caster','ally',{actions:[WATER_PRISON,jab],sourceStudent:{development:{handSignSpeed:42}}});
  const friend=actor('friend','ally'), target=actor('target','enemy',{formationBand:'Mid'});
  const before=fixture(caster,friend,target);
  const winding=random(.5,()=>playerAct(before,WATER_PRISON.id,target.id));
  assert.equal(member(winding,caster.id).casting?.actionId,WATER_PRISON.id);
  let after=random(.5,()=>playerAct(winding,'guard'));
  if(member(after,caster.id).casting)after=random(.5,()=>playerAct(after,'guard'));
  assert.ok(after.log.some(line=>line.includes('traps target in Water Prison')));
  assert.ok(!after.log.some(line=>line.includes('target uses Straight Punch')&&member(after,target.id).conditions['water-prison']));
});

test('a captured caster refunds its interrupted cast and then attempts Escape',()=>{
  const caster=actor('caster','ally',{actions:[WATER_PRISON,jab]});
  const target=actor('target','enemy',{formationBand:'Mid',chakra:84,
    casting:{actionId:'water-prison',label:'Prepaid target cast',remainingSteps:1,totalSteps:1,reservedChakra:16,rolledAction:WATER_PRISON}});
  const captured=resolve(fixture(caster,target),caster.id,WATER_PRISON.id,target.id);
  const result=random(.99,()=>advanceEnemies(captured));
  assert.equal(member(result,target.id).casting,null);
  assert.ok(member(result,target.id).chakra>84);
  assert.equal(member(result,target.id).conditions['water-prison']?.attempts,1);
  assert.ok(result.log.some(line=>line.includes('Prepaid target cast is interrupted')));
  assert.ok(!result.log.some(line=>line.includes('Prepaid target cast finishes casting')));
});

test('Shattered Focus contests a maintained Water Prison without damaging its caster',()=>{
  const enemy=actor('holder','enemy',{actions:[WATER_PRISON]});
  const captive=actor('captive','ally');
  const ally=actor('focus','ally',{actions:[techniqueById('shattered-focus'),techniqueById('binding-image')]});
  const setup=resolve(fixture(enemy,captive,ally),enemy.id,WATER_PRISON.id,captive.id);
  assert.ok(member(setup,captive.id).conditions['water-prison']);
  const after=resolve(setup,ally.id,'shattered-focus',enemy.id);
  assert.equal(member(after,enemy.id).hp,enemy.hp);
  assert.equal(member(after,captive.id).conditions['water-prison'],undefined);
  assert.equal(member(after,enemy.id).conditions['water-prison-channel'],undefined);
});
