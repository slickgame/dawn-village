// Working v103 values; read-only projections never change saved base attributes.
const active=(a,id)=>a?.conditions?.[id]?.remaining>0?a.conditions[id]:null;
export function illusionStat(actor,stat){
 const raw=Number(actor?.stats?.[stat]??50);
 const penalty=stat==='Perception'?Number(active(actor,'sensory-noise')?.power||0):
  stat==='Resolve'?Math.max(Number(active(actor,'dread')?.power||0),Number(active(actor,'fear-echo')?.resolvePenalty||0)):
  stat==='Control'?Number(active(actor,'focus-fracture')?.controlPenalty||0):0;
 return Math.max(1,raw-penalty);
}
export const distanceAccuracyPenalty=(actor,action)=>action?.tags?.includes('Ranged')?Number(active(actor,'distance-distortion')?.power||0):0;
export const distanceRecovery=actor=>Math.max(...['distance-distortion','false-footing','looping-corridor'].map(id=>Number(active(actor,id)?.movementRecovery||0)))+
 Number(active(actor,'stone-armor')?.movementRecovery||0);
export const focusAccuracyPenalty=actor=>Number(active(actor,'focus-fracture')?.power||0);
export const footingAccuracyPenalty=(actor,mode)=>['contact','reach'].includes(mode)?Number(active(actor,'false-footing')?.power||0):0;
export const footingEvasionPenalty=actor=>Number(active(actor,'false-footing')?.dodgePenalty||0);
export const falseOpeningBonus=(actor,target,action)=>action?.basePower>0&&active(target,'false-opening')?.casterId===actor?.id?Number(active(target,'false-opening').power||0):0;
export function fearResistance(target,action){
 if(!['dread-reflection','fear-echo'].includes(action?.id))return 0;
 const traits=Array.isArray(target?.traits)?target.traits:[];
 return target?.fearless||traits.includes('Fearless')?100:target?.fearResistant||traits.includes('Fear Resistant')?30:0;
}

