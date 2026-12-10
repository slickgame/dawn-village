import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chartedBlocksAt, chartedCoverObject, chartedMovePlan, chartedPosition, chartedTileLabel } from '../src/chartedBattlefield.js';
import { getActionPreview, getAvailableActions, getCurrentActor, playerAct, playerMoveOnChart, restartCombat } from '../src/combat.js';
import { upgradeCombatRules } from '../src/combatRulesMigration.js';
import { rngFromSeed } from '../src/generator.js';
import { makeReedBridgeCoverPractice, makeReedIsletPractice, makeReedRouteTacticsPractice, stageReedRouteTactics } from './reed-practice-test-utils.mjs';
import { TECHNIQUE_LIBRARY } from '../src/techniques.js';

const rin = 'player-jonin';
const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const actor = (battle, id) => battle.combatants.find(unit => unit.id === id);
const foe = (battle, name) => battle.combatants.find(unit => unit.name === name);
const labelOf = (battle,id) => chartedTileLabel(chartedPosition(battle,id));
const d6 = point('D6');

function withSeed(seed, test) {
  const original = Math.random;
  Math.random = rngFromSeed(seed);
  try { test(); } finally { Math.random = original; }
}

test('the bridge drill uses consecutive native actions and leaves terrain unchanged', () => {
  const { battle, opener, openingMove } = makeReedRouteTacticsPractice({ setup:'bridge' });
  const enforcer = foe(battle,'Toll Enforcer');
  const original = makeReedBridgeCoverPractice().battle;
  assert.deepEqual(battle.chartedBattlefield.tiles,original.chartedBattlefield.tiles);
  assert.deepEqual(opener.actions,actor(original,opener.id).actions);
  assert.equal(getCurrentActor(battle).id,opener.id);
  assert.equal(labelOf(battle,opener.id),'C7');
  assert.equal(labelOf(battle,enforcer.id),'C6');
  assert.equal(labelOf(battle,rin),'C5');
  withSeed('reed-bridge-combo-b',() => {
    const old = getActionPreview(battle,rin,'straight-punch',enforcer.id,{forecast:true});
    const opened = playerAct(battle,openingMove,enforcer.id);
    assert.equal(getCurrentActor(opened).id,rin);
    const ready = actor(opened,enforcer.id);
    if(openingMove==='guard-break') assert.equal(ready.guarding,false);
    else assert.ok(ready.conditions['off-balance']);
    const follow = getActionPreview(opened,rin,'straight-punch',enforcer.id,{forecast:true});
    assert.ok(follow.minDamage>old.minDamage);
    const punched = playerAct(opened,'straight-punch',enforcer.id);
    assert.ok(actor(punched,enforcer.id).hp<ready.hp);
    assert.ok(!actor(punched,enforcer.id).conditions?.['off-balance']);
  });
});

test('a stock Sweeping Kick loadout selects the trip and the next physical hit consumes it', () => {
  const original = restartCombat(makeReedIsletPractice());
  const member = original.combatants.find(unit => unit.side==='ally' && unit.kind==='genin');
  // Exercise the native loadout variant even when the local seed instead
  // fields the Guard Break genin. This does not change any practice roster.
  const native = {...original,combatants:original.combatants.map(unit => unit.id===member.id
    ? {...unit,actions:[...unit.actions,TECHNIQUE_LIBRARY['Sweeping Kick']]} : unit)};
  const {battle,opener,openingMove}=stageReedRouteTactics(native,{setup:'bridge'});
  const target=foe(battle,'Toll Enforcer').id;
  assert.equal(openingMove,'sweeping-kick');
  const inMenu = getAvailableActions(opener,battle).find(action => action.id===openingMove);
  assert.equal(inMenu.menu,'Fight');
  assert.equal(inMenu.tab,'Taijutsu');
  let tripped;
  for(let i=0;i<20 && !tripped;i++) withSeed('reed-trip-'+i,() => {
    const state=playerAct(battle,openingMove,target);
    if(actor(state,target).conditions?.['off-balance']) tripped=state;
  });
  assert.ok(tripped);
  assert.equal(getCurrentActor(tripped).id,rin);
  assert.equal(actor(tripped,target).conditions['off-balance'].source,'physical');
  const initial=getActionPreview(battle,rin,'straight-punch',target);
  assert.ok(getActionPreview(tripped,rin,'straight-punch',target).minDamage>initial.minDamage);
  withSeed('reed-native-follow-up',() => {
    const after=playerAct(tripped,'straight-punch',target);
    assert.ok(actor(after,target).hp<actor(tripped,target).hp);
    assert.equal(actor(after,target).conditions?.['off-balance'],undefined);
    assert.ok(after.log.some(line=>line.startsWith(opener.name+' uses Sweeping Kick')));
  });
});

test('saved Sweeping Kick commands recover their menu placement without changing combat data', () => {
  const original = restartCombat(makeReedIsletPractice());
  const { menu, tab, ...previous } = TECHNIQUE_LIBRARY['Sweeping Kick'];
  const [first, ...other] = original.combatants;
  const old = {...original,combatants:[{...first,actions:[...first.actions,previous]},...other]};
  const restored = upgradeCombatRules(old).combatants[0].actions.find(action => action.id===previous.id);
  assert.deepEqual(JSON.parse(JSON.stringify(restored)),{...previous,menu,tab});
});

test('crossing to H6 earns an Ember Shot on dry G3 without striking either mantlet', () => {
  const {battle}=makeReedRouteTacticsPractice({setup:'flank',sample:'steady'});
  const lookout=foe(battle,'Reed Lookout');
  assert.equal(labelOf(battle,lookout.id),'G3');
  assert.equal(labelOf(battle,rin),'H8');
  assert.ok(!getActionPreview(battle,rin,'ember-shot',lookout.id));
  assert.equal(chartedMovePlan(battle,rin,point('G7')).legal,false);
  withSeed('reed-flank-jutsu',() => {
    const moved=playerMoveOnChart(battle,point('H6'));
    assert.deepEqual(moved.path.map(chartedTileLabel),['H7','H6']);
    assert.equal(moved.shallowsCheck.passed,true);
    assert.ok(getActionPreview(moved.state,rin,'ember-shot',lookout.id).minDamage>0);
    const fired=playerAct(moved.state,'ember-shot',lookout.id);
    assert.ok(actor(fired,lookout.id).hp<lookout.hp);
    assert.ok(fired.log.some(line=>line.includes('uses Ember Shot on Reed Lookout for')));
    assert.equal(chartedCoverObject(fired,d6).hp,50);
    assert.equal(chartedCoverObject(fired,point('B5')).hp,50);
  });
});

test('a flank fall postpones the same action at H7 without earning the G3 line', () => {
  const {battle}=makeReedRouteTacticsPractice({setup:'flank',sample:'fall'});
  const lookout=foe(battle,'Reed Lookout');
  withSeed('reed-flank-water',() => {
    const fell=playerMoveOnChart(battle,point('H6'));
    assert.equal(labelOf(fell.state,rin),'H7');
    assert.equal(fell.shallowsCheck.passed,false);
    assert.equal(fell.shallowsCheck.delay,10);
    assert.equal(actor(fell.state,rin).hp,actor(battle,rin).hp);
    assert.ok(!getActionPreview(fell.state,rin,'ember-shot',lookout.id));
    const ally=getCurrentActor(fell.state);
    assert.notEqual(ally.id,rin);
    const next=playerAct(fell.state,'guard',ally.id);
    assert.equal(getCurrentActor(next).id,rin);
    assert.equal(next.gauge.turns?.[rin] || 0,0);
    assert.equal(playerAct(next,'guard',rin).gauge.turns[rin],1);
    assert.ok(chartedBlocksAt(next,point('G7')));
  });
});
