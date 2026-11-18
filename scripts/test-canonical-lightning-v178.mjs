import assert from 'node:assert/strict';
import test from 'node:test';
import {SPARK_NEEDLE_PRECISION as needle, LIGHTNING_STEP as step, STATIC_FIELD as field} from '../src/canonicalLightning.js';
import {bodyFlickerPlan} from '../src/bodyFlicker.js';
import {applyCondition, meterSpeed} from '../src/combatConditions.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {applyCastInterruptions, playerShiftFormation} from '../src/combatTimelineCore.js';
import {advanceEnemies, getActionPreview, playerAct} from '../src/combat.js';
import {activeStaticFields, exposeElementalTerrain, placeSlickGround} from '../src/elementalTerrain.js';
import {creationTechnique, finalizeCreator, freshCreator, techniqueReason} from '../src/joninCreation.js';
import {techniqueById} from '../src/techniques.js';

const guard = techniqueById('guard');
const read = (battle, id) => battle.combatants.find(actor => actor.id === id);
const useRandom = (roll, run) => {
  const previous = Math.random;
  Math.random = typeof roll === 'function' ? roll : () => roll;
  try { return run(); }
  finally { Math.random = previous; }
};
function unit(id, side, band, actions, extra = {}) {
  return {
    id, name:id, side, kind:side === 'ally' ? 'genin' : 'enemy', formationBand:band,
    stats:{Chakra:50, Control:50, Perception:50, Agility:50, Vitality:50, Resolve:50, Strength:50},
    disciplines:{Ninjutsu:50, Taijutsu:50, Genjutsu:50},
    hp:100, maxHp:100, chakra:100, maxChakra:100, conditionTurn:0,
    conditions:{}, cooldowns:{}, equipment:[], supplies:{}, tool:50, actions, ...extra,
  };
}
function fixture({caster = {}, friend = {}, enemy = {}} = {}) {
  return {
    combatants:[
      unit('caster','ally','Front',[needle,step,field,guard],{bodyFlickerBandChoice:'Back',...caster}),
      unit('friend','ally','Mid',[guard],friend),
      unit('enemy','enemy','Mid',[guard],enemy),
    ], order:['caster','friend','enemy'], turnIndex:0, round:1, winner:null, log:[],
    gauge:{clock:0,readyAt:{caster:0,friend:.1,enemy:5},turns:{}}, inventory:{},
  };
}
const cast = {actionId:'test-cast', label:'Test Cast', rank:'C', totalSteps:3, remainingSteps:2, proficiencyScore:50, reservedChakra:16};

test('canonical Lightning rows keep workbook ranks, costs, and prerequisites alongside legacy techniques', () => {
  const [precision, mobility, terrain] = [needle,step,field].map(action=>creationTechnique(action.id));
  assert.deepEqual([precision,mobility,terrain].map(t=>[t.sourceId,t.rank,t.tp,t.cost,t.cooldown,t.basePower,t.accuracyBase]),[
    ['NIN-510','D',1,7,0,12,88],['NIN-511','C',2,8,1,0,100],['NIN-512','C',2,12,2,8,100]
  ]);
  assert.deepEqual([techniqueById('spark-needle').cost,techniqueById('spark-needle').debuff.label],[9,'Paralysis']);
  assert.deepEqual([techniqueById('flash-step').rank,techniqueById('flash-step').effect],['D','veil']);
  const draft = {...freshCreator(),name:'Lightning audit',affinity:'Lightning',primary:'Ninjutsu',
    selectedTechniqueIds:[needle.id,step.id,field.id,'chain-arc']};
  assert.equal(techniqueReason(draft,creationTechnique('chain-arc')),'');
  assert.match(techniqueReason({...draft,attributes:{...draft.attributes,Control:79}},mobility),/Control 80/);
  assert.match(techniqueReason({...draft,selectedTechniqueIds:[field.id]},terrain),/Requires/);
  assert.match(techniqueReason({...draft,affinity:'Fire'},precision),/Lightning affinity/);
  assert.ok(finalizeCreator(draft).knownTechniques.includes('Static Field'));
});

test('canonical needle applies bounded Numb after positive damage and previews Wet conductivity', () => {
  const dry=fixture(), wet=fixture();
  Object.assign(read(wet,'enemy'),applyCondition(read(wet,'enemy'),'wet','water'));
  const a=getActionPreview(dry,'caster',needle.id,'enemy'),b=getActionPreview(wet,'caster',needle.id,'enemy');
  assert.equal(a.hitChance,88);
  assert.equal(a.debuffChance,25);
  assert.equal(b.debuffChance,37);
  assert.match(b.interactionLabel,/Wet boosts Lightning damage/);
  assert.ok(b.minDamage>a.minDamage);
  const resolve=state=>useRandom(.15,()=>resolveSingleAction(state,'caster',needle.id,'enemy'));
  const after=resolve(wet), recipient=read(after,'enemy');
  assert.ok(recipient.hp<read(resolve(dry),'enemy').hp);
  assert.equal(recipient.conditions.wet,undefined);
  assert.equal(recipient.conditions.slow.power,.1);
  assert.equal(recipient.conditions.slow.remaining,2);
  assert.equal(recipient.conditions.paralysis,undefined);
  assert.equal(recipient.externalDelay.points,5);
  assert.equal(read(after,'caster').chakra,93);
  for (const defenses of [{conditions:{barrier:{remaining:2,integrity:999}}},{substitutionPrepared:{mode:'next',expiresAt:2}}]) {
    const absorbed=resolve(fixture({enemy:defenses}));
    assert.equal(read(absorbed,'enemy').hp,100);
    assert.equal(read(absorbed,'enemy').conditions.slow,undefined);
    assert.equal(read(absorbed,'enemy').interruptSource,undefined);
  }
});

test('Spark Needle attempts exactly one equal-skill 25% Light Interrupt after a landed hit', () => {
  const original=fixture({enemy:{casting:cast,chakra:80}});
  const view=getActionPreview(original,'caster',needle.id,'enemy');
  assert.match(view.interactionLabel,/25% Light Interrupt/);
  let hit=useRandom(.15,()=>resolveSingleAction(original,'caster',needle.id,'enemy'));
  assert.deepEqual(read(hit,'enemy').interruptSource.riderInterrupt,{execution:50,power:-10});
  for (const [roll,interrupted] of [[.24,true],[.25,false]]) {
    let checks=0;
    const settled=useRandom(()=>{checks++;return roll;},()=>applyCastInterruptions(original,structuredClone(hit)));
    assert.equal(checks,1);
    assert.equal(!read(settled,'enemy').casting,interrupted);
    if(interrupted)assert.ok(read(settled,'enemy').chakra>80);
  }
  hit=useRandom(.999,()=>resolveSingleAction(original,'caster',needle.id,'enemy'));
  assert.equal(read(hit,'enemy').hp,100);
  assert.equal(read(hit,'enemy').interruptSource,undefined);
});

test('Lightning Step crosses two bands with Very Fast recovery and pays a separately rolled strain penalty', () => {
  const original=fixture();
  original.formationBoundaryHazards=[{side:'ally',from:'Front',to:'Mid',damage:3},{side:'ally',from:'Mid',to:'Back',damage:4}];
  const view=getActionPreview(original,'caster',step.id);
  assert.equal(view.bodyFlicker.formationRecovery,0);
  assert.match(view.supportLabel,/0 ordinary recovery.*Moderate strain/);
  const settled=useRandom(.5,()=>playerAct(original,step.id));
  const moved=read(settled,'caster');
  assert.equal(moved.formationBand,'Back');
  assert.equal(moved.chakra,92);
  assert.equal(moved.hp,93);
  assert.equal(moved.conditions['flicker-evasion'],undefined);
  assert.equal(moved.lightningStepStrain.stacks,1);
  assert.ok(Math.abs(settled.gauge.readyAt.caster-85/meterSpeed(moved))<.001);
  const retry={...moved,conditionTurn:2,formationBand:'Front',bodyFlickerBandChoice:'Back'};
  const risk=bodyFlickerPlan(original,retry,step).strain;
  const rested=bodyFlickerPlan(original,{...retry,lightningStepStrain:null},step).strain;
  assert.equal(risk.chance,rested.chance+8);
  const strained=useRandom(.1,()=>resolveSingleAction(original,'caster',step.id));
  assert.equal(read(strained,'caster').conditions.slow.sourceTag,'lightning-strain');
  assert.equal(read(strained,'caster').conditions['accuracy-down'].power,5);
  for(const blocked of [
    fixture({caster:{conditions:{bind:{remaining:1}}}}),
    {...fixture(),formationBlockedBoundaries:[{side:'ally',from:'Mid',to:'Back'}]},
  ]) {
    assert.equal(getActionPreview(blocked,'caster',step.id),null);
    assert.equal(resolveSingleAction(blocked,'caster',step.id),blocked);
  }
});

test('Static Field tracks one exposure per recipient turn across a saved checkpoint', () => {
  const original=fixture({enemy:{conditions:{wet:{remaining:2,source:'water'}}}});
  const view=getActionPreview(original,'caster',field.id);
  assert.match(view.interactionLabel,/friend \(ally\).*enemy \(conductive\)/);
  const after=useRandom(.5,()=>playerAct(original,field.id));
  const friend=read(after,'friend'), enemy=read(after,'enemy');
  assert.equal(read(after,'caster').chakra,88);
  assert.equal(read(after,'caster').actions.find(action=>action.id===field.id).committedStaticBand,undefined);
  assert.equal(activeStaticFields(after)[0].band,'Mid');
  assert.ok(enemy.hp<friend.hp&&friend.hp<100);
  assert.equal(enemy.conditions['accuracy-down'].power,10);
  assert.equal(friend.conditions['accuracy-down'].power,5);
  assert.equal(enemy.conditions.wet,undefined);
  assert.equal(read(original,'enemy').hp,100);
  const loaded=JSON.parse(JSON.stringify(after)), entrant=read(loaded,'friend');
  exposeElementalTerrain(loaded,entrant,()=>0);
  assert.equal(entrant.hp,friend.hp);
  entrant.conditionTurn++;
  exposeElementalTerrain(loaded,entrant,()=>0);
  assert.ok(entrant.hp<friend.hp);
});

test('Static Field pulses only the placed band and uses actual movement time for expiry', () => {
  const initial=fixture();
  const placed=useRandom(.15,()=>resolveSingleAction(initial,'caster',field.id));
  const mid=read(placed,'enemy');
  mid.conditionTurn++;
  const hp=mid.hp;
  const owner=read(placed,'caster');
  owner.terrainBandChoice='Front';
  placeSlickGround(placed,owner,{id:'slick-ground'});
  assert.equal(mid.hp,hp);
  owner.staticFieldBandChoice='Front';
  assert.equal(read(useRandom(.15,()=>resolveSingleAction(placed,'caster',field.id)),'enemy').hp,hp);

  const live=useRandom(.15,()=>resolveSingleAction(initial,'caster',field.id));
  live.order=['caster','friend','enemy'];live.turnIndex=0;
  const caster=read(live,'caster');
  live.gauge.readyAt.caster=activeStaticFields(live)[0].expiresAt+.01;
  const next=useRandom(.15,()=>playerShiftFormation(live,'Mid'));
  assert.equal(read(next,'caster').formationBand,'Mid');
  assert.equal(read(next,'caster').hp,caster.hp);

  const charged=useRandom(.15,()=>resolveSingleAction(initial,'caster',field.id));
  charged.order=['caster','friend','enemy'];charged.turnIndex=0;
  const entered=useRandom(.15,()=>playerShiftFormation(charged,'Mid'));
  assert.ok(read(entered,'caster').hp<read(charged,'caster').hp);
  const outside=playerShiftFormation(entered,'Front');
  const reentered=playerShiftFormation(outside,'Mid');
  assert.equal(read(reentered,'caster').hp,read(entered,'caster').hp);
});

test('Static Field enemy AI selects a conductive opponent band without exposing its own squad', () => {
  const battle=fixture();
  battle.combatants=[
    unit('caster','enemy','Front',[field,guard]),
    unit('friend','enemy','Mid',[guard]),
    unit('enemy','ally','Back',[guard],{metallic:true}),
  ];
  battle.gauge.readyAt={caster:0,friend:5,enemy:.1};
  const after=useRandom(.5,()=>advanceEnemies(battle));
  assert.equal(activeStaticFields(after)[0].band,'Back');
  assert.equal(read(after,'friend').hp,100);
  assert.ok(read(after,'enemy').hp<100);
  assert.equal(read(after,'caster').chakra,88);
});
