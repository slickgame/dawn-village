import {isTechniqueLesson,previewTechniqueLesson,resolveTechniqueLesson} from './fieldTechniqueLessons.js';
import {attributeGain,attributeCeiling,grantAttributeMilestone} from './attributeGrowth.js';
import {ensureIntegratedRun} from './trainingIntegration.js';
import {fieldLearners} from './fieldPractice.js';
import {routeFieldState,routeFieldKey} from './routeFieldState.js';
import {rngFromSeed} from './generator.js';
import {addPractice,FIELD_TIERS} from './fieldChecks.js';
import {reconcileCarriedSupplies} from './carriedSupplies.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {combatGearStats} from './combatGearStats.js';

// Brief field calibration, not final balance. Reuses existing permanent progress.
export const FUNDAMENTALS={
 throwing:{title:'The Target Still Stands',intro:'An unused target stands beside the path. The squad can make a few careful throws and retrieve its tools.',options:{
  learn:{title:'Study a throwing technique',detail:'55 tool familiarity · +25 learning · −2 chakra · +3 fatigue. One tool or three shuriken required; all recovered.',roles:['Learner']},
  accuracy:{title:'Accuracy practice',detail:'One student · up to +1 tool familiarity · +2 fatigue. Tools recovered.',roles:['Learner'],gain:1,fatigue:2,chakra:0},
  pair:{title:'Take turns throwing',detail:'Two students · up to +1 familiarity and +2 fatigue each. Tools recovered.',roles:['Learner','Partner'],gain:1,fatigue:2,chakra:0},
  contest:{title:'Friendly target contest',detail:'Two students · up to +1–2 familiarity and +3 fatigue each. No stake or ammunition loss.',roles:['Learner','Partner'],gain:2,fatigue:3,chakra:0}}},
 control:{title:'One More Step',intro:'A shallow stretch of water offers a chance to steady chakra through the feet. Practice stays close to the bank.',options:{
  edge:{title:'Practice at the edge',detail:'One student · up to +1 Control · −3 chakra · +2 fatigue.',roles:['Learner'],gain:1,fatigue:2,chakra:3},
  crossing:{title:'Try a short crossing',detail:'One student · up to +0.5–2 Control · −5 chakra · +4 fatigue. A slip means wet feet, no HP loss.',roles:['Learner'],gain:2,fatigue:4,chakra:5},
  coached:{title:'Ask for coaching',detail:'Learner: up to +1.5 Control, −3 chakra, +2 fatigue. Qualified coach: −2 chakra, +1 fatigue.',roles:['Learner','Coach'],gain:1.5,fatigue:2,chakra:3}}},
 aid:{title:'A Small Wound, a Steady Hand',intro:'The squad pauses to review field care. Treat a minor wound, or study a medical technique with a qualified teacher.',options:{
  medical:{title:'Practice Healing Palm',detail:'Known Healing Palm and medical foundations · −10 chakra · +3 fatigue. Restore up to 20 HP and practice the technique.',roles:['Healer','Patient']},
  learn:{title:'Learn Healing Palm',detail:'Learner: 45 Control and 50 Medical Arts aptitude. Qualified teacher knows Healing Palm at 70 proficiency. +25 learning; −4 chakra and +3 fatigue each. No healing during instruction.',roles:['Learner','Teacher']},
  bandage:{title:'Clean and dress the wound',detail:'One helper and one conscious teammate · one First Aid Kit · +2 helper fatigue. Restores up to 38 HP and practices ordinary field medicine.',roles:['Helper','Patient'],gain:2,fatigue:2,chakra:0}}}
};
const dev=(r,id)=>id==='player-jonin'?r.jonin:r.squad.find(s=>s.id===id)?.development;
const student=(r,id)=>r.squad.find(s=>s.id===id);
const toolNames=['Kunai','Shuriken','Senbon'];
const skillValue=s=>Math.max(0,FIELD_TIERS.indexOf(s?.tier||'Untrained'))*100+Number(s?.progress||0);
export function fundamentalMembers(r){return fieldLearners(r);}
export function previewFundamental(input,c){
 if(isTechniqueLesson(c))return previewTechniqueLesson(input,c);
 const r=ensureIntegratedRun(input),spec=FUNDAMENTALS[c.mode]?.options[c.exercise],fail=reason=>({ok:false,reason});
 if(!spec)return fail('Choose an available exercise.');
 const members=fundamentalMembers(r),a=members.find(x=>x.id===c.actorId),b=members.find(x=>x.id===c.partnerId),s=routeFieldState(r);
 if(!a||spec.roles.length===2&&(!b||a.id===b.id))return fail('Choose the required distinct, available participants.');
 const costs=[a,...(spec.roles.length===2?[b]:[])].map((x,i)=>({id:x.id,name:x.name,role:spec.roles[i],chakraBefore:x.chakra,chakra:i===1&&c.mode==='aid'?0:i===1&&c.exercise==='coached'?2:spec.chakra,fatigueBefore:x.fatigue,fatigue:i===1&&c.mode==='aid'?0:i===1&&c.exercise==='coached'?1:spec.fatigue}));
 if(costs.some(x=>x.chakraBefore<x.chakra||x.fatigueBefore+x.fatigue>100))return fail('Participants need enough chakra and room for the fatigue cost.');
 let changes=[],supply=null,healing=null;
 if(c.mode==='throwing'){
  const learners=spec.roles.length===2?[a,b]:[a];
  if(!toolNames.includes(c.tool))return fail('Choose a throwing tool carried by each participant.');
  for(const x of learners){
   const ninja=student(r,x.id);if(!ninja)return fail('Choose students for this fundamentals drill.');
   if(!(x.supplies?.[c.tool]>0))return fail(`${x.name} has no ${c.tool} available.`);
   const before=Number(ninja.hidden?.toolFamiliarity?.[c.tool]||0);
   if(before>=100)return fail(`${x.name} has already reached the familiarity cap.`);
   changes.push({id:x.id,name:x.name,label:c.tool+' familiarity',before,after:Math.min(100,before+spec.gain),afterMin:Math.min(100,before+1)});
  }
 }
 if(c.mode==='control'){
  const ninja=student(r,a.id);if(!ninja)return fail('Choose a student to develop Control. A qualified Jōnin may coach.');
  const before=Number(ninja.hidden.attributes.Control);
  if(before>=attributeCeiling(ninja,'Control'))return fail(`This student has reached their ${ninja.rank} Control ceiling (${attributeCeiling(ninja,'Control')}).`);
  if(c.exercise==='coached'&&(Number(b.stats?.Control||0)<70||Number(b.stats?.Control||0)<=before))return fail('The coach needs at least 70 Control and more Control than the learner.');
  changes=[{id:a.id,name:a.name,label:'Chakra control',before,after:attributeGain(ninja,'Control',spec.gain,{missionRank:r.missions.activeMission.rank}).after,afterMin:attributeGain(ninja,'Control',c.exercise==='crossing'?.5:spec.gain,{missionRank:r.missions.activeMission.rank}).after,ceiling:attributeCeiling(ninja,'Control'),multiplier:attributeGain(ninja,'Control',spec.gain,{missionRank:r.missions.activeMission.rank}).multiplier}];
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
 const spec=FUNDAMENTALS[mode]?.options[exercise];if(!spec)return [];
 const members=fundamentalMembers(r),out=[];
 for(const a of members)for(const b of spec.roles.length===2?members:[null])for(const tool of mode==='throwing'?toolNames:[null]){
  const c={mode,exercise,actorId:a.id,partnerId:b?.id||null,tool};if(previewFundamental(r,c).ok)out.push(c);
 }
 return out;
}
export function fundamentalAvailable(r,mode){return Object.keys(FUNDAMENTALS[mode].options).some(e=>fundamentalChoices(r,mode,e).length);}
export function resolveFundamental(input,c){
 if(isTechniqueLesson(c))return resolveTechniqueLesson(input,c);
 const p=previewFundamental(input,c);if(!p.ok)return {...p,run:input};
 let run=structuredClone(ensureIntegratedRun(input)),state=routeFieldState(run);
 const seed=run.missions.activeMission.id+':'+state.routeMap.active+':fundamentals:'+c.exercise;
 let text;
 if(c.mode==='throwing'){
  const contest=c.exercise==='contest',rolls=p.changes.map(x=>({id:x.id,value:x.before+rngFromSeed(seed+':'+x.id)()*20}));
  const winner=contest?rolls.slice().sort((a,b)=>b.value-a.value)[0].id:null;
  for(const x of p.changes){x.after=Math.min(100,x.before+(contest&&x.id===winner?2:1));student(run,x.id).hidden.toolFamiliarity[c.tool]=x.after;}
  text=p.costs.map(x=>x.name).join(' and ')+(contest?' compare their groupings. '+p.costs.find(x=>x.id===winner).name+' lands the tighter group.':' repeat a few careful throws and correct their aim.')+' Every tool is retrieved before the squad leaves.';
 }
 if(c.mode==='control'){
  const x=p.changes[0],gain=c.exercise==='crossing'?(rngFromSeed(seed+':'+x.id)()<.35?.5:2):FUNDAMENTALS.control.options[c.exercise].gain;
  const ninja=student(run,x.id);x.after=attributeGain(ninja,'Control',gain,{missionRank:run.missions.activeMission.rank}).after;ninja.hidden.attributes.Control=x.after;
  if(c.exercise==='crossing'&&gain===2){ninja.development.successfulCrossings=Number(ninja.development.successfulCrossings||0)+1;if(ninja.development.successfulCrossings>=5&&!ninja.development.attributeMilestones?.includes('steady-footing')){const next=grantAttributeMilestone(ninja,'Control','steady-footing',2);run.squad=run.squad.map(n=>n.id===ninja.id?next:n);p.milestone={name:'Steady footing',text:`${ninja.name} completes five steady crossings. Control ceiling +2 (${attributeCeiling(next,'Control')}).`};}}
  if(ninja.visible.attributes.Control!=='Unknown')ninja.visible.attributes.Control=x.after>=68?'Excellent':x.after>=58?'Good':x.after>=48?'Average':x.after>=38?'Below Average':'Poor';
  const actor=state.actors.find(a=>a.id===x.id);
  if(actor.baseStats)actor.baseStats.Control=x.after;
  actor.stats.Control=combatGearStats({Control:x.after},ninja.equipmentLoadout).Control;
  text=c.exercise==='coached'?`${p.costs[1].name} spots the uneven chakra flow. ${x.name} adjusts it and holds a steadier step.`:c.exercise==='crossing'&&gain===.5?`${x.name} slips into the shallows, resets at the bank, and manages a steadier first step. Only their feet get wet.`:`${x.name} steadies the chakra through their feet and holds the next step without rushing.`;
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
