import {sealBreakScore} from './sealing.js';
import {sensoryVisibleTo} from './sensory.js';
const ranks={E:0,D:1,C:2,B:3,A:4,S:5};
const eligible=c=>c?.remaining>0&&c.dispellable===true&&c.visible!==false&&c.hidden!==true&&Object.hasOwn(ranks,c.sourceRank)&&Number.isFinite(c.sealControl);
export function sealBreakChoices(state,actor,target){
 if(!actor||actor.hp<=0||!target||target.hp<=0||!sensoryVisibleTo(actor,target))return [];
 const rows=[];
 for(const [id,c] of Object.entries(target.conditions||{})){
  if(id==='barrier'&&Array.isArray(c.layers)){
   for(const layer of c.layers)if(eligible(layer))rows.push({key:`${id}:${layer.sourceRevision}`,condition:id,layerRevision:layer.sourceRevision,label:`Barrier · ${layer.sourceRank} · ${layer.integrity} integrity`,rank:layer.sourceRank,control:layer.sealControl});
  }else if(eligible(c))rows.push({key:`${id}:${c.revision}`,condition:id,revision:c.revision,label:`${c.sourceAction||id} · ${c.sourceRank}`,rank:c.sourceRank,control:c.sealControl});
 }
 return rows;
}
export function selectedSealBreak(state,actor,target,action={}){
 const key=action.committedSealBreakKey??actor?.sealBreakSelections?.[target?.id];
 const choices=sealBreakChoices(state,actor,target);return key?choices.find(c=>c.key===key)||null:choices[0]||null;
}
export const sealBreakChance=(actor,choice,rank='B')=>choice?Math.max(20,Math.min(95,80+10*(ranks[rank]-ranks[choice.rank])+.25*(sealBreakScore(actor)-choice.control))):0;
// Mutates only the already-cloned target. Never substitutes a refreshed/replaced effect.
export function removeSelectedSeal(target,choice){
 const c=target.conditions?.[choice.condition];if(!c)return false;
 target.conditions={...target.conditions};
 if(choice.layerRevision!=null){
  const layers=c.layers.filter(l=>l.sourceRevision!==choice.layerRevision);if(layers.length===c.layers.length)return false;
  if(!layers.length)delete target.conditions[choice.condition];else target.conditions[choice.condition]={...c,layers,integrity:Math.max(...layers.map(l=>l.integrity)),remaining:Math.max(...layers.map(l=>l.remaining))};
 }else {if(c.revision!==choice.revision)return false;delete target.conditions[choice.condition];}
 return true;
}
