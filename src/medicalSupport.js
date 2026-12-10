import {formationBandOf, formationMovementBlocked} from './formation.js';

// Existing combat Bleed carries the active wound and its loss rate. Older weapon
// Bleeds lack the start-tick flag, so retain their original timer and effects.
export function clinicalBleed(actor) {
 const wound=actor?.conditions?.bleed;
 if(!(wound?.remaining>0)||wound.source==='illusion')return null;
 const rating=Math.max(1,Math.floor(Number(wound.tickDamage)||1));
 const severe=wound.severity==='severe'||Number(wound.tier)>=2||rating>=5;
 const treatment=actor.conditions['bleed-treatment'];
 const treated=treatment?.remaining>0&&treatment.bleedRevision===(wound.revision??null);
 const loss=wound.startTick?rating:0;
 const treatedLoss=treated?Math.min(loss,Math.max(0,Number(treatment.lossAfter)||0)):loss;
 return {...wound,revision:wound.revision??null,rating,loss,treatedLoss,treated,severity:severe?'severe':'minor'};
}

const painMask=actor=>{
 const state=actor?.conditions?.['injury-pain-suppression'];
 return state?.remaining>0?Math.max(0,Math.min(1,Number(state.power)||0)):0;
};

export function injuryPenalty(actor,id,fallback=0) {
 const condition=actor?.conditions?.[id];
 const value=condition?.remaining>0?Number(condition.power??fallback):0;
 const ordinary=condition?.source==='injury'&&condition.painDerived?value*(1-painMask(actor)):value;
 const wound=clinicalBleed(actor);
 // Severe acute Bleed has an additional pain-derived aim penalty. Structural
 // conditions and ordinary weapon Bleeds with legacy timing are unchanged.
 const painfulWound=id==='accuracy-down'&&wound?.loss>0&&wound.severity==='severe'?8*(1-painMask(actor)):0;
 return Math.max(ordinary,painfulWound);
}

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

