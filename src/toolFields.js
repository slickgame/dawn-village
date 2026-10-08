import {sealE as E} from './sealing.js';
import {applyCondition} from './combatConditions.js';
import {absorbSummonBarrier} from './summonGuard.js';
const bands=['Front','Mid','Back'];
const band=a=>bands.includes(a?.formationBand)?a.formationBand:'Front';
export const toolFieldChoice=(a,move)=>({band:bands.includes(a?.toolBandChoice)?a.toolBandChoice:'Front',side:move?.effect==='tool-caltrops'?(a.side==='ally'?'enemy':'ally'):['ally','enemy'].includes(a?.toolSideChoice)?a.toolSideChoice:a.side});
export function activeToolFields(state){return (state?.combatants||[]).flatMap(a=>a.hp>0?(a.toolFields||[]).filter(f=>Number(a.conditionTurn||0)<f.until):[]);}
export const smokeCovers=(state,a)=>activeToolFields(state).some(f=>f.kind==='smoke'&&f.side===a?.side&&f.band===band(a));
export const smokePenalty=(state,a,move)=>!move?.ignoresSmoke&&!move?.area&&move?.targetType==='enemy'&&smokeCovers(state,a)?10:0;
export function placeToolField(a,move,logs=[]){
 const choice=move.committedToolField||toolFieldChoice(a,move),kind=move.effect==='tool-smoke'?'smoke':'caltrops';
 if(!bands.includes(choice.band)||!['ally','enemy'].includes(choice.side))return false;
 const revision=Number(a.toolFieldRevision||0)+1;a.toolFieldRevision=revision;
 const field={...choice,kind,ownerId:a.id,ownerSide:a.side,id:`${a.id}:${kind}:${revision}`,until:Number(a.conditionTurn||0)+3,tool:Number(a.tool||0),placement:.5*E(a.stats?.Perception)+.5*E(a.tool)};
 a.toolFields=[...(a.toolFields||[]).filter(f=>f.kind!==kind),field];logs.push(`${a.name} places ${move.label} in ${choice.side} ${choice.band} for2 subsequent own turns.`);return true;
}
// Mutates only the cloned mover. The saved token prevents reload/re-entry rerolls.
export function applyToolEntry(state,a,from,to,logs=[],roll=Math.random){
 if(from===to||a.hp<=0)return;
 for(const f of activeToolFields(state).filter(f=>f.kind==='caltrops'&&f.side===a.side&&f.ownerSide!==a.side&&f.band===to)){
  const token=Number(a.conditionTurn||0);if(a.toolEntryTokens?.[f.id]===token)continue;
  a.toolEntryTokens={...a.toolEntryTokens,[f.id]:token};
  const incoming=Math.max(1,Math.round(4*(1+.004*E(f.tool)))),damage=Math.min(a.hp,absorbSummonBarrier(a,incoming,logs));
  a.hp-=damage;if(damage)a.disguise=null;
  const chance=a.controlImmune||a.caltropSlowImmune?0:Math.max(10,Math.min(95,60+.25*(f.placement-E(a.stats?.Agility))));
  if(a.hp>0&&roll()*100<chance)Object.assign(a,applyCondition(a,'caltrop-slow','physical',{turns:1,power:.2}));
  logs.push(`${a.name} triggers Caltrop Scatter in ${to}: ${damage} HP damage.`);
  if(a.hp<=0){a.pose='ko';break;}
 }
}
export function resolveToolMovement(before,after){
 if(!activeToolFields(after).some(f=>f.kind==='caltrops'))return after;
 const logs=[],combatants=after.combatants.map(a=>{const old=before.combatants.find(x=>x.id===a.id);if(!old||a.hp<=0||band(old)===band(a))return a;
  const mover={...a},from=bands.indexOf(band(old)),to=bands.indexOf(band(a));
  for(let i=from;i!==to;i+=Math.sign(to-from)){const entered=bands[i+Math.sign(to-from)];mover.formationBand=entered;applyToolEntry({...after,combatants:after.combatants},mover,bands[i],entered,logs);if(mover.hp<=0)break;}
  return mover;
 });return {...after,combatants,log:[...(after.log||[]),...logs].slice(-18)};
}

export function clearSmokeField(state,target){for(const a of state.combatants){if(a.toolFields)a.toolFields=a.toolFields.filter(f=>!(f.kind==='smoke'&&f.side===target.side&&f.band===band(target)));}}
