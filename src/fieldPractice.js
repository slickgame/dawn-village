import {routeFieldState,routeFieldKey,routeLog} from './routeFieldState.js';
import {ensureIntegratedRun} from './trainingIntegration.js';
import {getJoninKnownTechniqueLabels, grantStudentTechniqueProgress} from './techniqueLearning.js';
import {techniqueByLabel} from './techniques.js';
import {proficiencyScoreForActor} from './jutsuProficiency.js';

export const ELEMENT_EXERCISES = {
 Fire:{title:"The Bellows’ Breath",technique:'Ember Shot',exercise:'Maintain a small, steady flame.'},
 Wind:{title:'Between the Shutters',technique:'Focused Gust',exercise:'Keep a leaf suspended in a controlled breeze.'},
 Lightning:{title:'A Spark Across the Gap',technique:'Static Touch',exercise:'Maintain a weak current through practice conductors.'},
 Earth:{title:'The Wall That Holds',technique:'Earthen Brace',exercise:'Compact a small mound without cracking it.'},
 Water:{title:'An Opening in the Current',technique:'Water Jet',exercise:'Hold an even ribbon of water between containers.'}
};
// First playable calibration, not final balance. One resolved event per route node.
export const FIELD_PRACTICE_BALANCE={chakra:6,fatigue:4,nature:2,practiceXp:3,learning:10,control:25,handSigns:1,handFatigue:3};
const cap=n=>Math.max(0,Math.min(100,n));
const entity=(run,id)=>id==='player-jonin'?run.jonin:run.squad.find(s=>s.id===id);
const dev=(run,id)=>id==='player-jonin'?run.jonin:entity(run,id)?.development;
export const affinityFor=(run,id)=>id==='player-jonin'?run.jonin?.affinity:entity(run,id)?.hidden?.affinity;
const labels=(run,id)=>id==='player-jonin'?getJoninKnownTechniqueLabels(run.jonin):entity(run,id)?.visible?.techniques||[];
const score=(run,id,label)=>proficiencyScoreForActor(id==='player-jonin'?{kind:'jonin',jonin:run.jonin,affinity:affinityFor(run,id)}:{kind:'genin',sourceStudent:entity(run,id),affinity:affinityFor(run,id)},label);
export function fieldLearners(run,element=null){
 return (routeFieldState(run)?.actors||[]).filter(a=>a.hp>0&&entity(run,a.id)&&!entity(run,a.id)?.development?.injury&&(!element||affinityFor(run,a.id)===element)).map(a=>({...a,affinity:affinityFor(run,a.id),fatigue:Number(dev(run,a.id)?.fatigue||0),handSigns:Number(dev(run,a.id)?.handSignSpeed||50),nature:Number(dev(run,a.id)?.natureProficiencies?.[element]||0)}));
}
export function practiceTechniques(run,id,element){return labels(run,id).filter(label=>techniqueByLabel(label)?.element===element).map(label=>({label,score:score(run,id,label)}));}
export function previewFieldPractice(runInput,choice){
 const run=ensureIntegratedRun(runInput),{mode,element,actorId,technique}=choice,b=FIELD_PRACTICE_BALANCE;
 const actor=fieldLearners(run,mode==='hands'?null:element).find(a=>a.id===actorId);
 const fail=reason=>({ok:false,reason});
 if(!['hands','nature','known','learn'].includes(mode))return fail('Choose an exercise.');
 if(mode!=='hands'&&!ELEMENT_EXERCISES[element])return fail('Choose an element.');
 if(!actor)return fail('Choose an available deployed ninja with the required affinity.');
 const d=dev(run,actorId),chakra=mode==='hands'?0:b.chakra,fatigue=mode==='hands'?b.handFatigue:b.fatigue;
 if(actor.chakra<chakra)return fail('Not enough chakra for this exercise.');
 if(actor.fatigue+fatigue>100)return fail('This ninja needs rest before practicing.');
 let label,before,after;
 if(mode==='hands'){label='Hand-sign speed';before=actor.handSigns;after=cap(before+b.handSigns);}
 if(mode==='nature'){label=element+' nature proficiency';before=actor.nature;after=cap(before+b.nature);}
 if(mode==='known'){
  if(!practiceTechniques(run,actorId,element).some(t=>t.label===technique))return fail('Choose a compatible known jutsu.');
  label=technique+' proficiency';before=score(run,actorId,technique);
  const copy=structuredClone(run),next=dev(copy,actorId);next.techniquePracticeXp={...next.techniquePracticeXp,[technique]:Number(next.techniquePracticeXp?.[technique]||0)+b.practiceXp};after=score(copy,actorId,technique);
 }
 if(mode==='learn'){
  const target=ELEMENT_EXERCISES[element].technique;
  if(labels(run,actorId).includes(target))return fail('This technique is already known. Choose known-jutsu practice.');
  if(Number(actor.stats?.Control||0)<b.control)return fail(`Requires chakra control ${b.control} for this exercise.`);
  label=target+' learning';before=Number(d.techniqueProgress?.[target]||0);
  // Proposed techniques remain research until a combat definition exists.
  after=Math.min(techniqueByLabel(target)?100:90,before+b.learning);
 }
 if(before===null||after===null||after<=before)return fail('No further development is available from this exercise.');
 return {ok:true,actorId,name:actor.name,label,before,after,chakra,fatigue,chakraBefore:actor.chakra,fatigueBefore:actor.fatigue,learning:mode==='learn',research:mode==='learn'&&!techniqueByLabel(ELEMENT_EXERCISES[element].technique)};
}
export function resolveFieldPractice(runInput,choice){
 const preview=previewFieldPractice(runInput,choice);if(!preview.ok)return {ok:false,run:runInput,reason:preview.reason};
 let run=structuredClone(ensureIntegratedRun(runInput));const {actorId,mode,element,technique}=choice,b=FIELD_PRACTICE_BALANCE,d=dev(run,actorId);
 d.fatigue=preview.fatigueBefore+preview.fatigue;
 if(mode==='hands'){
  d.handSignSpeed=preview.after;d.handSignTrainingXp=Number(d.handSignTrainingXp||0)+(preview.after-preview.before);
  if(actorId!=='player-jonin')d.proficiencies={...d.proficiencies,'Hand Signs':cap(Number(d.proficiencies?.['Hand Signs']||0)+preview.after-preview.before)};
 }
 if(mode==='nature')d.natureProficiencies={...d.natureProficiencies,[element]:preview.after};
 if(mode==='known')d.techniquePracticeXp={...d.techniquePracticeXp,[technique]:Number(d.techniquePracticeXp?.[technique]||0)+b.practiceXp};
 if(mode==='learn'){
  const target=ELEMENT_EXERCISES[element].technique;
  if(actorId!=='player-jonin'&&techniqueByLabel(target)){
   const result=grantStudentTechniqueProgress(entity(run,actorId),target,b.learning,{type:'Self Discovery',day:run.day,detail:'Field practice'});
   run.squad=run.squad.map(s=>s.id===actorId?result.student:s);
  }else{
   d.techniqueProgress={...d.techniqueProgress,[target]:preview.after};
   d.techniqueSources={...d.techniqueSources,[target]:[...(d.techniqueSources?.[target]||[]),{type:'Self Discovery',day:run.day,detail:'Field practice'}]};
   if(preview.after===100&&actorId==='player-jonin')run.jonin.knownTechniques=[...new Set([...labels(run,actorId),target])];
  }
 }
 const s=routeFieldState(run),a=s.actors.find(a=>a.id===actorId);a.chakra-=preview.chakra;a.techniques=[...new Set([...(a.techniques||[]),...labels(run,actorId)])];
 const text=mode==='hands'?`${a.name} slows the difficult transitions and finishes the sequence more cleanly.`:mode==='nature'?`${a.name} repeats the exercise until the chakra flow becomes steadier.`:mode==='known'?`${a.name} practices ${technique}, improving the control of its release.`:`${a.name} experiments with ${ELEMENT_EXERCISES[element].technique}. Further practice is needed.`;
 const updated=dev(run,actorId);updated.history=[...(updated.history||[]),{type:'Field Practice',day:run.day,mission:run.missions.activeMission.title,text,development:preview.label,gain:preview.after-preview.before}];
 return {ok:true,run,outcome:{...preview,text}};
}
