import {getJoninKnownTechniqueLabels} from './techniqueLearning.js';
import {routeFieldState} from './routeFieldState.js';
const development=(r,id)=>id==='player-jonin'?r.jonin:r.squad.find(s=>s.id===id)?.development;
const known=(r,id)=>id==='player-jonin'?getJoninKnownTechniqueLabels(r.jonin):r.squad.find(s=>s.id===id)?.visible?.techniques||[];
export const HEEL_TEACHING_SESSIONS=4;
export function physicalTeacherQualified(run,id,label){
 if(!known(run,id).includes(label))return false;
 const d=development(run,id)||{};
 return id==='player-jonin'&&!d.techniqueSources?.[label]?.length||Number(d.techniqueUsage?.[label]||0)>=16||label==='Heel Pivot'&&(d.physicalTeachingPractice?.[label]?.length||0)>=HEEL_TEACHING_SESSIONS;
}
export function previewTeachingPractice(run,choice,members){
 if(!['technical','coached'].includes(choice.exercise||'technical'))return [];
 const node=routeFieldState(run)?.routeMap?.active,mission=run.missions?.activeMission?.id;
 if(!node||!mission)return [];
 const key=mission+':'+node;
 return members.filter(a=>known(run,a.id).includes('Heel Pivot')&&!physicalTeacherQualified(run,a.id,'Heel Pivot')).flatMap(a=>{
  const completed=development(run,a.id)?.physicalTeachingPractice?.['Heel Pivot']||[];
  return completed.includes(key)?[]:[{id:a.id,name:a.name,technique:'Heel Pivot',before:completed.length,after:Math.min(HEEL_TEACHING_SESSIONS,completed.length+1),key}];
 });
}
export function applyTeachingPractice(run,rows){
 for(const row of rows){const d=development(run,row.id);const old=d.physicalTeachingPractice?.[row.technique]||[];d.physicalTeachingPractice={...d.physicalTeachingPractice,[row.technique]:[...new Set([...old,row.key])].slice(0,HEEL_TEACHING_SESSIONS)};}
}
