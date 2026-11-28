import {ensureIntegratedRun} from './trainingIntegration.js';
import {fieldLearners,affinityFor} from './fieldPractice.js';
import {routeFieldState} from './routeFieldState.js';
import {getJoninKnownTechniqueLabels,grantJoninTechniqueProgress,grantStudentTechniqueProgress} from './techniqueLearning.js';
import {proficiencyScoreForActor} from './jutsuProficiency.js';
export const HEALING_PALM_FIELD_PRACTICE_XP = 3;
const owner=(r,id)=>id==='player-jonin'?r.jonin:r.squad.find(s=>s.id===id);
const dev=(r,id)=>id==='player-jonin'?r.jonin:owner(r,id)?.development;
const known=(r,id)=>id==='player-jonin'?getJoninKnownTechniqueLabels(r.jonin):owner(r,id)?.visible?.techniques||[];
const score=(r,id,label)=>proficiencyScoreForActor(id==='player-jonin'?{kind:'jonin',jonin:r.jonin,affinity:affinityFor(r,id)}:{kind:'genin',sourceStudent:owner(r,id),affinity:affinityFor(r,id)},label);
export function medicalFoundations(r,id){const n=owner(r,id),a=fieldLearners(r).find(a=>a.id===id);return Number(a?.stats?.Control||0)>=45&&(id==='player-jonin'?['Medical','Medical Arts'].includes(n?.specialty):Number(n?.hidden?.specialtyAptitudes?.['Medical Arts']||0)>=50);}
export const isTechniqueLesson=c=>c.mode==='aid'&&['medical','learn'].includes(c.exercise);
export function previewTechniqueLesson(input,c){
 const r=ensureIntegratedRun(input),members=fieldLearners(r),a=members.find(x=>x.id===c.actorId),b=members.find(x=>x.id===c.partnerId),fail=reason=>({ok:false,reason});
 if(!a||!b||a.id===b.id)return fail('Choose the required distinct, available participants.');
 const learning=c.exercise==='learn',target='Healing Palm';
 if(!medicalFoundations(r,a.id))return fail('Requires 45 Control and 50 Medical Arts aptitude (or a Medical Arts Jōnin).');
 if(learning){
  if(!known(r,b.id).includes(target)||!medicalFoundations(r,b.id)||score(r,b.id,target)<70)return fail('The teacher must know Healing Palm, meet medical foundations, and have 70 proficiency.');
 }else if(!known(r,a.id).includes(target))return fail('The healer must already know Healing Palm.');
 else if(b.hp>=b.maxHp||b.maxHp-b.hp>38)return fail('Choose a conscious teammate with a minor wound (1–38 missing HP).');
 if(learning&&known(r,a.id).includes(target))return fail('This technique is already known.');
 const before=learning?Number(dev(r,a.id).techniqueProgress?.[target]||0):score(r,a.id,target);
 const joninLesson=learning&&a.id==='player-jonin'?grantJoninTechniqueProgress(r.jonin,target,25):null;
 if(joninLesson?.error)return fail(joninLesson.error);
 let after=joninLesson?.progress??Math.min(100,before+25);
 if(!learning){
  const practiceRun=structuredClone(r),progress=dev(practiceRun,a.id);
  progress.techniquePracticeXp={...progress.techniquePracticeXp,[target]:Number(progress.techniquePracticeXp?.[target]||0)+HEALING_PALM_FIELD_PRACTICE_XP};
  after=score(practiceRun,a.id,target);
 }
 const costs=[{id:a.id,name:a.name,role:learning?'Learner':'Healer',chakraBefore:a.chakra,chakra:learning?4:10,fatigueBefore:a.fatigue,fatigue:3},{id:b.id,name:b.name,role:learning?'Teacher':'Patient',chakraBefore:b.chakra,chakra:learning?4:0,fatigueBefore:b.fatigue,fatigue:learning?3:0}];
 if(costs.some(x=>x.chakraBefore<x.chakra||x.fatigueBefore+x.fatigue>100))return fail('Not enough chakra or fatigue capacity.');
 return {ok:true,kind:'fundamental',mode:c.mode,exercise:c.exercise,tool:c.tool||null,technique:target,learning,learned:learning&&after>=100,changes:after>before?[{id:a.id,name:a.name,label:target+(learning?' learning':' proficiency'),before,after,afterMin:after}]:[],costs,supply:null,healing:!learning?{id:b.id,name:b.name,before:b.hp,after:Math.min(b.maxHp,b.hp+20)}:null};
}
export function resolveTechniqueLesson(input,c){
 const p=previewTechniqueLesson(input,c);if(!p.ok)return {...p,run:input};
 let r=structuredClone(ensureIntegratedRun(input));
 if(p.learning){
  const source={type:'Peer Instruction',sourceName:p.costs[1].name,day:r.day,note:'Field lesson'};
  if(c.actorId==='player-jonin')r.jonin=grantJoninTechniqueProgress(r.jonin,p.technique,25,source).jonin;
  else {
   const {student}=grantStudentTechniqueProgress(owner(r,c.actorId),p.technique,25,source);
   r.squad=r.squad.map(s=>s.id===c.actorId?student:s);
  }
 }else {const d=dev(r,c.actorId);d.techniquePracticeXp={...d.techniquePracticeXp,[p.technique]:Number(d.techniquePracticeXp?.[p.technique]||0)+HEALING_PALM_FIELD_PRACTICE_XP};}
 const state=routeFieldState(r);if(p.healing)state.actors.find(a=>a.id===p.healing.id).hp=p.healing.after;
 const text=p.learning?`${p.costs[0].name} practices ${p.technique} under ${p.costs[1].name}’s supervision. ${p.learned?'The technique is now available in combat.':'Learning continues; the technique is not yet available in combat.'}`:`${p.costs[0].name} uses Healing Palm to ease ${p.costs[1].name}’s minor wound.`;
 for(const cost of p.costs){const d=dev(r,cost.id),a=state.actors.find(a=>a.id===cost.id);d.fatigue=cost.fatigueBefore+cost.fatigue;a.chakra-=cost.chakra;a.techniques=[...new Set([...(a.techniques||[]),...known(r,a.id)])];if(cost.role!=='Patient')d.history=[...(d.history||[]),{type:'Field Practice',day:r.day,text}];}
 return {ok:true,run:r,outcome:{...p,text}};
}
