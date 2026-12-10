import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from '../src/combatBase.js';
import * as timeline from '../src/combatTimeline.js';
import {TECHNIQUE_LIBRARY as T} from '../src/techniques.js';
import {applyCondition,hasCondition,endConditionTurn,removeCondition,attackAccuracyBonus,calledOpeningApplies} from '../src/combatConditions.js';
import {accuracyPenalty} from '../src/beginnerGenjutsu.js';
import {prepareClone,prepareSubstitution} from '../src/academyDefenses.js';
import {resolveTacticAction} from '../src/tacticsCombat.js';
import {recordJoninTechniqueUse,recordStudentTechniqueUse,ensureJoninTechniqueLearning} from '../src/techniqueLearning.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {upgradeCombatRules} from '../src/combatRulesMigration.js';
import {animationBeats} from '../src/combatAnimation.js';
const labels=['Clearing Gust','Quiet Footfall','Call the Opening','Straight Punch','Soot Wisp','Spark Flinch','Minor Veil','False Sound','Water Jet','Kunai Throw','Steady Aim','Crosswind Nudge','Guard'];
const reload=x=>JSON.parse(JSON.stringify(x));
function fixed(fn,n=.1){const old=Math.random;Math.random=()=>n;try{return fn();}finally{Math.random=old;}}
function fixture(){const r=ensureIntegratedRun({seed:'accuracy70',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Wind',knownTechniques:labels},squad:generateSquad('accuracy70')});const s=base.createCombat(r),a=s.combatants.find(a=>a.kind==='jonin'),e=s.combatants.find(a=>a.side==='enemy');s.combatants=[{...a,hp:1000,maxHp:1000,chakra:100,maxChakra:100,coreTrait:'Calm',conditions:{},actions:labels.map(k=>T[k]),equipment:['Kunai'],supplies:{Kunai:4},training:{},stats:{...a.stats,Control:50,Perception:50,Chakra:50},disciplines:{...a.disciplines,Ninjutsu:50},tool:50},{...a,id:'partner',name:'Partner',hp:1000,maxHp:1000,conditions:{},actions:labels.map(k=>T[k]),coreTrait:'Calm'},{...e,id:'target',name:'Target',hp:1000,maxHp:1000,conditions:{},training:{evasion:15},stats:{...e.stats,Agility:50,Resolve:50}}];s.order=[a.id,a.id];s.turnIndex=0;s.winner=null;delete s.gauge;return s;}
const actor=s=>s.combatants[0],target=s=>s.combatants.find(a=>a.id==='target');
const preview=(s,id,targetId='target',who=actor(s).id)=>base.getActionPreview(s,who,id,targetId);
const smoke=(a,source='chakra',sourceTag='smoke')=>applyCondition(a,'accuracy-down',source,{sourceTag,consumeOnAttack:true});
const call=s=>{target(s).analyzedBy=[actor(s).id];return fixed(()=>timeline.playerAct(s,'call-the-opening','target'));};
function partnerTurn(s){s=reload(s);s.order=['partner','partner'];s.turnIndex=0;delete s.gauge;return s;}

test('Clearing Gust spends a turn and four chakra to remove only tagged smoke/dust',()=>fixed(()=>{
 for(const tag of ['smoke','dust']){const s=fixture();s.combatants[1]=smoke(s.combatants[1],'chakra',tag);s.combatants[1]=applyCondition(s.combatants[1],'poison');const before=reload(s),out=timeline.playerAct(s,'clearing-gust','partner');assert.equal(actor(out).chakra,96);assert.equal(actor(out).cooldowns['clearing-gust'],2);assert.ok(actor(out).conditionTurn>0);assert.ok(!hasCondition(out.combatants[1],'accuracy-down'));assert.deepEqual(out.combatants[1].conditions.poison,before.combatants[1].conditions.poison);assert.equal(out.combatants[1].hp,1000);assert.deepEqual(out.inventory,before.inventory);assert.equal(animationBeats(s,out).find(b=>b.action==='Clearing Gust').type,'support');}
 const self=fixture();self.combatants[0]=smoke(actor(self));assert.ok(preview(self,'clearing-gust',actor(self).id));assert.ok(!hasCondition(actor(timeline.playerAct(self,'clearing-gust',actor(self).id)),'accuracy-down'));
}));
test('Clearing Gust rejects illusions, injuries, powder, lightning, unknown sources, enemies and fallen allies without payment',()=>{
 for(const [source,tag] of [['illusion','smoke'],['injury','dust'],['physical','powder'],['chakra','lightning'],['chakra',undefined]]){const s=fixture();s.combatants[1]=smoke(s.combatants[1],source,tag);if(tag===undefined)delete s.combatants[1].conditions['accuracy-down'].sourceTag;assert.equal(preview(s,'clearing-gust','partner'),null);assert.equal(timeline.playerAct(s,'clearing-gust','partner'),s);}
 for(const id of ['target','partner']){const s=fixture();const i=s.combatants.findIndex(a=>a.id===id);s.combatants[i]=smoke(s.combatants[i]);if(id==='partner')s.combatants[i].hp=0;assert.equal(preview(s,'clearing-gust',id),null);assert.equal(timeline.playerAct(s,'clearing-gust',id),s);}
});
test('actual Soot Wisp carries an obscurant source; Spark Flinch stays ineligible, including old action metadata',()=>fixed(()=>{
 for(const label of ['Soot Wisp','Spark Flinch']){const s=fixture();actor(s).actions=actor(s).actions.map(a=>a.label===label?{...a,debuff:{...a.debuff,options:{consumeOnAttack:true}}}:a);const out=base.playerAct(s,T[label].id,'target');const recipient={...target(out),side:'ally'};const allyState={...out,combatants:[actor(out),recipient]};assert.equal(!!preview(allyState,'clearing-gust','target'),label==='Soot Wisp');assert.equal(recipient.conditions['accuracy-down'].source,'chakra');}
}));
test('Clearing Gust rechecks its committed condition after paid casting; no free replacement target or second charge',()=>fixed(()=>{
 const s=fixture();actor(s).jonin={...actor(s).jonin,handSignSpeed:20};s.order=[actor(s).id,'partner','target'];s.combatants[1]=smoke(s.combatants[1]);let out=timeline.playerAct(s,'clearing-gust','partner');assert.ok(actor(out).casting);assert.equal(actor(out).chakra,96);out.combatants[1]=removeCondition(out.combatants[1],'accuracy-down');out.combatants[0]=smoke(actor(out));out=reload(out);out=timeline.playerAct(out,'guard',null);assert.ok(!actor(out).casting);assert.equal(actor(out).chakra,96);assert.ok(hasCondition(actor(out),'accuracy-down'));assert.ok(out.log.some(l=>l.includes('condition is no longer present')));
}));
test('Quiet Footfall limits one observer, shares non-stacking penalties and preserves stronger Minor Veil',()=>fixed(()=>{
 const s=fixture(),out=timeline.playerAct(s,'quiet-footfall','target'),observer=target(out);assert.equal(actor(out).chakra,96);assert.equal(actor(out).cooldowns['quiet-footfall'],2);assert.equal(observer.hp,1000);assert.equal(observer.conditions['veiled-target'].source,'footwork');assert.equal(accuracyPenalty(observer,actor(out),T['Straight Punch']),10);assert.equal(accuracyPenalty(observer,out.combatants[1],T['Straight Punch']),0);assert.equal(accuracyPenalty(observer,actor(out),{...T['Straight Punch'],area:true}),0);assert.equal(accuracyPenalty(applyCondition(observer,'accuracy-down'),actor(out),T['Straight Punch']),15);
 const strong=fixture();strong.combatants[2]=applyCondition(target(strong),'veiled-target','illusion',{casterId:actor(strong).id,casterName:'Sensei'});const old=reload(target(strong).conditions['veiled-target']);assert.deepEqual(target(base.playerAct(strong,'quiet-footfall','target')).conditions['veiled-target'],old);
}));
test('Quiet Footfall expires on observer turns and is spent by its matching attack attempt, including misses',()=>{
 let s=fixed(()=>base.playerAct(fixture(),'quiet-footfall','target'));let observer=target(s);for(let i=0;i<2;i++)observer=endConditionTurn(observer,reload(observer)).actor;assert.ok(!hasCondition(observer,'veiled-target'));
 // Make the observer a commanded actor while retaining the target identity.
 for(const n of [.1,.999]){let out=reload(s);out.combatants=out.combatants.map(a=>({...a,side:a.id==='target'?'ally':'enemy',kind:'jonin',actions:[T['Straight Punch']]}));out.order=['target','target'];out.turnIndex=0;out=fixed(()=>base.playerAct(out,'straight-punch',actor(s).id),n);assert.ok(!hasCondition(target(out),'veiled-target'));}
});
test('Quiet Footfall breaks on caster attack commitment, even misses or delayed casts; support and invalid commands preserve it',()=>{
 const quiet=fixed(()=>base.playerAct(fixture(),'quiet-footfall','target'));quiet.order=[actor(quiet).id,actor(quiet).id];quiet.turnIndex=0;
 assert.ok(hasCondition(target(fixed(()=>base.playerAct(quiet,'guard',null))),'veiled-target'));
 assert.equal(timeline.playerAct(quiet,'missing-action','target'),quiet);
 for(const n of [.1,.999])assert.ok(!hasCondition(target(fixed(()=>base.playerAct(quiet,'straight-punch','target'),n)),'veiled-target'));
 const delayed=reload(quiet);delayed.order=[actor(delayed).id,'partner','target'];actor(delayed).jonin={...actor(delayed).jonin,handSignSpeed:20};const out=fixed(()=>timeline.playerAct(delayed,'water-jet','target'));assert.ok(actor(out).casting);assert.ok(!hasCondition(target(out),'veiled-target'));
});
test('Call the Opening requires the caller to Analyze this battle target; old profiles, other analysts and preview cannot satisfy it',()=>fixed(()=>{
 const s=fixture();target(s).bingoKnown=true;target(s).affinityKnown=true;assert.equal(preview(s,'call-the-opening'),null);assert.equal(timeline.playerAct(s,'call-the-opening','target'),s);target(s).analyzedBy=['partner'];assert.equal(preview(s,'call-the-opening'),null);const analyzed=resolveTacticAction(s,{},'analyze','target').state;assert.ok(target(analyzed).analyzedBy.includes(actor(s).id));assert.ok(preview(analyzed,'call-the-opening'));assert.ok(!hasCondition(target(analyzed),'called-opening'));
 const out=timeline.playerAct(analyzed,'call-the-opening','target');assert.equal(actor(out).chakra,actor(analyzed).chakra);assert.equal(actor(out).cooldowns['call-the-opening'],3);assert.equal(target(out).hp,1000);assert.ok(hasCondition(target(out),'called-opening'));
}));
test('called opening gives another ally +10 before the cap; no damage boost or stacked Accuracy Up; caller and status-only actions cannot spend it',()=>fixed(()=>{
 const s=call(fixture()),p=s.combatants[1],t=target(s);const plain=fixture();assert.equal(preview(s,'straight-punch','target','partner').hitChance,Math.min(99,preview(plain,'straight-punch','target','partner').hitChance+10));assert.equal(preview(s,'straight-punch','target','partner').maxDamage,preview(plain,'straight-punch','target','partner').maxDamage);assert.equal(attackAccuracyBonus(actor(s),t,T['Straight Punch']),0);assert.equal(attackAccuracyBonus(p,t,T['Soot Wisp']),0);assert.equal(attackAccuracyBonus(applyCondition(p,'accuracy-up','support'),t,T['Straight Punch']),10);
 const before=reload(t.conditions['called-opening']);s.order=[actor(s).id,actor(s).id];s.turnIndex=0;assert.deepEqual(target(base.playerAct(s,'straight-punch','target')).conditions['called-opening'],before);const status=partnerTurn(s);assert.deepEqual(target(base.playerAct(status,'soot-wisp','target')).conditions['called-opening'],before);
}));
test('called opening is consumed once by an eligible attempt, including misses, clones and Substitution; expiry and reload retain bounds',()=>{
 for(const mode of ['hit','miss','clone','substitute']){let s=partnerTurn(call(fixture()));if(mode==='clone')s.combatants[2]=prepareClone(target(s));if(mode==='substitute')s.combatants[2]=prepareSubstitution(target(s));const out=fixed(()=>base.playerAct(s,'straight-punch','target'),mode==='miss'?.999:.1);assert.ok(!hasCondition(target(out),'called-opening'));if(mode!=='hit')assert.equal(target(out).hp,1000);assert.ok(out.log.some(l=>l.includes('called opening is spent')));}
 let s=reload(call(fixture()));let t=target(s);for(let i=0;i<2;i++)t=endConditionTurn(t,reload(t)).actor;assert.ok(!hasCondition(t,'called-opening'));assert.equal(target(s).conditions['called-opening'].remaining,2);
});
test('three lessons use gradual existing paths; Wind affinity and earlier prerequisites remain, hydration adds nothing',()=>{
 for(const [from,to,prior] of [['Focused Gust','Clearing Gust',['Fan the Embers','Crosswind Nudge']],['Quick Footwork','Quiet Footfall',['Shoulder Check']],['Rallying Signal','Call the Opening',[]]]){let j={affinity:'Wind',knownTechniques:[from,...prior]},st=generateSquad('accuracy70'+from)[0];st.hidden.affinity='Wind';st.visible.techniques=[from,...prior];for(let i=1;i<=16;i++){j=reload(recordJoninTechniqueUse(j,from,{roll:()=>1}).jonin);st=reload(recordStudentTechniqueUse(st,from,{roll:()=>1}).student);assert.equal(j.knownTechniques.includes(to),i===16);assert.equal(st.visible.techniques.includes(to),i===16);}assert.deepEqual(ensureJoninTechniqueLearning(j).knownTechniques,j.knownTechniques);}
 let wrong={affinity:'Fire',knownTechniques:['Focused Gust','Fan the Embers','Crosswind Nudge']};for(let i=0;i<16;i++)wrong=recordJoninTechniqueUse(wrong,'Focused Gust',{roll:()=>1}).jonin;assert.ok(!wrong.knownTechniques.includes('Clearing Gust'));
 const old=fixture();old.combatRulesVersion=53;actor(old).cooldowns={'guard':2};actor(old).casting={actionId:'water-jet',remainingSteps:2,reservedChakra:8};assert.deepEqual(upgradeCombatRules(reload(old)),old);
});

test('direct offensive items break Quiet Footfall but cannot consume a called technique opening',()=>fixed(()=>{
 let s=base.playerAct(fixture(),'quiet-footfall','target');s.order=[actor(s).id,actor(s).id];s.turnIndex=0;s.inventory={'explosive-tag':2};const out=base.playerUseItem(s,'explosive-tag','target');assert.ok(!hasCondition(target(out),'veiled-target'));assert.equal(out.inventory['explosive-tag'],1);
 s=partnerTurn(call(fixture()));s.inventory={'explosive-tag':1};const marker=reload(target(s).conditions['called-opening']);const thrown=base.playerUseItem(s,'explosive-tag','target');assert.deepEqual(target(thrown).conditions['called-opening'],marker);assert.equal(thrown.inventory['explosive-tag'],0);
}));
test('enemy support rejects missing, friendly or fallen targets before payment in both resolvers; input and checkpoint state remain intact',()=>{
 for(const id of ['quiet-footfall','call-the-opening'])for(const who of ['missing','partner','target']){const s=fixture();target(s).analyzedBy=[actor(s).id];if(who==='target')target(s).hp=0;s.combatants.push({...target(s),id:'other',hp:1000});const before=reload(s);assert.equal(preview(s,id,who),null);assert.equal(timeline.playerAct(s,id,who),s);assert.deepEqual(base.playerAct(s,id,who),s);assert.deepEqual(s,before);}
 const s=call(fixture());s.combatRulesVersion=53;const checkpoint=reload(s);assert.deepEqual(upgradeCombatRules(checkpoint),reload(s));assert.equal(target(checkpoint).conditions['called-opening'].callerId,actor(s).id);
});
