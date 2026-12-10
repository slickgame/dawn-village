import {effectiveValue} from './medicalMath.js';
const band=a=>a?.formationBand||'Front';
export const puppetConscious=a=>!!a&&a.hp>0&&!a.incapacitated&&!['sleep','freeze','stun'].some(k=>a.conditions?.[k]?.remaining>0);
export const puppetSupportEligible=(owner,target)=>puppetConscious(owner)&&puppetConscious(target)&&target.kind!=='puppet'&&owner.side===target.side&&owner.puppetState?.deployed&&!owner.puppetState.controlLost&&band(target)===(owner.puppetState.band||band(owner));
const liveSource=(actors,ref)=>{const owner=actors.find(a=>a.id===ref?.ownerId),p=actors.find(a=>a.id===ref?.puppetId);return puppetConscious(owner)&&!owner.puppetState?.controlLost&&p?.kind==='puppet'&&p.ownerId===owner.id&&p.hp>0;};
export const puppetSource=(owner,p)=>({ownerId:owner.id,puppetId:p.id});

// A single non-additive barrier envelope. Every contribution loses the same
// absorbed damage, so removing a source can never resurrect spent protection.
export function barrierLayers(b){return b?.layers||[{integrity:Number(b?.integrity||0),remaining:Number(b?.remaining||0),source:b?.source||'chakra'}];}
export function barrierEnvelope(b,layers){
 const live=layers.filter(x=>x.integrity>0&&x.remaining>0);
 return live.length?{...b,layers:live,integrity:Math.max(...live.map(x=>x.integrity)),remaining:Math.max(...live.map(x=>x.remaining))}:null;
}
export function cleanPuppetEffects(actors){
 for(const a of actors){
  if(a.puppetShelter&&(!liveSource(actors,a.puppetShelter)||band(a)!==band(actors.find(p=>p.id===a.puppetShelter.puppetId))))a.puppetShelter=null;
  const bind=a.conditions?.bind;
  if(bind?.puppetSource&&!liveSource(actors,bind.puppetSource)){a.conditions={...a.conditions};delete a.conditions.bind;}
  const b=a.conditions?.barrier;
  if(b?.layers){const next=barrierEnvelope(b,b.layers.filter(l=>!l.puppetSource||liveSource(actors,l.puppetSource)));a.conditions={...a.conditions};if(next)a.conditions.barrier=next;else delete a.conditions.barrier;}
 }
}
const direct=a=>a?.targetType==='enemy'&&a.basePower>0&&!a.area&&!a.zone&&!a.automatic&&!a.automaticDamage&&!a.damageOverTime&&!a.bypassInterception&&!a.bypassProtect&&!a.tags?.some(t=>['AoE','Area','Zone','Automatic','DoT','Bypass Protect'].includes(t));
export function shelterDamage(actors,target,action,damage,logs=[],alreadyRedirected=false,sequence={}){
 cleanPuppetEffects(actors);
 const ref=sequence.ref||target.puppetShelter;
 if(!ref||alreadyRedirected||!direct(action)||!liveSource(actors,ref)||band(target)!==band(actors.find(a=>a.id===ref.puppetId)))return damage;
 // One interception covers this attack's landed packets while the source lives.
 // Round half of cumulative damage up, not each hit independently.
 sequence.ref=ref;target.puppetShelter=null;
 sequence.total=Number(sequence.total||0)+damage;
 const cumulative=Math.ceil(sequence.total*.5),redirected=cumulative-Number(sequence.redirected||0);
 sequence.redirected=cumulative;
 const p=actors.find(a=>a.id===ref.puppetId);
 p.hp=Math.max(0,p.hp-redirected);
 logs.push(`Shelter Frame redirects ${redirected} damage to ${p.name}; no second mitigation.`);
 cleanPuppetEffects(actors);
 return damage-redirected;
}
export function puppetBindChance(owner,target){
 if(['Large','Giant'].includes(target.summonSize||target.size)||target.bindImmune||target.physicalControlImmune)return 0;
 const pressure=.5*effectiveValue(owner.stats?.Control)+.2*effectiveValue(owner.stats?.Agility)+.3*effectiveValue(owner.puppetryProficiency||0);
 const resistance=.6*effectiveValue(target.stats?.Strength)+.4*effectiveValue(target.stats?.Agility)+Number(target.bindResistance||0);
 return Math.max(10,Math.min(95,60+.25*(pressure-resistance)));
}
export function applyPuppetBind(owner,p,target,roll=Math.random()){
 if(roll*100>=puppetBindChance(owner,target))return false;
 const strength=.7*effectiveValue(owner.stats?.Control)+.3*effectiveValue(owner.puppetryProficiency||0),old=target.conditions?.bind;
 if(old?.remaining>0&&Number(old.strength||0)>strength)return false;
 const revision=Number(target.conditionRevision||0)+1;target.conditionRevision=revision;
 target.conditions={...target.conditions,bind:{source:'physical',remaining:Math.max(1,Number(old?.remaining||0)),revision,strength,casterId:owner.id,puppetSource:puppetSource(owner,p)}};
 return true;
}
// The source specifies escape, but no numeric schedule/formula. Working v109
// policy: one free physical escape contest at each bound target turn start.
export function puppetBindEscape(actor,roll=null){
 const b=actor.conditions?.bind,token=Number(actor.conditionTurn||0);
 if(!b?.puppetSource||b.remaining<=0||b.escapeCheckedAt===token)return actor;
 const chance=Math.max(10,Math.min(95,50+.25*(.6*effectiveValue(actor.stats?.Strength)+.4*effectiveValue(actor.stats?.Agility)-b.strength)));
 const conditions={...actor.conditions,bind:{...b,escapeCheckedAt:token}};
 if((roll??Math.random())*100<chance)delete conditions.bind;
 return {...actor,conditions};
}
