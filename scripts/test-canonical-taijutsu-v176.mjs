import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as timeline from '../src/combatTimeline.js';
import * as base from '../src/combatBase.js';
import { CANONICAL_TAIJUTSU, canonicalTaijutsuAccuracyLoss, canonicalTaijutsuDisruptDefense } from '../src/canonicalTaijutsu.js';
import { applyCondition, meterSpeed, orderGauge } from '../src/combatConditions.js';
import { chooseBandTargets, commitBandTargets, remainingBandTargets } from '../src/bandTargets.js';
import { techniqueById, techniqueByLabel } from '../src/techniques.js';
import { creationTechnique } from '../src/joninCreation.js';

const move = id => CANONICAL_TAIJUTSU.find(action => action.id === id);
const combatant = (id, side, overrides = {}) => ({
  id, name: id, side, kind: side === 'ally' ? 'jonin' : 'enemy', stats: {
    Strength: 50, Agility: 50, Resolve: 50, Perception: 50, Control: 50, Vitality: 50
  }, disciplines: { Taijutsu: 50, Ninjutsu: 50, Genjutsu: 50 }, tool: 50,
  hp: 200, maxHp: 200, chakra: 100, maxChakra: 100, conditions: {}, formationBand: 'Front',
  training: {}, cooldowns: {}, actions: side === 'ally' ? [...CANONICAL_TAIJUTSU, techniqueById('sweeping-kick')] : [], ...overrides
});
function fixture(owner = {}, enemies = [combatant('target', 'enemy')]) {
  const user = combatant('owner', 'ally', owner);
  return orderGauge({ combatants: [user, ...enemies], order: [], turnIndex: 0, round: 1, winner: null,
    log: [], inventory: {}, gauge: { clock: 0, readyAt: { owner: 0, ...Object.fromEntries(enemies.map(e => [e.id, 100])) }, turns: {} }
  });
}
const at = (state,id) => state.combatants.find(candidate => candidate.id === id);
function fixed(roll, fn) {
  const random = Math.random;
  Math.random = () => roll;
  try { return fn(); } finally { Math.random = random; }
}
const act = (state, id, target = 'target', roll = .15) => fixed(roll, () => timeline.playerAct(state,id,target));
const preview = (state, id, target = 'target') => timeline.getActionPreview(state,'owner',id,target);

test('canonical Taijutsu uses workbook IDs, power, cost, accuracy, cooldowns and creation TP', () => {
  const { tabs } = JSON.parse(readFileSync(new URL('../docs/source-physical-v176.json', import.meta.url)));
  const moves = tabs['Moves selected'];
  const access = tabs['Starting Eligibility Matrix'];
  const column = (sheet, row, key) => row[sheet[0].indexOf(key)];
  assert.equal(CANONICAL_TAIJUTSU.length, 11);
  for (const action of CANONICAL_TAIJUTSU) {
    const row = moves.find(record => record[0] === action.sourceId);
    const start = access.find(record => record[0] === action.sourceId);
    assert.equal(techniqueById(action.id).sourceId, row[0]);
    assert.equal(techniqueByLabel(row[1]).id, action.id);
    assert.equal(action.basePower, Number(column(moves,row,'Power')));
    assert.equal(action.accuracyBase, Number(column(moves,row,'Accuracy')) || 100);
    assert.equal(action.cost, Number(column(moves,row,'Chakra Cost')));
    assert.equal(action.cooldown, Number(column(moves,row,'Cooldown')));
    assert.equal(creationTechnique(action.id).tp, Number(column(access,start,'TP Cost')));
  }
});

test('Whirlwind divides one budget across chosen frontmost opponents and uses blocked-push Delay', () => {
  const enemies = [combatant('target','enemy'), combatant('anchor','enemy',{ forcedMovementImmune: true }), combatant('screened','enemy',{ formationBand: 'Mid' })];
  const single = fixture({},enemies);
  const chosen = chooseBandTargets(single,'owner',move('whirlwind-kick'),['target','anchor']);
  assert.notEqual(chosen,single);
  assert.equal(chooseBandTargets(single,'owner',move('whirlwind-kick'),['target','screened']),single);
  assert.ok(preview(chosen,'whirlwind-kick').maxDamage < preview(single,'whirlwind-kick').minDamage);
  assert.match(preview(chosen,'whirlwind-kick','anchor').interactionLabel,/Delay 10/);
  const committed = commitBandTargets(chosen,at(chosen,'owner'),move('whirlwind-kick'),'target');
  assert.deepEqual(remainingBandTargets(chosen,at(chosen,'owner'),committed),['target','anchor']);
  const out = act(chosen,'whirlwind-kick');
  assert.equal(at(out,'target').formationBand,'Mid');
  assert.equal(at(out,'anchor').formationBand,'Front');
  assert.equal(at(out,'anchor').externalDelay.points,10);
  assert.equal(at(out,'screened').hp,200);
  assert.equal(at(out,'owner').actions.find(action=>action.id==='whirlwind-kick').committedTargetIds,undefined);
});

test('hook exploits guarded and evasive targets while knee reads a low setup and recovers fast', () => {
  const ordinary = fixture();
  const guarded = fixture({},[combatant('target','enemy',{ guarding: true, guardSource: 'guard' })]);
  assert.match(preview(guarded,'hook-strike').interactionLabel,/Pressure bonus/);
  const evasive = fixture({},[combatant('target','enemy',{ tacticalAdvance: { uses: 1, until: 1 } })]);
  assert.match(preview(evasive,'hook-strike').interactionLabel,/Pressure bonus/);
  assert.ok(at(act(evasive,'hook-strike'),'target').hp < at(act(ordinary,'hook-strike'),'target').hp);
  const prepared = fixture({ lastLowTaijutsu: { targetId: 'target', turn: 0 }, conditionTurn: 1 });
  assert.equal(preview(prepared,'rising-knee').hitChance,preview(ordinary,'rising-knee').hitChance+8);
  const out = act(prepared,'rising-knee');
  assert.equal(at(out,'target').externalDelay.points,5);
  assert.equal(out.gauge.readyAt.owner,90/meterSpeed(at(out,'owner')));
});

test('heel makes a miss punishable, and grounded Leg Reap trips while airborne targets resist', () => {
  const miss = act(fixture(),'spinning-heel','target',.99);
  assert.equal(at(miss,'owner').conditions['defense-down'].power,.15);
  const practiced = act(fixture({jonin:{techniqueUsage:{'Spinning Heel':12}}}),'spinning-heel','target',.99);
  assert.equal(at(practiced,'owner').conditions['defense-down'].power,.1);
  const out = act(fixture(),'leg-reap');
  assert.equal(at(out,'target').conditions['off-balance'].sourceTag,'trip');
  assert.equal(at(out,'target').externalDelay.points,5);
  const airborne = fixture({},[combatant('target','enemy',{airborne:true})]);
  assert.match(preview(airborne,'leg-reap').interactionLabel,/^0%/);
  assert.equal(at(act(airborne,'leg-reap'),'target').conditions['off-balance'],undefined);
});

test('Clinch Break is available for physical restraints, with a contested escape and legal retreat', () => {
  const physical = { bind: { source: 'physical', remaining: 2, strength: 55, casterId: 'target', revision: 1 } };
  const ready = fixture({ conditions: physical });
  const escaped = act(ready,'clinch-break','owner');
  assert.match(preview(ready,'clinch-break','owner').supportLabel,/retreat to Mid/);
  assert.equal(at(escaped,'owner').conditions.bind,undefined);
  assert.equal(at(escaped,'owner').formationBand,'Mid');
  assert.equal(escaped.gauge.readyAt.owner,100/meterSpeed(at(escaped,'owner')));
  assert.equal(at(act(ready,'clinch-break','owner',.99),'owner').conditions.bind.remaining,1);
  const illusion = fixture({ conditions: { bind: { ...physical.bind, source: 'illusion' } } });
  assert.equal(base.getAvailableActions(at(illusion,'owner'),illusion).some(action => action.id === 'clinch-break'),false);
  assert.equal(preview(illusion,'clinch-break','owner'),null);
  const blocked = { ...ready, formationBlockedBoundaries: [{ side:'ally', from:'Front', to:'Mid' }] };
  assert.equal(at(act(blocked,'clinch-break','owner'),'owner').formationBand,'Front');
});

test('Shoulder Throw resolves a trip when movement is blocked and a larger target resists more often', () => {
  const blocked = fixture({},[combatant('target','enemy',{forcedMovementImmune:true})]);
  const thrown = act(blocked,'shoulder-throw');
  assert.equal(at(thrown,'target').formationBand,'Front');
  assert.equal(at(thrown,'target').conditions['off-balance'].sourceTag,'trip');
  assert.equal(at(thrown,'target').externalDelay,undefined);
  const giant = fixture({},[combatant('target','enemy',{size:'Giant'})]);
  const chance = state=>Number.parseInt(preview(state,'shoulder-throw').interactionLabel,10);
  assert.ok(chance(giant)<chance(fixture()));
});

test('retreat is opt-in and Driving Shoulder discounts the first advance band', () => {
  const ready = fixture({ retreatAfterKick: true });
  const out = act(ready,'retreating-kick');
  assert.equal(at(out,'owner').formationBand,'Mid');
  assert.equal(at(out,'owner').retreatAfterKick,true);
  assert.equal(at(out,'owner').actions.find(action=>action.id==='retreating-kick').settings,undefined);
  assert.equal(at(out,'target').formationBand,'Front');
  assert.equal(out.gauge.readyAt.owner,90/meterSpeed(at(out,'owner')));
  assert.equal(at(act(fixture(),'retreating-kick'),'owner').formationBand,'Front');
  assert.equal(at(act(ready,'retreating-kick','target',.99),'owner').formationBand,'Front');
  const driving = fixture({ formationBand: 'Back' },[combatant('target','enemy',{ formationBand: 'Back' })]);
  assert.equal(preview(driving,'driving-shoulder').formation.recoveryAdded,10);
  const shoved = act(driving,'driving-shoulder');
  assert.equal(at(shoved,'owner').formationBand,'Front');
  assert.equal(at(shoved,'target').externalDelay.points,10);
  assert.equal(shoved.gauge.readyAt.owner,110/meterSpeed(at(shoved,'owner')));
});

test('palm contests a single chakra defense and a failed contest preserves the defense', () => {
  const action = move('chakra-driven-palm');
  const actor = combatant('owner','ally');
  const target = applyCondition(combatant('target','enemy'),'barrier','chakra',{integrity:60,turns:2});
  const logs = [];
  canonicalTaijutsuDisruptDefense({ actor,target,action,logs,random:()=>.99 });
  assert.equal(target.conditions.barrier.integrity,60);
  assert.match(logs.at(-1),/resists/);
  canonicalTaijutsuDisruptDefense({ actor,target,action,logs,random:()=>0 });
  assert.ok(target.conditions.barrier.integrity<60 && target.conditions.barrier.integrity>0);
  const shielded = fixture({},[target]);
  assert.match(preview(shielded,'chakra-driven-palm').interactionLabel,/Chakra defense/);
  const out = act(shielded,'chakra-driven-palm');
  assert.equal(at(out,'owner').chakra,90);
  assert.match(out.log.join('\n'),/disrupts target/);
});

test('Rush Combo retains more aim against a staggered target and reports one sequence total', () => {
  const moveDef = move('rush-combo');
  assert.equal(canonicalTaijutsuAccuracyLoss(moveDef,combatant('target','enemy'),2),14);
  assert.equal(canonicalTaijutsuAccuracyLoss(moveDef,combatant('target','enemy',{externalDelay:{turn:0,points:5}}),2),4);
  const out = act(fixture(),'rush-combo');
  assert.match(out.log.join('\n'),new RegExp(`Rush Combo: 3 of 3 strikes deal ${200-at(out,'target').hp} total damage`));
  assert.equal(out.log.filter(line=>line.includes('Rush Combo')).length,1);
});
