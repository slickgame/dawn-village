// Gamae/Seki decision heuristics. All legality and outcomes remain production previews.
import {getActionPreview,getAvailableActions} from './combatTimeline.js';
import {formationBandOf,formationPlanForAction} from './formation.js';
const active=(a,id)=>Number(a?.conditions?.[id]?.remaining||0)>0;
const ratio=a=>a.hp/Math.max(1,a.maxHp);
const visible=a=>a.hp>0&&!a.hidden&&a.targetable!==false&&!active(a,'hidden');
function needsAdvance(state,target){
 if(target.casting||target.actionLocked||['bind','sleep','freeze','stun','restrained','immobilized'].some(id=>active(target,id)))return false;
 return getAvailableActions(target,state).some(action=>!action.disabled&&action.targetType==='enemy'&&state.combatants.some(ally=>ally.side!==target.side&&visible(ally)&&(()=>{const plan=formationPlanForAction(state,target,action,ally);return plan.legal&&plan.bandsMoved>0;})()));
}
export function offerControlTactics({state,actor,action,allies,offer,threatened}){
 if(!['SUM-002','SUM-008'].includes(actor.summonId))return false;
 if(action.id==='gamae-rescue-tongue'){
  for(const target of allies){
   if(target.id===actor.id||!(ratio(target)<.65||target.casting)||!threatened(state,target,true))continue;
   const p=getActionPreview(state,actor.id,action.id,target.id);if(!p)continue;
   const from=formationBandOf(target),to=from==='Front'?'Mid':from==='Mid'?'Back':null;if(!to)continue;
   const moved={...target,formationBand:to},projected={...state,combatants:state.combatants.map(a=>a.id===target.id?moved:a)};
   if(!threatened(projected,moved,true))offer(action,target,100+1-ratio(target),'Move a vulnerable ally behind the remaining front line to reduce Contact exposure.');
  }
 }else if(['gamae-tongue-pull','gamae-tongue-snare','seki-constricting-coil'].includes(action.id)){
  for(const target of state.combatants){
   if(target.side===actor.side||!visible(target))continue;
   const p=getActionPreview(state,actor.id,action.id,target.id);
   if(!p||p.deliveryBlocked||!(p.overallApplicationChance>0))continue;
   const recipient=p.target;if(!recipient||!visible(recipient))continue;
   const chance=p.overallApplicationChance/100;
   if(action.id==='gamae-tongue-pull'){
    // The shared preview distinguishes a real shift from the locked Delay fallback.
    if(!p.supportLabel.includes('Delay')&&formationBandOf(recipient)!=='Front')offer(action,target,70+chance,`Attempt to pull ${recipient.name} toward Front; application is not guaranteed.`);
    else if(recipient.casting)offer(action,target,55+chance,`Attempt Delay on ${recipient.name}'s timeline; this does not cancel casting.`);
   }else if(!active(recipient,'bind')&&!p.retainsStrongerBind&&needsAdvance(state,recipient)){
    offer(action,target,65+chance+(active(recipient,'poison')&&actor.summonId==='SUM-008'?5:0),`Attempt movement-only Bind on ${recipient.name}${active(recipient,'poison')&&actor.summonId==='SUM-008'?' with the Poison application bonus':''}; other actions remain available.`);
   }
  }
 }else if(action.id==='seki-coiling-advance'){
  const p=getActionPreview(state,actor.id,action.id,actor.id);if(p){const band=formationBandOf(actor);
   if(band!=='Front')offer(action,actor,p.followUpTargetId?60:50,p.followUpTargetId?'Advance one band without formation recovery and attempt the included strike.':'Advance one band without formation recovery; no strike until Front is reached.');
   else if(p.followUpTargetId)offer(action,actor,30,'Use the included strike while Venom Fang is unavailable.');
  }
 }else if(['gamae-tongue-lash','seki-venom-fang'].includes(action.id)){
  for(const target of state.combatants){if(target.side===actor.side||!visible(target))continue;
   const p=getActionPreview(state,actor.id,action.id,target.id);if(!p)continue;
   const poisoned=active(p.target||target,'poison');
   offer(action,target,(action.id==='seki-venom-fang'?(poisoned?40:45):40)+1-ratio(target),action.id==='seki-venom-fang'&&!poisoned?'Bite a legal target and attempt to apply Poison.':'Use a legal damage attack without spending Chakra on redundant control.');
  }
 }else return false;
 return true;
}
