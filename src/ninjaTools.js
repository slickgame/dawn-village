import {sealE as E} from './sealing.js';
const base={category:'Weapon Arts',type:'Ninja Tools',branch:'Shared Fieldcraft',cost:0,handSigns:0,combatUsable:true,toolsSpecialty:true,targetType:'enemy',pose:'attack',formula:'weapon'};
export const TOOL_CATALOGUE=[
 {...base,id:'weapon-feint',sourceId:'PLN-TOOL-001',label:'Weapon Feint',rank:'D',tp:1,cooldown:1,basePower:6,accuracyBase:92,tags:['Weapon Arts','Contact'],canonicalWeapon:true,description:'Equipped contact weapon: landed hit opens the target to the next allied weapon attack, +10 Accuracy. Attempt consumes it, hit or miss; refreshes, expires after2 target turns.'},
 {...base,id:'flash-bomb-burst',sourceId:'PLN-TOOL-005',label:'Flash Bomb Burst',rank:'C',tp:2,cooldown:3,basePower:0,accuracyBase:70,effect:'tool-flash',ownedMaterial:true,material:'flash-bomb',bandTargets:true,maxTargets:3,area:true,revealing:true,tags:['Ninja Tools','Area','Ranged'],description:'Spend one personally packed, ready Flash Bomb. Select1–3 enemies in one band: independent70-base exposure checks; Accuracy −15 for1 target turn. No damage.'}
];
TOOL_CATALOGUE.push(
 {...base,id:'quick-swap',sourceId:'PLN-TOOL-004',label:'Quick Swap',rank:'C',tp:2,cooldown:1,basePower:0,targetType:'self',formula:'support',effect:'quick-swap',tags:['Ninja Tools','Utility'],description:'Choose another personally ready-carried Priority Weapon. Swap without consuming the main action, once per own turn; not a reaction. No free ammunition or item use.'},
 {...base,id:'smoke-screen',sourceId:'PLN-TOOL-002',label:'Smoke Screen',rank:'D',tp:1,cooldown:2,basePower:0,targetType:'self',formula:'support',effect:'tool-smoke',material:'smoke-bomb',ownedMaterial:true,tags:['Ninja Tools','Field'],description:'Spend one personally packed ready Smoke Bomb. Choose a side and band: direct attacks into it suffer−10 Accuracy for2 own turns unless ignoring smoke. Breaks direct observation; never grants Hidden automatically.'},
 {...base,id:'caltrop-scatter',sourceId:'PLN-TOOL-003',label:'Caltrop Scatter',rank:'D',tp:1,cooldown:2,basePower:0,targetType:'self',formula:'support',effect:'tool-caltrops',material:'caltrop-pouch',ownedMaterial:true,tags:['Ninja Tools','Field'],description:'Spend one personally packed ready Caltrop Pouch. Enemy band for2 own turns: first entry per target turn deals Item Force Power4 and60-base Slow−20% for1 target turn. Voluntary and forced entries count.'}
);
export const TOOL_ACTIONS=Object.fromEntries(TOOL_CATALOGUE.map(a=>[a.label,a]));
const contactWeapons=['Sword','Staff','Kunai','Chain & Sickle','War Fan','Chakra Blades'];
export const feintWeapon=a=>contactWeapons.find(w=>a?.equipment?.includes(w));
export function weaponScore(a){const w=feintWeapon(a),key=w==='Sword'?'Blade':w;return Number(a?.weaponFamiliarities?.[key]??a?.sourceStudent?.hidden?.toolFamiliarity?.[key]??a?.jonin?.toolFamiliarity?.[key]??(a?.jonin?.priorityWeapons?.includes(w)?92:a?.jonin?.creationVersion===1?(a.jonin.specialty==='Ninja Tools'?82:70):a?.tool??50));}
export const feintPower=a=>6*(1+E(a?.stats?.Strength)/100)*(1+.004*E(weaponScore(a)));
// Working execution/awareness bridge. Authored base and magnitude are unchanged.
export const feintAccuracy=(a,t)=>92+.15*((E(a.stats?.Agility)+E(a.stats?.Perception))/2-E(t.stats?.Agility));
export const flashChance=(a,t)=>t?.flashImmune?0:Math.max(10,Math.min(95,70+.25*(.4*E(a.stats?.Agility)+.3*E(a.stats?.Perception)+.3*E(a.tool)-(.5*E(t.stats?.Perception)+.5*E(t.stats?.Resolve)))));
export const weaponOpeningApplies=(a,t,move)=>move?.basePower>0&&move.formula==='weapon'&&t?.conditions?.['weapon-opening']?.remaining>0&&t.conditions['weapon-opening'].callerSide===a.side&&t.side!==a.side;
export const readyOwnedCount=(s,a,id)=>Math.min(Number(s?.inventory?.[id]||0),Number(s?.carriedPacks?.[a?.id]?.[id]||0)+Number(s?.storageAccess?.containers?.[a?.id]?.retrieved?.[id]||0));
export const readyFlashCount=(s,a)=>readyOwnedCount(s,a,'flash-bomb');
export function toolsReason(s,a,move){
 if(move?.id==='weapon-feint'&&!feintWeapon(a))return 'Requires a compatible equipped contact weapon.';
 if(move?.ownedMaterial&&s&&readyOwnedCount(s,a,move.material)<1)return `Requires your own packed, ready ${move.material}.`;
 return null;
}
export function spendOwnedMaterial(state,actorId,id){
 const next={...state,carriedPacks:structuredClone(state.carriedPacks||{}),storageAccess:state.storageAccess?structuredClone(state.storageAccess):undefined};
 const box=next.storageAccess?.containers?.[actorId];
 if(box?.retrieved?.[id]>0)box.retrieved[id]--;
 else {next.carriedPacks[actorId][id]--;if(next.storageAccess)next.storageAccess.initialReady[id]=Math.max(0,Number(next.storageAccess.initialReady[id]||0)-1);}
 return next;
}
export const spendFlashOwnership=(state,actorId)=>spendOwnedMaterial(state,actorId,'flash-bomb');
