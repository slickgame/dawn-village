import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceEnemies, createCombat, getActionPreview, playerAct } from '../src/combatTimeline.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { CANONICAL_MEDICAL_SUPPORT, clinicalTreatmentPlan } from '../src/canonicalMedicalSupport.js';
import { applyCondition, damageFactor, endConditionTurn, meterSpeed } from '../src/combatConditions.js';
import { clinicalBleed, injuryPenalty, painSuppressionDamage } from '../src/medicalSupport.js';
import { medicalTurnStart } from '../src/medicalTurnStart.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { techniqueById } from '../src/techniques.js';

const [stabilize, closure, hemorrhage, pain] = CANONICAL_MEDICAL_SUPPORT;
const lookup = (state, id) => state.combatants.find(actor => actor.id === id);
const bleed = (actor, loss, metadata = {}) => Object.assign(actor,
  applyCondition(actor, 'bleed', 'physical', {turns:3,tickDamage:loss,startTick:true,...metadata}));

function fixture() {
  const state = createCombat({squad: [], jonin: {name:'Medic',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Medical Arts'}});
  const medic = state.combatants.find(actor => actor.kind === 'jonin');
  Object.assign(medic,{hp:100,maxHp:100,chakra:100,medicalProficiency:70,formationBand:'Front',
    stats:{...medic.stats,Control:80,Perception:80,Chakra:80,Resolve:80},
    actions:[...CANONICAL_MEDICAL_SUPPORT,techniqueById('pain-suppression'),techniqueById('emergency-stabilization')],
  });
  const patient = {...structuredClone(medic),id:'patient',name:'Patient',kind:'genin',hp:50,actions:[techniqueById('straight-punch')]};
  const rear = {...structuredClone(patient),id:'rear',formationBand:'Back'};
  const ko = {...structuredClone(patient),id:'ko',hp:0};
  state.combatants.push(patient,rear,ko);
  const living = state.combatants.filter(actor => actor.hp > 0);
  state.gauge = {clock:0,readyAt:Object.fromEntries(living.map((actor,index) => [actor.id, actor.id === medic.id ? 0 : index + 1])),turns:{}};
  state.order = living.map(actor => actor.id);
  state.turnIndex = 0;
  return {state,medic,patient,rear,ko};
}

function beginTurn(actor) { return medicalTurnStart(actor).actor; }
function completeTurn(actor) { return endConditionTurn(actor,actor).actor; }

test('the four canonical support entries retain exact source costs, ranks and same-band Medical Touch', () => {
  assert.deepEqual(CANONICAL_MEDICAL_SUPPORT.map(move => [move.sourceId,move.rank,move.tp,move.cost,move.cooldown]),[
    ['MED-001','D',1,5,1],['MED-011','D',1,5,1],['MED-012','C',2,8,2],['MED-014','C',2,6,3],
  ]);
  assert.ok(CANONICAL_MEDICAL_SUPPORT.every(move => move.medicalTouch && move.handSigns === 0));
  assert.equal(techniqueById('pain-suppression').label,'Pain Suppression');
  assert.equal(techniqueById('pain-suppression').cost,8);
  assert.equal(techniqueById('emergency-stabilization').effect,'medical-stabilize');
  assert.equal(closure.requires,'chakra-diagnostic');
  assert.equal(hemorrhage.requires,closure.id);
  assert.equal(pain.requires,'chakra-diagnostic');
});

test('creator requires the diagnostic chain and preserves the two different stabilization commands after reload', () => {
  const draft={...freshCreator(),name:'Wound Specialist',specialty:'Medical Arts'};
  assert.throws(()=>finalizeCreator({...draft,selectedTechniqueIds:[closure.id]}),/Chakra Diagnostic/);
  assert.throws(()=>finalizeCreator({...draft,selectedTechniqueIds:[hemorrhage.id]}),/Wound Closure/);
  const choices=['chakra-diagnostic',...CANONICAL_MEDICAL_SUPPORT.map(move=>move.id)];
  const saved=JSON.parse(JSON.stringify(finalizeCreator({...draft,selectedTechniqueIds:choices})));
  assert.equal(saved.creationPointsSpent,7);
  const medic=createCombat({jonin:saved,squad:[]}).combatants.find(actor=>actor.kind==='jonin');
  for(const id of [...choices,'emergency-stabilization'])assert.ok(medic.actions.some(move=>move.id===id),id);

  const trainee={...draft,specialty:'Sensory Arts',medicalBackground:'hospital',
    attributes:{...draft.attributes,Control:85,Strength:70},selectedTechniqueIds:[stabilize.id]};
  assert.throws(()=>finalizeCreator({...trainee,medicalBackground:null}),/Hospital First Aid/);
  assert.equal(finalizeCreator(trainee).medicalProficiency,40);
  assert.throws(()=>finalizeCreator({...trainee,attributes:{...trainee.attributes,Control:84}}),/Control 85/);
});

test('Field Stabilization pauses, preserves, and then resumes the same active Bleed after reload', () => {
  const {state,medic,patient}=fixture();
  bleed(patient,8);
  const preview=getActionPreview(state,medic.id,stabilize.id,patient.id);
  assert.match(preview.supportLabel,/8 → 0 HP per tick/);
  assert.match(preview.interactionLabel,/No HP restoration/);
  const untreated=structuredClone(patient);
  const outcome=playerAct(state,stabilize.id,patient.id);
  assert.equal(lookup(outcome,medic.id).chakra,95);
  assert.deepEqual(patient,untreated);
  let affected=JSON.parse(JSON.stringify(lookup(outcome,patient.id)));
  assert.deepEqual(affected.conditions.bleed,patient.conditions.bleed);
  const winner=beginTurn(affected);
  assert.equal(winner.hp,50);
  assert.equal(winner.conditions.bleed.remaining,3);
  assert.equal(beginTurn(winner),winner);
  affected=completeTurn(winner);
  assert.equal(beginTurn(affected).hp,50);
  affected=completeTurn(beginTurn(affected));
  const resumed=beginTurn(affected);
  assert.equal(resumed.hp,42);
  assert.equal(resumed.conditions.bleed.remaining,2);
  assert.equal(clinicalTreatmentPlan(medic,resumed,stabilize),null);
  assert.ok(clinicalTreatmentPlan(medic,resumed,hemorrhage));
});

test('Field Stabilization partially reduces severe loss for a novice, and Hemorrhage Control offers longer relief', () => {
  const {state,medic,patient}=fixture();
  bleed(patient,12);
  const novice={...medic,medicalProficiency:40};
  const partial=clinicalTreatmentPlan(novice,patient,stabilize);
  assert.equal(partial.lossAfter,7);
  assert.equal(partial.turns,1);
  const hard=clinicalTreatmentPlan(medic,patient,hemorrhage);
  assert.equal(hard.turns,3);
  assert.equal(hard.lossAfter,0);
  const treated=resolveSingleAction(state,medic.id,hemorrhage.id,patient.id);
  const p=lookup(treated,patient.id);
  assert.equal(p.conditions['bleed-treatment'].lossAfter,0);
  assert.equal(p.hp,50);
  assert.equal(clinicalTreatmentPlan(medic,p,stabilize),null);
  assert.equal(clinicalBleed(beginTurn(p)).treatedLoss,0);

  // A different wound cannot inherit the temporary suppression receipt.
  const fresh=beginTurn(bleed(structuredClone(p),15));
  assert.equal(fresh.hp,35);
  assert.equal(fresh.conditions['bleed-treatment'],undefined);
  const minor=bleed({...patient,conditions:{}},4);
  assert.equal(clinicalTreatmentPlan(medic,minor,hemorrhage),null);
});

test('Wound Closure cleanses minor Bleed and enforces the 24 HP cap across repeated casts and saves', () => {
  const {state,medic,patient}=fixture();
  bleed(patient,3);
  const preview=getActionPreview(state,medic.id,closure.id,patient.id);
  assert.equal(preview.healing,20);
  assert.match(preview.supportLabel,/close minor Bleed/);
  const first=JSON.parse(JSON.stringify(resolveSingleAction(state,medic.id,closure.id,patient.id)));
  const p=lookup(first,patient.id),m=lookup(first,medic.id);
  assert.equal(p.hp,70);
  assert.equal(p.conditions.bleed,undefined);
  assert.equal(p.woundClosureHealed,20);
  m.cooldowns={};
  const second=resolveSingleAction(first,medic.id,closure.id,patient.id);
  const capped=lookup(second,patient.id);
  assert.equal(capped.hp,74);
  assert.equal(capped.woundClosureHealed,24);
  assert.equal(clinicalTreatmentPlan(m,capped,closure),null);
  bleed(capped,8);
  assert.equal(getActionPreview(second,medic.id,closure.id,patient.id),null);
});

test('Combat Medicine Pain Suppression reduces only pain-tagged penalties and leaves Bleed and structural Slow', () => {
  const {state,medic,patient}=fixture();
  bleed(patient,8);
  Object.assign(patient,applyCondition(patient,'accuracy-down','injury',{power:18,painDerived:true,turns:4}));
  Object.assign(patient,applyCondition(patient,'damage-down','injury',{power:.2,painDerived:true,turns:4}));
  Object.assign(patient,applyCondition(patient,'slow','injury',{power:.2,turns:4}));
  const beforeSpeed=meterSpeed(patient);
  const preview=getActionPreview(state,medic.id,pain.id,patient.id);
  assert.match(preview.interactionLabel,/Accuracy Down, Damage Down, wound pain/);
  const outcome=resolveSingleAction(state,medic.id,pain.id,patient.id);
  const affected=JSON.parse(JSON.stringify(lookup(outcome,patient.id)));
  assert.equal(lookup(outcome,medic.id).chakra,94);
  assert.equal(affected.hp,50);
  assert.equal(clinicalBleed(affected).treatedLoss,8);
  assert.equal(beginTurn(affected).hp,42);
  assert.equal(meterSpeed(affected),beforeSpeed);
  assert.deepEqual(affected.conditions['accuracy-down'],patient.conditions['accuracy-down']);
  assert.ok(injuryPenalty(affected,'accuracy-down',15)<injuryPenalty(patient,'accuracy-down',15));
  assert.ok(damageFactor(affected,{formula:'taijutsu'})>damageFactor(patient,{formula:'taijutsu'}));
  assert.equal(painSuppressionDamage(affected,100),100);
  let expired=affected;
  for(let i=0;i<2;i++)expired=completeTurn(expired);
  assert.equal(injuryPenalty(expired,'accuracy-down',15),18);
});

test('invalid or unavailable treatments are atomic through both combat entry points', () => {
  const {state,medic,patient,rear,ko}=fixture();
  bleed(rear,8);
  for (const wrong of [rear,ko,patient]) {
    assert.equal(getActionPreview(state,medic.id,stabilize.id,wrong.id),null);
    assert.equal(resolveSingleAction(state,medic.id,stabilize.id,wrong.id),state);
    assert.equal(playerAct(state,stabilize.id,wrong.id),state);
  }
  bleed(patient,4);
  medic.chakra=4;
  assert.equal(resolveSingleAction(state,medic.id,stabilize.id,patient.id),state);
  assert.equal(playerAct(state,stabilize.id,patient.id),state);
});

test('enemy medics choose severe treatment over ordinary healing and target their own side', () => {
  const {state,medic,patient}=fixture();
  medic.side='enemy';patient.side='enemy';
  const enemyActors=state.combatants.filter(actor=>actor.side==='enemy'&& ![medic.id,patient.id].includes(actor.id));
  const opposing=enemyActors[0];opposing.side='ally';
  for (const actor of enemyActors)state.gauge.readyAt[actor.id]=actor.id===opposing.id ? .4 : 25;
  state.gauge.readyAt[patient.id]=20;
  bleed(patient,8);
  const after=advanceEnemies(state);
  assert.equal(lookup(after,medic.id).chakra,92);
  assert.equal(lookup(after,patient.id).conditions['bleed-treatment'].remaining,3);
  assert.equal(lookup(after,opposing.id).conditions?.['bleed-treatment'],undefined);
});
