import {fieldLearners} from './fieldPractice.js';
import {ensureIntegratedRun} from './trainingIntegration.js';
import {routeFieldState} from './routeFieldState.js';
import {rngFromSeed} from './generator.js';
import {relationshipEdge,applyFieldRelationshipEvent} from './relationships.js';

// Provisional field calibration. These brief exercises use existing training/combat growth.
export const HAND_EXERCISES={
 steady:{title:'Keep the rhythm',gain:[1,1],fatigue:[3,3],count:1},
 push:{title:'Push the sequence',gain:[.5,3],fatigue:[4,6],count:1},
 pair:{title:'Practice together',gain:[.5,.5],fatigue:[2,2],count:2}
};
const development=(r,id)=>id==='player-jonin'?r.jonin:r.squad.find(s=>s.id===id)?.development;
const trait=(r,id)=>id==='player-jonin'?r.jonin.coreTrait:r.squad.find(s=>s.id===id)?.hidden?.coreTrait;
export function handSignCandidates(input,exercise='steady'){
 const r=ensureIntegratedRun(input),spec=HAND_EXERCISES[exercise];
 if(!spec)return [];
 return fieldLearners(r).filter(a=>a.handSigns<100&&a.fatigue+spec.fatigue[1]<=100&&!development(r,a.id)?.injury);
}
export function previewHandSigns(input,choice){
 const r=ensureIntegratedRun(input),exercise=choice.exercise||'steady',spec=HAND_EXERCISES[exercise];
 const fail=reason=>({ok:false,reason});
 if(!spec)return fail('Choose a hand-sign exercise.');
 const ids=spec.count===2?[choice.actorId,choice.partnerId]:[choice.actorId];
 if(ids.some(id=>!id)||new Set(ids).size!==spec.count)return fail(spec.count===2?'Choose two different ninjas.':'Choose a ninja.');
 const members=handSignCandidates(r,exercise),actors=ids.map(id=>members.find(a=>a.id===id));
 if(actors.some(a=>!a))return fail('Each ninja must be available, able to develop and rested enough for the maximum fatigue cost.');
 const participants=actors.map(a=>({actorId:a.id,name:a.name,label:'Hand-sign speed',before:a.handSigns,after:Math.min(100,a.handSigns+spec.gain[1]),afterMin:Math.min(100,a.handSigns+spec.gain[0]),fatigueBefore:a.fatigue,fatigue:spec.fatigue[1],fatigueMin:spec.fatigue[0],chakraBefore:a.chakra,chakra:0}));
 return {ok:true,...participants[0],exercise,participants};
}
export function resolveHandSigns(input,choice){
 const preview=previewHandSigns(input,choice);if(!preview.ok)return {...preview,run:input};
 let run=structuredClone(ensureIntegratedRun(input));
 const mission=run.missions.activeMission,node=routeFieldState(run).routeMap?.active;
 // Event identity, never wall clock or browsing order, determines the demanding result.
 const random=rngFromSeed(mission.id+':'+node+':hand-signs:'+preview.exercise);
 let gain=HAND_EXERCISES[preview.exercise].gain[0],fatigue=HAND_EXERCISES[preview.exercise].fatigue[0],text;
 if(preview.exercise==='push'){
  const roll=random();[gain,fatigue]=roll<.3?[.5,6]:roll<.65?[1,5]:[3,4];
  text=gain===.5?`${preview.name} rushes a transition and slows down to untangle it. The extra effort brings only a small improvement.`:`${preview.name} holds the faster sequence together and finishes with cleaner transitions.`;
 }else if(preview.exercise==='pair')text=`${preview.participants.map(p=>p.name).join(' and ')} take turns setting the rhythm and repeating the difficult transitions.`;
 else text=`${preview.name} slows the difficult transitions and finishes the sequence more cleanly.`;
 const participants=preview.participants.map(p=>({...p,after:Math.min(100,p.before+gain),fatigue}));
 const relationships=[];
 if(preview.exercise==='pair'){
  const [a,b]=participants,edge=relationshipEdge(run,a.actorId,b.actorId),reverse=relationshipEdge(run,b.actorId,a.actorId);
  const tense=edge.friction>=45||reverse.friction>=45||edge.trust<20||reverse.trust<20;
  const reserved=[a,b].some(p=>['Reserved','Independent'].includes(trait(run,p.actorId)));
  const patient=[a,b].some(p=>trait(run,p.actorId)==='Patient');
  const chance=tense?0:Math.max(.1,Math.min(.85,(reserved?.2:patient?.65:.45)+((edge.trust+reverse.trust)/2-28)*.004));
  const bondRoll=rngFromSeed(mission.id+':'+node+':hands-pair:'+ [a.actorId,b.actorId].sort().join(':'))();
  if(bondRoll<chance){
   const cause=`${a.name} and ${b.name} accept each other’s corrections and find a rhythm they can both follow.`;
   run=applyFieldRelationshipEvent(run,[{id:mission.id+':'+node+':hands-pair',type:'routine-cohesion',positive:true,intensity:1,fromId:a.actorId,towardId:b.actorId,fromName:a.name,towardName:b.name,trigger:'Shared hand-sign practice',note:cause}]);
   for(const [from,to,before] of [[a,b,edge],[b,a,reverse]]){
    const after=relationshipEdge(run,from.actorId,to.actorId);
    const changes=['trust','respect','familiarity','rivalry','friction'].filter(k=>after[k]!==before[k]).map(k=>({label:k,before:before[k],after:after[k]}));
    if(changes.length)relationships.push({from:from.name,toward:to.name,cause,changes});
   }
   text+=' They appreciate each other’s corrections.';
  }else text+=tense?' They keep the exercise practical; earlier tension is still unresolved.':reserved?' They concentrate on their own movements and keep the conversation brief.':' They finish the drill and pack up as the rain eases.';
 }
 for(const p of participants){
  const d=development(run,p.actorId),delta=p.after-p.before;
  d.fatigue=p.fatigueBefore+p.fatigue;d.handSignSpeed=p.after;d.handSignTrainingXp=Number(d.handSignTrainingXp||0)+delta;
  if(p.actorId!=='player-jonin')d.proficiencies={...d.proficiencies,'Hand Signs':Math.min(100,Number(d.proficiencies?.['Hand Signs']||0)+delta)};
  d.history=[...(d.history||[]),{type:'Field Practice',day:run.day,mission:mission.title,text,development:p.label,gain:delta}];
 }
 return {ok:true,run,outcome:{...participants[0],kind:'hands',exercise:preview.exercise,participants,relationships,text}};
}
