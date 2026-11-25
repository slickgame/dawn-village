import {isTechniqueLesson,previewTechniqueLesson,resolveTechniqueLesson} from './fieldTechniqueLessons.js';
import {attributeAssessment,attributeGain,attributeCeiling,grantAttributeMilestone} from './attributeGrowth.js';
import {ensureIntegratedRun} from './trainingIntegration.js';
import {fieldLearners} from './fieldPractice.js';
import {routeFieldState,routeFieldKey} from './routeFieldState.js';
import {rngFromSeed} from './generator.js';
import {addPractice,FIELD_TIERS} from './fieldChecks.js';
import {reconcileCarriedSupplies} from './carriedSupplies.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {combatGearStats} from './combatGearStats.js';
import {joninAttribute} from './joninAttributes.js';
import {TARGET_PRACTICE_EXERCISES,previewTargetPractice,resolveTargetPractice,targetPracticeChoices} from './targetPractice.js';

// Brief field calibration, not final balance. Reuses existing permanent progress.
export const FUNDAMENTALS={
 throwing:{title:'Target Practice',intro:'A weathered target stands beside the stream.',options:TARGET_PRACTICE_EXERCISES},
 control:{title:'One More Step',intro:'A shallow stretch of water offers a chance to steady chakra through the feet. Practice stays close to the bank.',options:{
  edge:{title:'Practice at the edge',detail:'One shinobi · up to +1 Control · −3 chakra · +2 fatigue.',roles:['Learner'],gain:1,fatigue:2,chakra:3},
  crossing:{title:'Try a short crossing',detail:'One shinobi · up to +0.5–2 Control · −5 chakra · +4 fatigue. A slip means wet feet, no HP loss.',roles:['Learner'],gain:2,fatigue:4,chakra:5},
  coached:{title:'Ask for coaching',detail:'Learner: up to +1.5 Control, −3 chakra, +2 fatigue. Qualified coach: −2 chakra, +1 fatigue.',roles:['Learner','Coach'],gain:1.5,fatigue:2,chakra:3}}},
 aid:{title:'A Small Wound, a Steady Hand',intro:'The squad pauses to review field care. Treat a minor wound, or study a medical technique with a qualified teacher.',options:{
  medical:{title:'Practice Healing Palm',detail:'Known Healing Palm and medical foundations · −10 chakra · +3 fatigue. Restore up to 20 HP and practice the technique.',roles:['Healer','Patient']},
  learn:{title:'Learn Healing Palm',detail:'Learner: 45 Control and 50 Medical Arts aptitude. Qualified teacher knows Healing Palm at 70 proficiency. +25 learning; −4 chakra and +3 fatigue each. No healing during instruction.',roles:['Learner','Teacher']},
  bandage:{title:'Clean and dress the wound',detail:'One helper and one conscious teammate · one First Aid Kit · +2 helper fatigue. Restores up to 38 HP and practices ordinary field medicine.',roles:['Helper','Patient'],gain:2,fatigue:2,chakra:0}}}
};
const JONIN_ID='player-jonin';
export const CONTROL_CROSSING_SLIP_CHANCE=.35;
const CONTROL_CROSSING_SLIP_GAIN=.5;
const dev=(r,id)=>id===JONIN_ID?r.jonin:r.squad.find(s=>s.id===id)?.development;
const student=(r,id)=>r.squad.find(s=>s.id===id);
const skillValue=s=>Math.max(0,FIELD_TIERS.indexOf(s?.tier||'Untrained'))*100+Number(s?.progress||0);
export function fundamentalMembers(r){return fieldLearners(r);}

export function controlTrainingScore(run,id){
 return id===JONIN_ID?joninAttribute(run.jonin,'Control'):Number(student(run,id)?.hidden?.attributes?.Control||0);
}

function controlTrainingProfile(run,actor){
 if(actor.id!==JONIN_ID)return student(run,actor.id);
 return {
  rank:'Jōnin',development:run.jonin,
  hidden:{attributes:{Control:controlTrainingScore(run,actor.id)}},
  equipmentLoadout:run.jonin.equipmentLoadout,
 };
}

function resolveControlPractice(run,actor,exercise,slipped,change){
 const profile=controlTrainingProfile(run,actor),progress=profile.development;
 const amount=slipped?CONTROL_CROSSING_SLIP_GAIN:FUNDAMENTALS.control.options[exercise].gain;
 change.after=attributeGain(profile,'Control',amount,{missionRank:run.missions.activeMission.rank}).after;

 if(actor.id===JONIN_ID)run.jonin.attributes={...run.jonin.attributes,Control:change.after};
 else{
  profile.hidden.attributes={...profile.hidden.attributes,Control:change.after};
  if(profile.visible.attributes.Control!=='Unknown')profile.visible.attributes.Control=attributeAssessment(change.after);
 }
 if(actor.baseStats)actor.baseStats={...actor.baseStats,Control:change.after};
 actor.stats={...actor.stats,Control:combatGearStats({Control:change.after},profile.equipmentLoadout).Control};

 if(exercise!=='crossing'||slipped)return null;
 progress.successfulCrossings=Number(progress.successfulCrossings||0)+1;
 if(progress.successfulCrossings<5||progress.attributeMilestones?.includes('steady-footing'))return null;
 const milestone=grantAttributeMilestone(profile,'Control','steady-footing',2);
 const ceiling=attributeCeiling(milestone,'Control');
 progress.attributeMilestones=milestone.development.attributeMilestones;
 progress.attributeCapBonuses=milestone.development.attributeCapBonuses;
 return {name:'Steady footing',text:`${actor.name} completes five steady crossings. Control ceiling +2 (${ceiling}).`};
}

export function previewFundamental(input,c){
 if(c.mode==='throwing')return previewTargetPractice(input,c);
 if(isTechniqueLesson(c))return previewTechniqueLesson(input,c);
 const r=ensureIntegratedRun(input),spec=FUNDAMENTALS[c.mode]?.options[c.exercise],fail=reason=>({ok:false,reason});
 if(!spec)return fail('Choose an available exercise.');
 const members=fundamentalMembers(r),a=members.find(x=>x.id===c.actorId),b=members.find(x=>x.id===c.partnerId),s=routeFieldState(r);
 if(!a||spec.roles.length===2&&(!b||a.id===b.id))return fail('Choose the required distinct, available participants.');
 const costs=[a,...(spec.roles.length===2?[b]:[])].map((x,i)=>({id:x.id,name:x.name,role:spec.roles[i],chakraBefore:x.chakra,chakra:i===1&&c.mode==='aid'?0:i===1&&c.exercise==='coached'?2:spec.chakra,fatigueBefore:x.fatigue,fatigue:i===1&&c.mode==='aid'?0:i===1&&c.exercise==='coached'?1:spec.fatigue}));
 if(costs.some(x=>x.chakraBefore<x.chakra||x.fatigueBefore+x.fatigue>100))return fail('Participants need enough chakra and room for the fatigue cost.');
 let changes=[],supply=null,healing=null;
 if(c.mode==='control'){
  const ninja=controlTrainingProfile(r,a);
  const rank={missionRank:r.missions.activeMission.rank};
  const {before,after,ceiling,multiplier}=attributeGain(ninja,'Control',spec.gain,rank);
  if(before>=ceiling)return fail(`${a.name} has reached their ${ninja.rank} Control ceiling (${ceiling}).`);
  if(c.exercise==='coached'&&(Number(b.stats?.Control||0)<70||Number(b.stats?.Control||0)<=before))return fail('The coach needs at least 70 Control and more Control than the learner.');
  const afterMin=c.exercise==='crossing'?attributeGain(ninja,'Control',CONTROL_CROSSING_SLIP_GAIN,rank).after:after;
  changes=[{id:a.id,name:a.name,label:'Chakra control',before,after,afterMin,ceiling,multiplier}];
 }
 if(c.mode==='aid'){
  if(!(s.inventory?.['first-aid-kit']>0))return fail('Pack a First Aid Kit before departure or find one along the route.');
  if(b.hp>=b.maxHp||b.maxHp-b.hp>FIELD_ITEM_LIBRARY['first-aid-kit'].amount)return fail('Choose a conscious teammate with a minor wound (1–38 missing HP).');
  const old=a.fieldSkills?.['Field Medicine'],before=skillValue(old),after=skillValue(addPractice(a.fieldSkills||{}, {'Field Medicine':spec.gain})['Field Medicine']);
  if(after>before){const updated=addPractice(a.fieldSkills||{}, {'Field Medicine':spec.gain})['Field Medicine'];changes=[{id:a.id,name:a.name,label:'Field Medicine',before,after,afterMin:after,beforeText:`${old?.tier||'Untrained'} ${old?.progress||0}/100`,afterText:`${updated.tier} ${updated.progress}/100`}];}
  supply={id:'first-aid-kit',label:'First Aid Kit',before:s.inventory['first-aid-kit'],after:s.inventory['first-aid-kit']-1};
  healing={id:b.id,name:b.name,before:b.hp,after:Math.min(b.maxHp,b.hp+FIELD_ITEM_LIBRARY['first-aid-kit'].amount)};
 }
 return {ok:true,kind:'fundamental',mode:c.mode,exercise:c.exercise,tool:c.tool||null,changes,costs,supply,healing};
}
export function fundamentalChoices(r,mode,exercise){
 if(mode==='throwing')return targetPracticeChoices(r,exercise);
 const spec=FUNDAMENTALS[mode]?.options[exercise];if(!spec)return [];
 const members=fundamentalMembers(r),out=[];
 for(const a of members)for(const b of spec.roles.length===2?members:[null]){
  const c={mode,exercise,actorId:a.id,partnerId:b?.id||null,tool:null};if(previewFundamental(r,c).ok)out.push(c);
 }
 return out;
}
export function fundamentalAvailable(r,mode){return Object.keys(FUNDAMENTALS[mode].options).some(e=>fundamentalChoices(r,mode,e).length);}
export function resolveFundamental(input,c){
 if(c.mode==='throwing')return resolveTargetPractice(input,c);
 if(isTechniqueLesson(c))return resolveTechniqueLesson(input,c);
 const p=previewFundamental(input,c);if(!p.ok)return {...p,run:input};
 let run=structuredClone(ensureIntegratedRun(input)),state=routeFieldState(run);
 const seed=run.missions.activeMission.id+':'+state.routeMap.active+':fundamentals:'+c.exercise;
 let text;
 if(c.mode==='control'){
  const x=p.changes[0];
  const actor=state.actors.find(a=>a.id===x.id);
  if(c.exercise==='crossing')p.slipped=rngFromSeed(`${seed}:${x.id}`)()<CONTROL_CROSSING_SLIP_CHANCE;
  const milestone=resolveControlPractice(run,actor,c.exercise,p.slipped,x);
  if(milestone)p.milestone=milestone;
  text=c.exercise==='coached'?`${p.costs[1].name} spots the uneven chakra flow. ${x.name} adjusts it and holds a steadier step.`:p.slipped?`${x.name} slips into the shallows, resets at the bank, and manages a steadier first step. Only their feet get wet.`:`${x.name} steadies the chakra through their feet and holds the next step without rushing.`;
 }
 if(c.mode==='aid'){
  const helper=state.actors.find(a=>a.id===c.actorId),patient=state.actors.find(a=>a.id===c.partnerId);
  helper.fieldSkills=addPractice(helper.fieldSkills||{}, {'Field Medicine':2});
  const owner=c.actorId==='player-jonin'?run.jonin:student(run,c.actorId);owner.fieldSkills=structuredClone(helper.fieldSkills);
  state.inventory['first-aid-kit']--;patient.hp=p.healing.after;
  run.missions.activeMission[routeFieldKey(run)]=reconcileCarriedSupplies(state);state=routeFieldState(run);
  text=`${helper.name} cleans and dresses ${patient.name}’s wound. The dressing holds snugly, and the squad packs away the remaining supplies.`;
 }
 if(p.milestone)text+=' '+p.milestone.text;
 for(const cost of p.costs){const d=dev(run,cost.id),actor=state.actors.find(a=>a.id===cost.id);d.fatigue=cost.fatigueBefore+cost.fatigue;actor.chakra-=cost.chakra;if(cost.role!=='Patient')d.history=[...(d.history||[]),{type:'Field Practice',day:run.day,mission:run.missions.activeMission.title,text,changes:p.changes.filter(x=>x.id===cost.id)}];}
 return {ok:true,run,outcome:{...p,text}};
}
