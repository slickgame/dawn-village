import {RELATED_DISCOVERY_RULES,grantStudentTechniqueProgress} from './techniqueLearning.js';
import {buildGeninCombatProfile,techniqueByLabel} from './techniques.js';
import {fieldLearners} from './fieldPractice.js';
import {routeFieldState} from './routeFieldState.js';
import {rngFromSeed} from './generator.js';

// Initial field pool reuses existing combat discoveries and their prerequisites.
// Wider Ninjutsu/Genjutsu event pools and final balance remain deferred.
export const FIELD_BREAKTHROUGH_CHANCE=.05;
const TARGETS=new Set(['Driving Strike','Guard Break']);
export function eligibleFieldBreakthroughs(run,actorId){
 const student=run.squad.find(s=>s.id===actorId);
 if(!student||!fieldLearners(run).some(a=>a.id===actorId))return [];
 const available=new Set(buildGeninCombatProfile(student).actions.map(t=>t.label));
 const deployedKnown=new Set(routeFieldState(run).actors.find(a=>a.id===actorId)?.techniques||[]);
 return RELATED_DISCOVERY_RULES.filter(rule=>{
  const target=techniqueByLabel(rule.to);
  return TARGETS.has(rule.to)&&target?.rank==='D'&&target.category==='Taijutsu'&&target.combatUsable!==false&&available.has(rule.from)&&!available.has(rule.to)&&!deployedKnown.has(rule.to)&&!(Number(student.development?.techniqueProgress?.[rule.to]||0)>0)&&Number(student.development?.techniqueUsage?.[rule.from]||0)>=rule.minimumUses&&Number(student.hidden?.disciplineAptitudes?.Taijutsu||0)>=rule.minimumAptitude;
 }).map(rule=>({technique:rule.to,foundation:rule.from,progress:rule.progress}));
}
export function previewFieldBreakthroughs(run,learnerIds){
 return [...new Set(learnerIds)].map(id=>({id,name:run.squad.find(s=>s.id===id)?.name,chance:FIELD_BREAKTHROUGH_CHANCE,candidates:eligibleFieldBreakthroughs(run,id)})).filter(p=>p.candidates.length);
}
export function resolveFieldBreakthroughs(input,learnerIds){
 let run=input;const discoveries=[],state=routeFieldState(run),node=state?.routeMap?.active;
 if(!node||state.routeMap.nodes.find(n=>n.id===node)?.event!=='spar')return {run,discoveries};
 for(const preview of previewFieldBreakthroughs(run,learnerIds)){
  // Exercise, pair order and browsing do not change a learner's roll at this node.
  const random=rngFromSeed(run.missions.activeMission.id+':'+node+':field-breakthrough:'+preview.id);
  if(random()>=FIELD_BREAKTHROUGH_CHANCE)continue;
  const target=preview.candidates[Math.floor(random()*preview.candidates.length)];
  const student=run.squad.find(s=>s.id===preview.id);
  const text=`${student.name} notices a new way to follow through from ${target.foundation} and begins learning ${target.technique}.`;
  const granted=grantStudentTechniqueProgress(student,target.technique,target.progress,{type:'Self Discovery',sourceName:'A Friendly Bout',day:run.day,note:text});
  const updated={...granted.student,development:{...granted.student.development,history:[...(granted.student.development.history||[]),{type:'Field Breakthrough',day:run.day,mission:run.missions.activeMission.title,text,technique:target.technique,progress:granted.progress}]}};
  run={...run,squad:run.squad.map(s=>s.id===student.id?updated:s)};
  discoveries.push({id:student.id,name:student.name,technique:target.technique,foundation:target.foundation,before:granted.previous,after:granted.progress,text});
 }
 return {run,discoveries};
}
