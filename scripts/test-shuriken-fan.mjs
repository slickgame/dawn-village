import test from 'node:test';import assert from 'node:assert/strict';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';import * as base from '../src/combatBase.js';import * as timeline from '../src/combatTimeline.js';import {fanChoices,chooseFanTargets,validFanTargets} from '../src/shurikenFan.js';import {prepareClone,prepareSubstitution} from '../src/academyDefenses.js';import {upgradeCombatRules} from '../src/combatRulesMigration.js';
function actor(id,side){return {id,name:id,side,kind:'jonin',hp:500,maxHp:500,chakra:50,maxChakra:50,stats:{Strength:50,Agility:50,Perception:50,Control:50},disciplines:{Taijutsu:50,Ninjutsu:50},tool:50,equipment:['Shuriken'],supplies:{Shuriken:9},actions:[T['Shuriken Fan'],T.Guard],conditions:{}};}
function fixture(){return {combatants:[actor('a','ally'),actor('b','enemy'),actor('c','enemy'),actor('d','enemy')],order:['a','a'],turnIndex:0,round:1,log:[],inventory:{},winner:null};}
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
test('two-target spread spends three ammo once, uses one action and does not hit a third enemy',()=>fixed(()=>{const s=fixture(),out=base.playerAct(s,'shuriken-fan','b');assert.ok(out.combatants[1].hp<500);assert.ok(out.combatants[2].hp<500);assert.equal(out.combatants[3].hp,500);assert.equal(out.combatants[0].supplies.Shuriken,6);assert.equal(out.combatants[0].chakra,50);assert.equal(out.turnIndex,1);assert.equal(out.log.filter(x=>x.includes('commits')).length,1);}));
test('independent defenses: area clears both clones while only one target substitutes',()=>fixed(()=>{const s=fixture();s.combatants[1]=prepareClone(prepareSubstitution(s.combatants[1]));s.combatants[2]=prepareClone(s.combatants[2]);const out=base.playerAct(s,'shuriken-fan','b');assert.equal(out.combatants[1].hp,500);assert.equal(out.combatants[1].substitutionPrepared,null);assert.equal(out.combatants[1].cloneDecoy,null);assert.equal(out.combatants[2].cloneDecoy,null);assert.ok(out.combatants[2].hp<500);}));
test('hit rolls are independent and whole spread spends ammo even when both miss',()=>{const s=fixture();let n=0;const old=Math.random;Math.random=()=>++n===1?.999:.1;try{const out=base.playerAct(s,'shuriken-fan','b');assert.equal(out.combatants[1].hp,500);assert.ok(out.combatants[2].hp<500);}finally{Math.random=old;}fixed(()=>{const out=base.playerAct(fixture(),'shuriken-fan','b');assert.equal(out.combatants[1].hp,500);assert.equal(out.combatants[2].hp,500);assert.equal(out.combatants[0].supplies.Shuriken,6);},.999);});
test('saved single target stays single and does not concentrate damage; previews bound actual damage',()=>fixed(()=>{const s=fixture(),a=s.combatants[0];const p=base.getActionPreview(s,'a','shuriken-fan','b');const focused={...s,combatants:s.combatants.map(x=>x.id==='a'?{...x,actions:[{...T['Shuriken Fan'],maxTargets:1,area:false}]}:x)};assert.ok(p.maxDamage<base.getActionPreview(focused,'a','shuriken-fan','b').maxDamage);const selected=chooseFanTargets(s,'a',['c']);assert.equal(selected.turnIndex,s.turnIndex);assert.deepEqual(selected.combatants[0].supplies,a.supplies);const out=base.playerAct(JSON.parse(JSON.stringify(selected)),'shuriken-fan','b');assert.equal(out.combatants[1].hp,500);const damage=500-out.combatants[2].hp;assert.ok(damage>=p.minDamage&&damage<=p.maxDamage);assert.equal(out.combatants[0].supplies.Shuriken,6);}));
test('duplicate, ally, dead and missing targets cannot spend resources or advance timeline',()=>{for(const ids of [['b','b'],['a'],['missing'],['b','c','d'],[]]){const s=fixture();s.combatants[0].fanTargetIds=ids;assert.equal(validFanTargets(s,s.combatants[0]),false);assert.equal(timeline.playerAct(s,'shuriken-fan','b'),s);}const s=fixture();s.combatants[0].fanTargetIds=['c'];s.combatants[2].hp=0;assert.equal(timeline.playerAct(s,'shuriken-fan','b'),s);});
test('timeline starts one cooldown and advances caster condition turn once',()=>fixed(()=>{const s=fixture();s.combatants.push({...actor('friend','ally'),actions:[T.Guard]});s.gauge={clock:0,readyAt:{a:0,friend:1,b:100,c:100,d:100},turns:{}};s.order=['a','friend','b','c','d'];const out=timeline.playerAct(s,'shuriken-fan','b');assert.equal(out.combatants[0].cooldowns['shuriken-fan'],2);assert.equal(out.combatants[0].conditionTurn,1);assert.equal(out.combatants[0].supplies.Shuriken,6);}));
test('migration adds bounded area metadata, preserving saved ammo and selected targets',()=>{const s=fixture();s.combatRulesVersion=52;s.combatants[0].fanTargetIds=['c'];s.combatants[0].actions=[{...T['Shuriken Fan'],maxTargets:1,area:false}];const out=upgradeCombatRules(s);assert.equal(out.combatRulesVersion,53);assert.equal(out.combatants[0].actions[0].maxTargets,2);assert.equal(out.combatants[0].actions[0].area,true);assert.deepEqual(fanChoices(out,out.combatants[0]),['c']);assert.equal(out.combatants[0].supplies.Shuriken,9);});

test('one visual Fan release preserves both resolved defenses and spends nothing again',async()=>{
 const {animationBeats}=await import('../src/combatAnimation.js');
 const {actionReadout}=await import('../src/combatReadability.js');
 fixed(()=>{
  const s=fixture();s.combatants[1]=prepareSubstitution(s.combatants[1]);s.combatants[2].guarding=true;
  const out=base.playerAct(s,'shuriken-fan','b'),saved=JSON.stringify([s,out]);
  const beats=animationBeats(s,out),fan=beats.find(b=>b.action==='Shuriken Fan');
  assert.equal(beats.length,1);assert.equal(fan.impacts.length,2);
  assert.equal(fan.impacts.find(b=>b.targetId==='b').defense.label,'SUBSTITUTION');
  assert.equal(fan.impacts.find(b=>b.targetId==='b').damage,0);
  assert.equal(fan.impacts.find(b=>b.targetId==='c').defense.label,'GUARDED');
  assert.match(actionReadout(fan,out.combatants,'impact').detail,/b: SUBSTITUTION.*0 damage/);
  assert.equal(JSON.stringify([s,out]),saved);
 });
});
test('Fan shows simultaneous hit/miss or two misses, one target stays one, and KO is preserved',async()=>{
 const {animationBeats}=await import('../src/combatAnimation.js');
 for(const mode of ['mixed','miss','ko','single']){
  const s=fixture();if(mode==='single')s.combatants[0].fanTargetIds=['b'];if(mode==='ko')s.combatants[2].hp=1;
  let n=0;const old=Math.random;Math.random=()=>mode==='miss'||mode==='mixed'&&++n===1?.999:.1;
  let out;try{out=base.playerAct(s,'shuriken-fan','b');}finally{Math.random=old;}
  const beats=animationBeats(s,out);assert.equal(beats.length,1);
  if(mode==='single')assert.equal(beats[0].impacts,undefined);
  else {assert.equal(beats[0].impacts.length,2);assert.equal(beats[0].impacts.filter(x=>x.type==='miss').length,mode==='miss'?2:mode==='mixed'?1:0);}
  if(mode==='ko')assert.equal(out.combatants[2].hp,0);
  assert.equal(out.combatants[0].supplies.Shuriken,6);
 }
});
