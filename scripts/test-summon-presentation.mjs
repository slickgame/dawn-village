import test from 'node:test';
import assert from 'node:assert/strict';
import * as combat from '../src/combat.js';
import {animationBeats} from '../src/combatAnimation.js';
import {actionReadout} from '../src/combatReadability.js';
import {chanceRows,summonMenuActions,summonTargetReason} from '../src/summonPresentation.js';
import {fixture,scenarios,unit,withRoll} from './summon-presentation-fixture.mjs';
for(const scenario of scenarios)test(`presentation: ${scenario.key}`,()=>{
 const f=fixture(scenario.sum);scenario.setup?.(f);
 const actor=unit(f.state,f.actorId),action=actor.actions.find(a=>a.id===scenario.id);
 const menu=summonMenuActions(actor,combat.getAvailableActions(actor,f.state));
 assert.ok(menu.find(a=>a.id===scenario.id&&a.menu==='Fight'&&a.tab==='Summon'));
 const reason=summonTargetReason(f.state,actor,scenario.id,unit(f.state,f.targetId));
 if(scenario.invalid){assert.match(reason,/screen/i);return;}
 assert.equal(reason,null);
 const preview=combat.getActionPreview(f.state,f.actorId,scenario.id,f.targetId);assert.ok(preview);
 if(preview.applicationChance!=null){assert.deepEqual(chanceRows(preview).map(r=>r.label),['Application after delivery','Overall application']);}
 const before=JSON.stringify(f.state),after=withRoll(scenario.roll??0,()=>combat.playerAct(f.state,scenario.id,f.targetId));
 const beats=animationBeats(f.state,after),control=beats.find(b=>b.type==='control');
 assert.equal(JSON.stringify(f.state),before,'presentation and resolution do not mutate original');
 if(action.effect==='summon-control'){
  assert.ok(control);
  const actorUpdate=control.updates.find(u=>u.id===f.actorId);assert.equal(actorUpdate.chakra,actor.chakra-action.cost);assert.equal(actorUpdate.formationBand,unit(after,f.actorId).formationBand);assert.equal(actorUpdate.hp,undefined);
  if(scenario.key==='clone')assert.equal(control.updates.find(u=>u.id===f.targetId).cloneDecoy,null);
  if(scenario.key==='protect')assert.equal(control.updates.find(u=>u.id===f.targetId).conditions.protect,undefined);
  assert.equal(control.actorId,f.actorId);assert.equal(control.damage,undefined);
  assert.equal(control.targetId,after.lastSummonControl.resolvedTargetId||after.lastSummonControl.movement?.actorId||f.actorId);
  assert.ok(!actionReadout(control,after.combatants,'impact').detail.includes('damage'));
  assert.equal(animationBeats(after,structuredClone(after)).length,0,'reload does not replay old controls');
  if(scenario.key==='pull-delay'){assert.equal(control.movement,null);assert.match(control.controlOutcome,/DELAY 10/);}
  if(scenario.key==='clone')assert.match(control.controlOutcome,/CLONE/);
  if(scenario.key==='resisted')assert.match(control.controlOutcome,/RESISTED/);
  if(scenario.key==='stronger-bind')assert.match(control.controlOutcome,/STRONGER/);
  if(scenario.key==='advance-only')assert.ok(!beats.some(b=>b.damage>0));
 }
});
test('multiple controls retain distinct actual recipients and serial order',()=>{
 const f=fixture(),first=withRoll(0,()=>combat.playerAct(f.state,'gamae-tongue-snare',f.targetId));
 // A later receipt in the same engine transition must not erase the earlier one.
 const second=structuredClone(first);second.summonPresentationSerial++;
 second.summonPresentationEvents.push({...second.summonPresentationEvents[0],serial:second.summonPresentationSerial,targetId:'player-jonin'});
 const beats=animationBeats(f.state,second).filter(b=>b.type==='control');
 assert.deepEqual(beats.map(b=>b.targetId),[f.targetId,'player-jonin']);
});
test('control feedback follows preceding damage in a combined resolved turn',()=>{
 const f=fixture();const after=withRoll(0,()=>combat.playerAct(f.state,'gamae-tongue-snare',f.targetId));
 const attacker=unit(after,'player-jonin'),target=unit(after,f.targetId);
 const line=`${attacker.name} uses Straight Punch on ${target.name} for 1 damage.`;
 after.log.splice(f.state.log.length,0,line);target.hp--;
 const beats=animationBeats(f.state,after);
 assert.equal(beats[0].type,'attack');assert.equal(beats[1].type,'control');
});
