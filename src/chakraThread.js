import {effectiveValue} from './medicalMath.js';
import {illusionStat} from './illusionStats.js';
import {formationBandOf,formationMovementBlocked} from './formation.js';
import {windPath} from './windMovement.js';
// Numeric precision limits are working implementation values, not source locks.
export function threadPrecision(actor){
 const score=.5*effectiveValue(actor.stats?.Control)+.3*effectiveValue(actor.stats?.Chakra)+.2*effectiveValue(illusionStat(actor,'Perception'));
 return {score,supportedWeight:Math.min(5,1+score/25),range:Math.min(8,2+score/20),stability:Math.round(score)};
}
export const CHAKRA_THREAD={id:'chakra-thread',sourceId:'NIN-018',label:'Chakra Thread',category:'Ninjutsu',type:'Ninjutsu',tab:'Ninjutsu',menu:'Fight',branch:'General Ninjutsu',rank:'D',tp:1,cost:3,handSigns:0,cooldown:0,targetType:'self',targetLabel:'Selected authored light object / tool',basePower:0,accuracyBase:100,formula:'support',pose:'ninjutsu',tags:['Ninjutsu','Utility'],effect:'chakra-thread',combatUsable:true,runtimeReady:true,minimumDiscipline:20,requiredEquipment:[],duration:'One object interaction',prerequisiteText:'Fine chakra control; Ninjutsu 20',description:'Retrieve, Hold, Place or Stabilize an authored light object within the displayed weight/range limits. No living-body control, damage, free supplies or hereditary sensory feedback. Uses one main action.'};
const modes=['Retrieve','Hold','Place','Stabilize'];
export function threadOptions(state,actor){
 if(!actor||actor.hp<=0)return [];
 const p=threadPrecision(actor);
 return (state?.threadObjects||[]).flatMap(o=>{
  if(!o.id||!['object','tool'].includes(o.kind)||o.living||o.active===false||o.ownerId&&o.ownerId!==actor.id||o.side!==actor.side||o.band!==formationBandOf(actor)||!Number.isFinite(o.weightKg)||o.weightKg<0||o.weightKg>p.supportedWeight||!Number.isFinite(o.distanceMeters)||o.distanceMeters<0||o.distanceMeters>p.range)return [];
  return (o.interactions||[]).filter(i=>i.id&&modes.includes(i.mode)&&i.enabled!==false&&!i.completed&&Number(i.difficulty||0)<=p.stability).map(i=>({objectId:o.id,interactionId:i.id,mode:i.mode,label:`${o.label||o.id}: ${i.mode}`,precision:p}));
 });
}
export function threadPlan(state,actor,action={}){
 const choice=action.committedThread||actor?.threadChoice;
 const options=threadOptions(state,actor);
 return choice?options.find(o=>o.objectId===choice.objectId&&o.interactionId===choice.interactionId)||null:options[0]||null;
}
export function applyThread(objects,actor,plan){
 return objects.map(o=>o.id!==plan.objectId?o:{...o,ownerId:actor.id,distanceMeters:plan.mode==='Retrieve'?0:o.distanceMeters,threadState:{threadId:`${actor.id}:${o.id}`,objectId:o.id,mode:plan.mode,...plan.precision,interactionId:plan.interactionId},interactions:o.interactions.map(i=>i.id===plan.interactionId?{...i,completed:true}:i)});
}
export function tetherPlan(state,actor,target,action={}){
 if(!actor||actor.hp<=0||!target||target.id===actor.id||target.side!==actor.side)return null;
 const from=formationBandOf(target),to=formationBandOf(actor);
 if(action.committedTether&&(action.committedTether.from!==from||action.committedTether.to!==to))return null;
 if(['Large','Giant'].includes(target.summonSize||target.size)||formationMovementBlocked(target)||target.anchored||target.conditions?.anchored?.remaining>0||target.forcedMovementImmune||target.forcedFormationMovementBlocked)return null;
 const path=windPath(state,target,to);
 return path?.length===1?{from,to}:null;
}
