import {equipmentById} from './equipment.js';
import {readyWeaponIds,activeWeaponId,restoreWeaponState} from './readyWeapons.js';
const owner='player-jonin';
export function scrollPackingOptions(run){
 const j=run.jonin||{},equipped=Object.values(j.equipmentLoadout||{}),assigned=new Set((run.squad||[]).flatMap(a=>Object.values(a.equipmentLoadout||{})));
 return [...new Set(j.startingReserveEquipment||[])].filter(id=>equipmentById(id)&&!equipped.includes(id)&&!assigned.has(id)).map(equipmentById);
}
export function scrollPackingReason(run){
 const p=run.missions?.activeMission?.packing,ids=p?.scrollWeapons;if(ids===undefined)return null;
 if(!Array.isArray(ids)||ids.length>1||new Set(ids).size!==ids.length)return 'Choose at most one owned reserve weapon for this standard scroll.';
 if(!ids.length)return null;
 if(!run.jonin?.knownTechniques?.includes('Storage Draw'))return 'Learn Storage Draw before preparing this weapon scroll.';
 if(Number(p.packs?.[owner]?.['weapon-scroll']||0)<1)return 'Pack a ready Weapon Scroll on the Jōnin first.';
 if(ids.some(id=>!scrollPackingOptions(run).some(w=>w.id===id)))return 'Stored weapon must be owned, unequipped and unassigned.';
 if(Array.isArray(p.readyWeapons)&&ids.some(id=>p.readyWeapons.includes(id)))return 'A weapon cannot be both ready-carried and inside the scroll.';
 return null;
}
export function changeScrollPacking(run,id,store){
 const m=run.missions?.activeMission;if(!['cat-v18','herb-v28'].includes(m?.engine)||m.status!=='accepted'||!m.packing)return {ok:false,run,reason:'Prepare the weapon scroll in Supplies before departure.'};
 const scrollWeapons=store?[id]:(m.packing.scrollWeapons||[]).filter(x=>x!==id),next={...run,missions:{...run.missions,activeMission:{...m,packing:{...m.packing,scrollWeapons}}}};
 const reason=scrollPackingReason(next);return reason?{ok:false,run,reason}:{ok:true,run:next};
}
export const storedWeaponChoices=a=>(a?.arsenalScroll?.storedIds||[]).map(equipmentById).filter(Boolean);
export const storageDrawSelection=(a,m)=>m?.committedDrawId||a?.storageDrawChoice||storedWeaponChoices(a)[0]?.id;
export function storageDrawReason(state,a,m={}){
 const id=storageDrawSelection(a,m);
 if(!a?.arsenalScroll?.prepared||!storedWeaponChoices(a).some(w=>w.id===id))return 'Requires an owned weapon packed in your prepared Weapon Scroll before departure.';
 if(state&&(Number(state.inventory?.['weapon-scroll']||0)<1||Number(state.carriedPacks?.[a.id]?.['weapon-scroll']||0)<1))return 'Your ready Weapon Scroll is unavailable.';
 if(id===activeWeaponId(a))return 'That weapon is already equipped.';
 return null;
}
export function drawStoredWeapon(a,id){
 const item=equipmentById(id);if(!item||!a.arsenalScroll?.storedIds?.includes(id))return a;
 const loadout={...(a.weaponState?.loadout||a.jonin?.equipmentLoadout||a.sourceStudent?.equipmentLoadout||{}),[item.slot]:id};
 const state={readyIds:[...new Set([...readyWeaponIds(a),id])],loadout,activeId:id,switched:true,arsenalEquipped:true};
 return {...restoreWeaponState(a,state),arsenalScroll:{...a.arsenalScroll,storedIds:a.arsenalScroll.storedIds.filter(x=>x!==id)}};
}
export function installArsenalScrolls(battle,field,resources){return {...battle,combatants:battle.combatants.map(a=>{
 const saved=resources?.allies?.[a.id]?.arsenalScroll;if(saved)return {...a,arsenalScroll:structuredClone(saved)};
 if(a.id!==owner||!field?.scrollWeapons?.length||a.arsenalScroll)return a;
 return {...a,arsenalScroll:{prepared:true,storedIds:[...field.scrollWeapons]}};
})};}
