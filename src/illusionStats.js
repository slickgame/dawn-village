// Working v103 values; read-only projections never change saved base attributes.
const active=(a,id)=>a?.conditions?.[id]?.remaining>0?a.conditions[id]:null;
export function illusionStat(actor,stat){
 const raw=Number(actor?.stats?.[stat]??50);
 const penalty=stat==='Perception'?Number(active(actor,'sensory-noise')?.power||0):stat==='Resolve'?Number(active(actor,'dread')?.power||0):0;
 return Math.max(1,raw-penalty);
}
export const distanceAccuracyPenalty=(actor,action)=>action?.tags?.includes('Ranged')?Number(active(actor,'distance-distortion')?.power||0):0;
export const distanceRecovery=actor=>Number(active(actor,'distance-distortion')?.movementRecovery||0);
export const falseOpeningBonus=(actor,target,action)=>action?.basePower>0&&active(target,'false-opening')?.casterId===actor?.id?Number(active(target,'false-opening').power||0):0;
export function fearResistance(target,action){
 if(action?.id!=='dread-reflection')return 0;
 const traits=Array.isArray(target?.traits)?target.traits:[];
 return target?.fearless||traits.includes('Fearless')?100:target?.fearResistant||traits.includes('Fear Resistant')?30:0;
}
