// Staged follow-up transaction/effect contract. NOT imported by live combat.
// Both recipes still need live timeline integration.
import {resolvePrepaidChainArc} from './combatBaseCore.js';
import {activeElementalTerrain,terrainReason,shiftGround} from './elementalTerrain.js';
import {sealE as E,sealingActionCost,consumeSealingAnchor} from './sealing.js';
import {lockedTechnique} from './sealingCapstones.js';
import {hasCondition,startCooldown,applyCondition,meterSpeed} from './combatConditions.js';
import {sensoryVisibleTo} from './sensory.js';
import {resolveElementalPacket} from './elementalPacket.js';
import {divertToClone} from './academyDefenses.js';
import {applyInstantDelay} from './instantDelay.js';
import {windPath,moveThroughWindPath,windPullChance} from './windMovement.js';
import {formationMovementBlocked} from './formation.js';
export const FOLLOWUP_RECIPES=Object.freeze({
 'CJ-002':Object.freeze({id:'CJ-002',label:'Thunder Current',component:'chain-arc',chemistry:25,drill:15,difficulty:34,accuracy:80,power:26,runtimeReady:false}),
 'CJ-004':Object.freeze({id:'CJ-004',label:'Mudslide Shift',component:'ground-shift',chemistry:30,drill:20,difficulty:37,accuracy:80,power:10,runtimeReady:false})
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
const validTarget=(a,t)=>t?.hp>0&&t.side!==a.side&&sensoryVisibleTo(a,t);
export function previewTerrainFollowup(s,request){
 const r=FOLLOWUP_RECIPES[request?.recipeId],a=find(s,request?.actorId),f=fieldFor(s,request?.fieldId),water=find(s,f?.ownerId);
 if(!r||!ready(a)||!ready(water)||a.id===water.id||a.side!==water.side||!water.actions?.some(m=>m.id==='slick-ground'))return {ok:false,reason:'Requires two ready teammates and a real active teammate Slick Ground field.'};
 const move=a.actions?.find(m=>m.id===r.component);
 if(!move||lockedTechnique(a,move)||Number(a.cooldowns?.[move.cooldownKey||move.id]||0)>0)return {ok:false,reason:'Learned component must be ready.'};
 const knowledge=s.comboKnowledge?.[followupKnowledgeKey(r.id,a.id,water.id)],chem=s.pairChemistry?.[followupPairKey(a.id,water.id)];
 if(knowledge?.learned!==true||!bounded(knowledge.drill)||knowledge.drill<r.drill||!bounded(chem)||chem<r.chemistry)return {ok:false,reason:'Learned exact-pair recipe, Chemistry and Drill required.'};
 const ids=request.targetIds;
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!ids.every(id=>validTarget(a,find(s,id))))return {ok:false,reason:'Choose distinct visible enemy targets.'};
 if(r.id==='CJ-002'){
  if(ids.length>4||!ids.some(id=>band(find(s,id))===f.band)||!ids.every((id,i)=>!i||Math.abs(bands.indexOf(band(find(s,id)))-bands.indexOf(band(find(s,ids[i-1]))))<=1))return {ok:false,reason:'Ordered chain must intersect the wet field with adjacent links; maximum4.'};
 }else{
  if(s.environment?.groundAvailable===false||a.airborne||a.grounded===false||!['Front','Back'].includes(request.direction)||!bands[bands.indexOf(f.band)+(request.direction==='Front'?-1:1)]||!ids.every(id=>band(find(s,id))===f.band&&!find(s,id).airborne&&find(s,id).grounded!==false))return {ok:false,reason:'Requires connected wet ground and a legal direction.'};
 }
 const cost=sealingActionCost(a,move);
 if(!Number.isFinite(cost)||cost<0||a.chakra<cost)return {ok:false,reason:'Insufficient Chakra.'};
 const averageExecution=(execution(a)+execution(water))/2,tts=.6*averageExecution+.25*chem+.15*knowledge.drill,coordination=clamp(.8+.0025*chem+.0015*knowledge.drill,.85,1.2);
 return {ok:true,recipeId:r.id,actorId:a.id,waterId:water.id,fieldId:f.id,fieldBand:f.band,targetIds:[...ids],direction:request.direction||null,cost,component:structuredClone(move),chemistry:chem,drill:knowledge.drill,math:{execution:averageExecution,coordination,chance:clamp(75+tts-r.difficulty,10,95),budget:r.power*(r.id==='CJ-002'?output(a):(output(a)+output(water))/2)*coordination},allyRiskIds:s.combatants.filter(t=>t.side===a.side&&t.hp>0&&band(t)===f.band&&!t.airborne&&t.grounded!==false).map(t=>t.id)};
}
export function commitTerrainFollowup(s,request,{random=Math.random}={}){
 const p=previewTerrainFollowup(s,request);if(!p.ok)return invalid(s,p.reason);
 const a=find(s,p.actorId),token=JSON.stringify([a.id,Number(a.conditionTurn||0)]);
 if(s.winner||s.order?.[s.turnIndex]!==a.id||s.comboActionReceipts?.[token]||(s.firestormReservations||[]).some(r=>r.status==='primed'&&[r.primerId,r.partnerId].includes(a.id)))return invalid(s,'Requires an unused, unreserved current main action.');
 const tape=Array.from({length:256},()=>random());if(!tape.every(n=>Number.isFinite(n)&&n>=0&&n<1))return invalid(s,'Invalid committed random tape.');
 const next=structuredClone(s),caster=find(next,a.id),revision=Number(next.terrainFollowupRevision||0)+1,id=p.recipeId+':'+revision;
 caster.chakra-=p.cost;Object.assign(caster,startCooldown(caster,p.component));
 next.terrainFollowupRevision=revision;next.comboActionReceipts={...next.comboActionReceipts,[token]:true};
 const record={...p,id,status:'pending',token,tape,paid:p.cost};
 record.fingerprint=JSON.stringify(record);
 next.terrainFollowups=[...(next.terrainFollowups||[]),record];
 return {ok:true,state:next,id,mainActionSpent:true,requiresTimelineAdapter:true};
}
function thunderEffects(s,r,roll){
 const a=find(s,r.actorId),rows=[],retention=[1,.85,.7,.55];
 const action={...r.component,basePower:26,area:false};
 let previous=null;
 for(let i=0;i<r.targetIds.length;i++){
  const t=find(s,r.targetIds[i]);if(!validTarget(a,t)||previous&&Math.abs(bands.indexOf(band(t))-bands.indexOf(band(previous)))>1)break;previous=t;
  const clone=divertToClone(t,action,roll);Object.assign(t,clone.target);if(clone.diverted)break;
  const chance=clamp(80+.15*r.math.execution-.15*E(t.stats?.Agility),5,95);if(roll()*100>=chance){rows.push({id:t.id,outcome:'miss'});break;}
  const hit=resolveElementalPacket(s,t,action,r.math.budget*retention[i]*(.88+.24*roll()));
  rows.push({id:t.id,...hit});if(hit.substituted)break;
  if(hit.damage>0&&t.hp>0){Object.assign(t,applyCondition(t,'slow','chakra',{turns:1,power:.1}));applyInstantDelay(s.gauge,t,15,meterSpeed(t));}
 }
 return rows;
}
function conductiveRisk(s,r,roll){
 const field=fieldFor(s,r.fieldId);if(!field)return [];
 const a=find(s,r.actorId),rows=[];
 // WORKING: one20% base follow-up packet per grounded ally in conductive band.
 for(const t of s.combatants.filter(t=>t.hp>0&&t.side===a.side&&band(t)===field.band&&!t.airborne&&t.grounded!==false)){
  const hit=resolveElementalPacket(s,t,{...r.component,basePower:26,area:true,tags:['Ninjutsu','Lightning Release','AoE']},r.math.budget*.2*(.88+.24*roll()));rows.push({id:t.id,...hit});
 }
 return rows;
}
function mudEffects(s,r,roll){
 const a=find(s,r.actorId),rows=[],step=r.direction==='Front'?-1:1;
 for(const id of r.targetIds){
  const t=find(s,id);if(!validTarget(a,t)||band(t)!==r.fieldBand||t.airborne||t.grounded===false)continue;
  const hit=resolveElementalPacket(s,t,{...r.component,basePower:10,element:'Earth',formula:'ninjutsu',area:true,targetType:'enemy'},r.math.budget);
  rows.push({id,...hit});if(hit.substituted||t.hp<=0||t.controlImmune)continue;
  const margin=windPullChance(a,t,60)-roll()*100;if(margin<0)continue;
  if(t.forcedMovementImmune||t.anchored||formationMovementBlocked(t,{forced:true})||consumeSealingAnchor(t))continue;
  const steps=margin>=30?2:1;
  for(let i=0;i<steps&&t.hp>0;i++){const to=bands[bands.indexOf(band(t))+step];if(!to||!windPath(s,t,to))break;moveThroughWindPath(s,t,to,[],roll);}
  if(t.hp>0){Object.assign(t,applyCondition(t,'slow','physical',{turns:1,power:.2}));if(margin>=30)t.conditions={...t.conditions,bind:{remaining:1,source:'physical',sourceId:a.id}};}
 }
 // The whole selected one-band field was touched; unrelated owner fields remain.
 for(const owner of s.combatants)if(owner.elementalFields)owner.elementalFields=owner.elementalFields.filter(f=>f.id!==r.fieldId);
 return rows;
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
 if(field?.ownerId===r.waterId&&field.band===r.fieldBand){
  for(const owner of s.combatants)if(owner.elementalFields)owner.elementalFields=owner.elementalFields.filter(f=>f!==field);
 }
 s.log=[...(s.log||[]),...logs].slice(-18);
 return {ok:true,outcome:'ordinary-ground-shift'};
}
export function ordinaryThunderFallback(s,r,roll){
 if(r.recipeId!=='CJ-002'||r.component?.id!=='chain-arc'||typeof roll!=='function')return {ok:false};
 const a=find(s,r.actorId);
 if(!ready(a)||!a.actions?.some(m=>m.id==='chain-arc')||lockedTechnique(a,r.component))return {ok:true,outcome:'fizzled',executed:false};
 const resolved=resolvePrepaidChainArc(s,a.id,r.component,r.targetIds,roll);
 const executed=resolved.combatants!==s.combatants;
 Object.assign(s,resolved);
 return {ok:true,outcome:executed?'ordinary-chain-arc':'fizzled',executed};
}
export function settleTerrainFollowup(s,id,{ordinaryFallback}={}){
 const original=s.terrainFollowups?.find(r=>r.id===id);if(!original)return invalid(s,'Unknown follow-up.');
 const {fingerprint,status}=original;
 // Property ordering is preserved by cloning; use the stored original record form.
 const expected={...original};delete expected.fingerprint;expected.status='pending';
 if(JSON.stringify(expected)!==fingerprint)return invalid(s,'Changed commitment.');
 const receipt=s.terrainFollowupReceipts?.[id];if(receipt)return {ok:true,state:s,alreadyApplied:true,receipt};
 if(status!=='pending')return invalid(s,'Follow-up not pending.');
 const a=find(s,original.actorId),water=find(s,original.waterId);
 if(a?.casting)return invalid(s,'Wait for the component cast to finish.');
 const next=structuredClone(s),r=next.terrainFollowups.find(r=>r.id===id);let index=1;
 const roll=()=>{const n=r.tape[index++];if(!Number.isFinite(n)||n<0||n>=1)throw Error('Exhausted/invalid random tape');return n;};
 const protectedRecords=JSON.stringify([next.terrainFollowups,next.terrainFollowupReceipts,next.comboKnowledge,next.pairChemistry,next.comboActionReceipts]);
 try{
  const field=fieldFor(next,r.fieldId);
  const intersects=r.targetIds.some(id=>{const t=find(next,id);return validTarget(a,t)&&band(t)===r.fieldBand;});
  const ground=r.recipeId!=='CJ-004'||next.environment?.groundAvailable!==false&&!a.airborne&&a.grounded!==false;
  const eligible=ready(a)&&ready(water)&&a.side===water.side&&a.actions?.some(m=>m.id===r.component.id)&&!lockedTechnique(a,r.component)&&field?.ownerId===r.waterId&&field.band===r.fieldBand&&intersects&&ground;
  const success=!!eligible&&r.tape[0]*100<r.math.chance;
  let targets=[],conductive=true;
  if(success)targets=r.recipeId==='CJ-002'?thunderEffects(next,r,roll):mudEffects(next,r,roll);
  else{
   ordinaryFallback??=r.recipeId==='CJ-004'?ordinaryMudslideFallback:ordinaryThunderFallback;
   if(typeof ordinaryFallback!=='function')return invalid(s,'Ordinary component fallback adapter required; retain pending paid transaction.');
   const before=next.combatants.map(t=>[t.id,t.chakra,JSON.stringify(t.cooldowns)]);
   const result=ordinaryFallback(next,structuredClone(r),roll);
   if(result?.ok!==true||result?.then)throw Error('Fallback did not synchronously complete.');
   // The built-in Chain Arc resolver may spend defensive reaction resources.
   // Injected adapters retain the strict transaction guard.
   if(ordinaryFallback!==ordinaryThunderFallback&&JSON.stringify(before)!==JSON.stringify(next.combatants.map(t=>[t.id,t.chakra,JSON.stringify(t.cooldowns)])))throw Error('Fallback changed already-paid resources.');
   conductive=result.executed!==false;
  }
  const risk=r.recipeId==='CJ-002'&&conductive?conductiveRisk(next,r,roll):[];
  if(next.combatants.some(t=>!Number.isFinite(t.hp)||t.hp<0))throw Error('Invalid effect HP.');
  if(protectedRecords!==JSON.stringify([next.terrainFollowups,next.terrainFollowupReceipts,next.comboKnowledge,next.pairChemistry,next.comboActionReceipts]))throw Error('Effect adapter changed protected transaction records.');
  r.status=success?'succeeded':'failed';
  const receipt={id,status:r.status,targets,risk,draws:index};
  next.terrainFollowupReceipts={...next.terrainFollowupReceipts,[id]:receipt};
  return {ok:true,state:next,receipt,requiresTimelineAdapter:true};
 }catch(error){return invalid(s,error.message);}
}

