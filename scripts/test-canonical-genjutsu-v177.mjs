import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, getActionPreview, playerAct } from '../src/combat.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { playerShiftFormation } from '../src/combatTimelineCore.js';
import { CANONICAL_GENJUTSU, phantomDoubleChance } from '../src/canonicalGenjutsu.js';
import { damageFactor } from '../src/combatConditions.js';
import { creationTechnique, finalizeCreator, freshCreator, techniqueReason } from '../src/joninCreation.js';
import { distanceRecovery, illusionStat } from '../src/illusionStats.js';
import { buildJoninCombatProfile, techniqueById } from '../src/techniques.js';

const moves = Object.fromEntries(CANONICAL_GENJUTSU.map(move=>[move.id,move]));
const guard=techniqueById('guard');
const jab=techniqueById('straight-punch');
const bandedJab={...jab,area:true};
const fixtureStats={Strength:66, Agility:66, Vitality:70, Chakra:80, Control:80, Perception:70, Resolve:65};
const member = (id, side, options={})=>({
  id,name:id,kind:side==='ally'?'genin':'enemy',side,formationBand:'Front',hp:100,maxHp:100,
  chakra:100,maxChakra:100,stats:fixtureStats,disciplines:{Genjutsu:80,Taijutsu:60,Ninjutsu:60},
  actions:[jab,guard],conditions:{},cooldowns:{},conditionTurn:0,equipment:[],supplies:{},...options
});
const get = (state,id)=>state.combatants.find(actor=>actor.id===id);
const random = (roll,fn)=>{
  const prior=Math.random;
  Math.random=typeof roll==='function'?roll:()=>roll;
  try{return fn();} finally{Math.random=prior;}
};
function fixture(caster, others) {
  return {
    combatants:[caster,...others],order:[caster.id,...others.map(actor=>actor.id)],turnIndex:0,round:1,
    gauge:{clock:0,readyAt:Object.fromEntries([caster,...others].map((actor,index)=>[actor.id,index*.7])),turns:{}},inventory:{},log:[],winner:null,
  };
}
const cast = (state,actor,move,target,roll=0)=>random(roll,()=>resolveSingleAction(state,actor,move,target));
const actorWith = (...moves)=>member('caster','ally',{actions:[...moves,jab,guard]});

test('seven canonical entries keep the workbook IDs, main action cost, rank and cooldown', ()=>{
  assert.deepEqual(CANONICAL_GENJUTSU.map(t=>[t.sourceId,t.rank,t.tp,t.cost,t.cooldown,t.handSigns]),[
    ['GEN-007','B',3,15,2,0],['GEN-010','D',1,5,1,0],['GEN-011','D',1,6,1,0],
    ['GEN-012','D',1,4,0,0],['GEN-013','C',2,12,2,0],['GEN-014','C',2,9,2,0],['GEN-017','D',1,6,1,0],
  ]);
  const draft={...freshCreator(),name:'Genjutsu progress',primary:'Genjutsu',secondary:'Taijutsu',specialty:'Generalist',
    selectedTechniqueIds:['false-footing','looping-corridor','ally-release','binding-image','false-opening','shattered-focus']};
  const result=JSON.parse(JSON.stringify(finalizeCreator(draft)));
  assert.equal(result.creationPointsSpent,10);
  assert.ok(buildJoninCombatProfile(result).actions.some(t=>t.id==='shattered-focus'));
  assert.match(techniqueReason({...draft,selectedTechniqueIds:['shattered-focus']},creationTechnique('shattered-focus')),/Sensory Static or Binding Image/);
});

test('Shattered Focus resolves a single interrupt contest before clone diversion and refunds the active cast once', ()=>{
  const focus=moves['shattered-focus'];
  const caster=actorWith(focus,techniqueById('binding-image'));
  const reserved={actionId:'ember-shot',label:'Ember Shot',remainingSteps:2,totalSteps:2,reservedChakra:20,proficiencyScore:0};
  const target=member('target','enemy',{casting:reserved,chakra:80,cloneDecoy:{baseChance:50}});
  const state=fixture(caster,[target]);
  const preview=getActionPreview(state,caster.id,focus.id,target.id);
  assert.match(preview.supportLabel,/Strong interruption/);
  let rolls=0;
  const after=cast(state,caster.id,focus.id,target.id,()=>{rolls+=1;return 0;});
  assert.equal(rolls,1);
  assert.equal(get(after,target.id).casting,null);
  assert.equal(get(after,target.id).chakra,94);
  assert.equal(get(after,target.id).conditions['focus-fracture'].power,15);
  assert.equal(illusionStat(get(after,target.id),'Control'),70);
  assert.ok(get(after,target.id).cloneDecoy);
  assert.equal(target.chakra,80);
  const failed=cast(state,caster.id,focus.id,target.id,.99);
  assert.ok(get(failed,target.id).casting);
  assert.equal(get(failed,target.id).conditions['focus-fracture'],undefined);
});

test('Shattered Focus ends an actual maintained effect and leaves ordinary unrelated defenses intact', ()=>{
  const focus=moves['shattered-focus'];
  const caster=actorWith(focus,techniqueById('binding-image'));
  const target=member('target','enemy',{suppressionMaintenance:{paidTurn:0},chakraSuppressed:true,
    conditions:{barrier:{remaining:2,source:'chakra',integrity:25}}});
  const after=cast(fixture(caster,[target]),caster.id,focus.id,target.id);
  assert.equal(get(after,target.id).suppressionMaintenance,null);
  assert.equal(get(after,target.id).chakraSuppressed,false);
  assert.equal(get(after,target.id).conditions.barrier.integrity,25);
});

test('False Footing changes projected contact aim and movement recovery; grounded resistance and repeat exposure persist', ()=>{
  const caster=actorWith(moves['false-footing']);
  const target=member('target','enemy');
  const state=fixture(caster,[target]);
  const before=getActionPreview(state,target.id,jab.id,caster.id);
  const after=cast(state,caster.id,'false-footing',target.id);
  const strained=get(after,target.id);
  assert.equal(distanceRecovery(strained),10);
  assert.equal(strained.conditions['false-footing'].remaining,2);
  assert.equal(getActionPreview(after,target.id,jab.id,caster.id).hitChance,before.hitChance-12);
  assert.ok(getActionPreview(after,caster.id,'false-footing',target.id).hitChance<getActionPreview(state,caster.id,'false-footing',target.id).hitChance);
  const airborne=fixture(caster,[{...target,airborne:true}]);
  assert.equal(getActionPreview(airborne,caster.id,'false-footing',target.id).hitChance,0);
  assert.equal(get(cast(airborne,caster.id,'false-footing',target.id),target.id).conditions['false-footing'],undefined);
});

test('Phantom Double is saved on one observer, diverts one direct attempt and leaves AoE or other viewers untouched', ()=>{
  const caster=actorWith(moves['phantom-double']);
  const target=member('target','enemy');
  const other=member('other','enemy');
  const applied=cast(fixture(caster,[target,other]),caster.id,'phantom-double',target.id);
  const state=JSON.parse(JSON.stringify(applied));
  const viewer=get(state,target.id), original=get(state,caster.id);
  assert.ok(viewer.conditions['phantom-double']);
  assert.equal(original.cloneDecoy,undefined);
  assert.ok(phantomDoubleChance(viewer,original,jab)>0);
  assert.equal(phantomDoubleChance(get(state,other.id),original,jab),0);
  assert.equal(phantomDoubleChance(viewer,original,bandedJab),0);
  assert.equal(phantomDoubleChance(viewer,{...original,detectedBy:['enemy']},jab),0);
  const diverted=cast(state,target.id,jab.id,caster.id);
  assert.equal(get(diverted,caster.id).hp,100);
  assert.equal(get(diverted,target.id).conditions['phantom-double'],undefined);
});

test('Distant Voice targets the two selected occupants of one band with one payment and no action snapshot leakage', ()=>{
  const voice=moves['distant-voice'];
  const caster={...actorWith(voice),bandTargetSelections:{[voice.id]:['target','other']}};
  const target=member('target','enemy',{formationBand:'Mid'});
  const other=member('other','enemy',{formationBand:'Mid'});
  const spare=member('spare','enemy',{formationBand:'Back'});
  const partner=member('partner','ally');
  const state=fixture(caster,[partner,target,other,spare]);
  const after=random(.5,()=>playerAct(state,voice.id,target.id));
  assert.equal(get(after,caster.id).chakra,96);
  assert.equal(get(after,target.id).conditions['sensory-noise'].band,'Mid');
  assert.equal(get(after,other.id).conditions['sensory-noise'].power,8);
  assert.equal(get(after,spare.id).conditions['sensory-noise'],undefined);
  assert.equal(get(after,caster.id).actions.find(a=>a.id===voice.id).committedBand,undefined);
});

test('Looping Corridor uses the shared delay cap and weakens when a victim crosses a real boundary', ()=>{
  const loop=moves['looping-corridor'];
  const caster=actorWith(loop,moves['false-footing']);
  const target=member('target','enemy',{formationBand:'Mid'});
  const applied=cast(fixture(caster,[target]),caster.id,loop.id,target.id);
  const opponent=get(applied,target.id);
  assert.equal(opponent.conditions[loop.id].source,'illusion');
  assert.equal(opponent.conditions[loop.id].band,'Mid');
  assert.equal(opponent.externalDelay.points,10);
  const mover={...opponent,side:'ally'};
  const enemy={...caster,side:'enemy'};
  const moved=playerShiftFormation(fixture(mover,[enemy]),'Back');
  assert.equal(get(moved,target.id).formationBand,'Back');
  assert.equal(get(moved,target.id).pendingFormationRecovery,20);
  assert.equal(get(moved,target.id).conditions[loop.id].remaining,1);
  assert.equal(distanceRecovery(get(moved,target.id)),5);
});

test('Fear Echo applies a tiered temporary penalty. Fearless enemies are immune', ()=>{
  const caster=actorWith(moves['fear-echo']);
  const target=member('target','enemy');
  const state=fixture(caster,[target]);
  const after=cast(state,caster.id,'fear-echo',target.id);
  assert.equal(damageFactor(get(after,target.id),jab),.85);
  assert.equal(illusionStat(get(after,target.id),'Resolve'),55);
  assert.equal(get(after,target.id).externalDelay.points,10);
  const immune=fixture(caster,[{...target,fearless:true}]);
  assert.equal(getActionPreview(immune,caster.id,'fear-echo',target.id).hitChance,0);
  assert.equal(get(cast(immune,caster.id,'fear-echo',target.id),target.id).conditions['fear-echo'],undefined);
});

test('Ally Release requires a nearby other ally and can partially remove only a detected illusion', ()=>{
  const release=moves['ally-release'];
  const caster=actorWith(release,techniqueById('genjutsu-release'));
  const conditions={ 'focus-fracture':{source:'illusion',strength:95,power:15,controlPenalty:10,remaining:2},
    bleed:{source:'physical',remaining:2,tickDamage:3} };
  const target=member('target','ally',{conditions});
  const enemy=member('enemy','enemy');
  const state=fixture(caster,[target,enemy]);
  const preview=getActionPreview(state,caster.id,release.id,target.id);
  const adjacent=fixture(caster,[{...target,formationBand:'Mid'},enemy]);
  assert.ok(preview.hitChance>getActionPreview(adjacent,caster.id,release.id,target.id).hitChance);
  const far=fixture(caster,[{...target,formationBand:'Back'},enemy]);
  assert.equal(getActionPreview(far,caster.id,release.id,target.id),null);
  assert.equal(cast(far,caster.id,release.id,target.id),far);
  const after=cast(state,caster.id,release.id,target.id,(preview.hitChance+3)/100);
  assert.equal(get(after,target.id).conditions['focus-fracture'].controlPenalty,5);
  assert.equal(get(after,target.id).conditions.bleed.remaining,2);
  assert.equal(get(after,caster.id).chakra,94);
});

test('enemy Ally Release resolves against its own afflicted ally and uses one action', ()=>{
  const release=moves['ally-release'];
  const caster=member('caster','enemy',{actions:[release,techniqueById('genjutsu-release'),jab]});
  const target=member('target','enemy',{conditions:{'focus-fracture':{source:'illusion',strength:95,power:15,controlPenalty:10,remaining:2}}});
  const player=member('player','ally');
  const after=random(.4,()=>advanceEnemies(fixture(caster,[player,target])));
  assert.equal(get(after,caster.id).chakra,94);
  assert.equal(get(after,target.id).conditions['focus-fracture'],undefined);
  assert.equal(get(after,player.id).hp,100);
});

test('Shattered Focus cancels an existing primed fusion without releasing either component', ()=>{
  const focus=moves['shattered-focus'];
  const caster=actorWith(focus,techniqueById('binding-image'));
  const partner=member('partner','ally');
  const primer=member('primer','enemy');
  const rankPartner=member('rank-partner','enemy');
  const state=fixture(caster,[partner,primer,rankPartner]);
  state.queuedFusions=[{id:'primed',recipeId:'CJ-003',status:'primed',primerId:primer.id,partnerId:rankPartner.id,targetIds:[caster.id]}];
  const after=cast(JSON.parse(JSON.stringify(state)),caster.id,focus.id,primer.id);
  assert.equal(after.queuedFusions[0].status,'interrupted');
  assert.equal(after.queuedFusionReceipts.primed.reason,'shattered-focus');
  assert.deepEqual(after.queuedFusionReceipts.primed.releasedRoles,[]);
  assert.equal(get(after,caster.id).hp,100);
  assert.equal(get(after,rankPartner.id).chakra,100);
  assert.equal(state.queuedFusions[0].status,'primed');
});
