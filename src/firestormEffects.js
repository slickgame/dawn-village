import {resolveFirestormDamage,resolveReducedVacuum} from './firestormDamage.js';
import {applyFirestormSettlement} from './firestormSettlement.js';
import {applyTierBurn,exposeFirestormZone} from './firestormZone.js';
import {pullDestination,windPullChance,moveThroughWindPath} from './windMovement.js';
import {sealingAnchorReady,consumeSealingAnchor} from './sealing.js';
import {hasCondition} from './combatConditions.js';
import {placeFireWall} from './fireWall.js';
import {lockedTechnique} from './sealingCapstones.js';
import {describeFirestormEnd} from './firestormOutcome.js';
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
 const releasedComponents=[];
 for(const c of settlement.payload.components){const a=actor(s,c.actorId);
  const move=a?.actions?.find(m=>m.id===c.componentId);
  if(!a||a.hp<=0||a.incapacitated||a.casting||a.actionLocked||['sleep','freeze','stun','paralysis'].some(k=>hasCondition(a,k))||!move||lockedTechnique(a,move))continue;
  if(c.componentId==='fire-wall'){
   if(!placeFireWall(a,{id:'fire-wall',element:'Fire',committedFireBoundary:r.boundary}))continue;
   const [wall]=a.fireWalls;
   wall.power*=c.scale;
   // Only a paying partner still has the current action to finish.
   const completingTurn=settlement.status==='failed'&&c.actorId===r.partnerId;
   wall.until=Number(a.conditionTurn||0)+(completingTurn?2:1);
   s.log=[...(s.log||[]),`${a.name} places a reduced Fire Wall at ${r.boundary}.`].slice(-40);
  }else{
   const result=resolveReducedVacuum(s,{...r,targetIds:settlement.payload.targetIds},a,roll);
   for(const hit of result.targets){const t=actor(s,hit.id);if(hit.outcome==='hit'&&t?.hp>0)pull(s,a,t,roll,36);}
   if(result.targets.every(hit=>hit.outcome==='ineligible'))continue;
  }
  releasedComponents.push(c.componentId);
 }
 return {ok:true,releasedComponents};
}
export function settleFirestorms(state){
 let next=state;
 for(const settlement of state.firestormSettlements||[]){
  if(next.firestormEffectReceipts?.[settlement.id])continue;
  const r=next.firestormReservations.find(r=>r.id===settlement.id);
  if(!r?.randomTape)throw new Error('Missing committed Firestorm random tape.');
  const result=applyFirestormSettlement(next,settlement.id,{fusion:firestormFusionEffects,reduced:firestormReducedEffects,randomTape:r.randomTape.slice(1)});
  if(!result.ok)throw new Error(result.reason);
  next=result.state;
  const outcome=describeFirestormEnd(r,settlement,next.firestormEffectReceipts[settlement.id]);
  const message=outcome?`${outcome.title}. ${outcome.detail}`:`Firestorm Vortex forms in ${r.targetBand}.`;
  next.log=[...(next.log||[]),message].slice(-40);
 }
 return next;
}
