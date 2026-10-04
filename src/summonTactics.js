import {offerControlTactics} from './summonControlTactics.js';
// Decision policy only: previews and scores never resolve actions or spend resources.
import {getCurrentActor,getAvailableActions,getActionPreview} from './combatTimeline.js';
import {conscious,purifiable,supportPlan} from './summonSupport.js';
import {formationBandOf,formationMode,formationPlanForAction} from './formation.js';
const NAMED=new Set(['SUM-002','SUM-008','SUM-013','SUM-018','SUM-023']);
const active=(a,id)=>Number(a.conditions?.[id]?.remaining||0)>0;
const ratio=a=>a.hp/Math.max(1,a.maxHp);
const direct=a=>a.targetType==='enemy'&&a.basePower>0&&!a.area&&!a.zone&&!a.counterattack&&!a.bypassProtect&&!a.bypassInterception&&!a.tags?.some(t=>['AoE','Area','Zone','Bypass Protect'].includes(t));
export const hasSummonTactics=actor=>actor?.kind==='summon'&&NAMED.has(actor.summonId);
// A threat is an available legal packet, not knowledge of a future random choice.
function threatened(state,target,contactOnly=false){
 return state.combatants.some(enemy=>enemy.side!==target.side&&conscious(enemy)&&!enemy.casting&&getAvailableActions(enemy,state).some(action=>!action.disabled&&direct(action)&&(!contactOnly||formationMode(action)==='contact')&&formationPlanForAction(state,enemy,action,target).legal));
}
export function chooseSummonTactic(state){
 if(!state||state.winner)return null;
 const actor=getCurrentActor(state);
 if(!hasSummonTactics(actor)||actor.side!=='ally'||!conscious(actor)||actor.casting||actor.actionLocked)return null;
 const actions=getAvailableActions(actor,state).filter(a=>!a.disabled),candidates=[];
 const offer=(action,target,priority,reason)=>{
  const p=getActionPreview(state,actor.id,action.id,target.id);if(!p&&action.id!=='summon-hold')return;
  candidates.push({actorId:actor.id,actionId:action.id,targetId:target.id,label:action.label,targetName:target.name,priority,reason});
 };
 const allies=state.combatants.filter(a=>a.side===actor.side&&conscious(a));
 const covered=actor.summonId==='SUM-018'&&actor.summonReactions?.intercept&&actor.chakra>=3&&!Number(actor.cooldowns?.['roku-guardstaff-intercept']||0)&&allies.some(a=>a.id!==actor.id&&formationBandOf(a)===formationBandOf(actor)&&(ratio(a)<.65||a.casting)&&threatened(state,a,true));
 for(const action of actions){
  if(offerControlTactics({state,actor,action,allies,offer,threatened}))continue;
  if(action.id==='summon-hold'){offer(action,actor,covered?50:0,covered?'Hold this band to keep Intercept available for a vulnerable ally.':'Hold position when no useful legal command is available.');continue;}
  if(actor.summonId==='SUM-013'&&['summon-purify','summon-regeneration','summon-barrier'].includes(action.effect)){
   for(const target of allies){if(!supportPlan(actor,target,action,state))continue;
    const need=1-ratio(target);
    if(action.effect==='summon-purify'&&purifiable(target))offer(action,target,100+need,`Remove ${purifiable(target)} before further attrition.`);
    if(action.effect==='summon-regeneration'&&target.maxHp-target.hp>=4&&!active(target,'regeneration'))offer(action,target,80+need,'Apply ongoing healing to an injured ally without active Regeneration.');
    if(action.effect==='summon-barrier'&&(ratio(target)<.65||target.casting)&&!active(target,'barrier')&&threatened(state,target))offer(action,target,60+need,'Protect a vulnerable ally with no active Barrier.');
   }
  }else if(actor.summonId==='SUM-023'&&action.effect==='loyal-rush'){
   for(const target of allies){const plan=supportPlan(actor,target,action,state);if(!plan||active(target,'protect')||!(ratio(target)<.65||target.casting)||!threatened(state,target))continue;
    if(plan.protect)offer(action,target,70+1-ratio(target),'Reach a vulnerable ally and prepare Protect.');
    else if(ratio(target)<.35)offer(action,target,45+1-ratio(target),'Move one band toward a critically injured ally; Protect will not apply yet.');
   }
  }else if(['yura-mucus-flick','roku-staff-thrust','rinbo-watchdog-bite'].includes(action.id)){
   for(const target of state.combatants){if(target.side===actor.side||target.hp<=0||target.hidden||target.targetable===false||active(target,'hidden'))continue;
    const p=getActionPreview(state,actor.id,action.id,target.id);if(!p)continue;
    const moving=Number(p.formation?.bandsMoved||0)>0;
    const marked=actor.summonId==='SUM-023'&&active(target,'mark-prey');
    offer(action,target,(covered?(moving?10:55):40)+(marked?5:0)+1-ratio(target),marked?'Attack legal Marked Prey with Watchdog Bite accuracy bonus.':covered&&!moving?'Attack from this band while preserving Intercept coverage.':'Use a legal fallback attack; prefer the most wounded target.');
   }
  }
 }
 candidates.sort((a,b)=>b.priority-a.priority||a.actionId.localeCompare(b.actionId)||a.targetId.localeCompare(b.targetId));
 return candidates[0]||null;
}
