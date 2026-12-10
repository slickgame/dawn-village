import {formationBandOf,formationMovementBlocked} from './formation.js';
import {windPath,moveThroughWindPath} from './windMovement.js';
export function withdrawalPlan(s,a,t){
 if(!a||!t||t.hp<=0||a.side!==t.side||t.willing===false||formationMovementBlocked(t)||Number(t.formationShiftBandsThisTurn||0)>=2)return null;
 const from=formationBandOf(t),to=from==='Front'?'Mid':from==='Mid'?'Back':null;
 return to&&windPath(s,t,to)?{from,to}:null;
}
export function applyWithdrawal(s,a,t,logs){
 const plan=withdrawalPlan(s,a,t);if(!plan)return;
 moveThroughWindPath(s,t,plan.to,logs);t.formationShiftBandsThisTurn=Number(t.formationShiftBandsThisTurn||0)+1;
 const revision=Number(a.toolFieldRevision||0)+1;a.toolFieldRevision=revision;
 // Keep other smoke fields; each source has its own fixed band and expiry.
 a.toolFields=[...(a.toolFields||[]).filter(f=>f.origin!=='withdrawal'),{kind:'smoke',origin:'withdrawal',band:plan.to,side:t.side,ownerId:a.id,ownerSide:a.side,id:`${a.id}:withdrawal:${revision}`,until:Number(a.conditionTurn||0)+2}];
 logs.push(`${a.name} uses Smoke Withdrawal: ${t.name} shifts to ${plan.to} without Formation Shift recovery; smoke lasts through the user's next turn.`);
}
