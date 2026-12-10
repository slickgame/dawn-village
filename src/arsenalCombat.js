import {sealE as E} from './sealing.js';
// Working coefficients; source locks Control + Ninja Tools, not Strength/familiarity.
export const arsenalPower=(a,m)=>m.basePower*(1+E(a.stats?.Control)/100)*(1+.004*E(a.tool));
export function arsenalReason(s,a,m){
 if(!m?.arsenalAttack)return null;
 if(m.requires&&!a.actions?.some(x=>x.id===m.requires))return 'Requires learned Arsenal Scroll predecessor.';
 if(!s||m.arsenalPaid)return null;
 const packs=s.carriedPacks?.[a.id]||{},scrolls=m.arsenalScrolls||1;
 if(Number(packs['weapon-scroll']||0)<scrolls||Number(s.inventory?.['weapon-scroll']||0)<scrolls)return `Requires ${scrolls} personally packed ready Weapon Scroll(s).`;
 if(Number(packs['arsenal-packet']||0)<m.arsenalPackets||Number(s.inventory?.['arsenal-packet']||0)<m.arsenalPackets)return `Requires ${m.arsenalPackets*4} personally prepacked stored projectiles.`;
 return null;
}
export function spendArsenal(s,a,m){
 if(!m?.arsenalAttack||m.arsenalPaid)return s;
 if(arsenalReason(s,a,m))return s;
 const n=m.arsenalPackets,storageAccess=s.storageAccess?structuredClone(s.storageAccess):undefined;
 if(storageAccess)storageAccess.initialReady['arsenal-packet']=Math.max(0,Number(storageAccess.initialReady['arsenal-packet']||0)-n);
 return {...s,inventory:{...s.inventory,'arsenal-packet':s.inventory['arsenal-packet']-n},carriedPacks:{...s.carriedPacks,[a.id]:{...s.carriedPacks[a.id],'arsenal-packet':s.carriedPacks[a.id]['arsenal-packet']-n}},...(storageAccess?{storageAccess}:{})};
}
