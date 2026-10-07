import test from 'node:test';import assert from 'node:assert/strict';
import {freshCreator,finalizeCreator,creationTechnique,techniqueReason} from '../src/joninCreation.js';
import {createCombat,playerAct,getActionPreview,getAvailableActions} from '../src/combatTimeline.js';
import {resolveSingleAction} from '../src/combatBaseCore.js';
import {PUPPET_CATALOGUE,activePuppet,normalizePuppets,puppetTurnStart,puppetReason,persistentPuppet,puppetAttackValue} from '../src/puppetry.js';
import {orderGauge,applyCondition} from '../src/combatConditions.js';
import {rebuildTimelineOrder} from '../src/stableTimeline.js';
import {prepareFieldMaterial,servicePuppet} from '../src/fieldMaterials.js';
import {prepareCoating,deliverCoating} from '../src/toxinCombat.js';
import {coatingAttempt} from '../src/toxinState.js';
import {callSummonIntoBattle} from '../src/summoning.js';
import {createCombatTelemetry,finalizeCombatTelemetry,applyCombatGrowth} from '../src/combatGrowth.js';
import {initializeMissionResources,updateMissionResourcesFromCombatReport,applyMissionResourcesToBattle} from '../src/missionPersistence.js';
const ids=['threaded-step','puppet-brace','hooking-arm','needle-chamber','pincer-assault','field-rigging'];
const draft=()=>({...freshCreator(),name:'Puppeteer',specialty:'Puppetry',selectedTechniqueIds:ids});
const get=(s,id)=>s.combatants.find(a=>a.id===id);
const fixed=(fn,r=.1)=>{const old=Math.random;Math.random=()=>r;try{return fn();}finally{Math.random=old;}};
function fixture(deployed=true){const run={seed:'puppet-test',day:1,ryo:100,jonin:finalizeCreator(draft()),squad:[]};let s=createCombat(run);const id='player-jonin';for(const c of s.combatants){c.hp=c.maxHp=1000;c.chakra=c.maxChakra=1000;c.conditions={};c.formationBand='Front';}s.inventory={'puppet-repair-kit':2,'packed-senbon':9,'basic-toxin-dose':2};const owner=get(s,id);owner.actions=[...owner.actions,...PUPPET_CATALOGUE.filter(a=>!owner.actions.some(b=>b.id===a.id))];owner.jonin.handSignSpeed=100;const partner={...structuredClone(owner),id:'partner',name:'Partner',puppetState:undefined,actions:owner.actions.filter(a=>a.id==='guard')};s.combatants.push(partner);s.order=[id,partner.id,...s.combatants.filter(a=>a.side==='enemy').map(a=>a.id)];s.turnIndex=0;s.gauge={clock:0,readyAt:Object.fromEntries(s.combatants.map(c=>[c.id,c.id===id?0:c.id===partner.id?.001:100])),turns:{}};if(deployed)s=resolveSingleAction(s,id,'puppet-deployment',null);s.turnIndex=0;return {s,id,run,e:s.combatants.find(a=>a.side==='enemy').id};}

import {chooseBandTargets,validBandTargets} from '../src/bandTargets.js';
import {puppetBindEscape,puppetBindChance,shelterDamage,cleanPuppetEffects} from '../src/puppetEffects.js';
import {endConditionTurn,supportTargetValid,conditionRows} from '../src/combatConditions.js';
import {absorbSummonBarrier} from '../src/summonGuard.js';
import {formationMovementBlocked} from '../src/formation.js';
const act=(s,id,move,target)=>fixed(()=>resolveSingleAction(s,id,move,target));
const arm=()=>{let f=fixture();f.s=act(f.s,f.id,'shelter-frame','partner');return f;};
test('all13 Puppetry rows mapped; prerequisites enforce legal14TP sample, no rank or free-foundation bypass',()=>{
 assert.equal(PUPPET_CATALOGUE.length,13);
 const selections=['threaded-step','puppet-brace','needle-chamber','field-rigging','shelter-frame','fortress-frame'];
 const d={...draft(),selectedTechniqueIds:selections};const j=finalizeCreator(d);assert.equal(j.creationPointsSpent,14);assert.ok(j.knownTechniques.includes('Fortress Frame'));
 for(const [move,pre] of [['binding-frame','hooking-arm'],['shelter-frame','puppet-brace'],['spiral-combination','pincer-assault'],['grand-needle-array','needle-chamber'],['fortress-frame','shelter-frame']]){const t=creationTechnique(move);assert.equal(t.requires,pre);assert.match(techniqueReason({...draft(),selectedTechniqueIds:[]},t),/Requires/);}
});
test('Binding Frame needs positive HP damage; physical Bind blocks movement only, large/giant/immune resist',()=>{
 const {s,id,e}=fixture();const before=JSON.stringify(s),out=act(s,id,'binding-frame',e),b=get(out,e).conditions.bind;
 assert.equal(b.source,'physical');assert.equal(b.remaining,1);assert.equal(b.puppetSource.ownerId,id);assert.ok(formationMovementBlocked(get(out,e)));assert.ok(conditionRows(get(out,e)).find(r=>r.id==='bind').label.includes('movement only'));assert.equal(JSON.stringify(s),before);
 for(const mode of ['Large','Giant','immune','barrier','miss','substitution']){const x=structuredClone(s),t=get(x,e);if(['Large','Giant'].includes(mode))t.size=mode;if(mode==='immune')t.bindImmune=true;if(mode==='barrier')t.conditions.barrier={integrity:999,remaining:2};if(mode==='substitution')t.substitutionPrepared={mode:'next'};const y=fixed(()=>resolveSingleAction(x,id,'binding-frame',e),mode==='miss'?.999:.1);assert.equal(get(y,e).conditions.bind,undefined,mode);}
});
test('Binding strength uses Control not Strength; stronger bind survives, escape is once per saved target turn',()=>{
 const {s,id,e}=fixture();const a=get(s,id),t=get(s,e);assert.equal(puppetBindChance(a,t),puppetBindChance({...a,stats:{...a.stats,Strength:1}},t));
 t.conditions.bind={remaining:3,strength:999,source:'physical',casterId:'other'};const stronger=act(s,id,'binding-frame',e);assert.equal(get(stronger,e).conditions.bind.casterId,'other');
 t.conditions={};const out=act(s,id,'binding-frame',e),bound=get(out,e);const failed=puppetBindEscape(bound,.999);assert.ok(failed.conditions.bind);assert.equal(puppetBindEscape(JSON.parse(JSON.stringify(failed)),0).conditions.bind.escapeCheckedAt,failed.conditionTurn||0);const next=puppetBindEscape({...failed,conditionTurn:1},0);assert.equal(next.conditions.bind,undefined);
 const ended=endConditionTurn(bound,bound).actor;assert.equal(ended.conditions.bind,undefined);
});
test('Spiral Combination resolves four hits and one coating contest, totalPower32, no automatic Bind',()=>{
 let {s,id,e}=fixture();let p=activePuppet(s,get(s,id));Object.assign(p,prepareCoating(p,creationTechnique('venom-coating'),{stats:{Control:80},medicalProficiency:70}));s=normalizePuppets(s);const out=act(s,id,'spiral-combination',e);assert.equal(out.log.filter(l=>l.includes('Spiral Combination')&&l.includes('damage')).length,4);assert.equal(out.log.filter(l=>l.includes('receives Poison')).length,1);assert.equal(get(out,e).conditions.bind,undefined);assert.equal(creationTechnique('spiral-combination').basePower,32);
});
test('Shelter uses puppet band rather than owner band; reject KO, constructs and wrong-band allies',()=>{
 const {s,id}=fixture();get(s,id).formationBand='Back';s.combatants=normalizePuppets(s).combatants;assert.ok(getActionPreview(s,id,'shelter-frame','partner'));const x=act(s,id,'shelter-frame','partner');assert.ok(get(x,'partner').puppetShelter);
 for(const mode of ['KO','band','construct','sleep']){const y=structuredClone(s),t=get(y,'partner');if(mode==='KO')t.hp=0;if(mode==='band')t.formationBand='Back';if(mode==='construct')t.kind='puppet';if(mode==='sleep')t.conditions.sleep={remaining:1};assert.equal(getActionPreview(y,id,'shelter-frame',t.id),null,mode);assert.equal(act(y,id,'shelter-frame',t.id),y,mode);}
});
test('Shelter redirects ceil half post-defense damage once without mitigating Integrity twice',()=>{
 const f=fixture(),baseline=act(f.s,f.e,'straight-punch','partner'),normal=1000-get(baseline,'partner').hp;
 let {s,id,e}=arm();let p=activePuppet(s,get(s,id));p.braceTurns=3;p.conditions.barrier={remaining:2,integrity:999};const before=JSON.stringify(s),out=act(s,e,'straight-punch','partner');assert.equal(1000-get(out,'partner').hp,Math.floor(normal/2));assert.equal(activePuppet(out,get(out,id)).hp,50-Math.ceil(normal/2));assert.equal(get(out,'partner').puppetShelter,null);assert.equal(JSON.stringify(s),before);
 get(s,'partner').guarding=true;get(s,'partner').conditions.barrier={remaining:2,integrity:3};const unarmed=structuredClone(s);get(unarmed,'partner').puppetShelter=null;const d=1000-get(act(unarmed,e,'straight-punch','partner'),'partner').hp;const reduced=act(s,e,'straight-punch','partner');assert.equal(1000-get(reduced,'partner').hp,Math.floor(d/2));
});
test('Shelter bypasses area, automatic, DoT; miss/Substitution retain it; full absorption spends it',()=>{
 const {s,id,e}=arm(),target=get(s,'partner'),p=activePuppet(s,get(s,id));for(const patch of [{area:true},{automatic:true},{damageOverTime:true},{tags:['AoE']}]){const actors=structuredClone(s.combatants),t=actors.find(a=>a.id===target.id);assert.equal(shelterDamage(actors,t,{targetType:'enemy',basePower:20,...patch},20),20);assert.ok(t.puppetShelter);}
 const miss=fixed(()=>resolveSingleAction(s,e,'straight-punch','partner'),.999);assert.ok(get(miss,'partner').puppetShelter);
 target.substitutionPrepared={mode:'next'};let out=act(s,e,'straight-punch','partner');assert.ok(get(out,'partner').puppetShelter);delete target.substitutionPrepared;target.conditions.barrier={remaining:2,integrity:999};out=act(s,e,'straight-punch','partner');assert.equal(get(out,'partner').puppetShelter,null);assert.equal(activePuppet(out,get(out,id)).hp,p.hp);
});
test('Shelter preview agrees with damage interval and does not mutate state',()=>{const {s,id,e}=arm(),before=JSON.stringify(s),p=getActionPreview(s,e,'straight-punch','partner'),out=act(s,e,'straight-punch','partner'),damage=1000-get(out,'partner').hp;assert.ok(damage>=p.minDamage&&damage<=p.maxDamage);assert.equal(JSON.stringify(s),before);});
test('Full Protect redirects win without chaining Shelter; losing puppet breaks source effects immediately',()=>{
 let {s,id,e}=arm();const guard={...structuredClone(get(s,'partner')),id:'guarder',name:'Guarder',puppetShelter:null};s.combatants.push(guard);get(s,'partner').conditions.protect={remaining:1,source:'loyal-rush',protectorId:guard.id};const out=act(s,e,'straight-punch','partner');assert.equal(get(out,'partner').hp,1000);assert.ok(get(out,'partner').puppetShelter);assert.equal(activePuppet(out,get(out,id)).hp,50);assert.ok(get(out,guard.id).hp<1000);
 delete get(s,'partner').conditions.protect;activePuppet(s,get(s,id)).hp=1;s=act(s,id,'binding-frame',e);const broken=act(s,e,'straight-punch','partner');assert.equal(activePuppet(broken,get(broken,id)),undefined);assert.equal(get(broken,e).conditions.bind,undefined);
});
test('Shelter expires at owner start, independent of recipient turns; JSON reload does not refresh',()=>{
 let {s,id}=arm();const t=get(s,'partner');Object.assign(t,endConditionTurn(t,t).actor);s=normalizePuppets(s);assert.ok(get(s,'partner').puppetShelter);s=JSON.parse(JSON.stringify(s));get(s,id).conditionTurn=1;s=puppetTurnStart(s,id);assert.equal(get(s,'partner').puppetShelter,null);
});
test('Grand Needle Array saves1–3 same-band targets, six ammo once, no coating use or poison',()=>{
 let {s,id,e}=fixture();const enemy2={...structuredClone(get(s,e)),id:'second'},enemy3={...structuredClone(get(s,e)),id:'third'};s.combatants.push(enemy2,enemy3);const a=creationTechnique('grand-needle-array');assert.equal(validBandTargets(s,get(s,id),a,[e,e]),false);enemy3.formationBand='Back';assert.equal(validBandTargets(s,get(s,id),a,[e,enemy3.id]),false);enemy3.formationBand='Front';s=chooseBandTargets(s,id,a,[e,enemy2.id,enemy3.id]);let p=activePuppet(s,get(s,id));p.toxinCarrier='Puppet Needles';Object.assign(p,prepareCoating(p,creationTechnique('venom-coating')));s=normalizePuppets(s);const out=act(s,id,a.id,e);assert.equal(out.inventory['packed-senbon'],3);for(const eid of [e,enemy2.id,enemy3.id]){assert.ok(get(out,eid).hp<1000);assert.equal(get(out,eid).conditions.poison,undefined);}assert.ok(activePuppet(out,get(out,id)).moduleCoatings['Puppet Needles']);
 const one=fixture();const solo=act(one.s,one.id,a.id,one.e);assert.equal(solo.inventory['packed-senbon'],3);
});
test('delayed Grand Needle reload keeps target list, reserves6 once, excludes targets that move bands',()=>{
 let {s,id,e}=fixture();const second={...structuredClone(get(s,e)),id:'second'};s.combatants.push(second);s.gauge.readyAt[second.id]=100;s=chooseBandTargets(s,id,creationTechnique('grand-needle-array'),[e,second.id]);get(s,id).jonin.handSignSpeed=20;let out=fixed(()=>playerAct(s,'grand-needle-array',e));assert.equal(out.inventory['packed-senbon'],3);assert.deepEqual(get(out,id).casting.rolledAction.committedTargetIds,[e,second.id]);out=JSON.parse(JSON.stringify(out));get(out,second.id).formationBand='Back';for(let i=0;i<30&&get(out,id).casting;i++)out=fixed(()=>playerAct(out,'guard',null));assert.equal(get(out,id).casting,null);assert.equal(out.inventory['packed-senbon'],3);assert.equal(get(out,second.id).hp,1000);assert.ok(get(out,e).hp<1000);
});
test('Fortress selects puppet-band allies; strongest barrier never stacks, loses only source contribution',()=>{
 let {s,id}=fixture();get(s,id).formationBand='Back';s=normalizePuppets(s);const a=creationTechnique('fortress-frame');assert.equal(validBandTargets(s,get(s,id),a,[id]),false);assert.equal(validBandTargets(s,get(s,id),a,['partner']),true);Object.assign(get(s,'partner'),applyCondition(get(s,'partner'),'barrier','chakra',{turns:3,integrity:40}));s=chooseBandTargets(s,id,a,['partner']);s=act(s,id,a.id,'partner');assert.equal(get(s,'partner').conditions.barrier.integrity,40);assert.equal(get(s,'partner').conditions.barrier.remaining,3);
 assert.equal(absorbSummonBarrier(get(s,'partner'),10),0);s=JSON.parse(JSON.stringify(s));s=act(s,id,'puppet-recall',null);assert.equal(get(s,'partner').conditions.barrier.integrity,30);assert.equal(get(s,'partner').conditions.barrier.layers.length,1);
});
test('Fortress does not restore spent older barrier on source loss, expires after recipient turns',()=>{
 let {s,id}=fixture();Object.assign(get(s,'partner'),applyCondition(get(s,'partner'),'barrier','chakra',{turns:2,integrity:10}));s=act(s,id,'fortress-frame','partner');assert.equal(get(s,'partner').conditions.barrier.integrity,28);absorbSummonBarrier(get(s,'partner'),15);s=act(s,id,'puppet-recall',null);assert.equal(get(s,'partner').conditions.barrier,undefined);
 const f=fixture();let x=act(f.s,f.id,'fortress-frame','partner');for(let i=0;i<2;i++){const t=get(x,'partner');Object.assign(t,endConditionTurn(t,t).actor);}assert.equal(get(x,'partner').conditions.barrier,undefined);
});
test('every source-bound effect ends on recall, break, incapacity or upkeep failure; unrelated defenses remain',()=>{
 for(const loss of ['recall','break','KO','sleep','upkeep']){let {s,id,e}=fixture();s=act(s,id,'binding-frame',e);s=act(s,id,'shelter-frame','partner');s=act(s,id,'fortress-frame','partner');if(loss==='recall')s=act(s,id,'puppet-recall',null);if(loss==='break')activePuppet(s,get(s,id)).hp=0;if(loss==='KO')get(s,id).hp=0;if(loss==='sleep')get(s,id).conditions.sleep={remaining:1};if(loss==='upkeep'){get(s,id).chakra=1;get(s,id).conditionTurn=1;s=puppetTurnStart(s,id);}s=normalizePuppets(s);assert.equal(get(s,e).conditions.bind,undefined,loss);assert.equal(get(s,'partner').puppetShelter,null,loss);assert.equal(get(s,'partner').conditions.barrier,undefined,loss);}
});

test('Shelter covers a multi-hit attack once with cumulative rounding, ends immediately if source breaks',()=>{
 const {s,id}=arm(),target=get(s,'partner'),p=activePuppet(s,get(s,id)),seq={},attack={targetType:'enemy',basePower:32};
 assert.equal(shelterDamage(s.combatants,target,attack,5,[],false,seq),2);
 assert.equal(shelterDamage(s.combatants,target,attack,5,[],false,seq),3);
 assert.equal(p.hp,45);assert.equal(target.puppetShelter,null);
 p.hp=1;assert.equal(shelterDamage(s.combatants,target,attack,6,[],false,seq),3);assert.equal(p.hp,0);
 assert.equal(shelterDamage(s.combatants,target,attack,6,[],false,seq),6);
});
test('Fortress delayed save keeps selected recipients, drops movers and grants only surviving same-band allies',()=>{
 let {s,id}=fixture();const ally2={...structuredClone(get(s,'partner')),id:'ally2'};s.combatants.push(ally2);s.gauge.readyAt[ally2.id]=100;
 s=chooseBandTargets(s,id,creationTechnique('fortress-frame'),['partner','ally2']);get(s,id).jonin.handSignSpeed=20;
 let out=fixed(()=>playerAct(s,'fortress-frame','partner'));assert.ok(get(out,id).casting);assert.deepEqual(get(out,id).casting.rolledAction.committedTargetIds,['partner','ally2']);out=JSON.parse(JSON.stringify(out));get(out,'ally2').formationBand='Back';
 for(let i=0;i<30&&get(out,id).casting;i++)out=fixed(()=>playerAct(out,'guard',null));
 assert.equal(get(out,id).casting,null);assert.equal(get(out,'partner').conditions.barrier.integrity,28);assert.equal(get(out,'ally2').conditions.barrier,undefined);
});
test('Known moves are not granted to old saves; escape checks do not draw RNG on unrelated turns',()=>{
 const {s,id}=fixture();const actor={...get(s,id),conditions:{}};let draws=0;const old=Math.random;Math.random=()=>{draws++;return .5;};try{assert.equal(puppetBindEscape(actor),actor);}finally{Math.random=old;}assert.equal(draws,0);
 const oldRun={jonin:finalizeCreator(draft()),squad:[]};const battle=createCombat(oldRun);assert.ok(!get(battle,id).actions.some(a=>a.id==='fortress-frame'));
});
