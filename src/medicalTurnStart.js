// Persisted once-per-own-turn processing; previews never consume a tick.
export function medicalTurnStart(actor){
 const turn=Number(actor.conditionTurn||0);
 if(actor.hp<=0||actor.medicalStartTurn===turn)return {actor,logs:[]};
 let next={...actor,medicalStartTurn:turn,conditions:{...actor.conditions}},logs=[];
 for(const id of ['bleed','regeneration']){
  const c=next.conditions[id];if(!c?.startTick||!(c.remaining>0)||next.hp<=0)continue;
  if(id==='bleed'){const damage=Math.min(next.hp,Math.max(1,Number(c.tickDamage)||1));next.hp-=damage;next.pose=next.hp<=0?'ko':'hitLight';next.disguise=null;logs.push(`${actor.name} takes ${damage} Bleed damage.`);}
  else{const heal=Math.floor(Number(c.heal||0)*(next.conditions.poison?.remaining>0?.75:1)),amount=Math.min(heal,next.maxHp-next.hp);next.hp+=amount;logs.push(`${actor.name} regenerates ${amount} HP.`);}
  if(c.remaining<=1)delete next.conditions[id];else next.conditions[id]={...c,remaining:c.remaining-1};
 }
 return {actor:next,logs};
}
