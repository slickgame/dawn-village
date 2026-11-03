import {resolveFirestormDamage,resolveReducedVacuum} from './firestormDamage.js';
import {applyFirestormSettlement} from './firestormSettlement.js';
import {applyTierBurn,exposeFirestormZone} from './firestormZone.js';
import {pullDestination,windPullChance,moveThroughWindPath} from './windMovement.js';
import {sealingAnchorReady,consumeSealingAnchor} from './sealing.js';
import {hasCondition} from './combatConditions.js';
import {placeFireWall} from './fireWall.js';
import {lockedTechnique} from './sealingCapstones.js';
const actor=(s,id)=>s.combatants.find(a=>a.id===id);
function pull(s,caster,target,roll,base=60,center=null){
 if(roll()*100>=windPullChance(caster,target,base))return false;
 if(center&&(target.formationBand||'Front')===center)return false;
 const to=pullDestination(s,target);if(!to)return false;
 if(sealingAnchorReady(target)){consumeSealingAnchor(target);return false;}
 const logs=[];moveThroughWindPath(s,target,to,logs,roll);target.trapMovementRevision=Number(target.trapMovementRevision||0)+1;
 s.log=[...(s.log||[]),...logs].slice(-40);return true;
}
export function firestormFusionEffects(s,settlement,roll){
 const r=s.firestormReservations.find(r=>r.id===settlement.id),result=resolveFirestormDamage(s,settlement,roll);
 const wind=actor(s,r.primerComponent==='vacuum-pull'?r.primerId:r.partnerId);
 for(const hit of result.targets){const target=actor(s,hit.id);if(hit.outcome!=='hit'||!target||target.hp<=0)continue;
  if(hit.damage>0&&!hit.wasWet)applyTierBurn(target,2);
  pull(s,wind,target,roll,60,r.boundary.split('-')[0]);
 }
 // Owner-relative one-turn lifetime; first exposure, including allies.
 const owner=actor(s,r.partnerId);
 s.firestormZones=[...(s.firestormZones||[]),{id:r.id,ownerId:owner.id,band:r.targetBand,until:Number(owner.conditionTurn||0)+2}];
 for(const hit of result.targets){const target=actor(s,hit.id);if(target&&hit.outcome!=='ineligible')target.firestormExposures={...target.firestormExposures,[r.id]:true};}
 for(const a of s.combatants)exposeFirestormZone(s,a);
 return {ok:true};
}
export function firestormReducedEffects(s,settlement,roll){
 const r=s.firestormReservations.find(r=>r.id===settlement.id);
 for(const c of settlement.payload.components){const a=actor(s,c.actorId);
  const move=a?.actions?.find(m=>m.id===c.componentId);
  if(!a||a.hp<=0||a.casting||a.actionLocked||['sleep','freeze','paralysis'].some(k=>hasCondition(a,k))||!move||lockedTechnique(a,move))continue;
  if(c.componentId==='fire-wall'){
   const logs=[];placeFireWall(a,{id:'fire-wall',element:'Fire',committedFireBoundary:r.boundary},logs);
   a.fireWalls=a.fireWalls.map(w=>({...w,power:w.power*.6,until:Number(a.conditionTurn||0)+2}));s.log=[...(s.log||[]),...logs.map(l=>l.replace('two subsequent own turns','one subsequent own turn at60% exposure'))].slice(-40);
  }else{
   const result=resolveReducedVacuum(s,r,a,roll);
   for(const hit of result.targets){const t=actor(s,hit.id);if(hit.outcome==='hit'&&t?.hp>0)pull(s,a,t,roll,36);}
  }
 }
 return {ok:true};
}
export function settleFirestorms(state){
 let next=state;
 for(const settlement of state.firestormSettlements||[]){
  if(next.firestormEffectReceipts?.[settlement.id])continue;
  const r=next.firestormReservations.find(r=>r.id===settlement.id);
  if(!r?.randomTape)throw new Error('Missing committed Firestorm random tape.');
  const result=applyFirestormSettlement(next,settlement.id,{fusion:firestormFusionEffects,reduced:firestormReducedEffects,randomTape:r.randomTape.slice(1)});
  if(!result.ok)throw new Error(result.reason);next=result.state;
 }
 return next;
}
