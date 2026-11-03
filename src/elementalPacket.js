import {absorbBandWall,wallClock} from './bandWalls.js';
import {absorbSummonBarrier} from './summonGuard.js';
import {substituteHit} from './academyDefenses.js';
import {dampeningFactor} from './sealing.js';
import {directHitConditions,wetMultiplier} from './combatConditions.js';
// Shared direct elemental packet: intercept pools precede personal mitigation.
// Caller owns the draft and supplies the already-scaled/rolled budget.
export function resolveElementalPacket(s,target,action,budget,logs=[],{mitigation=0,damageTaken=1}={}){
 if(!Number.isFinite(budget)||budget<0||!Number.isFinite(mitigation)||mitigation<0||mitigation>1||!Number.isFinite(damageTaken)||damageTaken<0)throw new TypeError('Invalid elemental packet');
 let spill=absorbBandWall(s.bandWalls,target,action,budget,wallClock(s),logs);
 spill=absorbSummonBarrier(target,spill,logs,s,action);
 if(spill<=0)return {damage:0,absorbed:true};
 const guard = target.guarding && !action.bypassGuard && !action.tags?.includes('Bypass Guard') ? .7 : 1;
 const scaled=spill*(1-mitigation)*guard*damageTaken*dampeningFactor(s,target,action)*wetMultiplier(target,action);
 const incoming=Math.round(Math.max(spill*.2,scaled));
 const escape=substituteHit(target,action,incoming);Object.assign(target,escape.target);if(escape.escaped)return {damage:0,substituted:true};
 target.guarding=false;target.guardSource=null;
 const damage=Math.min(target.hp,Math.max(0,incoming));target.hp-=damage;Object.assign(target,directHitConditions(target,action,damage));if(target.hp<=0)target.pose='ko';
 return {damage,spill};
}
