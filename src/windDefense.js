import {illusionStat} from './illusionStats.js';
const active=(actor,id)=>actor?.conditions?.[id]?.remaining>0?actor.conditions[id]:null;
const automatic=action=>action?.automatic||action?.autoHit||action?.accuracyBase==='Automatic'||action?.tags?.includes('Automatic');
export const screenPenalty=(target,action)=>active(target,'crosswind-screen')&&action?.formula==='weapon'&&action?.tags?.includes('Ranged')&&!action.element&&!automatic(action)?Number(active(target,'crosswind-screen').power||15):0;
export function deflectionEligible(target,action){
 const guard=active(target,'deflection-current'),tags=action?.tags||[];
 return !!(guard&&guard.band===(target.formationBand||'Front')&&tags.includes('Ranged')&&['weapon','ninjutsu'].includes(action?.formula)&&!automatic(action)&&!action.area&&!action.bandTargets&&!tags.some(t=>['AoE','Heavy','Point Blank','Contact'].includes(t))&&Number(action.basePower||0)<=30);
}
export function deflectionStrength(actor){return Number(actor.stats?.Control||50)*.5+illusionStat(actor,'Perception')*.2+Number(actor.disciplines?.Ninjutsu||50)*.3;}
export function deflectionChance(attacker,target,action){
 if(!deflectionEligible(target,action))return 0;
 const execution=Number(attacker.stats?.Control||50)*.5+illusionStat(attacker,'Perception')*.2+Number(action.formula==='weapon'?attacker.tool||50:attacker.disciplines?.Ninjutsu||50)*.3+Number(action.basePower||0)*.4;
 return Math.round(Math.max(10,Math.min(90,65+(Number(active(target,'deflection-current').strength||50)-execution)*.35)));
}
// One prepared reaction per landed eligible packet, before damage and its riders.
export function resolveDeflection(attacker,target,action,roll){
 if(!deflectionEligible(target,action))return {target,multiplier:1,result:null};
 const margin=deflectionChance(attacker,target,action)-roll*100;
 const result=margin>=25?'deflected':margin>0?'weakened':'failed';
 const conditions={...target.conditions};delete conditions['deflection-current'];
 return {target:{...target,conditions},multiplier:result==='deflected'?0:result==='weakened'?.5:1,result};
}
export const DEFLECTION_CURRENT={id:'deflection-current',sourceId:'NIN-412',label:'Deflection Current',category:'Ninjutsu',type:'Wind Release',tab:'Ninjutsu',menu:'Fight',branch:'Wind',element:'Wind',rank:'C',tp:2,cost:9,handSigns:0,cooldown:1,basePower:0,accuracyBase:100,targetType:'ally',targetLabel:'Self or one conscious ally / caster’s band',sameBand:true,formula:'ninjutsu',pose:'ninjutsu',effect:'wind-deflection',tags:['Ninjutsu','Wind Release','Defensive'],minimumDiscipline:35,requiresAny:['wind-blade','gust-step'],prerequisiteText:'Wind Blade or Gust Step; Wind affinity; Ninjutsu 35',requiredEquipment:[],combatUsable:true,runtimeReady:true,duration:'2 recipient turns or first eligible landed projectile',description:'Prepare a short Wind arc around self or one same-band ally. The first landed single projectile of power 30 or less triggers one contest: strong success disperses the packet and riders; partial success halves damage; failure gives no reduction. Heavy, area, contact, point-blank and automatic attacks bypass it. Leaving the protected band disables the arc. Preparation spends the main action and chakra; no second payment or reaction prompt.'};
