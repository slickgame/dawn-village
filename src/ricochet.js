const bands=['Front','Mid','Back'];
const band=a=>bands.includes(a?.formationBand)?a.formationBand:'Front';
// Encounter-authored band paths are evidence of a clear bank, not a universal
// "stone nearby" bypass. Dynamic blocked/destroyed paths remain unavailable.
export function ricochetPath(state,actor,target){return (state?.environment?.ricochetPaths||[]).find(p=>p.hard===true&&p.active!==false&&!p.blocked&&p.surfaceId&&p.fromSide===actor?.side&&p.toSide===target?.side&&p.fromBand===band(actor)&&p.toBand===band(target)&&actor.side!==target.side);}
export const ricochetComplexity=path=>Math.max(0,Math.min(3,Number(path?.complexity)||0));
export function ricochetEnvironment(mission){
 if(Array.isArray(mission?.environment?.ricochetPaths))return structuredClone(mission.environment.ricochetPaths);
 // Working authored encounter geometry: the exposed Front lane at Stone Pass.
 if((mission?.terrain||mission?.route?.terrain)==='Rocky Hills')return [{surfaceId:'stone-pass-front-rock',hard:true,fromSide:'ally',toSide:'enemy',fromBand:'Front',toBand:'Front'}];
 return [];
}
export function simpleCoverPenalty(target,action,state,actor){
 if(action.targetType!=='enemy'||!action.tags?.includes('Ranged')||action.area)return 0;
 if(action.ricochet&&ricochetPath(state,actor,target))return 0;
 return Math.max(0,Math.min(30,Number(target.simpleCoverAccuracyPenalty)||0));
}
