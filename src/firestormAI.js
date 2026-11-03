import {previewFirestorm} from './firestormReservation.js';
import {primedFirestorms,actFirestorm} from './firestormCombat.js';
import {sensoryVisibleTo} from './sensory.js';
import {fireIntensity} from './fireEnvironment.js';
const band=a=>a.formationBand||'Front';
// Conservative WORKING policy. Evaluates visible information only; no RNG.
export function firestormRisk(state,actor,partner,targetBand,{checkTiming=true}={}){
 if(fireIntensity(state,targetBand)===0)return 'Standing water extinguishes fire';
 if(state.combatants.some(a=>a.side===actor.side&&a.hp>0&&band(a)===targetBand))return 'Allied zone exposure';
 if([actor,partner].some(a=>!a||a.hp/a.maxHp<.5||a.casting||a.actionLocked))return 'Participant interruption risk';
 const visible=state.combatants.filter(a=>a.side!==actor.side&&a.hp>0&&sensoryVisibleTo(actor,a));
 const clock=state.gauge?.readyAt,now=clock?.[actor.id],partnerAt=clock?.[partner.id];
 if(checkTiming&&Number.isFinite(now)&&Number.isFinite(partnerAt)&&visible.some(a=>Number.isFinite(clock[a.id])&&clock[a.id]>now&&clock[a.id]<partnerAt))return 'Hostile action before partner';
 return null;
}
export function chooseFirestormIntent(state,actor){
 const active=primedFirestorms(state).find(r=>r.partnerId===actor.id||r.primerId===actor.id);
 if(active){
  const partner=state.combatants.find(a=>a.id===(active.primerId===actor.id?active.partnerId:active.primerId));
  const targets=active.targetIds.filter(id=>state.combatants.some(a=>a.id===id&&a.hp>0&&band(a)===active.targetBand&&sensoryVisibleTo(actor,a)));
  return {command:active.partnerId===actor.id&&!firestormRisk(state,actor,partner,active.targetBand,{checkTiming:false})&&targets.length?'firestorm-complete':'firestorm-cancel'};
 }
 const candidates=[];
 for(const component of ['fire-wall','vacuum-pull'])for(const partner of state.combatants.filter(a=>a.id!==actor.id&&a.side===actor.side&&a.hp>0))for(const boundary of ['Front-Mid','Mid-Back'])for(const targetBand of boundary.split('-')){
  if(firestormRisk(state,actor,partner,targetBand))continue;
  const targets=state.combatants.filter(a=>a.side!==actor.side&&a.hp>0&&band(a)===targetBand&&sensoryVisibleTo(actor,a)&&sensoryVisibleTo(partner,a)).sort((a,b)=>b.hp-a.hp||a.id.localeCompare(b.id)).slice(0,3);
  if(targets.length<2)continue;
  const request={primerId:actor.id,partnerId:partner.id,primerComponent:component,boundary,targetBand,targetIds:targets.map(a=>a.id)},p=previewFirestorm(state,request);
  if(!p.ok)continue;
  const expected=targets.reduce((sum,a)=>sum+Math.min(a.hp,p.math.unmitigatedBudget*.8*.72),0)*p.math.successChance/100;
  const separate=[actor,partner].reduce((sum,a)=>sum+Math.max(8,...(a.actions||[]).filter(m=>Number(a.cooldowns?.[m.cooldownKey||m.id]||0)===0&&Number(m.cost||0)<=a.chakra).map(m=>Number(m.basePower||0)*p.math.averageOutput)),0);
  if(expected>separate*1.1)candidates.push({command:'firestorm-prime',request,expected,separate});
 }
 return candidates.sort((a,b)=>b.expected-a.expected)[0]||null;
}
export function runFirestormAI(state,actor){
 const intent=chooseFirestormIntent(state,actor);if(!intent)return null;
 let prepared=state;
 if(intent.request){const r=intent.request;prepared={...state,combatants:state.combatants.map(a=>a.id===actor.id?{...a,firestormChoice:{component:r.primerComponent,partnerId:r.partnerId,boundary:r.boundary,targetBand:r.targetBand,targetIds:r.targetIds}}:a)};}
 const result=actFirestorm(prepared,actor.id,intent.command,{allowEnemy:true});
 return result===prepared?null:{state:result,spentAction:intent.command!=='firestorm-cancel'};
}
