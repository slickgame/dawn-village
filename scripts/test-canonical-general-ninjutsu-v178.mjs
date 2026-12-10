import assert from 'node:assert/strict';
import test from 'node:test';
import {advanceEnemies,getActionPreview,playerAct} from '../src/combat.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {CANONICAL_GENERAL_NINJUTSU} from '../src/canonicalGeneralNinjutsu.js';
import {creationTechnique,finalizeCreator,freshCreator,techniqueReason} from '../src/joninCreation.js';
import {detectedFor,detectionChance,latestCanonicalPulseReport,pulseExposed,revealedFor,signatureSuppressionBonus} from '../src/sensory.js';
import {commitStealthAction,resolveStealthEvents,squadVeilPlan,suppressionTurnStart,releaseSuppression} from '../src/stealth.js';
import {buildJoninCombatProfile,techniqueById} from '../src/techniques.js';

const [suppression,pulse,burst,veil]=CANONICAL_GENERAL_NINJUTSU;
const stats={Strength:50,Agility:50,Vitality:50,Chakra:50,Control:50,Perception:50,Resolve:50};
const guard=techniqueById('guard');
const member=(id,side,values={})=>({
  id,name:id,kind:side==='ally'?'genin':'enemy',side,formationBand:'Front',hp:100,maxHp:100,
  chakra:100,maxChakra:100,stats,disciplines:{Ninjutsu:80,Taijutsu:65,Genjutsu:45},actions:[guard],
  conditions:{},cooldowns:{},conditionTurn:0,equipment:[],supplies:{},...values
});
const find=(state,id)=>state.combatants.find(a=>a.id===id);
const caster=(...actions)=>member('caster','ally',{actions:[...actions,guard]});
function encounter(...combatants) {
  return {combatants,order:combatants.map(a=>a.id),turnIndex:0,round:1,
    gauge:{clock:0,readyAt:Object.fromEntries(combatants.map((a,i)=>[a.id,i])),turns:{}},
    inventory:{},log:[],winner:null};
}
function fixed(roll,fn){
  const actual=Math.random;Math.random=()=>roll;
  try{return fn();}finally{Math.random=actual;}
}
const cast=(state,actor,action,target=null,roll=0)=>fixed(roll,()=>resolveSingleAction(state,actor,action.id,target));

test('four canonical rows and creator gates retain the corresponding legacy commands',()=>{
  assert.deepEqual(CANONICAL_GENERAL_NINJUTSU.map(t=>[t.sourceId,t.rank,t.tp,t.cost,t.cooldown,t.handSigns]),[
    ['NIN-010','D',1,4,0,0],['NIN-011','D',1,7,1,0],['NIN-017','C',2,12,2,0],['NIN-019','C',2,8,2,0]
  ]);
  const draft={...freshCreator(),name:'General Ninjutsu v178',specialty:'Generalist',attributes:{...freshCreator().attributes,Perception:85,Strength:70},
     selectedTechniqueIds:CANONICAL_GENERAL_NINJUTSU.map(t=>t.id)};
  const saved=JSON.parse(JSON.stringify(finalizeCreator(draft)));
  assert.equal(saved.creationPointsSpent,6);
  const ids=buildJoninCombatProfile(saved).actions.map(t=>t.id);
  for(const a of CANONICAL_GENERAL_NINJUTSU)assert.ok(ids.includes(a.id));
  assert.equal(creationTechnique('chakra-burst').rank,'D');
  assert.equal(creationTechnique('chakra-pulse').cooldown,2);
  assert.equal(creationTechnique('concealment-veil').cost,10);
  assert.match(techniqueReason({...draft,selectedTechniqueIds:[veil.id]},veil),/Chakra Suppression/);
  assert.match(techniqueReason({...draft,attributes:{...draft.attributes,Perception:84}},pulse),/Perception 85/);
  assert.match(techniqueReason({...draft,attributes:{...draft.attributes,Chakra:74}},burst),/Chakra 75/);
  assert.equal(techniqueReason({...draft,primary:'Taijutsu',secondary:'Genjutsu',specialty:'Sensory Arts'},suppression),'');
});

test('Signature Control maintains Chakra cost and its temporary strain across serialization',()=>{
  const actor={...caster(suppression),directlyObserved:false};
  const observer=member('observer','enemy');
  let state=cast(encounter(actor,observer),actor.id,suppression);
  let owner=find(state,actor.id);
  assert.equal(owner.chakra,96);
  assert.ok(owner.suppressionMaintenance.signature);
  assert.notEqual(owner.hidden,true);
  const full=signatureSuppressionBonus(owner);
  const before=detectionChance(observer,owner);
  commitStealthAction(owner,burst);
  assert.ok(owner.suppressionMaintenance.signature);
  assert.equal(signatureSuppressionBonus(owner),Math.round(full/2));
  assert.ok(detectionChance(observer,owner)>before);

  state=JSON.parse(JSON.stringify(state));owner=find(state,actor.id);owner.conditionTurn++;
  state=suppressionTurnStart(state,actor.id);owner=find(state,actor.id);
  assert.equal(owner.chakra,94);
  assert.equal(signatureSuppressionBonus(owner),Math.round(full/2));
  assert.strictEqual(suppressionTurnStart(state,actor.id),state);
  owner.conditionTurn++;
  assert.equal(signatureSuppressionBonus(owner),full);
  assert.equal(find(releaseSuppression(state,actor.id),actor.id).suppressionMaintenance,null);
  assert.ok(find(state,actor.id).suppressionMaintenance);
});

test('Scan withholds weak contact identities and leaves the caster briefly easier to sense',()=>{
  const actor={...caster(pulse),hidden:true};
  const confirmed=member('confirmed','enemy',{hidden:true,concealmentScore:0});
  const probable=member('probable-id','enemy',{hidden:true,concealmentScore:60,formationBand:'Mid'});
  const ambiguous=member('ambiguous-id','enemy',{hidden:true,concealmentScore:75});
  const missed=member('missed','enemy',{hidden:true,concealmentScore:99});
  const medium=member('medium','enemy',{sensoryDistance:'Medium'});
  const state=encounter(actor,confirmed,probable,ambiguous,missed,medium);
  const preview=fixed(.5,()=>getActionPreview(state,actor.id,pulse.id,null));
  assert.match(preview.supportLabel,/Nearby/);
  assert.doesNotMatch(preview.supportLabel,/confirmed|probable-id|ambiguous-id/);
  const after=cast(state,actor.id,pulse,null,.5);
  const wearer=find(after,actor.id);
  assert.ok(detectionChance(confirmed,wearer)>detectionChance(confirmed,actor));
  assert.ok(pulseExposed(wearer));
  assert.equal(wearer.chakra,93);
  const report=latestCanonicalPulseReport(JSON.parse(JSON.stringify(after)),'ally');
  assert.deepEqual(report.contacts,[
    {tier:'Confirmed',id:confirmed.id,name:confirmed.name,band:'Front'},
    {tier:'Probable',band:'Mid'},{tier:'Ambiguous'}
  ]);
  assert.equal(latestCanonicalPulseReport(after,'enemy'),null);
  assert.ok(detectedFor(wearer,find(after,confirmed.id)));
  assert.equal(detectedFor(wearer,find(after,probable.id)),false);
  assert.equal(revealedFor(wearer,find(after,confirmed.id)),false);
  assert.equal(state.combatants[0].canonicalPulseReport,undefined);
});

test('Shockwave automatically affects every eligible opposing Front/Mid contact and no distant or friendly fighters',()=>{
  const actor=caster(burst);
  const front=member('front','enemy');
  const mid=member('mid','enemy',{formationBand:'Mid',guarding:true,guardSource:'guard'});
  const distant=member('distant','enemy',{formationBand:'Back'});
  const friend=member('friend','ally');
  const state=encounter(actor,friend,front,mid,distant);
  assert.equal(getActionPreview(state,actor.id,burst.id,front.id).hitChance,100);
  assert.equal(getActionPreview(state,actor.id,burst.id,mid.id).shockwaveDestination,'Back');
  assert.equal(getActionPreview(state,actor.id,burst.id,distant.id),null);
  const result=cast(state,actor.id,burst,front.id,.999);
  assert.equal(find(result,actor.id).chakra,88);
  assert.ok(find(result,front.id).hp<100);
  assert.ok(find(result,mid.id).hp<100);
  assert.ok(find(result,front.id).hp<find(result,mid.id).hp);
  assert.equal(find(result,distant.id).hp,100);
  assert.equal(find(result,friend.id).hp,100);
  assert.equal(find(state,front.id).hp,100);
});

test('Shockwave push crosses hazards once and timeline also resolves it for enemies',()=>{
  const actor=caster(burst);
  const friend=member('friend','ally',{formationBand:'Mid'});
  const front=member('front','enemy');
  const state=encounter(actor,friend,front);
  state.formationBoundaryHazards=[{side:'enemy',from:'Front',to:'Mid',damage:7}];
  const after=fixed(.2,()=>playerAct(state,burst.id,front.id));
  assert.equal(find(after,front.id).formationBand,'Mid');
  assert.equal(after.log.filter(line=>line.includes('boundary hazard damage')).length,1);
  assert.equal(find(after,actor.id).actions.find(move=>move.id===burst.id).committedTargetIds,undefined);

  const enemy=member('enemy caster','enemy',{actions:[burst,guard]});
  const enemyTurn=encounter(enemy,actor,friend);
  const result=fixed(.2,()=>advanceEnemies(enemyTurn));
  assert.ok(find(result,actor.id).hp<100);
  assert.ok(find(result,friend.id).hp<100);
});

test('Squad Veil scales by coverage, accepts either precursor, and breaks independently for each member',()=>{
  const owner={...caster(veil,techniqueById('chakra-suppression')),directlyObserved:false};
  const friend=member('friend','ally',{directlyObserved:false});
  const another=member('another','ally',{directlyObserved:false});
  const distant=member('distant','ally',{formationBand:'Mid'});
  const foe=member('foe','enemy');
  const state=encounter(owner,friend,another,distant,foe);
  const preview=getActionPreview(state,owner.id,veil.id,null);
  assert.match(preview.supportLabel,/caster, friend, another/);
  assert.ok(squadVeilPlan(state,{...owner,squadVeilChoice:'solo'}).power>squadVeilPlan(state,owner).power);
  let after=cast(state,owner.id,veil);
  assert.ok(find(after,friend.id).squadConcealment);
  assert.ok(find(after,another.id).squadConcealment);
  assert.equal(find(after,distant.id).squadConcealment,undefined);
  assert.equal(find(after,owner.id).chakra,92);
  assert.equal(find(after,friend.id).hidden,true);
  after=JSON.parse(JSON.stringify(after));
  commitStealthAction(find(after,friend.id),techniqueById('straight-punch'));
  assert.equal(find(after,friend.id).squadConcealment,null);
  assert.ok(find(after,owner.id).squadConcealment);
  find(after,another.id).formationBand='Mid';
  after=resolveStealthEvents(after);
  assert.equal(find(after,another.id).squadConcealment,null);
  assert.ok(find(after,owner.id).squadConcealment);

  const solo={...owner,squadVeilChoice:'solo'};
  const selfOnly=cast(encounter(solo,friend,foe),solo.id,veil);
  assert.ok(find(selfOnly,solo.id).squadConcealment);
  assert.equal(find(selfOnly,friend.id).squadConcealment,undefined);
  const missing=encounter(caster(veil),friend,foe);
  assert.equal(cast(missing,owner.id,veil),missing);
});

test('enemy Pulse uses the scan path and shares only its own report side',()=>{
  const enemy=member('scanner','enemy',{actions:[pulse,guard]});
  const hidden=member('hidden ally','ally',{hidden:true});
  const state=encounter(enemy,hidden);
  const result=fixed(.1,()=>advanceEnemies(state));
  assert.equal(find(result,enemy.id).chakra,93);
  assert.ok(detectedFor(find(result,enemy.id),find(result,hidden.id)));
  assert.equal(latestCanonicalPulseReport(result,'ally'),null);
  assert.equal(latestCanonicalPulseReport(result,'enemy').contacts[0].name,hidden.name);
});
