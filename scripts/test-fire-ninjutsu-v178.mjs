import assert from 'node:assert/strict';
import test from 'node:test';
import {creationTechnique,finalizeCreator,freshCreator,techniqueReason} from '../src/joninCreation.js';
import {advanceEnemies,createCombat,getActionPreview,playerAct} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {commitBandTargets,validBandTargets} from '../src/bandTargets.js';
import {applyCondition} from '../src/combatConditions.js';
import {PHOENIX_EMBER_VOLLEY,phoenixVolleyForTarget} from '../src/fireTechniques.js';
import {upgradeCombatRules} from '../src/combatRulesMigration.js';

const ember = 'ember-shot', volley = 'phoenix-ember-volley';

const draft = () => ({
  ...freshCreator(), name: 'Fire creator', primary: 'Ninjutsu', secondary: 'Taijutsu',
  affinity: 'Fire', selectedTechniqueIds: [ember, volley],
});
const member = (state,id) => state.combatants.find(actor=>actor.id===id);
function fixed(run,roll=.1){
  const old=Math.random;Math.random=()=>roll;
  try{return run();}finally{Math.random=old;}
}

function fixture(){
  const state = createCombat({jonin:finalizeCreator(draft()),squad:[]});
  const caster = state.combatants.find(actor=>actor.kind==='jonin');
  const targets = state.combatants.filter(actor=>actor.side==='enemy');
  const partner = {...structuredClone(caster), id:'partner', name:'Partner', actions:[]};
  state.combatants.push(partner);
  for(const actor of state.combatants){
    actor.hp=actor.maxHp=actor.chakra=actor.maxChakra=1000;
    actor.conditions={};actor.formationBand='Front';
  }
  targets[2].formationBand='Back';
  for(const target of targets)target.stats={...targets[0].stats};
  state.order=[caster.id,partner.id,...targets.map(actor=>actor.id)];
  state.turnIndex=0;state.log=[];
  state.gauge={clock:0,readyAt:Object.fromEntries(state.order.map(id=>[id,id===caster.id?0:id===partner.id?.01:100])),turns:{}};
  return {state,caster,targets,partner};
}
function choose(caster,targets){
  caster.bandTargetSelections={[volley]:targets.map(target=>target.id)};
}
function damage(state,target){return target.maxHp-member(state,target.id).hp;}
function hitLogs(state){return state.log.filter(line=>/uses Phoenix Ember Volley .* for \d+ damage\./.test(line));}

test('canonical Fire rows preserve saved identity and unlock the legal 3-TP Fire chain',()=>{
  const first=creationTechnique(ember),second=creationTechnique(volley);
  assert.deepEqual([first.sourceId,first.rank,first.tp,first.cost,first.cooldown,first.basePower,first.accuracyBase],['NIN-110','D',1,6,0,14,82]);
  assert.deepEqual([second.sourceId,second.rank,second.tp,second.cost,second.cooldown,second.basePower,second.accuracyBase],['NIN-102','C',2,10,1,18,75]);
  assert.match(techniqueReason({...draft(),selectedTechniqueIds:[]},second),/Ember Shot/);
  assert.match(techniqueReason({...draft(),affinity:'Water'},second),/Fire affinity/);
  assert.match(techniqueReason({...draft(),primary:'Taijutsu',secondary:'Genjutsu'},second),/Ninjutsu/);
  assert.equal(finalizeCreator(draft()).creationPointsSpent,3);
  const saved=JSON.parse(JSON.stringify(finalizeCreator({...draft(),selectedTechniqueIds:[ember]})));
  const actions=createCombat({jonin:saved,squad:[]}).combatants.find(actor=>actor.kind==='jonin').actions;
  assert.equal(actions.find(action=>action.id===ember).sourceId,'NIN-110');
  assert.equal(actions.some(action=>action.id===volley),false);
});

test('Ember Shot resolves immediately and Burn requires a dry positive HP hit',()=>{
  const {state,caster,targets:[target]}=fixture();
  const preview=getActionPreview(state,caster.id,ember,target.id);
  assert.match(preview.debuffLabel,/4 target turns/);
  const out=fixed(()=>playerAct(state,ember,target.id));
  assert.equal(member(out,caster.id).casting,null);
  assert.equal(caster.chakra-member(out,caster.id).chakra,preview.action.cost);
  assert.equal(member(out,target.id).conditions.burn.remaining,4);
  const wetFixture=fixture();
  const wet=wetFixture.targets[0];
  Object.assign(wet,applyCondition(wet,'wet','chakra',{turns:3}));
  const dampened=fixed(()=>resolveSingleAction(wetFixture.state,wetFixture.caster.id,ember,wet.id));
  assert.ok(damage(dampened,wet)<damage(out,target));
  assert.equal(member(dampened,wet.id).conditions.burn,undefined);
  Object.assign(target,applyCondition(target,'barrier','support',{turns:2,integrity:999}));
  const blocked=fixed(()=>resolveSingleAction(state,caster.id,ember,target.id));
  assert.equal(damage(blocked,target),0);
  assert.equal(member(blocked,target.id).conditions.burn,undefined);
  assert.equal(fixed(()=>resolveSingleAction(wetFixture.state,wetFixture.caster.id,ember,wet.id),.999).combatants.find(actor=>actor.id===wet.id).conditions.burn,undefined);
});

test('Phoenix Ember Volley shows and delivers 3 focused or 2+1 split embers from one paid budget',()=>{
  const {state,caster,targets:[first,second,back]}=fixture();
  choose(caster,[first]);
  const focusedPreview=getActionPreview(state,caster.id,volley,first.id);
  assert.match(focusedPreview.supportLabel,/3 of 3 embers/);
  const focused=fixed(()=>playerAct(state,volley,first.id));
  assert.equal(hitLogs(focused).length,3);
  assert.equal(damage(focused,second),0);
  assert.equal(caster.chakra-member(focused,caster.id).chakra,focusedPreview.action.cost);
  assert.equal(member(focused,caster.id).casting,null);
  assert.equal(member(focused,caster.id).cooldowns[volley]>0,true);

  choose(caster,[first,second]);
  const before=JSON.stringify(state);
  const primary=getActionPreview(state,caster.id,volley,first.id);
  const secondary=getActionPreview(state,caster.id,volley,second.id);
  assert.match(primary.supportLabel,/2 of 3 embers/);
  assert.match(secondary.supportLabel,/1 of 3 embers/);
  assert.equal(primary.hitChance,secondary.hitChance);
  const out=fixed(()=>playerAct(state,volley,first.id));
  assert.equal(hitLogs(out).length,3);
  assert.equal(damage(out,first),damage(out,second)*2);
  assert.ok(Math.abs(damage(out,first)+damage(out,second)-damage(focused,first))<=2);
  assert.equal(damage(out,back),0);
  assert.equal(caster.chakra-member(out,caster.id).chakra,primary.action.cost);
  assert.equal(member(out,caster.id).actions.find(action=>action.id===volley).committedTargetIds,undefined);
  assert.equal(JSON.stringify(state),before);
});

test('focus can be diverted by Clone, while a true spread clears it',()=>{
  const {state,caster,targets:[first,second]}=fixture();
  first.cloneDecoy={ownerId:'owner',expiresAt:10,baseChance:75};
  choose(caster,[first]);
  const focused=fixed(()=>resolveSingleAction(state,caster.id,volley,first.id));
  assert.equal(damage(focused,first),0);
  assert.equal(member(focused,first.id).cloneDecoy,null);
  assert.ok(focused.log.some(line=>/decoy vanishes/.test(line)));
  choose(caster,[first,second]);
  const spread=fixed(()=>resolveSingleAction(state,caster.id,volley,first.id));
  assert.ok(damage(spread,first)>0);
  assert.ok(damage(spread,second)>0);
  assert.equal(member(spread,first.id).cloneDecoy,null);
});

test('Phoenix selects one band and a reloaded commitment never promotes or replaces a departed slot',()=>{
  const {state,caster,targets:[first,second,back]}=fixture();
  const action=caster.actions.find(move=>move.id===volley);
  assert.equal(validBandTargets(state,caster,action,[first.id,back.id]),false);
  assert.equal(validBandTargets(state,caster,action,[first.id,first.id]),false);
  const third=structuredClone(back);third.id='third';third.formationBand='Front';
  state.combatants.push(third);
  assert.equal(validBandTargets(state,caster,action,[first.id,second.id,third.id]),true);
  const declared=[first.id,second.id,third.id];
  assert.deepEqual(declared.map(id=>phoenixVolleyForTarget(PHOENIX_EMBER_VOLLEY,id,declared).hitCount),[1,1,1]);
  choose(caster,[first,second]);
  const committed=commitBandTargets(state,caster,action);
  caster.actions=caster.actions.map(move=>move.id===volley?committed:move);
  const loaded=JSON.parse(JSON.stringify(state));
  member(loaded,first.id).formationBand='Mid';
  const out=fixed(()=>resolveSingleAction(loaded,caster.id,volley,first.id));
  assert.equal(hitLogs(out).length,1);
  assert.equal(damage(out,first),0);
  assert.ok(damage(out,second)>0);
  assert.equal(damage(out,third),0);
});

test('invalid focus and cooldown attempts neither pay nor fall back to a different action',()=>{
  const {state,caster,targets:[first],partner}=fixture();
  assert.equal(fixed(()=>resolveSingleAction(state,caster.id,volley,partner.id)),state);
  assert.equal(fixed(()=>playerAct(state,volley,partner.id)),state);
  caster.cooldowns={[volley]:2};
  const result=fixed(()=>resolveSingleAction(state,caster.id,volley,first.id));
  assert.equal(result,state);
});

test('enemy AI groups live dry targets in one band without changing its learned template',()=>{
  const {state,caster,targets:[enemy,other,back],partner}=fixture();
  const reserve={...structuredClone(partner),id:'reserve',name:'Reserve',formationBand:'Back'};
  const wetAlly={...structuredClone(partner),id:'wet-ally',name:'Wet ally'};
  Object.assign(wetAlly,applyCondition(wetAlly,'wet','chakra',{turns:3}));
  state.combatants.push(reserve,wetAlly);
  delete enemy.aiType;
  enemy.affinity='Fire';enemy.actions=[PHOENIX_EMBER_VOLLEY];
  state.order=[enemy.id,wetAlly.id,caster.id,partner.id,reserve.id,other.id,back.id];
  state.gauge.readyAt=Object.fromEntries(state.order.map(id=>[id,id===enemy.id?0:id===caster.id?.01:100]));
  const out=fixed(()=>advanceEnemies(state));
  assert.equal(hitLogs(out).length,3,out.log.join('\n'));
  assert.ok(damage(out,caster)>0&&damage(out,partner)>0);
  assert.equal(damage(out,reserve),0);
  assert.equal(damage(out,wetAlly),0);
  assert.equal(member(out,enemy.id).actions.find(action=>action.id===volley).committedTargetIds,undefined);
});

test('older in-flight Ember Shot keeps its paid snapshot after battle reload',()=>{
  const {state,caster}=fixture();
  const copy=structuredClone(caster.actions.find(action=>action.id===ember));
  delete copy.sourceId;delete copy.fastRecovery;
  Object.assign(copy,{cost:10,originalCost:10,accuracyBase:90,basePower:13,handSigns:4});
  caster.actions=caster.actions.map(action=>action.id===ember?copy:action);
  caster.casting={actionId:ember,label:'Ember Shot',reservedChakra:10,remainingSteps:2,rolledAction:copy};
  state.combatRulesVersion=53;
  const loaded=upgradeCombatRules(JSON.parse(JSON.stringify(state)));
  const current=member(loaded,caster.id);
  assert.equal(current.chakra,caster.chakra);
  assert.deepEqual(current.casting,caster.casting);
});
