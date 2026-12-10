// Shared player/AI reservation contract. Effects settle atomically in the
// live adapter; this module never grants recipes or applies HP effects.
import {sealE as E,sealingActionCost} from './sealing.js';
import {lockedTechnique} from './sealingCapstones.js';
import {hasCondition,startCooldown} from './combatConditions.js';
import {sensoryVisibleTo} from './sensory.js';

export const FIRESTORM_RECIPE=Object.freeze({
 id:'CJ-001',resultId:'COM-001',label:'Firestorm Vortex',runtimeReady:true,
 components:Object.freeze(['fire-wall','vacuum-pull']),minimumChemistry:35,
 minimumDrill:20,difficulty:42,baseAccuracy:75,basePower:28,failureScale:.6,
 maxTargets:3 // WORKING one-band geometry; not a locked source cap.
});
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const validNumber=n=>typeof n==='number'&&Number.isFinite(n);
const bounded=n=>validNumber(n)&&n>=0&&n<=100;
const actor=(s,id)=>s.combatants?.find(a=>a.id===id);
const ready=a=>a?.hp>0&&!a.incapacitated&&!a.casting&&!a.actionLocked&&!['sleep','freeze','stun','paralysis'].some(k=>hasCondition(a,k));
const turn=a=>Number(a?.conditionTurn||0);
const actionToken=a=>JSON.stringify([a.id,turn(a)]);
const current=s=>s.order?.[s.turnIndex];
const active=s=>(s.firestormReservations||[]).filter(r=>r.status==='primed');
export const comboPairKey=(a,b)=>JSON.stringify([a,b].sort());
export const comboTeamKey=(a,b)=>JSON.stringify(['CJ-001',...[a,b].sort()]);
const component=(a,id)=>a?.actions?.find(m=>m.id===id);
const availableComponent=(a,id)=>{const m=component(a,id);return ready(a)&&m&&!lockedTechnique(a,m)&&Number(a.cooldowns?.[m.cooldownKey||id]||0)===0?m:null;};
const other=id=>FIRESTORM_RECIPE.components.find(x=>x!==id);
const profile=a=>({execution:.5*E(a.stats?.Control)+.2*E(a.stats?.Perception)+.3*E(a.disciplines?.Ninjutsu),output:(1+E(a.stats?.Control)/100)*(1+.004*E(a.disciplines?.Ninjutsu))});
export function firestormMath({executionScores,outputMultipliers,chemistry,drill,situational=0}){
 if(!Array.isArray(executionScores)||executionScores.length!==2||!executionScores.every(bounded)||!Array.isArray(outputMultipliers)||outputMultipliers.length!==2||!outputMultipliers.every(n=>validNumber(n)&&n>=0)||!bounded(chemistry)||!bounded(drill)||!validNumber(situational))throw new TypeError('Invalid combo math inputs.');
 const averageExecution=(executionScores[0]+executionScores[1])/2,averageOutput=(outputMultipliers[0]+outputMultipliers[1])/2;
 const tts=.6*averageExecution+.25*chemistry+.15*drill;
 const coordination=clamp(.8+.0025*chemistry+.0015*drill,.85,1.2);
 return {averageExecution,averageOutput,tts,coordination,successChance:clamp(75+tts-42+situational,10,95),unmitigatedBudget:28*averageOutput*coordination};
}
export function comboHeldChakra(s,id){return active(s).filter(r=>r.partnerId===id).reduce((sum,r)=>sum+r.partnerCost,0);}
export function comboSpendableChakra(s,id){return Math.max(0,Number(actor(s,id)?.chakra||0)-comboHeldChakra(s,id));}
const known=(s,a,b)=>s.comboKnowledge?.[comboTeamKey(a,b)];
const chemistry=(s,a,b)=>s.pairChemistry?.[comboPairKey(a,b)];
const validTarget=(s,a,b,id,band)=>{const t=actor(s,id);return t?.hp>0&&t.side!==a.side&&(t.formationBand||'Front')===band&&sensoryVisibleTo(a,t)&&sensoryVisibleTo(b,t);};
const invalid=(s,reason)=>({ok:false,state:s,reason});
export function previewFirestorm(s,request){
 const {primerId,partnerId,primerComponent,boundary,targetBand,targetIds}=request||{},a=actor(s,primerId),b=actor(s,partnerId);
 if(!a||!b||a.id===b.id||a.side!==b.side)return {ok:false,reason:'Two distinct teammates required.'};
 if(!FIRESTORM_RECIPE.components.includes(primerComponent))return {ok:false,reason:'Invalid component.'};
 if((s.queuedFusions||[]).some(r=>r.status==='primed'&&[r.primerId,r.partnerId].some(id=>id===a.id||id===b.id)))return {ok:false,reason:'Participant already reserved for a combination.'};
 if(active(s).some(r=>[r.primerId,r.partnerId].some(id=>id===a.id||id===b.id)))return {ok:false,reason:'Participant already reserved.'};
 const first=availableComponent(a,primerComponent),second=availableComponent(b,other(primerComponent));
 if(!first||!second)return {ok:false,reason:'Both learned components must be ready.'};
 const k=known(s,a.id,b.id),c=chemistry(s,a.id,b.id);
 if(k?.learned!==true||!bounded(k.drill)||k.drill<20||!bounded(c)||c<35)return {ok:false,reason:'Learned pair recipe, Chemistry35 and Drill20 required.'};
 if(!['Front-Mid','Mid-Back'].includes(boundary)||!boundary.split('-').includes(targetBand)||!Array.isArray(targetIds)||targetIds.length<1||targetIds.length>3||new Set(targetIds).size!==targetIds.length||!targetIds.every(id=>validTarget(s,a,b,id,targetBand)))return {ok:false,reason:'Choose1–3 targetable enemies in one band adjoining the boundary.'};
 const firstCost=sealingActionCost(a,first),secondCost=sealingActionCost(b,second);
 if(![firstCost,secondCost].every(n=>validNumber(n)&&n>=0)||comboSpendableChakra(s,a.id)<firstCost||comboSpendableChakra(s,b.id)<secondCost)return {ok:false,reason:'Insufficient unreserved Chakra.'};
 const profiles=[profile(a),profile(b)],math=firestormMath({executionScores:profiles.map(p=>p.execution),outputMultipliers:profiles.map(p=>p.output),chemistry:c,drill:k.drill});
 return {ok:true,recipeId:'CJ-001',primerId,partnerId,primerComponent,partnerComponent:second.id,primerCost:firstCost,partnerCost:secondCost,boundary,targetBand,targetIds:[...targetIds],chemistry:c,drill:k.drill,math,requiresTargetResolution:true};
}
export function primeFirestorm(s,request,{random=Math.random}={}){
 const preview=previewFirestorm(s,request);if(!preview.ok)return invalid(s,preview.reason);
 const a=actor(s,preview.primerId),token=actionToken(a);
 if(current(s)!==a.id||s.comboActionReceipts?.[token])return invalid(s,'Requires an unused current main action.');
 const next=structuredClone(s),primer=actor(next,a.id),move=component(primer,preview.primerComponent),revision=Number(next.firestormRevision||0)+1;
 primer.chakra-=preview.primerCost;Object.assign(primer,startCooldown(primer,move));
 next.firestormRevision=revision;next.comboActionReceipts={...next.comboActionReceipts,[token]:true};
 const randomTape=Array.from({length:512},()=>random());
 if(!randomTape.every(n=>validNumber(n)&&n>=0&&n<1))return invalid(s,'Invalid committed random tape.');
 const reservation={...preview,id:'CJ-001:'+revision,status:'primed',armedAt:turn(a),paidPrimer:preview.primerCost,createdToken:token,randomTape};
 next.firestormReservations=[...(next.firestormReservations||[]),reservation];
 return {ok:true,state:next,reservationId:reservation.id,mainActionSpent:true,suppressComponentEffect:true};
}
function close(s,r,status,reason,payload){
 r.status=status;r.reason=reason;
 const settlement={id:r.id,status,reason,primerId:r.primerId,partnerId:r.partnerId,paidPrimer:r.paidPrimer,paidPartner:r.paidPartner||0,payload};
 s.firestormSettlements=[...(s.firestormSettlements||[]),settlement];
 return {ok:true,state:s,settlement};
}
const fallback=(s,r,both=false)=>[r.primerId,...(both?[r.partnerId]:[])].filter(id=>ready(actor(s,id))).map(id=>({actorId:id,componentId:id===r.primerId?r.primerComponent:r.partnerComponent,scale:.6,requiresLegalityCheck:true}));
export function cancelFirestorm(s,id,reason='cancelled'){
 const old=active(s).find(r=>r.id===id);if(!old)return invalid(s,'Reservation is not active.');
 const next=structuredClone(s),r=next.firestormReservations.find(r=>r.id===id);
 return close(next,r,'cancelled',reason,{kind:'reduced-components',components:fallback(next,r),targetIds:[...r.targetIds],boundary:r.boundary,targetBand:r.targetBand,burnII:false,requiresTargetResolution:true});
}
export function reconcileFirestorm(s,{beginningMainActionId=null,interruptedActorId=null}={}){
 let next=s;
 for(const old of active(s)){
  const a=actor(next,old.primerId),b=actor(next,old.partnerId);
  let reason=null;
  if(!ready(a)||!ready(b))reason='participant-unavailable';
  else if(a.side!==b.side)reason='participant-side-changed';
  else if(interruptedActorId===a.id||interruptedActorId===b.id)reason='interrupted';
  else if(beginningMainActionId===a.id||current(next)===a.id&&turn(a)>old.armedAt)reason='primer-next-main-action';
  else if(!component(a,old.primerComponent)||!component(b,old.partnerComponent))reason='component-lost';
  else if(lockedTechnique(a,component(a,old.primerComponent))||lockedTechnique(b,component(b,old.partnerComponent)))reason='component-sealed';
  else if(b.chakra<old.partnerCost)reason='reserved-resource-lost';
  if(reason)next=cancelFirestorm(next,old.id,reason).state;
 }
 return next;
}
export function completeFirestorm(s,id,{roll=Math.random}={}){
 const old=active(s).find(r=>r.id===id);if(!old)return invalid(s,'Reservation is not active.');
 const reconciled=reconcileFirestorm(s);if(reconciled!==s)return {ok:false,state:reconciled,reason:'Reservation invalidated.'};
 const a=actor(s,old.primerId),b=actor(s,old.partnerId),token=actionToken(b);
 if(current(s)!==b.id||s.comboActionReceipts?.[token])return invalid(s,'Requires partner unused main action.');
 const move=availableComponent(b,old.partnerComponent);
 if(!move||sealingActionCost(b,move)!==old.partnerCost)return cancelFirestorm(s,id,'partner-component-changed');
 const targetIds=old.targetIds.filter(id=>validTarget(s,a,b,id,old.targetBand));
 if(!targetIds.length)return cancelFirestorm(s,id,'no-committed-targets');
 const sample=roll();if(!validNumber(sample)||sample<0||sample>=1)return invalid(s,'Invalid synchronization roll.');
 const next=structuredClone(s),partner=actor(next,b.id),r=next.firestormReservations.find(r=>r.id===id);
 partner.chakra-=r.partnerCost;Object.assign(partner,startCooldown(partner,move));r.paidPartner=r.partnerCost;
 next.comboActionReceipts={...next.comboActionReceipts,[token]:true};
 const success=sample*100<r.math.successChance;
 const payload=success?{kind:'fusion',resultId:'COM-001',targetIds,boundary:r.boundary,targetBand:r.targetBand,unmitigatedBudget:r.math.unmitigatedBudget,requiresTargetResolution:true,pullSteps:1,burnTier:2,hazardTurns:1,fullComponents:false}:{kind:'reduced-components',components:fallback(next,r,true),targetIds,boundary:r.boundary,targetBand:r.targetBand,burnII:false,requiresTargetResolution:true};
 return {...close(next,r,success?'succeeded':'failed','synchronization',payload),mainActionSpent:true,suppressComponentEffect:true};
}
