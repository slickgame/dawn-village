import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as combat from '../src/combat.js';
import * as timeline from '../src/combatTimeline.js';
import { C_RANK_CONTROL_RULES } from '../src/summonControl.js';
import { cCommand, upgradeCState } from '../src/summonCCommands.js';
import { controlEffectiveValue, physicalControlContest, PHYSICAL_CONTROL_PROFILE } from '../src/summonPhysicalControl.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { beginSummonEncounter, createSummonMissionState, summonActorId, summonActorFromState,
  dismissSummonFromBattle, callSummonIntoBattle } from '../src/summoning.js';
import { orderGauge, meterSpeed, applyCondition } from '../src/combatConditions.js';
import { saveCombatCheckpoint, loadCombatCheckpoint } from '../src/combatCheckpoint.js';
const unit = (s, id) => s.combatants.find(a => a.id === id);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
const moves = [['SUM-002', 'gamae-tongue-pull', 2], ['SUM-002', 'gamae-tongue-snare', 4], ['SUM-008', 'seki-constricting-coil', 3]];
function withRoll(value, fn) { const old = Math.random; Math.random = () => value; try { return fn(); } finally { Math.random = old; } }
function fixture(id = 'SUM-002', side = 'ally') {
  const seed = 'physical-control-v83-' + id;
  const run = ensureIntegratedRun({ seed, day: 1, jonin: { name: 'Sensei', primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Summoning', affinity: 'Wind', knownTechniques: ['Guard'], summoning: { knownSummonIds: [id] } }, squad: generateSquad(seed) });
  let state = combat.createCombat(run);
  state = { ...state, summonState: beginSummonEncounter(createSummonMissionState([id]), [id]) };
  let readyAt = Object.fromEntries(state.combatants.map((a, i) => [a.id, a.id === 'player-jonin' ? 0 : 1000 + i]));
  state = orderGauge({ ...state, gauge: { ...state.gauge, clock: 0, readyAt } });
  state = timeline.playerCallSummon(state, id);
  const actorId = summonActorId(id), targetId = state.combatants.find(a => a.side === 'enemy').id;
  if (side === 'enemy') state.combatants = state.combatants.map(a => ({ ...a, side: a.side === 'ally' ? 'enemy' : 'ally' }));
  unit(state, targetId).stats = { ...unit(state, targetId).stats, Strength: 24, Agility: 24 };
  unit(state, targetId).formationBand = 'Front';
  readyAt = Object.fromEntries(state.combatants.map((a, i) => [a.id, a.id === actorId ? 0 : side === 'enemy' && a.id === targetId ? 0.25 : 1000 + i]));
  state = orderGauge({ ...state, gauge: { ...state.gauge, clock: 0, readyAt } });
  return { state, actorId, targetId, run };
}
const pview = (f, id) => combat.getActionPreview(f.state, f.actorId, id, f.targetId);
const use = (f, id, roll = 0) => withRoll(roll, () => combat.playerAct(f.state, id, f.targetId));
function oneTurn(f, out, cost) {
  const a = unit(f.state, f.actorId), b = unit(out, f.actorId);
  assert.equal(b.chakra, a.chakra - cost);
  assert.equal(b.conditionTurn, Number(a.conditionTurn || 0) + 1);
  assert.equal(out.gauge.turns[a.id], Number(f.state.gauge.turns?.[a.id] || 0) + 1);
}

test('the approved profile preserves effective-stat soft caps and rejects missing values', () => {
  for (const [raw, expected] of [[-4,0],[0,0],[60,60],[80,70],[100,75],[400,75]]) near(controlEffectiveValue(raw), expected);
  for (const bad of [NaN, Infinity, undefined, '24']) assert.throws(() => controlEffectiveValue(bad), RangeError);
});
for (const [raw, size, expected] of [
  [24,'Medium',[78.55,73.55,84.4]], [39,'Medium',[74.8,69.8,80.65]], [60,'Medium',[69.55,64.55,75.4]],
  [39,'Large',[64.8,59.8,70.65]], [68,'Giant',[48.55,43.55,54.4]]
]) test(`public previews reproduce approved raw${raw}/${size} examples`, () => {
  moves.forEach(([sum,id], index) => {
    const f = fixture(sum), t = unit(f.state, f.targetId); t.stats.Strength = raw; t.stats.Agility = raw; t.size = size;
    const before = JSON.stringify(f.state), p = pview(f,id);
    assert.ok(p); near(p.applicationChance, expected[index]); assert.equal(p.minDamage,0); assert.equal(p.maxDamage,0);
    assert.equal(p.profileId, PHYSICAL_CONTROL_PROFILE); assert.equal(JSON.stringify(f.state), before);
  });
});
for (const [sum, id, cost] of moves) test(`normal public command ${id} applies with one payment and one turn`, () => {
  const f = fixture(sum), t = unit(f.state,f.targetId);
  if (id.endsWith('pull')) t.formationBand = 'Back';
  const p = pview(f,id), out = use(f,id);
  assert.ok(p); oneTurn(f,out,cost); near(out.lastSummonControl.applicationChance,p.applicationChance);
  assert.equal(out.lastSummonControl.profileId, PHYSICAL_CONTROL_PROFILE); assert.equal(unit(out,t.id).hp,t.hp);
  if (id.endsWith('pull')) assert.equal(unit(out,t.id).formationBand,'Mid');
  else { assert.equal(unit(out,t.id).conditions.bind.remaining,1); near(unit(out,t.id).conditions.bind.strength,id.startsWith('seki')?41.2:37); }
});
for (const [sum,id,cost] of moves) test(`resisted normal ${id} still pays once without a target effect`, () => {
  const f=fixture(sum), t=unit(f.state,f.targetId), out=use(f,id,.99999);
  oneTurn(f,out,cost); assert.equal(out.lastSummonControl.applicationSucceeded,false);
  assert.equal(unit(out,t.id).conditions?.bind,undefined); assert.equal(unit(out,t.id).hp,t.hp);
  assert.equal(out.gauge.readyAt[t.id], f.state.gauge.readyAt[t.id]);
});
test('Poison changes Coil chance once, never strength or duration', () => {
  const f=fixture('SUM-008'), first=pview(f,'seki-constricting-coil');
  unit(f.state,f.targetId).conditions={poison:{remaining:3,tickDamage:3}};
  const second=pview(f,'seki-constricting-coil'); near(second.applicationChance-first.applicationChance,10);
  near(second.bindStrength,first.bindStrength); const out=use(f,'seki-constricting-coil');
  assert.equal(unit(out,f.targetId).conditions.bind.remaining,1); near(unit(out,f.targetId).conditions.bind.strength,41.2);
});
test('Mitsu Adhesive resistance is a score bonus for Pull only', () => {
  const f=fixture(), t=unit(f.state,f.targetId); t.size='Small'; t.stats.Strength=12; t.stats.Agility=14; t.forcedMovementResistance=15;
  near(pview(f,'gamae-tongue-pull').applicationChance,87.6); near(pview(f,'gamae-tongue-snare').applicationChance,86.35);
  t.forcedMovementResistance=0; near(pview(f,'gamae-tongue-pull').applicationChance,91.35);
});
test('stronger existing Bind is disclosed and preserved rather than overwritten', () => {
  const f=fixture(), t=unit(f.state,f.targetId); t.conditions={bind:{remaining:2,strength:55,source:'physical',revision:3}};
  const p=pview(f,'gamae-tongue-snare'); assert.equal(p.retainsStrongerBind,true); assert.match(p.supportLabel,/stronger/);
  const out=use(f,'gamae-tongue-snare'); assert.deepEqual(unit(out,t.id).conditions.bind,t.conditions.bind);
});
test('ordinary Pull preview distinguishes forced shift from Delay fallback', () => {
  const f=fixture(), t=unit(f.state,f.targetId); assert.match(pview(f,'gamae-tongue-pull').supportLabel,/Delay 10/);
  const out=use(f,'gamae-tongue-pull'); near(out.gauge.readyAt[t.id]-f.state.gauge.readyAt[t.id],10/meterSpeed(t));
  t.formationBand='Mid'; assert.match(pview(f,'gamae-tongue-pull').supportLabel,/Mid → Front/);
  t.conditions={anchored:{remaining:2}}; assert.match(pview(f,'gamae-tongue-pull').supportLabel,/Delay 10/);
  const anchored=use(f,'gamae-tongue-pull'); assert.equal(anchored.lastSummonControl.anchorConsumed,true);
});
test('normal Snare reports Clone delivery separately and respects the decoy', () => {
  const f=fixture(),t=unit(f.state,f.targetId); t.cloneDecoy={expiresAt:99};
  const p=pview(f,'gamae-tongue-snare'); near(p.applicationChance,73.55); near(p.hitChance,36.775);
  assert.equal(p.deliveryChance,50); const out=use(f,'gamae-tongue-snare');
  oneTurn(f,out,4); assert.equal(out.lastSummonControl.cloneDiverted,true); assert.equal(unit(out,t.id).conditions?.bind,undefined);
});
test('normal disguise penalty enters the one control contest exactly once', () => {
  const f=fixture(),t=unit(f.state,f.targetId); t.disguise={mode:'enemy',observerId:f.actorId,fooled:true,expiresAt:99};
  near(pview(f,'gamae-tongue-snare').applicationChance,58.55);
});
test('normal Protect uses the actual recipient resistance and Poison', () => {
  const f=fixture('SUM-008'),t=unit(f.state,f.targetId), guardian=f.state.combatants.find(a=>a.side===t.side&&a.id!==t.id);
  t.conditions={protect:{remaining:1,protectorId:guardian.id,interceptsControl:true,contactOnly:true}};
  guardian.stats={...guardian.stats,Strength:60,Agility:60}; guardian.conditions={poison:{remaining:3,tickDamage:3}};
  const p=pview(f,'seki-constricting-coil'); assert.equal(p.resolvedTargetId,guardian.id); near(p.applicationChance,85.4);
  const out=use(f,'seki-constricting-coil'); assert.equal(out.lastSummonControl.resolvedTargetId,guardian.id);
  assert.equal(unit(out,t.id).conditions.protect,undefined); assert.equal(unit(out,t.id).conditions.bind,undefined);
  assert.equal(unit(out,guardian.id).conditions.bind.remaining,1); oneTurn(f,out,3);
});
test('damage-only Protect is not spent by direct control', () => {
  const f=fixture(),t=unit(f.state,f.targetId); t.conditions={protect:{remaining:1,damageOnly:true}};
  const out=use(f,'gamae-tongue-snare'); assert.deepEqual(unit(out,t.id).conditions.protect,t.conditions.protect);
  assert.equal(unit(out,t.id).conditions.bind.remaining,1);
});
for (const [label, barrier, blocked] of [['physical wall',{integrity:18,blocksPhysicalControl:true},true],['damage-only shield',{integrity:18,damageOnly:true},false]]) test(`normal ${label} follows explicit control eligibility without losing integrity`, () => {
  const f=fixture(),t=unit(f.state,f.targetId); t.barrier=barrier;
  const p=pview(f,'gamae-tongue-snare'); assert.equal(p.deliveryBlocked,blocked);
  const out=use(f,'gamae-tongue-snare'); oneTurn(f,out,4); assert.deepEqual(unit(out,t.id).barrier,barrier);
  assert.equal(!!unit(out,t.id).conditions?.bind,!blocked);
});
for (const defense of ['protect','barrier']) test(`unclassified ${defense} rejects before the normal action is committed`, () => {
  const f=fixture(),t=unit(f.state,f.targetId); t.conditions={[defense]:{remaining:1}};
  assert.equal(pview(f,'gamae-tongue-snare'),null);
  assert.strictEqual(timeline.playerAct(f.state,'gamae-tongue-snare',t.id),f.state);
});
test('Bind immunity bypasses the chance floor while movement immunity retains Pull fallback', () => {
  const f=fixture(),t=unit(f.state,f.targetId); t.bindImmune=true;
  near(pview(f,'gamae-tongue-snare').applicationChance,0); assert.equal(use(f,'gamae-tongue-snare').lastSummonControl.applicationSucceeded,false);
  t.formationBand='Mid'; t.forcedMovementImmune=true;
  assert.equal(use(f,'gamae-tongue-pull').lastSummonControl.delayPoints,10);
});
for (const [sum,id,cost] of moves) test(`ordinary enemy timeline executes ${id} using the same approved profile`, () => {
  const f=fixture(sum,'enemy'),a=unit(f.state,f.actorId); a.actions=[structuredClone(cCommand(a,id))];
  const p=pview(f,id),out=withRoll(0,()=>combat.advanceEnemies(f.state));
  oneTurn(f,out,cost); assert.equal(out.lastSummonControl.actionId,id); near(out.lastSummonControl.applicationChance,p.applicationChance);
  assert.equal(out.lastSummonControl.profileId,PHYSICAL_CONTROL_PROFILE);
});
test('enemy-side control preserves the real allied interceptor instead of neutralizing it', () => {
  const f=fixture('SUM-008','enemy'),a=unit(f.state,f.actorId),t=unit(f.state,f.targetId);
  a.actions=[structuredClone(cCommand(a,'seki-constricting-coil'))]; t.hp=1;
  const g=f.state.combatants.find(x=>x.side==='ally'&&x.id!==t.id); g.conditions={poison:{remaining:3}};
  t.conditions={protect:{remaining:1,protectorId:g.id,interceptsControl:true}};
  const out=withRoll(0,()=>combat.advanceEnemies(f.state));
  assert.equal(out.lastSummonControl.intendedTargetId,t.id); assert.equal(out.lastSummonControl.resolvedTargetId,g.id);
  assert.equal(unit(out,g.id).side,'ally'); assert.equal(unit(out,g.id).conditions.bind.remaining,1);
  assert.equal(unit(out,t.id).conditions.bind,undefined); oneTurn(f,out,3);
});
test('old staged kits upgrade metadata without changing resources, casts, cooldowns or flags', () => {
  const f=fixture(),a=unit(f.state,f.actorId); a.summonKitVersion='v80-staged'; a.chakra=9; a.hp=23;
  a.cooldowns={retained:4}; a.casting={actionId:'retained-cast',remainingSteps:2}; a.summonPerTurnFlags={retained:true};
  const snapshot=JSON.parse(JSON.stringify(f.state)),upgraded=upgradeCState(snapshot),b=unit(upgraded,a.id);
  assert.equal(b.summonKitVersion,'v83-physical-control'); assert.equal(b.hp,23); assert.equal(b.chakra,9);
  for(const key of ['casting','cooldowns','summonPerTurnFlags'])assert.deepEqual(b[key],a[key]);
  assert.deepEqual(upgraded.gauge,f.state.gauge); assert.equal(b.actions.filter(x=>x.id==='gamae-tongue-snare').length,1);
});
for (const [sum,id] of moves) test(`actual checkpoint preserves the normal ${id} result`, () => {
  const f=fixture(sum),out=use(f,id),map=new Map(),old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}});
  try { assert.equal(saveCombatCheckpoint(f.run,{battle:out}),true); const restored=loadCombatCheckpoint(f.run).battle;
    assert.deepEqual(restored,JSON.parse(JSON.stringify(out))); assert.equal(restored.lastSummonControl.profileId,PHYSICAL_CONTROL_PROFILE);
  } finally {if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage;}
});
test('paid normal control survives dismiss and full-cost recall with shared cooldown intact', () => {
  const f=fixture(),out=use(f,'gamae-tongue-pull'),a=unit(out,f.actorId),owner=unit(out,'player-jonin');
  const dismissed=dismissSummonFromBattle(out,{ownerTurnToken:'v83:first'}); assert.equal(dismissed.ok,true);
  const recall=callSummonIntoBattle(JSON.parse(JSON.stringify(dismissed.state)),'SUM-002',{ownerTurnToken:'v83:later'});
  assert.equal(recall.ok,true); const b=unit(recall.state,f.actorId);
  assert.equal(b.chakra,a.chakra); assert.deepEqual(b.cooldowns,a.cooldowns); assert.equal(unit(recall.state,owner.id).chakra,owner.chakra-10);
  assert.equal(combat.getAvailableActions(b,recall.state).find(x=>x.id==='gamae-rescue-tongue').disabled,true);
});
test('only the two intended timeline integration changes differ from the previous core', () => {
  let source=fs.readFileSync(new URL('../src/combatTimelineCore.js',import.meta.url),'utf8');
  source=source.replace('  // v83: retain real sides and all possible interceptors for physical controls.\n  // The outer timeline remains the only owner of turn completion.\n  if (base.isPhysicalSummonControl(actor, action.id)) {\n    const resolved = base.resolvePhysicalSummonControl(state, actor.id, action.id, targetId);\n    return resolved.ok ? resolved.state : state;\n  }\n','');
  source=source.replace("const legal=legalFormationTargets(state,actor,action,allies).filter(target =>\n      !base.isPhysicalSummonControl(actor, action.id) || base.previewPhysicalSummonControl(state, actor.id, action.id, target.id).legal);","const legal=legalFormationTargets(state,actor,action,allies);");
  source=source.replace('const result = base.resolveSingleAction(tempState, actor.id, action.id, target.id);','const result = base.advanceEnemies(tempState);');
  source=source.replace("    if (candidate.id === actor.id) return { ...candidate, actions: [{ ...action }] };\n\n", "    if (candidate.id === actor.id) return { ...candidate, actions: [{ ...action }] };\n    if (candidate.side === 'ally' && candidate.id !== target.id) return { ...candidate, side: 'neutral' };\n");
  source=source.replace("if(ended.regenerationHealing)state={...state,log:[...state.log,`${actor.name} regenerates ${ended.regenerationHealing} HP.`].slice(-18)};",'');
  const hash=text=>createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest('hex');
  assert.ok([source,source.trimEnd(),source.trimEnd()+'\n'].some(s=>hash(s)==='bac6090a7e98767e77b4c27caed17faa56887885'),'Unrelated timeline source changed.');
});

