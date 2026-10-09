import {sealE as E} from './sealing.js';
import {shurikenScore} from './shurikenTechniques.js';
import {visibleTo} from './advancedGenjutsu.js';
const band=a=>a.formationBand||'Front';
export const blastZone=(a,s={})=>a.blastZone||s.environment?.blastZones?.[`${a.side}:${band(a)}`]||`${a.side}:${band(a)}`;
export function tagBlastPlan(s,a,m,targetId){
 if(m.committedBlast)return m.committedBlast;
 const t=s.combatants.find(x=>x.id===targetId&&x.hp>0&&x.side!==a.side&&visibleTo(a,x));if(!t)return null;
 const zone=blastZone(t,s),other=s.combatants.filter(x=>x.id!==t.id&&x.hp>0&&x.side===t.side&&band(x)===band(t)&&visibleTo(a,x)).slice(0,2);
 const friends=s.combatants.filter(x=>x.hp>0&&x.side===a.side&&blastZone(x,s)===zone).sort((x,y)=>(x.id===a.id)-(y.id===a.id));
 return {primary:t.id,band:band(t),side:t.side,zone,targets:[{id:t.id,power:24},...other.map(x=>({id:x.id,power:14})),...friends.map(x=>({id:x.id,power:14,friendly:true}))]};
}
export const blastPower=(a,m)=>m.basePower*(1+.004*E(a.tool));
export const tagPlacement=(a,t)=>78+.15*((E(a.stats?.Agility)+E(a.stats?.Perception)+E(shurikenScore(a,'Kunai')))/3-E(t.stats?.Agility));
export function blastRecipient(s,a,p,entry){const t=s.combatants.find(x=>x.id===entry.id);return t?.hp>0&&(entry.friendly?blastZone(t,s)===p.zone:t.side===p.side&&band(t)===p.band&&visibleTo(a,t))?t:null;}
