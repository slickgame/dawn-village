import {physicalTeacherQualified,applyTeachingPractice} from './physicalTeaching.js';
import {equipmentCapabilities} from './equipment.js';
import {STARTER_NEW_LESSONS} from './starterCurriculum.js';
import {medicalFoundations} from './fieldTechniqueLessons.js';
import {resolveFieldBreakthroughs} from './fieldBreakthroughs.js';
import {previewSparring,rollSparring,sparringRelationships,SPARRING_EXERCISES} from './sparringPractice.js';
import {routeFieldState,routeFieldKey,routeLog} from './routeFieldState.js';
import {ensureIntegratedRun} from './trainingIntegration.js';
import {fieldLearners,affinityFor,FIELD_PRACTICE_BALANCE} from './fieldPractice.js';
import {getJoninKnownTechniqueLabels,grantStudentTechniqueProgress,studentProgressGrantRestriction} from './techniqueLearning.js';
import {proficiencyScoreForActor} from './jutsuProficiency.js';
import {techniqueByLabel} from './techniques.js';

export const PAIRED_INSTRUCTION_XP = 3;

// Conservative transferable pool until the full D-rank curriculum is approved.
export const FIELD_LESSONS=[...new Set([...STARTER_NEW_LESSONS,'Steadying Touch','Guard Recovery','Mobility Recovery','Strength Recovery','Clear Sight','Nerve Release','Burn Treatment','Healing Palm','Water Jet','Focused Gust','Static Touch','Earthen Brace','Kunai Feint','Shuriken Fan','Senbon Pin','Projected Strike','Chakra Burst','Ember Shot','Cinder Veil','Water Bullet','Flowing Guard','Wind Cutter','Gale Step','Stone Spear','Earthen Guard','Spark Needle','Flash Step','False Sound','Distracting Image'])];
const student=(r,id)=>r.squad.find(s=>s.id===id);
const development=(r,id)=>id==='player-jonin'?r.jonin:student(r,id)?.development;
const known=(r,id)=>id==='player-jonin'?getJoninKnownTechniqueLabels(r.jonin):student(r,id)?.visible?.techniques||[];
const score=(r,id,label)=>proficiencyScoreForActor(id==='player-jonin'?{kind:'jonin',jonin:r.jonin,affinity:affinityFor(r,id)}:{kind:'genin',sourceStudent:student(r,id),affinity:affinityFor(r,id)},label);
export function previewPairedPractice(input,c){
 const r=ensureIntegratedRun(input),members=fieldLearners(r),a=members.find(x=>x.id===c.actorId),b=members.find(x=>x.id===c.partnerId);
 if(c.mode==='spar')return previewSparring(r,c);
 const fail=reason=>({ok:false,reason});
 if(c.mode!=='teach')return fail('Choose a paired exercise.');
 if(!a||!b||a.id===b.id)return fail('Choose two different, available deployed ninjas.');
 if(c.mode==='teach'&&b.id==='player-jonin')return fail('Choose a student to receive instruction.');
 const fatigue=3,chakra=4;
 if([a,b].some(x=>x.fatigue+fatigue>100||x.chakra<chakra))return fail('Both participants need enough chakra and room for the fatigue cost.');
 let changes=[];
  const t=techniqueByLabel(c.technique);
  if(!FIELD_LESSONS.includes(c.technique)||!t||!known(r,a.id).includes(c.technique))return fail('Choose a transferable technique the teacher knows.');
  const physical=['Taijutsu','Weapon Arts'].includes(t.category);
  if(physical){
   if(!physicalTeacherQualified(r,a.id,c.technique))return fail(c.technique==='Heel Pivot'?'The teacher needs 16 recorded Heel Pivot uses or four safe practice sessions after learning it.':'The teacher needs 16 recorded uses of this physical technique.');
  }else if(score(r,a.id,c.technique)<70)return fail('The teacher needs at least 70% proficiency in this technique.');
  if(t.category==='Medical'&&(!medicalFoundations(r,a.id)||!medicalFoundations(r,b.id)))return fail('Both participants need medical foundations.');
  const hasTool=member=>{
   const loadout=member.id==='player-jonin'?r.jonin.equipmentLoadout:student(r,member.id)?.equipmentLoadout;
   const gear=equipmentCapabilities(loadout);
   return (t.requiredEquipment||[]).every(item=>gear.includes(item))&&(['Blade','Staff'].includes(t.weaponSkill)||member.supplies?.[t.weaponSkill]>0);
  };
  if(t.weaponSkill&&(Number(student(r,b.id)?.hidden?.toolFamiliarity?.[t.weaponSkill]||0)<55||!hasTool(a)||!hasTool(b)))return fail('Requires 55 learner tool familiarity and compatible equipment for both participants; throwing tools also need carried ammunition.');
  if(t.element&&affinityFor(r,b.id)!==t.element)return fail(`The learner needs ${t.element} affinity.`);
  if(Number(b.stats?.Control||0)<25)return fail('The learner needs at least 25 chakra control.');
  const shared=known(r,b.id).includes(c.technique);
  if(shared&&physical)return fail('This physical technique is already learned. Develop it through use or sparring.');
  if(shared&&score(r,a.id,c.technique)<=score(r,b.id,c.technique))return fail('Choose a teacher more proficient than the learner.');
  const restriction=!shared&&studentProgressGrantRestriction(student(r,b.id),t);
  if(restriction)return fail(restriction);
  const before=shared?score(r,b.id,c.technique):Number(development(r,b.id).techniqueProgress?.[c.technique]||0);
  const copy=structuredClone(r),d=development(copy,b.id);d.techniquePracticeXp={...d.techniquePracticeXp,[c.technique]:Number(d.techniquePracticeXp?.[c.technique]||0)+PAIRED_INSTRUCTION_XP};
  const after=shared?score(copy,b.id,c.technique):Math.min(100,before+(t.rank==='D'?FIELD_PRACTICE_BALANCE.learning:10));
  if(after<=before)return fail('No further progress is available from this lesson.');
  changes=[{id:b.id,name:b.name,label:c.technique+(shared?' proficiency':' learning'),before,after,learning:!shared,learned:!shared&&after>=100}];
 return {ok:true,changes,costs:[a,b].map(x=>({id:x.id,name:x.name,chakraBefore:x.chakra,chakra,fatigueBefore:x.fatigue,fatigue})),text:`${a.name} demonstrates ${c.technique}, then watches ${b.name} repeat the difficult step.`};
}
export function pairedChoices(run,mode,exercise=null){
 const members=fieldLearners(run),choices=[];
 for(const a of members)for(const b of members){
  if(a.id===b.id)continue;
  for(const kind of mode==='spar'?(exercise?[exercise]:Object.keys(SPARRING_EXERCISES)):[null])for(const technique of mode==='teach'?FIELD_LESSONS:[null]){const c={mode,exercise:kind,actorId:a.id,partnerId:b.id,technique};if(previewPairedPractice(run,c).ok)choices.push(c);}
 }
 return choices;
}
export function resolvePairedPractice(input,c){
 let preview=previewPairedPractice(input,c);if(!preview.ok)return {...preview,run:input};
 let run=structuredClone(ensureIntegratedRun(input));
 if(c.mode==='spar')preview=rollSparring(run,preview);
 let relationships=[];
 if(c.mode==='spar'){const bond=sparringRelationships(run,preview);run=bond.run;preview.text=bond.text;relationships=bond.relationships;}
 for(const change of preview.changes){
  const d=development(run,change.id);
  if(c.mode==='spar'){
   d.proficiencies={...d.proficiencies,Taijutsu:change.after};
   d.combatTrainingGains={...d.combatTrainingGains,Taijutsu:Number(d.combatTrainingGains?.Taijutsu||0)+change.after-change.before};
  }else if(change.learning){
   const result=grantStudentTechniqueProgress(student(run,change.id),c.technique,change.after-change.before,{type:c.actorId==='player-jonin'?'Jonin Instruction':'Peer Instruction',day:run.day,detail:'Field lesson'});
   run.squad=run.squad.map(s=>s.id===change.id?result.student:s);
  }else d.techniquePracticeXp={...d.techniquePracticeXp,[c.technique]:Number(d.techniquePracticeXp?.[c.technique]||0)+PAIRED_INSTRUCTION_XP};
 }
 for(const cost of preview.costs){
  const d=development(run,cost.id),actor=routeFieldState(run).actors.find(a=>a.id===cost.id);
  d.fatigue=cost.fatigueBefore+cost.fatigue;actor.chakra-=cost.chakra;if(cost.hpLoss)actor.hp-=cost.hpLoss;actor.techniques=[...new Set([...(actor.techniques||[]),...known(run,cost.id)])];
  d.history=[...(d.history||[]),{type:'Field Practice',day:run.day,text:preview.text,changes:preview.changes.filter(x=>x.id===cost.id)}];
 }
 applyTeachingPractice(run,preview.teachingPractice||[]);
 let discoveries=[];
 if(c.mode==='spar'){const result=resolveFieldBreakthroughs(run,preview.changes.map(x=>x.id));run=result.run;discoveries=result.discoveries;}
 return {ok:true,run,outcome:{kind:'paired',discoveries,teachingPractice:preview.teachingPractice||[],mode:c.mode,exercise:preview.exercise||null,relationships,technique:c.technique||null,changes:preview.changes,costs:preview.costs,text:preview.text,rows:[...preview.changes.map(x=>`${x.name}: ${x.label} ${x.before} → ${x.after}${x.learned?' (technique learned)':x.learning?' (learning progress)':''}`),...preview.costs.map(x=>`${x.name}: chakra ${x.chakraBefore} → ${x.chakraBefore-x.chakra}; fatigue ${x.fatigueBefore} → ${x.fatigueBefore+x.fatigue}`)]}};
}
