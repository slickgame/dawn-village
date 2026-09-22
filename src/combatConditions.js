// Combat-only conditions. Character attributes and mission inventories are never mutated here.
export const CONDITIONS = {
 'off-balance':{label:'Off-Balance',turns:1},'defense-down':{label:'Defense Down',turns:2},
 slow:{label:'Slow',turns:2},'damage-down':{label:'Damage Output Decrease',turns:2},
 'accuracy-down':{label:'Accuracy Down',turns:2},burn:{label:'Burn',turns:4},paralysis:{label:'Paralysis',turns:4}
};
export const statusId = label => ({'Off-Balance':'off-balance','Defense Down':'defense-down',Slow:'slow',Weakened:'damage-down',Intimidated:'damage-down','Damage Output Decrease':'damage-down','Accuracy Down':'accuracy-down',Burn:'burn',Paralysis:'paralysis',Disrupted:'off-balance'})[label];
export const hasCondition=(a,id)=>Number(a?.conditions?.[id]?.remaining||0)>0;
export const conditionRows=a=>Object.entries(a?.conditions||{}).filter(([,s])=>s.remaining>0).map(([id,s])=>({id,label:CONDITIONS[id]?.label||id,remaining:s.remaining}));
export function applyCondition(actor,id,source='physical'){
 if(!CONDITIONS[id]||id==='paralysis'&&(hasCondition(actor,id)||actor.paralysisRecovery>0))return actor;
 const revision=Number(actor.conditionRevision||0)+1;
 return {...actor,conditionRevision:revision,conditions:{...actor.conditions,[id]:{remaining:CONDITIONS[id].turns,source,revision}}};
}
export function canCure(actor,id){return hasCondition(actor,id)&&actor.conditions[id].source!=='illusion';}
export function cureCondition(actor,id){if(!canCure(actor,id))return actor;const conditions={...actor.conditions};delete conditions[id];return {...actor,conditions,...(id==='paralysis'?{paralysisRecovery:1,paralysisProtected:false}:{})};}
export const cooldownRemaining=(a,id)=>Math.max(0,Number(a?.cooldowns?.[id]||0));
export function startCooldown(actor,action){return action?.cooldown?{...actor,cooldowns:{...actor.cooldowns,[action.id]:action.cooldown+1}}:actor;}
export function endConditionTurn(before,actor){
 const conditions={...actor.conditions},cooldowns={...actor.cooldowns};let burnDamage=0;
 for(const[id,old]of Object.entries(before.conditions||{})){
  const current=conditions[id];if(!current||current.revision!==old.revision)continue;
  if(id==='burn'&&actor.hp>0)burnDamage=Math.min(actor.hp,6,Math.max(1,Math.ceil(actor.maxHp*.02)));
  if(current.remaining<=1)delete conditions[id];else conditions[id]={...current,remaining:current.remaining-1};
 }
 for(const[id,n]of Object.entries(cooldowns))if(n<=1)delete cooldowns[id];else cooldowns[id]=n-1;
 const expiredParalysis=hasCondition(before,'paralysis')&&!conditions.paralysis;
 return {actor:{...actor,conditionTurn:Number(actor.conditionTurn||0)+1,conditions,cooldowns,hp:Math.max(0,actor.hp-burnDamage),...(burnDamage>=actor.hp&&burnDamage?{pose:'ko'}:{}),paralysisRecovery:expiredParalysis?1:actor.paralysisRecovery>Number(before.paralysisRecovery||0)?actor.paralysisRecovery:Math.max(0,Number(before.paralysisRecovery||0)-1),paralysisProtected:conditions.paralysis?!!actor.paralysisProtected:false},burnDamage};
}
export function paralysisSkips(actor,roll=Math.random()){
 return hasCondition(actor,'paralysis')&&!actor.paralysisProtected&&roll<.25;
}
export const meterSpeed=a=>Math.max(1,(Number(a.stats?.Agility||0)+Number(a.stats?.Perception||0)*.35)*(hasCondition(a,'slow')?.8:1));
export function initializeGauge(state){
 if(state.gauge)return state;
 const readyAt=Object.fromEntries(state.combatants.filter(a=>a.hp>0).map(a=>[a.id,100/meterSpeed(a)]));
 return orderGauge({...state,gauge:{clock:0,readyAt}});
}
export function orderGauge(state){
 const ready=state.gauge.readyAt;
 const order=state.combatants.filter(a=>a.hp>0).map(a=>a.id).sort((a,b)=>(ready[a]??Infinity)-(ready[b]??Infinity)||a.localeCompare(b));
 return {...state,order,turnIndex:0};
}
export function advanceGauge(before,after,actorId){
 if(!before.gauge)return after;const clock=before.gauge.readyAt[actorId]??before.gauge.clock,readyAt={...before.gauge.readyAt,...after.gauge?.readyAt};
 for(const a of after.combatants){const old=before.combatants.find(b=>b.id===a.id);if(!old)continue;
  readyAt[a.id]=a.id===actorId?clock+100/meterSpeed(a):clock+Math.max(0,(readyAt[a.id]??clock)-clock)*meterSpeed(old)/meterSpeed(a);
 }
 const turns={...before.gauge.turns,[actorId]:Number(before.gauge.turns?.[actorId]||0)+1};
 return orderGauge({...after,gauge:{clock,readyAt,turns},round:1+Math.min(...after.combatants.filter(a=>a.hp>0).map(a=>turns[a.id]||0))});
}
