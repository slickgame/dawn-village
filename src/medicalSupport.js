import {formationBandOf, formationMovementBlocked} from './formation.js';

// One free backward band for both participants; still consumes the medic's action.
export function medicalExtractionPlan(actor,target,state=null){
 if(!actor||!target||actor.hp<=0||actor.id===target.id||actor.side!==target.side)return null;
 const from=formationBandOf(actor);
 if(from==='Back'||formationBandOf(target)!==from)return null;
 if([actor,target].some(a=>formationMovementBlocked(a)||Number(a.formationShiftBandsThisTurn||0)>=2))return null;
 // Unusually large creatures need an authored carrying/Strength rule first.
 if(['Large','Giant'].includes(target.summonSize))return null;
 const to=from==='Front'?'Mid':'Back';
 if((state?.formationBlockedBoundaries||[]).some(b=>b.blocked!==false&&b.side===actor.side&&((b.from===from&&b.to===to)||(b.to===from&&b.from===to))))return null;
 return {from,to};
}

// Damage-over-time is not a hit. Only direct positive damage spends protection.
export function painSuppressionDamage(target,damage,{consume=false,precise=false}={}){
 const finish=n=>Math.max(0,precise?n:Math.round(n));
 const trauma=target?.conditions?.['trauma-guard'];
 if(damage>0&&trauma?.hits>0){if(consume){target.conditions={...target.conditions};delete target.conditions['trauma-guard'];}return finish(damage*.7);}
 const guard=target?.conditions?.['pain-suppression'];
 if(damage<=0||!(guard?.remaining>0)||!(guard.hits>0))return damage;
 const reduced=finish(damage*.85);
 if(consume){
  target.conditions={...target.conditions};
  if(guard.hits<=1)delete target.conditions['pain-suppression'];
  else target.conditions['pain-suppression']={...guard,hits:guard.hits-1};
 }
 return reduced;
}

