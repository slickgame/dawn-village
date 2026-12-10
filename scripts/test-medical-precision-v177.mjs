import assert from 'node:assert/strict';
import test from 'node:test';
import {getActionPreview, playerAct, advanceEnemies} from '../src/combat.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {conditionRows,meterSpeed} from '../src/combatConditions.js';
import {buildJoninCombatProfile, techniqueById} from '../src/techniques.js';
import {creationTechnique, finalizeCreator, freshCreator, techniqueReason} from '../src/joninCreation.js';
import {CHAKRA_DIAGNOSTIC, CHAKRA_SCALPEL_PRECISION, MYSTICAL_PALM} from '../src/medicalPrecision.js';

const stats={Strength:80,Vitality:80,Agility:80,Control:90,Perception:90,Chakra:85,Resolve:80};
const guard=techniqueById('guard'), punch=techniqueById('straight-punch'), water=techniqueById('water-bullet');
const scalpelKit=[CHAKRA_SCALPEL_PRECISION,MYSTICAL_PALM,CHAKRA_DIAGNOSTIC];

function fighter(id, side, actions = [], patch = {}) {
  return {
    id, name: id, side, kind: side === 'ally' ? 'genin' : 'enemy',
    hp: 100, maxHp: 100, chakra: 100, maxChakra: 100,
    stats, disciplines: {Taijutsu:80,Ninjutsu:70,Genjutsu:60}, medicalProficiency:80,
    actions, conditions: {}, cooldowns: {}, formationBand: 'Front',
    conditionTurn: 0, equipment: [], supplies: {}, tool: 50, ...patch,
  };
}

function battleWith(actions, patientPatch = {}, foePatch = {}, medicPatch = {}) {
  const medic=fighter('medic','ally',actions,medicPatch);
  const nurse=fighter('nurse','ally',[guard]);
  const patient=fighter('patient','ally',[guard],patientPatch);
  const foe=fighter('foe','enemy',[punch],foePatch);
  return {
    combatants: [medic,nurse,patient,foe], order:[medic.id,nurse.id,patient.id,foe.id], turnIndex:0,
    round:1, log:[], inventory:{}, winner:null, gauge:{clock:0,readyAt:{medic:0,nurse:.1,patient:2,foe:3},turns:{}},
  };
}

const member=(state,id)=>state.combatants.find(unit=>unit.id===id);

function withRoll(roll, run) {
  const previous=Math.random;
  Math.random=()=>roll;
  try { return run(); }
  finally { Math.random=previous; }
}

test('canonical creator buys two Palm prerequisites and a distinct B scalpel without replacing legacy moves', () => {
  const picks=['field-stabilization',MYSTICAL_PALM.id,CHAKRA_DIAGNOSTIC.id,CHAKRA_SCALPEL_PRECISION.id];
  const fresh=freshCreator(), draft={...fresh,name:'Clinic investigator',specialty:'Medical Arts',
    attributes:{...fresh.attributes,Control:90,Strength:60},selectedTechniqueIds:picks};
  const scalpel=creationTechnique(CHAKRA_SCALPEL_PRECISION.id);
  assert.equal(scalpel.sourceId,'MED-003');
  assert.match(techniqueReason({...draft,secondary:'Genjutsu'},scalpel),/Taijutsu/);
  assert.match(techniqueReason({...draft,selectedTechniqueIds:picks.filter(id=>id!==CHAKRA_DIAGNOSTIC.id)},scalpel),/Chakra Diagnostic/);
  assert.match(techniqueReason({...draft,attributes:fresh.attributes},scalpel),/Control 90/);
  const character=JSON.parse(JSON.stringify(finalizeCreator(draft)));
  assert.equal(character.creationPointsSpent,7);
  const profile=buildJoninCombatProfile(character);
  assert.ok(picks.every(id=>profile.actions.some(move=>move.id===id)));
  assert.ok(profile.actions.some(move=>move.id==='healing-palm'));
  assert.equal(techniqueById('restorative-palm').basePower,28);
  assert.equal(techniqueById('chakra-scalpel').debuff.label,'Bleed');
  assert.equal(techniqueById('chakra-scalpel').handSigns,3);
});

test('Mystical Palm applies the previewed treatment cap and shortens a wound at most once after reload', () => {
  const bleed={remaining:3,startTick:true,revision:7,source:'physical',tickDamage:2};
  const permanent={severity:'severe',key:'recorded-fracture'};
  const battle=battleWith([MYSTICAL_PALM],{hp:25,conditions:{bleed},persistentInjuryState:permanent});
  const forecast=getActionPreview(battle,'medic',MYSTICAL_PALM.id,'patient');
  assert.equal(forecast.mysticalPalm.remaining,50);
  assert.equal(forecast.mysticalPalm.shortensBleed,true);
  const first=withRoll(.5,()=>playerAct(battle,MYSTICAL_PALM.id,'patient'));
  const patient=member(first,'patient');
  assert.equal(patient.hp,25+forecast.healing);
  assert.equal(patient.conditions.bleed.remaining,2);
  assert.deepEqual(patient.persistentInjuryState,permanent);
  assert.equal(member(first,'medic').chakra,88);
  assert.equal(member(battle,'patient').hp,25);
  const restored=JSON.parse(JSON.stringify(patient));
  const second=battleWith([MYSTICAL_PALM],{...restored,hp:20});
  const capped=getActionPreview(second,'medic',MYSTICAL_PALM.id,'patient');
  assert.equal(capped.healing,50-forecast.healing);
  assert.equal(capped.mysticalPalm.shortensBleed,false);
  assert.equal(member(withRoll(.5,()=>playerAct(second,MYSTICAL_PALM.id,'patient')),'patient').conditions.bleed.remaining,2);
  assert.ok(first.gauge.readyAt.medic > 100/meterSpeed(member(first,'medic')));
});

test('Mystical Palm and Diagnostic enforce living patients and same-band touch; self healing is reduced', () => {
  const battle=battleWith([MYSTICAL_PALM,CHAKRA_DIAGNOSTIC],{hp:10,formationBand:'Back'}, {}, {hp:10});
  for(const move of [MYSTICAL_PALM,CHAKRA_DIAGNOSTIC]) {
    assert.equal(getActionPreview(battle,'medic',move.id,'patient'),null);
    const rejected=withRoll(.5,()=>playerAct(battle,move.id,'patient'));
    assert.equal(rejected.turnIndex,0);
    assert.equal(member(rejected,'medic').chakra,100);
    assert.equal(member(rejected,'patient').hp,10);
    assert.equal(resolveSingleAction(battle,'medic',move.id,'patient'),battle);
  }
  const self=getActionPreview(battle,'medic',MYSTICAL_PALM.id,'medic');
  const ally=getActionPreview(battleWith([MYSTICAL_PALM],{hp:10}),'medic',MYSTICAL_PALM.id,'patient');
  assert.ok(self.healing<ally.healing);
  const down=battleWith([MYSTICAL_PALM,CHAKRA_DIAGNOSTIC],{hp:0});
  assert.equal(getActionPreview(down,'medic',CHAKRA_DIAGNOSTIC.id,'patient'),null);
  assert.equal(getActionPreview(down,'medic',MYSTICAL_PALM.id,'patient'),null);
});

test('Diagnostic stores a side-owned, tier-filtered observation without treating the patient', () => {
  const bleeding={remaining:3,tickDamage:3,startTick:true,source:'physical',revision:2};
  const concealed={remaining:3,tier:'secret toxin marker',hidden:true,medicalComplexity:90,revision:4};
  const battle=battleWith([CHAKRA_DIAGNOSTIC,MYSTICAL_PALM,techniqueById('hemorrhage-control')],{
    hp:50,conditions:{bleed:bleeding,poison:concealed,'sealing-suppression':{remaining:2,medicalComplexity:70}},
  });
  const preview=getActionPreview(battle,'medic',CHAKRA_DIAGNOSTIC.id,'patient');
  assert.equal(preview.hitChance,100);
  assert.equal(preview.target.medicalDiagnosis,undefined);
  const next=withRoll(.5,()=>playerAct(battle,CHAKRA_DIAGNOSTIC.id,'patient'));
  const patient=member(next,'patient'), report=patient.medicalDiagnosis.ally;
  assert.equal(patient.hp,50);
  assert.equal(member(next,'medic').chakra,97);
  assert.deepEqual(patient.conditions,member(battle,'patient').conditions);
  assert.equal(patient.medicalDiagnosis.enemy,undefined);
  assert.equal(report.rows.find(row=>row.label==='Ongoing blood loss').tier,'Confirmed');
  assert.equal(report.rows.find(row=>row.label==='Poison').tier,'Unknown');
  assert.equal(report.rows.find(row=>row.label==='Chakra').tier,'Probable');
  assert.doesNotMatch(JSON.stringify(report),/secret toxin marker/);
  assert.ok(!conditionRows(patient).some(row=>row.id==='poison'));
  assert.deepEqual(JSON.parse(JSON.stringify(patient)).medicalDiagnosis.ally,report);
});

test('enemy medic heals their actual same-band ally and does not spend a cast on an out-of-band patient', () => {
  const field=(band)=>({
    combatants:[
      fighter('healer','enemy',[MYSTICAL_PALM,techniqueById('field-stabilization'),guard]),
      fighter('patient','enemy',[guard],{hp:25,formationBand:band}),
      fighter('player','ally',[guard]),
    ],
    order:['healer','player','patient'],turnIndex:0,round:1,log:[],winner:null,inventory:{},
    gauge:{clock:0,readyAt:{healer:0,player:.1,patient:3},turns:{}},
  });
  const before=field('Front');
  const healed=withRoll(.5,()=>advanceEnemies(before));
  assert.ok(member(healed,'patient').hp>25);
  assert.equal(member(healed,'healer').chakra,88);
  assert.equal(member(healed,'player').hp,100);
  const far=withRoll(.5,()=>advanceEnemies(field('Back')));
  assert.equal(member(far,'patient').hp,25);
  assert.equal(member(far,'healer').chakra,100);
});

test('precision Scalpel uses expected base parameters, normal damage, and a guard-sensitive follow-up contest', () => {
  const move=CHAKRA_SCALPEL_PRECISION;
  assert.equal(move.basePower,18);
  assert.equal(move.accuracyBase,75);
  assert.equal(move.handSigns,0);
  const normal=battleWith(scalpelKit);
  const armored=battleWith(scalpelKit,{},{guarding:true,armor:.2});
  const open=getActionPreview(normal,'medic',move.id,'foe');
  const shield=getActionPreview(armored,'medic',move.id,'foe');
  assert.ok(open.anatomicalAccess.chance>shield.anatomicalAccess.chance);
  assert.ok(open.maxDamage>shield.maxDamage);
  const result=withRoll(.35,()=>playerAct(normal,move.id,'foe'));
  assert.ok(member(result,'foe').hp<100);
  assert.equal(member(result,'foe').conditions['anatomical-disruption'].type,'movement');
  assert.equal(member(result,'foe').conditions['anatomical-disruption'].remaining,1);
  assert.equal(member(result,'foe').conditions.bleed,undefined);
  assert.equal(meterSpeed(member(result,'foe')),meterSpeed(member(normal,'foe'))*.8);
  assert.equal(member(result,'medic').chakra,90);
  const narrow=battleWith(scalpelKit);
  const lean=withRoll((open.hitChance-2)/100,()=>resolveSingleAction(narrow,'medic',move.id,'foe'));
  assert.ok(member(lean,'foe').hp<100);
  assert.equal(member(lean,'foe').conditions['anatomical-disruption'],undefined);
});

test('precision Scalpel disorders chakra attack accuracy for a caster without a hidden defense bypass', () => {
  const move=CHAKRA_SCALPEL_PRECISION;
  const magical=battleWith(scalpelKit,{}, {actions:[water]});
  const result=withRoll(0,()=>resolveSingleAction(magical,'medic',move.id,'foe'));
  assert.equal(member(result,'foe').conditions['anatomical-disruption'].type,'technique');
  const baseline=getActionPreview(magical,'foe',water.id,'medic');
  const effected=getActionPreview(result,'foe',water.id,'medic');
  assert.equal(baseline.hitChance-effected.hitChance,10);
  const immune=battleWith(scalpelKit,{}, {physicalControlImmune:true});
  assert.equal(getActionPreview(immune,'medic',move.id,'foe').anatomicalAccess.chance,0);
  const protectedState=battleWith(scalpelKit,{}, {conditions:{barrier:{remaining:2,integrity:100,source:'chakra'}}});
  const protectedResult=withRoll(0,()=>resolveSingleAction(protectedState,'medic',move.id,'foe'));
  assert.equal(member(protectedResult,'foe').hp,100);
  assert.equal(member(protectedResult,'foe').conditions['anatomical-disruption'],undefined);
});
