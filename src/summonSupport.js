import { formationBandOf, formationMovementBlocked } from './formation.js';
export const conscious = a => !!a && a.hp > 0 && !a.incapacitated && !['sleep','freeze','stun'].some(id => Number(a.conditions?.[id]?.remaining || 0)>0);
export const purifiable = (a,maxTier=2) => ['burn','poison'].find(id => Number(a?.conditions?.[id]?.remaining||0)>0 && a.conditions[id].source!=='illusion' && Number(a.conditions[id].tier||1)<=maxTier);
export const isSummonSupport = action => ['hunt-order','pack-guard','commanded-strike','brace-command','summon-regeneration','summon-barrier','summon-purify','loyal-rush'].includes(action?.effect);
export function supportPlan(actor,target,action,state=null) {
 if(!conscious(actor)||!(action.allowIncapacitatedSupport?target&&target.hp>=0&&!target.dead&&!target.deceased&&target.status!=='dead'&&target.lifeState!=='dead':conscious(target))||actor.side!==target.side||action.colonySupport&&target.kind==='puppet')return null;
 if(action.commandSupport&&(target.kind==='puppet'||['commanded-strike','hunt-order','pack-guard'].includes(action.effect)&&actor.id===target.id))return null;
 const origin=formationBandOf(actor), destination=formationBandOf(target);
 if(action.effect!=='loyal-rush')return (action.remoteSupport||origin===destination) && (action.effect!=='summon-purify'||purifiable(target,action.purifyMaxTier||2))?{band:origin}:null;
 if(actor.id===target.id)return null;
 const bands=['Front','Mid','Back'],i=bands.indexOf(origin),j=bands.indexOf(destination);
 if(i!==j&&(formationMovementBlocked(actor)||Number(actor.formationShiftBandsThisTurn||0)>=2))return null;
 const band=bands[i+Math.sign(j-i)];
 if(i!==j&&(state?.formationBlockedBoundaries||[]).some(b=>b.blocked!==false&&b.side===actor.side&&((b.from===origin&&b.to===band)||(b.to===origin&&b.from===band))))return null;
 return {band,moved:i!==j,protect:band===destination};
}
export function supportSummary(actor,target,action) {
 const plan=supportPlan(actor,target,action);if(!plan)return null;
 return action.commandSupport?action.description:action.effect==='summon-regeneration'?'Regeneration I · Heal 4 at end of next 2 target turns':action.effect==='summon-barrier'?`Barrier ${action.barrierValue||18} · 2 target turns`:action.effect==='summon-purify'?`Remove one ${purifiable(target,action.purifyMaxTier||2)} (up to Tier ${action.purifyMaxTier||2})`:`${formationBandOf(actor)} → ${plan.band} · ${plan.protect?'Protect one direct attack':'movement only; ally still out of reach'}`;
}

