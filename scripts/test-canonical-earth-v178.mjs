import assert from 'node:assert/strict';
import test from 'node:test';
import { CANONICAL_EARTH, endStoneArmor, stoneArmorProfile } from '../src/canonicalEarth.js';
import { TERRAIN_CATALOGUE } from '../src/elementalTerrain.js';
import { applyCondition, defenseReduction, directHitConditions, meterSpeed } from '../src/combatConditions.js';
import { formationMovementBlocked, shiftFormationActor } from '../src/formation.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { getActionPreview, playerAct } from '../src/combat.js';
import { wallFor, WALL_CATALOGUE } from '../src/bandWalls.js';
import { techniqueById } from '../src/techniques.js';

const byId = id => CANONICAL_EARTH.find(action => action.id === id);
const stats = { Chakra: 75, Control: 75, Resolve: 75, Strength: 65, Vitality: 75, Agility: 75, Perception: 75 };
const unit = (id, side, formationBand, actions = [], changes = {}) => ({
  id, name: id, side, formationBand, actions, kind: side === 'ally' ? 'genin' : 'enemy',
  stats, disciplines: { Ninjutsu: 75, Taijutsu: 60 }, hp: 100, maxHp: 100, chakra: 100, maxChakra: 100,
  cooldowns: {}, conditions: {}, equipment: [], supplies: {}, conditionTurn: 0, ...changes,
});
const guard = techniqueById('guard');
const actorAt = (state, id) => state.combatants.find(member => member.id === id);
const withRoll = (roll, action) => {
  const original = Math.random;
  Math.random = () => roll;
  try { return action(); }
  finally { Math.random = original; }
};
function setup(id, options = {}) {
  const caster = unit('ninja', 'ally', 'Front', [byId(id)], options.actor);
  const friend = unit('friend', 'ally', 'Mid', [guard], options.friend);
  const target = unit('target', 'enemy', 'Front', [guard], options.target);
  const other = unit('other', 'enemy', 'Front', [guard], options.other);
  const order = ['ninja', 'friend', 'target', 'other'];
  return {
    combatants: [caster, friend, target, other], round: 1, order, turnIndex: 0, winner: null, log: [],
    environment: options.environment,
    gauge: { clock: 0, readyAt: { ninja: 0, friend: .1, target: 30, other: 40 }, turns: {} },
  };
}

test('Earth creator rows retain distinct identities, working costs, and the locked Anchored Ground chain', () => {
  assert.deepEqual(CANONICAL_EARTH.map(action=>[action.id,action.sourceId,action.rank,action.cost,action.cooldown]),[
    ['stone-rampart','NIN-301','C',14,2], ['ground-snare','NIN-302','C',10,1],
    ['stone-shot','NIN-310','D',6,0], ['mud-bind','NIN-312','C',10,1],
    ['stone-armor','NIN-313','C',10,2], ['anchored-ground','NIN-315','C',10,3],
  ]);
  assert.deepEqual(byId('anchored-ground').requiresAny, ['earth-wall','mud-bind']);
  assert.deepEqual(TERRAIN_CATALOGUE.find(action=>action.id==='ground-shift').requiresAny, ['earth-wall','mud-bind']);
  assert.equal(WALL_CATALOGUE.find(action=>action.id==='earth-wall').wallIntegrity, 40);
  assert.equal(byId('ground-snare').requires, 'stone-rampart');
  assert.equal(byId('ground-snare').minimumCreatorPerception, 70);
  assert.equal(techniqueById('stone-spear').label, 'Stone Spear');
  assert.equal(techniqueById('earthen-guard').label, 'Earthen Guard');
  assert.equal(techniqueById('anchored-step').label, 'Anchored Step');
});

test('Stone Shot has the standard ranged outcome and respects terrain and resource validation', () => {
  const blocked = setup('stone-shot', {environment: { groundAvailable: false }});
  assert.equal(getActionPreview(blocked,'ninja','stone-shot','target'), null);
  for (const invoke of [state=>playerAct(state,'stone-shot','target'),state=>resolveSingleAction(state,'ninja','stone-shot','target')]) {
    const invalid=invoke(blocked);
    assert.equal(actorAt(invalid,'ninja').chakra,100);
    assert.equal(actorAt(invalid,'target').hp,100);
    const open=setup('stone-shot',{environment:{groundAvailable:false, stoneAvailable:true},target:{airborne:true}});
    const result=withRoll(.28,()=>invoke(open));
    assert.equal(actorAt(result,'ninja').chakra,94);
    assert.ok(actorAt(result,'target').hp<100);
    assert.equal(actorAt(open,'target').hp,100);
  }
});

test('Stone Rampart protects one short-range band, and its ranged interception persists in serialized state', () => {
  const current=setup('stone-rampart',{actor:{wallBandChoice:'Mid'}});
  assert.match(getActionPreview(current,'ninja','stone-rampart')?.supportLabel,/shared integrity · Mid/);
  const result=withRoll(.28,()=>playerAct(current,'stone-rampart'));
  const wall=JSON.parse(JSON.stringify(result.bandWalls))['ally:Mid'];
  assert.equal(wall.profile,'stone-rampart');
  assert.equal(wall.integrity,39);
  assert.equal(result.bandWalls['ally:Front'],undefined);
  assert.ok(wallFor(result.bandWalls,actorAt(result,'friend'),byId('stone-shot')));
  assert.equal(wallFor(result.bandWalls,actorAt(result,'friend'),{basePower:10,tags:['Contact']}),null);
  assert.equal(wallFor(result.bandWalls,actorAt(result,'friend'),{basePower:10,tags:['Ranged'],area:true}),null);
  assert.equal(actorAt(result,'ninja').chakra,86);
  const attacker=actorAt(result,'target');
  const withAttack={...result,combatants:result.combatants.map(member=>member.id===attacker.id?{...member,actions:[byId('stone-shot')]}:member)};
  const blocked=withRoll(.28,()=>resolveSingleAction(withAttack,attacker.id,'stone-shot','friend'));
  const bare=withRoll(.28,()=>resolveSingleAction({...withAttack,bandWalls:{}},attacker.id,'stone-shot','friend'));
  assert.ok(actorAt(blocked,'friend').hp>actorAt(bare,'friend').hp);
  assert.ok(blocked.bandWalls['ally:Mid'].integrity<wall.integrity);
});

test('Ground Snare changes only movement and removes neither life nor a future action', () => {
  const current=setup('ground-snare');
  const shown=getActionPreview(current,'ninja','ground-snare','target');
  assert.ok(shown.hitChance>0);
  const result=withRoll(.28,()=>playerAct(current,'ground-snare','target'));
  const target=actorAt(result,'target');
  assert.equal(target.hp,100);
  assert.equal(target.conditions.bind.remaining,1);
  assert.ok(formationMovementBlocked(target));
  assert.equal(formationMovementBlocked(target,{forced:true}),false);
  assert.equal(actorAt(result,'ninja').chakra,90);
  const invalid=setup('ground-snare',{target:{airborne:true}});
  for(const result of [playerAct(invalid,'ground-snare','target'),resolveSingleAction(invalid,'ninja','ground-snare','target')]){
    assert.equal(actorAt(result,'ninja').chakra,100);
    assert.equal(actorAt(result,'other').conditions.bind,undefined);
  }
});

test('Mud Bind contests committed grounded targets once and uses Slow or Slow plus Root by margin', () => {
  const options={actor:{bandTargetSelections:{'mud-bind':['target','other']}}};
  const slow=withRoll(.68,()=>playerAct(setup('mud-bind',options),'mud-bind','target'));
  const rooted=withRoll(.28,()=>playerAct(setup('mud-bind',options),'mud-bind','target'));
  for(const id of ['target','other']){
    assert.equal(actorAt(slow,id).conditions.slow.power,.2);
    assert.equal(actorAt(slow,id).conditions.bind,undefined);
    assert.equal(actorAt(rooted,id).conditions.bind.remaining,1);
    assert.equal(actorAt(rooted,id).hp,100);
  }
  assert.equal(actorAt(rooted,'friend').conditions.slow,undefined);
  assert.equal(actorAt(rooted,'ninja').chakra,90);
  const rigid=setup('mud-bind',{...options,environment:{groundAvailable:true,mudAvailable:false}});
  const noCast=playerAct(rigid,'mud-bind','target');
  assert.equal(actorAt(noCast,'ninja').chakra,100);
  assert.equal(actorAt(noCast,'target').conditions.slow,undefined);
  const wet=setup('mud-bind',{target:{conditions:{wet:{remaining:2}}}});
  assert.equal(getActionPreview(wet,'ninja','mud-bind','target').hitChance,
    getActionPreview(setup('mud-bind'),'ninja','mud-bind','target').hitChance+8);
});

test('Stone Armor weighs down the caster, protects physical hits, and chips at the actual landed damage', () => {
  const current=setup('stone-armor');
  const original=actorAt(current,'ninja');
  const result=withRoll(.28,()=>playerAct(current,'stone-armor'));
  const covered=actorAt(result,'ninja');
  const shell=covered.conditions['stone-armor'];
  assert.equal(shell.power,stoneArmorProfile(original).power);
  assert.equal(shell.remaining,2);
  assert.ok(meterSpeed(covered)<meterSpeed(original));
  assert.equal(shiftFormationActor(result,'ninja','Mid').recoveryAdded,15);
  const sword={formula:'weapon',basePower:15},piercing={...sword,tags:['Piercing']};
  assert.equal(defenseReduction(covered,sword),shell.power);
  assert.equal(defenseReduction(covered,piercing),shell.power*.5);
  assert.equal(defenseReduction(covered,byId('stone-shot')),0);
  assert.equal(directHitConditions(covered,sword,4).conditions['stone-armor'].integrity,shell.integrity-4);
  assert.equal(directHitConditions(covered,{...byId('stone-shot'),element:'Lightning'},4).conditions['stone-armor'].integrity,shell.integrity-8);
  assert.equal(directHitConditions(covered,sword,shell.integrity).conditions['stone-armor'],undefined);
  assert.equal(endStoneArmor(result,'ninja'),result);
  const waiting={...result, order:['ninja','friend','target','other'], turnIndex:0};
  assert.equal(actorAt(endStoneArmor(waiting,'ninja'),'ninja').conditions['stone-armor'],undefined);
});

test('Anchored Ground blocks one hostile shift after save without blocking a voluntary shift', () => {
  const source=setup('anchored-ground',{actor:{earthAnchorBandChoice:'Mid'}});
  const result=withRoll(.28,()=>playerAct(source,'anchored-ground'));
  const friend=actorAt(result,'friend');
  assert.equal(friend.conditions['sealing-anchor'].source,'earth');
  assert.equal(friend.conditions['sealing-anchor'].remaining,2);
  assert.equal(actorAt(result,'ninja').conditions['sealing-anchor'],undefined);
  assert.ok(shiftFormationActor(result,'friend','Front').ok);
  const saved=JSON.parse(JSON.stringify(result));
  const caster=actorAt(saved,'target');
  caster.actions=[{...TERRAIN_CATALOGUE.find(action=>action.id==='ground-shift'),committedTerrain:{side:'ally',band:'Mid',direction:'Back'}}];
  const clash=withRoll(.28,()=>resolveSingleAction(saved,caster.id,'ground-shift'));
  const target=actorAt(clash,'friend');
  assert.equal(target.formationBand,'Mid');
  assert.equal(target.conditions['sealing-anchor'],undefined);
  assert.ok(clash.log.some(line=>line.includes('Anchored Ground prevents the forced move')));
  const second=withRoll(.28,()=>resolveSingleAction({...clash,combatants:clash.combatants.map(actor=>actor.id===caster.id?{...actor,cooldowns:{}}:actor)},caster.id,'ground-shift'));
  assert.equal(actorAt(second,'friend').formationBand,'Back');
  assert.ok(friend.conditions['sealing-anchor']?.remaining);
});

test('Repelling Gust rolls forced-movement resistance before spending Anchored Ground', () => {
  const state=setup('anchored-ground',{
    actor:{actions:[techniqueById('repelling-gust')],equipment:['War Fan'],affinity:'Wind',jonin:{priorityWeapons:['War Fan']}},
    target:{summonPassives:['ironcoil-mass']},
  });
  const target=actorAt(state,'target');
  Object.assign(target,applyCondition(target,'sealing-anchor','earth',{turns:2,sourceAction:'anchored-ground'}));
  const resisted=withRoll(0,()=>resolveSingleAction(state,'ninja','repelling-gust','target'));
  assert.ok(actorAt(resisted,'target').hp<100);
  assert.equal(actorAt(resisted,'target').formationBand,'Front');
  assert.ok(actorAt(resisted,'target').conditions['sealing-anchor']);
  const wouldMove=withRoll(.28,()=>resolveSingleAction(state,'ninja','repelling-gust','target'));
  assert.equal(actorAt(wouldMove,'target').formationBand,'Front');
  assert.equal(actorAt(wouldMove,'target').conditions['sealing-anchor'],undefined);
});
