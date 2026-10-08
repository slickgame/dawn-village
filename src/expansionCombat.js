import {formationBandOf,formationMovementBlocked} from './formation.js';

export const hitCount=action=>Math.max(1,Math.min(4,Math.trunc(Number(action?.hitCount)||1)));
// Physical-only Breaker penalties must not amplify chakra damage.
export function defenseVulnerability(target,action){
 const status=target?.conditions?.['defense-down'];
 if(!(status?.remaining>0)||status.physicalOnly&&!['taijutsu','weapon'].includes(action?.formula))return 0;
 return Number(status.power??.15);
}
export function pushDestination(state,target){
 const bands=['Front','Mid','Back'],from=formationBandOf(target),to=bands[bands.indexOf(from)+1];
 if(!to||target.forcedMovementImmune||target.forcedFormationMovementBlocked||formationMovementBlocked(target,{forced:true})||target.anchored||target.conditions?.anchored?.remaining>0)return null;
 if((state.formationBlockedBoundaries||[]).some(b=>b.active!==false&&b.blocked!==false&&(!b.side||b.side===target.side)&&((b.from===from&&b.to===to)||(b.to===from&&b.from===to))))return null;
 return to;
}

