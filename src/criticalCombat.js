import {coordinatedBonus} from './eliteSensory.js';
import {hunterMultiplier} from './sensoryAdvance.js';
import {combatRelayBonus} from './advancedSensory.js';
const turn=a=>Number(a?.conditionTurn||0);
const live=(a,e)=>e?.uses>0&&e.until>turn(a);
export const trainedAnalyze=a=>a?.jonin?.knownTechniques?.includes('Analyze')||a?.knownTechniques?.includes('Analyze');
export function openingProfile(actor,target,action){
 if(action?.targetType!=='enemy'||!(action.basePower>0||action.effect==='damage'))return {criticalBonus:0,damageMultiplier:1};
 const marks=target?.tacticalOpenings?.[actor.side]||{};
 return {criticalBonus:Math.max(live(target,marks.analyze)?10:0,live(target,marks.opening)?15:0,combatRelayBonus(actor,target,action),coordinatedBonus(actor,action)),damageMultiplier:Math.max(live(target,marks.opening)?1.15:1,hunterMultiplier(actor,target,action))};
}
export function markOpening(actor,target,kind){target.tacticalOpenings={...target.tacticalOpenings,[actor.side]:{...target.tacticalOpenings?.[actor.side],[kind]:{uses:1,until:turn(target)+2}}};}
export function consumeOpening(actor,target,action){
 const profile=openingProfile(actor,target,action);
 if(profile.criticalBonus&&target.tacticalOpenings?.[actor.side]){const marks={...target.tacticalOpenings[actor.side]};for(const [key,e] of Object.entries(marks))if(live(target,e))marks[key]={...e,uses:0};target.tacticalOpenings={...target.tacticalOpenings,[actor.side]:marks};}
 return profile;
}
export function criticalProfile(action,bonus=0){
 const eligible=action?.basePower>0&&action.targetType==='enemy'&&!action.noCritical&&!action.itemForce&&!action.fixedSecondary&&!action.environmental&&!action.damageOverTime;
 return {chance:eligible?Math.max(0,Math.min(100,Number(action.criticalChance??5)+bonus)):0,multiplier:eligible?Math.max(1,Number(action.criticalMultiplier??1.5)):1};
}
export function rollCritical(action,bonus=0,roll=Math.random){const p=criticalProfile(action,bonus);return p.chance>0&&(p.chance===100||roll()>=1-p.chance/100)?p.multiplier:1;}
export const routeReady=a=>a?.routeCallout?.uses>0&&a.routeCallout.until>turn(a);
export function applyRoute(actor,target){target.routeCallout={uses:1,until:turn(target)+(actor.id===target.id?2:1),sourceId:actor.id};}
