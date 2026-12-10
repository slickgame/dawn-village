import {hasCondition} from './combatConditions.js';
import {formationBandOf,formationMovementBlocked} from './formation.js';
import {windPath,moveThroughWindPath} from './windMovement.js';
const bands=['Front','Mid','Back'];
export const frogDestination=a=>bands.includes(a?.frogDestination)?a.frogDestination:formationBandOf(a)==='Front'?'Mid':'Front';
export const frogPassengers=(s,a)=>s.combatants.filter(t=>t.id!==a.id&&t.side===a.side&&t.hp>0&&!hasCondition(t,'sleep')&&t.willing!==false&&formationBandOf(t)===formationBandOf(a));
export function frogPlan(s,a,m){
 if(!a||a.hp<=0)return null;
 const committed=m?.committedFrog,to=m?.landingCrash?'Front':committed?.to||frogDestination(a),from=formationBandOf(a);
 if(committed&&committed.from!==from)return null;
 const ids=m?.landingCrash?[]:committed?.ids||a.frogPassengerIds||[];
 if(!Array.isArray(ids)||ids.length>2||new Set(ids).size!==ids.length||ids.some(id=>!frogPassengers(s,a).some(t=>t.id===id)))return null;
 const movers=[a,...ids.map(id=>s.combatants.find(t=>t.id===id))],count=Math.abs(bands.indexOf(to)-bands.indexOf(from));
 if(!bands.includes(to)||!count&&!m?.landingCrash)return null;
 if(count&&movers.some(t=>formationMovementBlocked(t)||Number(t.formationShiftBandsThisTurn||0)+count>2||!windPath(s,t,to)))return null;
 return {from,to,ids:[...ids],count};
}
// Move the group one boundary at a time. A knocked-out carrier stops travel.
export function moveFrogGroup(s,a,plan,logs){
 if(!plan?.count)return;
 const movers=[a,...plan.ids.map(id=>s.combatants.find(t=>t.id===id))],path=windPath(s,a,plan.to)||[];
 for(const step of path){for(const t of movers){if(t.hp<=0)continue;const crossed=moveThroughWindPath(s,t,step.to,logs);t.formationShiftBandsThisTurn=Number(t.formationShiftBandsThisTurn||0)+crossed;}if(a.hp<=0)break;}
 logs.push(`${a.name} leaps toward ${plan.to} with ${plan.ids.length} passenger(s),without Formation Shift recovery.`);
}
