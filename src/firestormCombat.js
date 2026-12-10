import {primeFirestorm,completeFirestorm,cancelFirestorm,reconcileFirestorm,previewFirestorm} from './firestormReservation.js';
import {settleFirestorms} from './firestormEffects.js';
import {exposeFirestormZone} from './firestormZone.js';
export const primedFirestorms=s=>(s.firestormReservations||[]).filter(r=>r.status==='primed');
export const firestormReserved=(s,id)=>primedFirestorms(s).some(r=>r.primerId===id||r.partnerId===id);
export function firestormQueuePreview(s,a){
 const choice=a?.firestormChoice||{},component=a?.actions?.some(m=>m.id==='fire-wall')?'fire-wall':'vacuum-pull';
 const request={primerId:a?.id,partnerId:choice.partnerId,primerComponent:choice.component||component,boundary:choice.boundary||'Front-Mid',targetBand:choice.targetBand||'Mid',targetIds:choice.targetIds||[]};
 return {request,...previewFirestorm(s,request)};
}
export function actFirestorm(s,actorId,command,{random=Math.random,allowEnemy=false}={}){
 const a=s.combatants.find(a=>a.id===actorId);if(!a||s.winner||s.order[s.turnIndex]!==actorId||a.side!=='ally'&&!allowEnemy||a.casting)return s;
 const reserved=primedFirestorms(s).find(r=>r.partnerId===actorId||r.primerId===actorId);
 let result;
 if(command==='firestorm-prime')result=primeFirestorm(s,firestormQueuePreview(s,a).request,{random});
 else if(command==='firestorm-complete'&&reserved?.partnerId===actorId)result=completeFirestorm(s,reserved.id,{roll:()=>reserved.randomTape[0]});
 else if(command==='firestorm-cancel'&&reserved)result=cancelFirestorm(s,reserved.id,'player-cancelled');
 else return s;
 if(!result.ok&&result.state===s)return s;
 return settleFirestorms(result.state);
}
export function updateFirestorms(before,after,{beginningActorId=null}={}){
 if(!after.firestormReservations?.length&&!after.firestormZones?.length)return after;
 let next=reconcileFirestorm(after);
 if(beginningActorId){const a=next.combatants.find(a=>a.id===beginningActorId);
  for(const r of primedFirestorms(next))if(r.primerId===beginningActorId&&Number(a?.conditionTurn||0)>r.armedAt)next=cancelFirestorm(next,r.id,'primer-next-main-action').state;
 }
 for(const r of primedFirestorms(next)){
  for(const id of [r.primerId,r.partnerId]){const old=before?.combatants?.find(a=>a.id===id),a=next.combatants.find(a=>a.id===id);if(!old||!a)continue;
   const lost=old.hp-a.hp,interrupt=Number(a.interruptSource?.revision||0)!==Number(old.interruptSource?.revision||0);
   if(lost>0||interrupt){const chance=interrupt?.65:Math.min(.85,.2+lost/Math.max(1,a.maxHp));const index=Number(r.interruptChecks||0);
    next=structuredClone(next);const current=next.firestormReservations.find(x=>x.id===r.id);current.interruptChecks=index+1;
    if((current.randomTape?.[511-index]??0)<chance){next=cancelFirestorm(next,r.id,'interrupted').state;break;}
   }
  }
 }
 next=settleFirestorms(next);
 if(beginningActorId&&next.firestormZones?.length){next=structuredClone(next);const a=next.combatants.find(a=>a.id===beginningActorId);if(a)exposeFirestormZone(next,a);}
 return next;
}
export function abandonFirestorm(s,id){let next=s;for(const r of primedFirestorms(s).filter(r=>r.partnerId===id||r.primerId===id))next=cancelFirestorm(next,r.id,'incompatible-action').state;return settleFirestorms(next);}
