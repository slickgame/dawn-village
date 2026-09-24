import {previewTeachingPractice} from './physicalTeaching.js';
import {previewFieldBreakthroughs} from './fieldBreakthroughs.js';
import {fieldLearners} from './fieldPractice.js';
import {routeFieldState} from './routeFieldState.js';
import {rngFromSeed} from './generator.js';
import {relationshipEdge,applyFieldRelationshipEvent} from './relationships.js';
// Provisional calibration. Coaching uses a coach and learner, not a third participant.
export const SPARRING_EXERCISES={
 technical:{title:'Technical sparring',gain:[2,2],fatigue:[4,4],summary:'Up to +2 Taijutsu proficiency each · +4 fatigue each',risk:'Controlled practice · No injury risk · No chakra cost',button:'Choose sparring pair'},
 hard:{title:'Harder sparring',gain:[1,4],fatigue:[6,8],summary:'+1–4 Taijutsu proficiency each · +6–8 fatigue each',risk:'20% chance per student of a glancing hit: lose 3% max HP, rounded up. No lasting injury or chakra cost.',button:'Choose harder sparring pair'},
 coached:{title:'Jōnin-coached practice',gain:[3,3],fatigue:[3,3],summary:'Learner: up to +3 Taijutsu · +3 fatigue. Coach: +2 fatigue.',risk:'Requires a deployed Taijutsu-qualified Jōnin · No injury risk · No chakra cost',button:'Choose coach and learner'}
};
const dev=(r,id)=>id==='player-jonin'?r.jonin:r.squad.find(s=>s.id===id)?.development;
const proficiency=(r,id)=>Number(dev(r,id)?.proficiencies?.Taijutsu||0);
const trait=(r,id)=>{const s=r.squad.find(s=>s.id===id);return id==='player-jonin'?r.jonin?.coreTrait:s?.hidden?.coreTrait||s?.coreTrait||s?.visible?.coreTrait;};
export const coachingLevel=r=>Math.max(Number(r.jonin?.proficiencies?.Taijutsu||0),[r.jonin?.primary,r.jonin?.secondary].includes('Taijutsu')?70:0);
export function previewSparring(r,c){
 const exercise=c.exercise||'technical',spec=SPARRING_EXERCISES[exercise],fail=reason=>({ok:false,reason});
 if(!spec)return fail('Choose a sparring exercise.');
 const members=fieldLearners(r),a=members.find(x=>x.id===c.actorId),b=members.find(x=>x.id===c.partnerId);
 if(!a||!b||a.id===b.id)return fail('Choose two different, available deployed ninjas.');
 const coached=exercise==='coached';
 if(coached){
  if(a.id!=='player-jonin'||b.id==='player-jonin')return fail('Choose the Jōnin as coach and a student as learner.');
  if(coachingLevel(r)<70||coachingLevel(r)<=proficiency(r,b.id))return fail('The Jōnin needs Taijutsu specialization or 70 proficiency, and must be more proficient than the learner.');
 }else if([a,b].some(x=>x.id==='player-jonin'))return fail('Choose two students for this bout.');
 const costs=[a,b].map((x,i)=>({id:x.id,name:x.name,chakraBefore:x.chakra,chakra:0,fatigueBefore:x.fatigue,fatigue:coached&&i===0?2:spec.fatigue[1],fatigueMin:coached&&i===0?2:spec.fatigue[0],...(exercise==='hard'?{hpBefore:x.hp,hpRisk:Math.max(1,Math.ceil(x.maxHp*.03)),hitChance:.2}:{})}));
 if(costs.some(x=>x.fatigueBefore+x.fatigue>100))return fail('Each participant needs room for the maximum fatigue cost.');
 if(costs.some(x=>x.hpRisk&&x.hpBefore<=x.hpRisk))return fail('A student needs more HP than the possible glancing hit costs. Choose safe practice or recover.');
 const changes=(coached?[b]:[a,b]).map(x=>{const before=proficiency(r,x.id);return {id:x.id,name:x.name,label:'Taijutsu proficiency',before,after:Math.min(100,before+spec.gain[1]),afterMin:Math.min(100,before+spec.gain[0])};});
 const teachingPractice=previewTeachingPractice(r,c,[a,b]);
 if(!teachingPractice.length&&changes.every(x=>x.before===x.after))return fail('No further progress is available from this exercise.');
 return {ok:true,exercise,changes,costs,teachingPractice,breakthroughPreview:previewFieldBreakthroughs(r,changes.map(x=>x.id)),text:coached?`${a.name} demonstrates the footwork, then corrects ${b.name} through a controlled exchange.`:`${a.name} and ${b.name} take turns attacking slowly and correcting their footing. They finish without injury.`};
}
export function rollSparring(r,p){
 const key=r.missions.activeMission.id+':'+routeFieldState(r).routeMap.active+':spar:'+p.exercise;
 const changes=p.changes.map(x=>({...x})),costs=p.costs.map(x=>({...x}));let text=p.text;
 if(p.exercise==='hard'){
  for(const x of changes){const random=rngFromSeed(key+':'+x.id);x.after=Math.min(100,x.before+1+Math.floor(random()*4));const cost=costs.find(c=>c.id===x.id);cost.fatigue=6+Math.floor(random()*3);cost.hpLoss=random()<cost.hitChance?cost.hpRisk:0;}
  text=costs.map(x=>x.hpLoss?`${x.name} mistimes a block and takes a glancing hit. The pair stops to reset; no lasting injury is sustained.`:`${x.name} keeps the faster exchanges controlled and finishes without a hit.`).join(' ');
 }
 return {...p,changes,costs,text};
}
export function sparringRelationships(input,p){
 let run=input,text=p.text;const relationships=[];
 const [a,b]=p.costs,ab=relationshipEdge(run,a.id,b.id),ba=relationshipEdge(run,b.id,a.id);
 const tense=ab.friction>=45||ba.friction>=45||ab.trust<20||ba.trust<20;
 const identity=run.missions.activeMission.id+':'+routeFieldState(run).routeMap.active+':spar-bond';
 const roll=rngFromSeed(identity+':'+[a.id,b.id].sort().join(':'))();let type,cause,from=a,to=b;
 if(!tense&&p.exercise==='coached'&&ba.trust>=32&&roll<.5){type='mentor-trust';from=b;to=a;cause=`${b.name} accepts ${a.name}’s correction and finds a steadier stance.`;}
 else if(!tense&&p.exercise==='hard'&&Math.abs(p.changes[0].before-p.changes[1].before)<=15&&[a,b].some(x=>['Competitive','Proud','Ambitious'].includes(trait(run,x.id)))&&!p.costs.some(x=>x.hpLoss)&&roll<.5){type='rivalry-inspiration';from=[a,b].find(x=>['Competitive','Proud','Ambitious'].includes(trait(run,x.id)));to=from.id===a.id?b:a;cause=`${from.name} enjoys the evenly matched exchanges with ${to.name} and wants a rematch.`;}
 else if(!tense&&p.exercise==='technical'&&[a,b].some(x=>trait(run,x.id)==='Patient')&&roll<.65){type='routine-cohesion';cause=`${a.name} and ${b.name} patiently accept each other’s corrections.`;}
 if(type){
  run=applyFieldRelationshipEvent(run,[{id:identity,type,positive:true,intensity:1,fromId:from.id,towardId:to.id,fromName:from.name,towardName:to.name,trigger:'A Friendly Bout',note:cause}]);
  for(const [x,y,before] of [[a,b,ab],[b,a,ba]]){const after=relationshipEdge(run,x.id,y.id),changes=['trust','respect','rivalry','friction','familiarity'].filter(k=>after[k]!==before[k]).map(k=>({label:k,before:before[k],after:after[k]}));if(changes.length)relationships.push({from:x.name,toward:y.name,cause,changes});}
  if(relationships.length)text+=' '+cause;
 }else if(tense)text+=' They keep the exercise practical; their earlier tension remains unresolved.';
 return {run,text,relationships};
}
