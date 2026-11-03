import {applyCondition,hasCondition} from './combatConditions.js';
import {fireIntensity} from './fireEnvironment.js';
export function applyTierBurn(actor,tier,turns=2){
 if(actor.hp<=0||actor.kind==='puppet'||actor.burnImmune||hasCondition(actor,'wet'))return false;
 const old=actor.conditions?.burn;
 Object.assign(actor,applyCondition(actor,'burn','chakra',{tier:Math.max(tier,Number(old?.remaining>0?old.tier||1:0)),turns:Math.max(turns,Number(old?.remaining||0))}));
 return true;
}
export const activeFirestormZones=s=>(s.firestormZones||[]).filter(z=>{const owner=s.combatants.find(a=>a.id===z.ownerId);return owner&&owner.hp>0&&Number(owner.conditionTurn||0)<z.until;});
export function exposeFirestormZone(state,actor){
 if(actor.hp<=0)return;
 for(const z of activeFirestormZones(state).filter(z=>z.band===(actor.formationBand||'Front'))){
  if(actor.firestormExposures?.[z.id])continue;
  actor.firestormExposures={...actor.firestormExposures,[z.id]:true};
  if(fireIntensity(state,z.band)>0)applyTierBurn(actor,1); // water/Wet/immunity spend first exposure
 }
}
