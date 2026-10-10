import {conscious} from './summonSupport.js';
import {applyCondition} from './combatConditions.js';
import {barrierEnvelope} from './puppetEffects.js';
import {suppressedOutput} from './sealing.js';
const support={category:'Ninjutsu',type:'Ninjutsu',formula:'support',pose:'cast',targetType:'ally',handSigns:0,tags:['Summon','Support'],remoteSupport:true,colonySupport:true};
const pair={bandTargets:true,friendlyBand:true,anyFriendlyBand:true,maxTargetBands:3,maxTargets:2};
export const NURI_ACTIONS=[
 {...support,...pair,id:'nuri-renewal',label:'Colony Renewal',effect:'summon-regeneration',cost:6,cooldown:2,basePower:0,description:'Choose up to2 conscious allies across allied bands. Regeneration I:base Heal4 at each of their next2 turn ends,no immediate healing. Costs6 own Chakra,CD2. Sluglets are effect markers,not units.'},
 {...support,...pair,id:'nuri-guard',label:'Colony Guard',effect:'summon-barrier',cost:6,cooldown:2,barrierValue:14,basePower:0,description:'Choose up to2 conscious allies across allied bands. Separate14-integrity barriers,2 target turns;ordinary non-additive protection,no repeated layering. Costs6 own Chakra,CD2.'},
 {...support,id:'nuri-purge',label:'Remote Purge',effect:'summon-purify',cost:5,cooldown:2,basePower:0,description:'One conscious ally in any band:remove one ordinary Burn or Poison up to TierII. No unrelated cleanse. Costs5 own Chakra,CD2.'},
 {id:'nuri-pellet',label:'Mucus Pellet',category:'Ninjutsu',type:'Ninjutsu',formula:'ninjutsu',pose:'cast',targetType:'enemy',handSigns:0,cost:0,cooldown:0,basePower:4,accuracyBase:82,tags:['Summon','Ranged'],description:'Ranged Power4/Accuracy82 fallback,no status rider.'}
];
export const colonyEligible=(a,t)=>conscious(a)&&conscious(t)&&a.side===t.side&&t.kind!=='puppet';
export function applyColony(a,t,m){
 if(m.effect==='summon-regeneration'){const out=applyCondition(t,'regeneration','summon',{turns:2,tier:1,heal:Math.round(4*suppressedOutput(a)),colonyOwnerId:a.id});Object.assign(t,out);return;}
 if(m.effect!=='summon-barrier')return;
 const old=t.conditions?.barrier,revision=Number(t.conditionRevision||0)+1;
 const layers=old?.remaining>0?(old.layers||[{...old}]).filter(l=>l.colonyOwnerId!==a.id&&l.sourceAction!==m.id).map(l=>({...l})):[];
 layers.push({source:'summon',sourceAction:m.id,colonyOwnerId:a.id,integrity:Math.round(14*suppressedOutput(a)),remaining:2,sourceRevision:revision,damageOnly:true});
 const barrier=barrierEnvelope({...old,source:old?.source||'summon',damageOnly:old?.damageOnly??true,revision},layers);
 t.conditionRevision=revision;t.conditions={...t.conditions};if(barrier)t.conditions.barrier=barrier;
}
export function colonyMarkers(s,t){
 if(!t||t.hp<=0)return [];
 const live=id=>s?.combatants?.some(a=>a.id===id&&a.summonId==='SUM-014'&&a.hp>0&&a.side===t.side);
 const rows=[];const r=t.conditions?.regeneration;if(r?.remaining>0&&live(r.colonyOwnerId))rows.push({id:'renewal',label:'Nuri sluglet · Renewal',remaining:r.remaining});
 const b=t.conditions?.barrier;if(b?.remaining>0&&(b.layers||[b]).some(l=>l.remaining>0&&l.integrity>0&&live(l.colonyOwnerId)))rows.push({id:'guard',label:'Nuri sluglet · Guard',remaining:b.remaining});
 return rows;
}
// A new call cannot resurrect markers left by an earlier dismissal. Effects keep their normal timers.
export function clearColonyMarkers(s,ownerId){return {...s,combatants:s.combatants.map(a=>({...a,conditions:Object.fromEntries(Object.entries(a.conditions||{}).map(([k,c])=>{const strip=l=>{const n={...l};if(n.colonyOwnerId===ownerId)delete n.colonyOwnerId;return n;};return [k,{...strip(c),...(c.layers?{layers:c.layers.map(strip)}:{})}];}))}))};}
