import {sealE as E} from './sealing.js';
import {shurikenScore} from './shurikenTechniques.js';
import {visibleTo} from './advancedGenjutsu.js';
const band=a=>a.formationBand||'Front';
export const blastZone=(a,s={})=>a.blastZone||s.environment?.blastZones?.[`${a.side}:${band(a)}`]||`${a.side}:${band(a)}`;
export const isTagBlast=action=>['tag-kunai','tag-volley'].includes(action?.effect);
export function tagBlastPlan(s,a,m,targetId){
 if(m.committedBlast)return m.committedBlast;
 const t=s.combatants.find(x=>x.id===targetId&&x.hp>0&&x.side!==a.side&&visibleTo(a,x));if(!t)return null;
 if(m.effect==='tag-volley'){
  const enemies=s.combatants.filter(x=>x.hp>0&&x.side===t.side&&band(x)===band(t)&&visibleTo(a,x));
  const zones=new Set(enemies.map(x=>blastZone(x,s)));
  const friends=s.combatants.filter(x=>x.hp>0&&x.side===a.side&&zones.has(blastZone(x,s))).sort((x,y)=>(x.id===a.id)-(y.id===a.id));
  return {primary:enemies[0].id,band:band(t),side:t.side,targets:[
   ...enemies.map(x=>({id:x.id,power:m.basePower})),
   ...friends.map(x=>({id:x.id,power:m.basePower,friendly:true,zone:blastZone(x,s)}))
  ]};
 }
 const zone=blastZone(t,s),other=s.combatants.filter(x=>x.id!==t.id&&x.hp>0&&x.side===t.side&&band(x)===band(t)&&visibleTo(a,x)).slice(0,2);
 const friends=s.combatants.filter(x=>x.hp>0&&x.side===a.side&&blastZone(x,s)===zone).sort((x,y)=>(x.id===a.id)-(y.id===a.id));
 return {primary:t.id,band:band(t),side:t.side,zone,targets:[{id:t.id,power:24},...other.map(x=>({id:x.id,power:14})),...friends.map(x=>({id:x.id,power:14,friendly:true}))]};
}
export const blastPower=(a,m)=>m.basePower*(1+.004*E(a.tool));
export function tagPlacement(a,t,m){
 if(m?.effect==='tag-volley'){
  const execution=(E(a.stats?.Agility)+E(a.stats?.Perception)+E(a.stats?.Control)+E(shurikenScore(a,m.weaponSkill)))/4;
  return m.accuracyBase+.15*(execution-E(t.stats?.Agility));
 }
 return 78+.15*((E(a.stats?.Agility)+E(a.stats?.Perception)+E(shurikenScore(a,'Kunai')))/3-E(t.stats?.Agility));
}
export function blastRecipient(s,a,p,entry){const t=s.combatants.find(x=>x.id===entry.id);return t?.hp>0&&(entry.friendly?blastZone(t,s)===(entry.zone||p.zone):t.side===p.side&&band(t)===p.band&&visibleTo(a,t))?t:null;}
