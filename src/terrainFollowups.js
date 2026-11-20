// Paid terrain follow-up commitments and deterministic settlement for the timeline.
import {resolvePrepaidChainArc} from './combatBaseCore.js';
import {activeElementalTerrain,terrainReason,shiftGround} from './elementalTerrain.js';
import {sealE as E,sealingActionCost,consumeSealingAnchor} from './sealing.js';
import {lockedTechnique} from './sealingCapstones.js';
import {hasCondition,startCooldown,applyCondition,meterSpeed} from './combatConditions.js';
import {sensoryVisibleTo} from './sensory.js';
import {resolveElementalPacket} from './elementalPacket.js';
import {breakHidden} from './stealth.js';
import {remainingBandTargets} from './bandTargets.js';
import {windPath,moveThroughWindPath,windPullChance} from './windMovement.js';
import {formationMovementBlocked} from './formation.js';
export const FOLLOWUP_RECIPES=Object.freeze({
 'CJ-002':Object.freeze({id:'CJ-002',label:'Thunder Current',component:'chain-arc',chemistry:25,drill:15,difficulty:34,accuracy:80,power:26,retention:Object.freeze([1,.85,.7,.55]),runtimeReady:true}),
 'CJ-004':Object.freeze({id:'CJ-004',label:'Mudslide Shift',component:'ground-shift',chemistry:30,drill:20,difficulty:37,accuracy:80,power:10,runtimeReady:true})
});
const bands=['Front','Mid','Back'],find=(s,id)=>s.combatants?.find(a=>a.id===id),band=a=>a.formationBand||'Front';
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const bounded=n=>Number.isFinite(n)&&n>=0&&n<=100;
const ready=a=>a?.hp>0&&!a.casting&&!a.actionLocked&&!a.incapacitated&&!['sleep','freeze','paralysis','stun'].some(k=>hasCondition(a,k));
export const followupPairKey=(a,b)=>JSON.stringify([a,b].sort());
export const followupKnowledgeKey=(recipe,a,b)=>JSON.stringify([recipe,...[a,b].sort()]);
const output=a=>(1+E(a.stats?.Control)/100)*(1+.004*E(a.disciplines?.Ninjutsu));
const execution=a=>.5*E(a.stats?.Control)+.2*E(a.stats?.Perception)+.3*E(a.disciplines?.Ninjutsu);
const invalid=(s,reason)=>({ok:false,state:s,reason});
const fieldFor=(s,id)=>activeElementalTerrain(s).find(f=>f.id===id&&f.kind==='slick');
// The gauge clock still holds the previous action time during target selection.
// The ready timestamp gives the acting ninja's actual time on this turn.
export function terrainFollowupClock(state) {
  const gauge = state.gauge;
  return Math.max(gauge?.clock || 0, gauge?.readyAt?.[state.order?.[state.turnIndex]] || 0);
}

export function liveTerrainFollowupFields(state) {
  const time = terrainFollowupClock(state);
  return activeElementalTerrain(state).filter(field => field.kind === 'slick' && field.expiresAt > time);
}
const validTarget=(a,t)=>!!a&&t?.hp>0&&t.side!==a.side&&sensoryVisibleTo(a,t);
const grounded=t=>!t.airborne&&t.grounded!==false;
const sameField=(field,owner)=>!!owner&&field?.ownerId===owner.id&&field.ownerSide===owner.side&&owner.elementalFields?.includes(field);
const hasSlickGround=owner=>owner?.actions?.some(move=>move.id==='slick-ground');
const firestormReserved=(s,id)=>(s.firestormReservations||[]).some(r=>r.status==='primed'&&[r.primerId,r.partnerId].includes(id));
export function previewTerrainFollowup(s,request){
 const r=FOLLOWUP_RECIPES[request?.recipeId],a=find(s,request?.actorId),f=liveTerrainFollowupFields(s).find(f=>f.id===request?.fieldId),water=find(s,f?.ownerId);
 if(s.winner||firestormReserved(s,a?.id))return {ok:false,reason:'Requires a battle in progress and an unreserved caster.'};
 if((s.queuedFusions||[]).some(record=>record.status==='primed'&&[record.primerId,record.partnerId].includes(a?.id)))return {ok:false,reason:'Caster is already committed to a combination.'};
 if(!r||!ready(a)||!hasSlickGround(water)||water.hp<=0||a.id===water.id||a.side!==water.side||!sameField(f,water))return {ok:false,reason:'Requires a ready caster and an active Slick Ground field from a conscious teammate.'};
 const move=a.actions?.find(m=>m.id===r.component);
 if(!move||lockedTechnique(a,move)||Number(a.cooldowns?.[move.cooldownKey||move.id]||0)>0)return {ok:false,reason:'Learned component must be ready.'};
 const knowledge=s.comboKnowledge?.[followupKnowledgeKey(r.id,a.id,water.id)],chem=s.pairChemistry?.[followupPairKey(a.id,water.id)];
 if(knowledge?.learned!==true||!bounded(knowledge.drill)||knowledge.drill<r.drill||!bounded(chem)||chem<r.chemistry)return {ok:false,reason:'Learned exact-pair recipe, Chemistry and Drill required.'};
 const ids=request.targetIds;
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!ids.every(id=>validTarget(a,find(s,id))))return {ok:false,reason:'Choose distinct visible enemy targets.'};
 if(r.id==='CJ-002'){
  if(ids.length>4||!ids.some(id=>band(find(s,id))===f.band)||!ids.every((id,i)=>!i||Math.abs(bands.indexOf(band(find(s,id)))-bands.indexOf(band(find(s,ids[i-1]))))<=1))return {ok:false,reason:'Ordered chain must intersect the wet field with adjacent links; maximum 4.'};
 }else{
  if(s.environment?.groundAvailable===false||a.airborne||a.grounded===false||!['Front','Back'].includes(request.direction)||!bands[bands.indexOf(f.band)+(request.direction==='Front'?-1:1)]||!ids.every(id=>band(find(s,id))===f.band&&!find(s,id).airborne&&find(s,id).grounded!==false))return {ok:false,reason:'Requires connected wet ground and a legal direction.'};
 }
 const cost=sealingActionCost(a,move);
 if(!Number.isFinite(cost)||cost<0||a.chakra<cost)return {ok:false,reason:'Insufficient Chakra.'};
 const averageExecution=(execution(a)+execution(water))/2,tts=.6*averageExecution+.25*chem+.15*knowledge.drill,coordination=clamp(.8+.0025*chem+.0015*knowledge.drill,.85,1.2);
 return {ok:true,recipeId:r.id,actorId:a.id,waterId:water.id,fieldId:f.id,fieldBand:f.band,targetIds:[...ids],direction:request.direction||null,cost,component:structuredClone(move),chemistry:chem,drill:knowledge.drill,math:{execution:averageExecution,coordination,chance:clamp(r.accuracy+tts-r.difficulty,10,95),budget:r.power*(r.id==='CJ-002'?output(a):(output(a)+output(water))/2)*coordination},allyRiskIds:s.combatants.filter(t=>t.side===a.side&&t.hp>0&&band(t)===f.band&&grounded(t)).map(t=>t.id)};
}
export function commitTerrainFollowup(s,request,{random=Math.random}={}){
 const p=previewTerrainFollowup(s,request);if(!p.ok)return invalid(s,p.reason);
 const a=find(s,p.actorId),token=JSON.stringify([a.id,Number(a.conditionTurn||0)]);
 if(s.order?.[s.turnIndex]!==a.id||s.comboActionReceipts?.[token])return invalid(s,'Requires an unused current main action.');
 const tape=Array.from({length:256},()=>random());if(!tape.every(n=>Number.isFinite(n)&&n>=0&&n<1))return invalid(s,'Invalid committed random tape.');
 const next=structuredClone(s),caster=find(next,a.id),revision=Number(next.terrainFollowupRevision||0)+1,id=p.recipeId+':'+revision;
 caster.chakra-=p.cost;Object.assign(caster,startCooldown(caster,p.component));
 next.terrainFollowupRevision=revision;next.comboActionReceipts={...next.comboActionReceipts,[token]:true};
 const record={...p,id,status:'pending',token,tape,paid:p.cost};
 record.fingerprint=JSON.stringify(record);
 next.terrainFollowups=[...(next.terrainFollowups||[]),record];
 return {ok:true,state:next,id,mainActionSpent:true,requiresTimelineAdapter:true};
}
function thunderEffects(s,r,roll,onChainLink){
 const rows=[];
 const {label,power,accuracy,retention}=FOLLOWUP_RECIPES[r.recipeId];
 const resolved=resolvePrepaidChainArc(s,r.actorId,r.component,r.targetIds,roll,{
  label,power,accuracy,coordination:r.math.coordination,execution:r.math.execution,retention,record:row=>rows.push(row)
 },onChainLink);
 Object.assign(s,resolved);
 return rows;
}
function areaPacket(s,actor,target,action,budget,logs){
 const hit=resolveElementalPacket(s,target,action,budget,logs);
 if(hit.damage>0){
  Object.assign(target,breakHidden(target));
  target.pose=target.hp<=0?'ko':'hitLight';
  target.interruptSource={actorId:actor.id,side:actor.side,revision:Number(target.interruptSource?.revision||0)+1};
 }
 return hit;
}
function conductiveRisk(s,r,roll){
 const field=fieldFor(s,r.fieldId);
 if(!sameField(field,find(s,r.waterId))||field.band!==r.fieldBand)return [];
 const actor=find(s,r.actorId),rows=[],logs=[];
 const action={...r.component,basePower:26,area:true,tags:['Ninjutsu','Lightning Release','AoE']};
 // Working balance: one 20% budget packet per grounded ally in the wet band.
 for(const target of s.combatants.filter(t=>t.hp>0&&t.side===actor.side&&band(t)===field.band&&grounded(t))){
  const hit=areaPacket(s,actor,target,action,r.math.budget*.2*(.88+.24*roll()),logs);
  if(hit.damage>0)logs.push(`${target.name} takes ${hit.damage} damage from Thunder Current's conductive water.`);
  rows.push({id:target.id,...hit});
 }
 s.log=[...(s.log||[]),...logs].slice(-18);
 return rows;
}
export function mudslideMovementBlocked(target){
 return target.forcedMovementImmune||target.forcedFormationMovementBlocked||target.anchored||hasCondition(target,'anchored')||formationMovementBlocked(target,{forced:true});
}
function mudslideMovement(s,target,direction,steps,logs,roll){
 if(mudslideMovementBlocked(target))return 0;
 let moved=0;
 for(let i=0;i<steps&&target.hp>0;i++){
  const to=bands[bands.indexOf(band(target))+direction];
  if(!to||!windPath(s,target,to)||(!i&&consumeSealingAnchor(target,logs)))break;
  moved+=moveThroughWindPath(s,target,to,logs,roll);
 }
 return moved;
}
function mudEffects(s,r,roll){
 const actor=find(s,r.actorId),rows=[],risk=[],logs=[],step=r.direction==='Front'?-1:1;
 const action={...r.component,basePower:10,element:'Earth',formula:'ninjutsu',area:true,targetType:'enemy',tags:[...(r.component.tags||[]),'AoE']};
 for(const id of r.targetIds){
  const target=find(s,id);
  if(!validTarget(actor,target)||band(target)!==r.fieldBand||!grounded(target))continue;
  const hit=areaPacket(s,actor,target,action,r.math.budget,logs);
  rows.push({id,...hit});
  if(hit.damage>0)logs.push(`${target.name} takes ${hit.damage} damage from Mudslide Shift.`);
  if(hit.substituted||target.hp<=0||target.controlImmune)continue;
  const margin=windPullChance(actor,target,60)-roll()*100;
  if(margin<=0)continue;
  const steps=mudslideMovement(s,target,step,margin>=30?2:1,logs,roll);
  if(!steps||target.hp<=0)continue;
  Object.assign(target,applyCondition(target,'slow','physical',{turns:1,power:.2}));
  if(margin>=30&&!hasCondition(target,'bind'))Object.assign(target,applyCondition(target,'bind','physical',{turns:1,sourceId:actor.id}));
  logs.push(`${target.name} is swept to ${band(target)} by Mudslide Shift.`);
 }
 // Friendly occupants can be displaced. The ordinary friendly Ground Shift rule
 // supplies the working limit of one step without incidental damage or a debuff.
 for(const ally of s.combatants.filter(t=>t.hp>0&&t.side===actor.side&&band(t)===r.fieldBand&&grounded(t))){
  const from=band(ally),steps=mudslideMovement(s,ally,step,1,logs,roll);
  if(steps){risk.push({id:ally.id,from,to:band(ally)});logs.push(`${ally.name} is swept to ${band(ally)} by Mudslide Shift.`);}
 }
 // Transform only the selected field. Other producers and bands are untouched.
 const owner=find(s,r.waterId),field=fieldFor(s,r.fieldId);
 if(sameField(field,owner)&&field.band===r.fieldBand)owner.elementalFields=owner.elementalFields.filter(f=>f!==field);
 s.log=[...(s.log||[]),...logs].slice(-18);
 return {targets:rows,risk};
}
// Prepaid ordinary Ground Shift, not the enhanced Mudslide effect. The ordinary
// helper owns damage, resistance, anchors and movement hazards; it never pays.
// Called only on the detached settlement draft with the committed random tape.
export function ordinaryMudslideFallback(s,r,roll){
 if(r.recipeId!=='CJ-004'||r.component?.id!=='ground-shift'||typeof roll!=='function')return {ok:false};
 const a=find(s,r.actorId);
 if(!ready(a)||!a.actions?.some(m=>m.id==='ground-shift')||lockedTechnique(a,r.component))return {ok:true,outcome:'fizzled'};
 const action={...r.component,committedTerrain:{band:r.fieldBand,side:a.side==='ally'?'enemy':'ally',direction:r.direction}};
 if(terrainReason(s,a,action))return {ok:true,outcome:'fizzled'};
 const logs=[];
 if(!shiftGround(s,a,action,logs,roll))return {ok:false};
 // One band is the authored field granularity. Only this matching, active field
// was touched; do not erase unrelated terrain or a reused/changed field ID.
 const field=fieldFor(s,r.fieldId);
 const owner=find(s,r.waterId);
 if(sameField(field,owner)&&field.band===r.fieldBand)owner.elementalFields=owner.elementalFields.filter(f=>f!==field);
 s.log=[...(s.log||[]),...logs].slice(-18);
 return {ok:true,outcome:'ordinary-ground-shift'};
}
export function ordinaryThunderFallback(s,r,roll,onChainLink){
 if(r.recipeId!=='CJ-002'||r.component?.id!=='chain-arc'||typeof roll!=='function')return {ok:false};
 const a=find(s,r.actorId);
 if(!ready(a)||!a.actions?.some(m=>m.id==='chain-arc')||lockedTechnique(a,r.component))return {ok:true,outcome:'fizzled',executed:false};
 const resolved=resolvePrepaidChainArc(s,a.id,r.component,r.targetIds,roll,null,onChainLink);
 const executed=resolved.combatants!==s.combatants;
 Object.assign(s,resolved);
 return {ok:true,outcome:executed?'ordinary-chain-arc':'fizzled',executed};
}
export function settleTerrainFollowup(s,id,{ordinaryFallback,interrupted=false,reason}={}){
 const original=s.terrainFollowups?.find(r=>r.id===id);if(!original)return invalid(s,'Unknown follow-up.');
 const {fingerprint,status}=original;
 // Property ordering is preserved by cloning; use the stored original record form.
 const expected={...original};delete expected.fingerprint;expected.status='pending';
 if(JSON.stringify(expected)!==fingerprint)return invalid(s,'Changed commitment.');
 const receipt=s.terrainFollowupReceipts?.[id];if(receipt)return {ok:true,state:s,alreadyApplied:true,receipt};
 if(status!=='pending')return invalid(s,'Follow-up not pending.');
 const next=structuredClone(s),r=next.terrainFollowups.find(r=>r.id===id);
 if(interrupted){
  r.status='interrupted';
  const receipt={id,status:r.status,targets:[],risk:[],draws:0,reason:reason||'Component cast interrupted.'};
  next.terrainFollowupReceipts={...next.terrainFollowupReceipts,[id]:receipt};
  return {ok:true,state:next,receipt,requiresTimelineAdapter:true};
 }
 const a=find(next,r.actorId),water=find(next,r.waterId);
 if(a?.casting)return invalid(s,'Wait for the component cast to finish.');
 let index=1;
 const roll=()=>{const n=r.tape[index++];if(!Number.isFinite(n)||n<0||n>=1)throw Error('Exhausted/invalid random tape');return n;};
 const protectedRecords=JSON.stringify([next.terrainFollowups,next.terrainFollowupReceipts,next.comboKnowledge,next.pairChemistry,next.comboActionReceipts]);
 try{
  const field=fieldFor(next,r.fieldId);
  const orderedIds=r.recipeId==='CJ-002'&&a?remainingBandTargets(next,a,{...r.component,committedTargetIds:r.targetIds}):r.targetIds;
  const intersects=orderedIds.some(id=>{
   const target=find(next,id);
   return validTarget(a,target)&&band(target)===r.fieldBand&&(r.recipeId==='CJ-002'||grounded(target));
  });
  const ground=r.recipeId!=='CJ-004'||next.environment?.groundAvailable!==false&&a&&grounded(a);
  const sourceMatches=sameField(field,water)&&field.band===r.fieldBand;
  const componentReady=ready(a)&&a.actions?.some(m=>m.id===r.component.id)&&!lockedTechnique(a,r.component)&&ground;
  const waterReady=water?.hp>0&&hasSlickGround(water)&&a?.side===water.side;
  let reason=null;
  if(!sourceMatches)reason='source-lost';
  else if(!componentReady||!waterReady)reason='setup-unavailable';
  else if(!intersects)reason='wet-lane-lost';
  else if(r.tape[0]*100>=r.math.chance)reason='synchronization';
  const success=reason===null;
  let targets=[],risk=[],fallback=null,conductive=false;
  const traceChainLink=target=>{if(band(target)===r.fieldBand)conductive=true;};
  if(success&&r.recipeId==='CJ-002')targets=thunderEffects(next,r,roll,traceChainLink);
  else if(success)({targets,risk}=mudEffects(next,r,roll));
  else{
   ordinaryFallback??=r.recipeId==='CJ-004'?ordinaryMudslideFallback:ordinaryThunderFallback;
   if(typeof ordinaryFallback!=='function')return invalid(s,'Ordinary component fallback adapter required; retain pending paid transaction.');
   const before=next.combatants.map(t=>[t.id,t.chakra,JSON.stringify(t.cooldowns)]);
   const result=ordinaryFallback(next,structuredClone(r),roll,traceChainLink);
   if(result?.ok!==true||result?.then)throw Error('Fallback did not synchronously complete.');
   // The built-in Chain Arc resolver may spend defensive reaction resources.
   // Injected adapters retain the strict transaction guard.
   if(ordinaryFallback!==ordinaryThunderFallback&&JSON.stringify(before)!==JSON.stringify(next.combatants.map(t=>[t.id,t.chakra,JSON.stringify(t.cooldowns)])))throw Error('Fallback changed already-paid resources.');
   fallback=result.outcome||null;
   if(r.recipeId==='CJ-002'&&ordinaryFallback!==ordinaryThunderFallback)conductive=intersects&&result.executed!==false;
  }
  if(r.recipeId==='CJ-002'&&conductive&&sourceMatches)risk=conductiveRisk(next,r,roll);
  if(next.combatants.some(t=>!Number.isFinite(t.hp)||t.hp<0))throw Error('Invalid effect HP.');
  if(protectedRecords!==JSON.stringify([next.terrainFollowups,next.terrainFollowupReceipts,next.comboKnowledge,next.pairChemistry,next.comboActionReceipts]))throw Error('Effect adapter changed protected transaction records.');
  r.status=success?'succeeded':'failed';
  const receipt={id,status:r.status,targets,risk,draws:index,...(success?{}:{reason,fallback})};
  next.terrainFollowupReceipts={...next.terrainFollowupReceipts,[id]:receipt};
  return {ok:true,state:next,receipt,requiresTimelineAdapter:true};
 }catch(error){return invalid(s,error.message);}
}

