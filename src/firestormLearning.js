import {activeFireWalls} from './fireWall.js';
import {FIRESTORM_RECIPE,comboPairKey,comboTeamKey} from './firestormReservation.js';
import {firestormTrainingPairs} from './firestormTraining.js';
const sample=text=>{let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)/4294967296;};
// Called only after a real Vacuum Pull succeeds across an active allied wall.
export function recordFirestormOverlap(state,wind,target,from,to){
 if(wind.side!=='ally'||from===to)return;
 const boundary=[from,to].sort((a,b)=>['Front','Mid','Back'].indexOf(a)-['Front','Mid','Back'].indexOf(b)).join('-');
 for(const wall of activeFireWalls(state).filter(w=>w.boundary===boundary&&w.side===target.side&&w.ownerId!==wind.id)){
  const fire=state.combatants.find(a=>a.id===wall.ownerId&&a.side===wind.side&&a.actions?.some(m=>m.id==='fire-wall'));
  if(!fire||!wind.actions?.some(m=>m.id==='vacuum-pull'))continue;
  const id=JSON.stringify([wall.id,wind.id,wind.conditionTurn||0]);
  if(wind.firestormOverlapEvents?.some(e=>e.id===id))continue;
  wind.firestormOverlapEvents=[...(wind.firestormOverlapEvents||[]),{id,fireId:fire.id,windId:wind.id,boundary}].slice(-40);
 }
}
export function firestormLearningEvidence(battle){
 return {overlaps:(battle.combatants||[]).filter(a=>a.side==='ally').flatMap(a=>a.firestormOverlapEvents||[]),successes:(battle.firestormSettlements||[]).filter(s=>s.status==='succeeded'&&battle.firestormEffectReceipts?.[s.id]&&battle.combatants.some(a=>a.id===s.primerId&&a.side==='ally')).map(s=>({fireId:s.primerId,windId:s.partnerId}))};
}
export function applyFirestormBattleLearning(run,report,awardDrill){
 if(!report?.completed||!report.id||run.firestormLearningReceipts?.[report.id])return run;
 const evidence=report.firestormLearning;if(!evidence)return run;
 const eligible=new Map(firestormTrainingPairs(run).map(ids=>[comboTeamKey(...ids),ids]));
 const next={...run,comboKnowledge:structuredClone(run.comboKnowledge||{}),pairChemistry:{...run.pairChemistry},firestormMentorOffers:structuredClone(run.firestormMentorOffers||{}),firestormFieldPractice:{...run.firestormFieldPractice},firestormLearningReceipts:{...run.firestormLearningReceipts,[report.id]:true}};
 const seen=new Set();
 for(const event of evidence.overlaps||[]){const key=comboTeamKey(event.fireId,event.windId);if(seen.has(key)||!eligible.has(key))continue;seen.add(key);
  const ids=eligible.get(key),pair=comboPairKey(...ids),chem=Math.min(100,Number(next.pairChemistry[pair]||0)+2);next.pairChemistry[pair]=chem;
  const practices=Number(next.firestormFieldPractice[key]||0)+1;next.firestormFieldPractice[key]=practices;
  if(chem>=35&&!next.comboKnowledge[key]?.learned&&sample(`${run.seed}|${report.id}|${key}`)<.05)next.comboKnowledge[key]={learned:true,drill:0,route:'battlefield-breakthrough',learnedDay:run.day};
  // WORKING earned referral: three distinct completed field reports.
  if(chem>=35&&practices>=3&&!next.comboKnowledge[key]?.learned&&!next.firestormMentorOffers[key])next.firestormMentorOffers[key]={teacherId:'advanced-elemental-team-mentor',accepted:true,progress:0,requiredDays:2,sourceReportId:report.id};
 }
 const practiced=new Set();
 for(const {fireId,windId} of evidence.successes||[]){
  const key=comboTeamKey(fireId,windId);
  if(practiced.has(key)||!eligible.has(key)||!next.comboKnowledge[key]?.learned)continue;
  practiced.add(key);
  if(awardDrill){
   if(!awardDrill(next,FIRESTORM_RECIPE.id,fireId,windId))continue;
  }else{
   next.comboKnowledge[key].drill=Math.min(100,Number(next.comboKnowledge[key].drill||0)+2);
  }
  const pair=comboPairKey(fireId,windId);
  next.pairChemistry[pair]=Math.min(100,Number(next.pairChemistry[pair]||0)+2);
 }
 return next;
}
export function trainFirestormMentorDay(run,day){
 const token=String(day);if(run.firestormMentorReceipts?.[token])return run;
 const next={...run,comboKnowledge:structuredClone(run.comboKnowledge||{}),firestormMentorOffers:structuredClone(run.firestormMentorOffers||{}),firestormMentorReceipts:{...run.firestormMentorReceipts,[token]:true}};let count=0;
 const seen=new Set();for(const ids of firestormTrainingPairs(run)){const key=comboTeamKey(...ids),offer=next.firestormMentorOffers[key];if(seen.has(key)||!offer?.accepted||offer.teacherId!=='advanced-elemental-team-mentor'||next.comboKnowledge[key]?.learned||Number(run.pairChemistry?.[comboPairKey(...ids)]||0)<35)continue;seen.add(key);
  offer.progress=Math.min(2,Number(offer.progress||0)+1);count++;
  if(offer.progress>=2)next.comboKnowledge[key]={learned:true,drill:0,route:'advanced-mentor',learnedDay:day};
 }
 next.firestormTrainingNote=count?'Earned mentor lesson completed. Two days teach the recipe; pair drills are still required.':'No eligible pair has an earned elemental mentor referral; no recipe granted.';return next;
}
export function firestormMentorAvailable(run){return firestormTrainingPairs(run).some(ids=>{const key=comboTeamKey(...ids),o=run.firestormMentorOffers?.[key];return o?.accepted&&o.teacherId==='advanced-elemental-team-mentor'&&!run.comboKnowledge?.[key]?.learned&&Number(run.pairChemistry?.[comboPairKey(...ids)]||0)>=35;});}
