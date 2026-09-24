import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animationBeats, appendedLogs, restingPose } from '../src/combatAnimation.js';
import { effectKind, effectDelivery, effectEndpoint, effectTiming } from '../src/combatEffectProfiles.js';
import { TECHNIQUE_LIBRARY } from '../src/techniques.js';

const actors = [
  { id: 'ally', name: 'Asha', side: 'ally', hp: 100, maxHp: 100 },
  { id: 'enemy', name: 'Roadside Scout', side: 'enemy', hp: 60, maxHp: 60 }
];
const before = { combatants: actors, log: ['Encounter begins.'] };
const after = (log, hp = 60) => ({ combatants: [actors[0], { ...actors[1], hp }], log: [...before.log, ...log] });

test('retained log tail does not replay history, including capped logs', () => {
  assert.deepEqual(appendedLogs(['a','b','c'], ['b','c','d']), ['d']);
  assert.deepEqual(appendedLogs(['a'], ['a']), []);
  assert.deepEqual(appendedLogs([], ['a']), ['a']);
});
test('damage, enemy counter, miss and cast keep their order and exact target', () => {
  const result = animationBeats(before, after([
    'Asha uses Straight Punch on Roadside Scout for 12 damage.',
    'Roadside Scout uses Kunai Throw on Asha, but the attack misses.',
    'Asha uses Wind Cutter, beginning 3 hand signs. 8 Chakra is reserved.'
  ], 48));
  assert.deepEqual(result.map(b => b.type), ['attack','miss','cast']);
  assert.deepEqual(result.map(b => b.actorId), ['ally','enemy','ally']);
  assert.equal(result[0].damage, 12);
  assert.equal(result[2].kind, 'wind');
});
test('items, guards and recovery receive feedback without a visible DOM log', () => {
  const result = animationBeats(before, after([
    'Asha uses Explosive Tag on Roadside Scout.',
    'Explosive Tag deals 8 damage to Roadside Scout.',
    'Asha uses Guard and braces for the next attack.',
    'Roadside Scout recovers 3 HP.'
  ],55));
  assert.deepEqual(result.map(b => b.type), ['attack','guard','heal']);
  assert.equal(result[0].actorId, 'ally');
});
test('unrecognized or rolled-off damage gets an HP-delta fallback', () => {
  const result = animationBeats(before, after(['Later narration.'], 25));
  assert.deepEqual(result, [{type:'hit',targetId:'enemy',damage:35,kind:'melee'}]);
});
test('KO wins over casting, guarding and victory; low HP rests exhausted', () => {
  assert.equal(restingPose({...actors[0],hp:0,casting:{},guarding:true},'ally'),'ko');
  assert.equal(restingPose({...actors[0],hp:30}),'exhausted');
  assert.equal(restingPose(actors[0],'ally'),'victory');
});
test('presentation does not mutate battle data or roll randomness', () => {
  const input = after(['Asha uses Straight Punch on Roadside Scout for 60 damage.'],0);
  const saved = JSON.stringify([before,input]);
  const random = Math.random;
  Math.random = () => { throw Error('Presentation must not roll RNG'); };
  try { animationBeats(before,input); } finally { Math.random = random; }
  assert.equal(JSON.stringify([before,input]),saved);
});

test('actual technique metadata resolves misleading names and weapon ranges', () => {
  const expected = {
    'Ember Shot': 'fire', 'Water Bullet': 'water', 'Wind Cutter': 'wind',
    'Spark Needle': 'lightning', 'Stone Spear': 'earth', 'Projected Strike': 'chakra',
    'False Sound': 'genjutsu', 'Guard Break': 'melee', 'Flowing Guard': 'water'
  };
  for (const [name, kind] of Object.entries(expected)) assert.equal(effectKind(name, TECHNIQUE_LIBRARY[name]), kind, name);
  assert.equal(effectDelivery('weapon', TECHNIQUE_LIBRARY.Crosscut), 'melee');
  assert.equal(effectDelivery('weapon', TECHNIQUE_LIBRARY['Kunai Throw']), 'projectile');
  assert.equal(effectDelivery('earth'), 'ground');
});

test('self jutsu keep their nature, and released jutsu select hand signs', () => {
  const result = animationBeats(before, after([
    'Asha uses Flowing Guard and braces for the next attack.',
    'Asha uses Cinder Veil, making the next clean hit harder to land.',
    'Asha uses Projected Strike on Roadside Scout for 8 damage.'
  ], 52));
  assert.deepEqual(result.map(b => b.kind), ['water', 'fire', 'chakra']);
  assert.deepEqual(result.map(b => b.type), ['guard', 'guard', 'attack']);
  assert.equal(result[2].actorPose, 'handSign');
  assert.equal(result[2].delivery, 'projectile');
});

test('miss endpoint avoids the target and every elemental impact follows travel', () => {
  const from = { x: 20, y: 40 }, target = { x: 320, y: 180 };
  assert.equal(effectEndpoint(from, target), target);
  const missed = effectEndpoint(from, target, true);
  assert.ok(Math.abs(Math.hypot(missed.x-target.x,missed.y-target.y)-36) < .001);
  for (const kind of ['fire','water','wind','lightning','earth','genjutsu']) {
    const timing = effectTiming({kind,type:'attack'});
    assert.equal(timing.impact, timing.windup + timing.travel);
    assert.ok(timing.recover > timing.impact && timing.total > timing.recover);
    assert.ok(timing.total <= 1100);
  }
});

test('substitution is consumed by a hit, not a miss, with damage preserved', () => {
  const start = { ...before, combatants: [{...actors[0],guarding:true},actors[1]], log: ['Asha prepares a Substitution response.'] };
  const end = { combatants: [{...actors[0],hp:82},actors[1]], log: [...start.log,
    'Roadside Scout uses Kunai Throw on Asha, but the attack misses.',
    'Roadside Scout uses Kunai Throw on Asha for 8 damage.',
    "Asha's defense absorbs part of the attack.",
    'Roadside Scout uses Kunai Throw on Asha for 10 damage.'] };
  const beats = animationBeats(start,end);
  assert.equal(beats[0].defense,undefined);
  assert.equal(beats[1].defense.label,'SUBSTITUTION');
  assert.equal(beats[1].damage,8);
  assert.equal(beats[2].defense,undefined);
  assert.equal(animationBeats({...start,log:[]}, {...end,log:end.log.slice(1)})[1].defense.label,'GUARDED');
});

test('interruption attaches to the matching hit; execution failure is a separate reaction', () => {
  const beats=animationBeats(before,after([
    'Asha uses Straight Punch on Roadside Scout for 12 damage.',
    "Roadside Scout's Water Bullet is interrupted! 3 reserved Chakra returns; 5 Chakra is lost.",
    'Asha uses Ember Shot, but the technique breaks down during execution.'
  ],48));
  assert.equal(beats.length,2);
  assert.equal(beats[0].interrupted,'Water Bullet');
  assert.equal(beats[0].targetId,'enemy');
  assert.equal(beats[1].type,'interrupt');
  assert.equal(beats[1].failed,true);
});

test('instinct attaches to the chosen action; new protective intent stays separate from cover', () => {
  const event={id:'new',type:'protective-instinct',fromId:'ally',towardId:'enemy'};
  const end=after([
    'Asha acts on instinct instead of following the original command.',
    'Asha uses Straight Punch on Roadside Scout for 12 damage.'
  ],48);
  end.relationshipEvents=[event];
  const beats=animationBeats(before,end);
  assert.equal(beats[0].instinct,true);
  assert.equal(beats[1].type,'protective');
  assert.equal(beats[1].damage,undefined);
  assert.equal(beats[1].defense,undefined);
  assert.equal(animationBeats({...before,relationshipEvents:[event]},end).length,1);
});

test('Protect links the correct teammate and trusted cover applies its refund to that hit', () => {
  const helper={id:'helper',name:"Ren's Twin",hp:100,maxHp:100,side:'ally'};
  const start={combatants:[{...actors[0],hp:10},actors[1],helper],log:[]};
  const end={combatants:[{...actors[0],hp:4},actors[1],helper],log:[
    "Ren's Twin moves to protect Asha. Trusted Cover strengthens their coordination beyond ordinary cover.",
    'Roadside Scout uses Kunai Throw on Asha for 20 damage.',
    "Asha's defense absorbs part of the attack.",
    "TRUSTED COVER — Ren's Twin's coordination with Asha softens another 4 damage."
  ]};
  const snapshot=JSON.stringify([start,end]);
  const beats=animationBeats(start,end);
  assert.deepEqual(beats.map(b=>b.type),['protect','attack']);
  assert.equal(beats[0].actorId,'helper');
  assert.equal(beats[1].defense.protectorId,'helper');
  assert.equal(beats[1].damage,6);
  assert.equal(JSON.stringify([start,end]),snapshot);
});

test('completed defensive casts clear their channel cue, with no extra action replay', () => {
  const beats=animationBeats(before,after([
    'Asha uses Flowing Guard and braces for the next attack.',
    "Asha's Flowing Guard finishes casting."
  ]));
  assert.equal(beats.length,1);
  assert.equal(beats[0].endsCast,true);
  assert.equal(beats[0].actorPose,'guard');
});

test('element outcomes attach to the matching hit and coexist with guarding', async () => {
  const {outcomeLabels,actionReadout}=await import('../src/combatReadability.js');
  const result=animationBeats(before,after([
    'Asha uses Ember Shot on Roadside Scout for 12 damage.',
    "Roadside Scout's defense absorbs part of the attack.",
    'The Fire nature matchup amplifies the hit.',
    'Roadside Scout uses Water Bullet on Asha, but the attack misses.'
  ],48));
  assert.deepEqual(outcomeLabels(result[0]),['GUARDED','ELEMENTAL ADVANTAGE']);
  assert.deepEqual(outcomeLabels(result[1]),['MISS']);
  assert.equal(actionReadout(result[0],actors,'windup').detail,'');
  assert.match(actionReadout(result[0],actors,'impact').detail,/GUARDED.*ELEMENTAL ADVANTAGE.*12 damage/);
});

test('resistance uses exact target names and does not disclose a guessed affinity', () => {
  const result=animationBeats(before,after([
    'Asha uses Ember Shot on Roadside Scout for 10 damage.',
    "Roadside Scout's nature resists part of the Fire technique.",
    'Roadside Scout uses Water Bullet on Asha for 3 damage.'
  ],50));
  assert.equal(result[0].elementRelation,'resisted');
  assert.equal(result[1].elementRelation,undefined);
});

test('healing banners identify the item user and recipient, and fallback damage has no invented attacker', async () => {
  const {actionReadout}=await import('../src/combatReadability.js');
  const result=animationBeats(before,after([
    'Asha uses Field Dressing on Roadside Scout.',
    'Roadside Scout recovers 8 HP.'
  ],68));
  const readout=actionReadout(result[0],actors,'impact');
  assert.equal(readout.actor,'Asha'); assert.equal(readout.target,'Roadside Scout');
  assert.equal(readout.action,'Field Dressing'); assert.equal(readout.detail,'HEALED · +8 HP');
  assert.equal(result[0].kind,'heal');
  const fallback=actionReadout({type:'hit',targetId:'enemy',damage:4},actors,'impact');
  assert.equal(fallback.actor,'Roadside Scout'); assert.equal(fallback.action,'Damage');
});

test('casting readout uses actual remaining timeline steps and hides counts during resolution', async () => {
  const {castingReadout}=await import('../src/combatReadability.js');
  const caster={...actors[0],casting:{label:'Water Bullet',remainingSteps:2}};
  assert.equal(castingReadout(caster).text,'2 steps remaining');
  assert.equal(castingReadout(caster,true).text,'Forming hand signs');
  assert.equal(castingReadout({...caster,casting:{label:'Water Bullet',remainingSteps:0}}).text,'Jutsu ready');
  assert.equal(castingReadout({...caster,hp:0}),null);
  assert.equal(castingReadout({...caster,casting:null}),null);
  assert.equal(caster.casting.remainingSteps,2);
});
