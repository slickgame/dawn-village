import {equipmentById,equipmentCapabilities} from './equipment.js';
import {buildJoninCombatProfile,buildGeninCombatProfile} from './techniques.js';
import {combatGearStats} from './combatGearStats.js';
const priorities=a=>a?.jonin?.priorityWeapons||a?.sourceStudent?.priorityWeapons||[];
export const priorityItem=(a,id)=>!!equipmentById(id)?.capabilities.some(c=>priorities(a).includes(c));
const loadout=a=>a.weaponState?.loadout||a.jonin?.equipmentLoadout||a.sourceStudent?.equipmentLoadout||{};
export const readyWeaponIds=a=>[...new Set(a?.weaponState?.readyIds||Object.values(loadout(a)).filter(id=>priorityItem(a,id)))];
export const activeWeaponId=a=>a?.weaponState?.activeId||Object.values(loadout(a)).find(id=>priorityItem(a,id));
export const activeWeaponLabel=a=>equipmentById(activeWeaponId(a))?.label||'None';
export function readyWeaponChoices(a){return readyWeaponIds(a).filter(id=>id!==activeWeaponId(a)&&priorityItem(a,id)).map(id=>equipmentById(id));}
export const quickSwapSelection=a=>readyWeaponChoices(a).find(w=>w.id===a?.quickSwapChoice)?.id||readyWeaponChoices(a)[0]?.id;
export function quickSwapReason(a,id=quickSwapSelection(a)){
 if(!a?.actions?.some(t=>t.id==='quick-swap'))return 'Quick Swap is not learned.';
 if(a.hp<=0||a.casting)return 'Requires a conscious ninja who is not casting.';
 if(readyWeaponIds(a).filter(id=>priorityItem(a,id)).length<2)return 'Requires two ready-carried Priority Weapons.';
 if(a.quickSwappedAt===Number(a.conditionTurn||0))return 'Quick Swap already used this own turn.';
 if(!readyWeaponChoices(a).some(w=>w.id===id))return 'Choose another ready-carried Priority Weapon.';
 return null;
}
export function restoreWeaponState(a,saved){
 if(!saved||!Array.isArray(saved.readyIds))return a;
 const state=structuredClone(saved),base={...a,weaponState:state};
 if(!state.switched)return base;
 const active=equipmentById(state.activeId);if(!active||!state.readyIds.includes(active.id)||!priorityItem(a,active.id)&&!state.arsenalEquipped)return base;
 const source=a.jonin?{...a.jonin,equipmentLoadout:state.loadout}:{...a.sourceStudent,equipmentLoadout:state.loadout};
 const profile=a.jonin?buildJoninCombatProfile(source):buildGeninCombatProfile(source);
 const activeCaps=active.capabilities,equipment=equipmentCapabilities(state.loadout).filter(c=>!(state.arsenalEquipped?['Sword','Staff','Kunai','Shuriken','Senbon','Chain & Sickle','War Fan','Chakra Blades']:priorities(a)).includes(c)||activeCaps.includes(c));
 const held = equipmentById(state.loadout?.weapon);
 const activeLoadout = held?.capabilities.some(capability => equipment.includes(capability))
  ? state.loadout : {...state.loadout, weapon:null};
 const stats = a.baseStats ? combatGearStats(a.baseStats, activeLoadout) : a.stats;
 return {...base,stats,equipment,actions:profile.actions.map(action=>a.actions?.find(old=>old.id===action.id)||action)};
}
export function swapReadyWeapon(state,id){
 const a=state?.combatants?.find(x=>x.id===state.order?.[state.turnIndex]);if(!a||a.side!=='ally'||state.winner)return null;id=id||a.quickSwapChoice||readyWeaponChoices(a)[0]?.id;if(quickSwapReason(a,id))return null;
 const item=equipmentById(id),weaponState={readyIds:readyWeaponIds(a),loadout:{...loadout(a),[item.slot]:id},activeId:id,switched:true};
 const next={...restoreWeaponState(a,weaponState),quickSwappedAt:Number(a.conditionTurn||0)};
 return {...state,combatants:state.combatants.map(x=>x.id===a.id?next:x),log:[...(state.log||[]),`${a.name} uses Quick Swap: ${item.label}. Main action remains available.`].slice(-18)};
}
export function readyPackingOptions(run){
 const j=run.jonin||{},actor={jonin:j},equipped=Object.values(j.equipmentLoadout||{}),other=new Set((run.squad||[]).flatMap(s=>Object.values(s.equipmentLoadout||{})));
 return [...new Set([...equipped,...(j.startingReserveEquipment||[])])].filter(id=>priorityItem(actor,id)&&(!other.has(id)||equipped.includes(id)||id==='standard-kunai-pouch')).map(id=>({...equipmentById(id),equipped:equipped.includes(id)}));
}
export function readyPackingReason(run){
 const ids=run.missions?.activeMission?.packing?.readyWeapons;if(ids===undefined)return null;
 const choices=readyPackingOptions(run);return Array.isArray(ids)&&ids.some(id=>run.missions.activeMission.packing.scrollWeapons?.includes(id))?'A weapon cannot be ready-carried and stored in a scroll.':!Array.isArray(ids)||ids.length>2||new Set(ids).size!==ids.length||ids.some(id=>!choices.some(w=>w.id===id))||choices.some(w=>w.equipped&&!ids.includes(w.id))?'Choose at most two owned, unassigned Priority Weapons.':null;
}
export function changeReadyPacking(run,id,carry){
 const m=run.missions?.activeMission;if(!['cat-v18','herb-v28'].includes(m?.engine)||m.status!=='accepted'||!m.packing)return {ok:false,run,reason:'Prepare ready weapons in Supplies before departure.'};
 const old=m.packing.readyWeapons??readyPackingOptions(run).filter(w=>w.equipped).map(w=>w.id),ids=carry?[...new Set([...old,id])]:old.filter(w=>w!==id);
 const next={...run,missions:{...run.missions,activeMission:{...m,packing:{...m.packing,readyWeapons:ids}}}};const reason=readyPackingReason(next);return reason?{ok:false,run,reason}:{ok:true,run:next};
}
export function installReadyWeapons(battle,field,resources){return {...battle,combatants:battle.combatants.map(a=>{
 const saved=resources?.allies?.[a.id]?.weaponState;if(saved)return restoreWeaponState(a,saved);
 if(a.id!=='player-jonin'||!Array.isArray(field?.readyWeapons)||a.weaponState)return a;
 return restoreWeaponState(a,{readyIds:[...field.readyWeapons],loadout:{...loadout(a)},activeId:activeWeaponId(a),switched:false});
})};

}
