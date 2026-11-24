import {scrollPackingReason} from './arsenalScrolls.js';
import {readyPackingReason,readyPackingOptions} from './readyWeapons.js';
import {knowsChakraReserve} from './chakraReserve.js';
import {storageProfile} from './sealing.js';
import {createCombat} from './combatFixes.js';
import {createCombatItemInventory, FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import { missionDepartureReason, missionFieldAllies, missionIncludesShinobi } from './missionDeployment.js';

// Provisional preparation balance: each consumable unit occupies one slot.
// Weapon ammunition and equipped gear retain their existing separate systems.
import {PACK_SLOTS} from './carriedSupplies.js';
export {PACK_SLOTS};
export const packSize = items => Object.values(items || {}).reduce((n, value) => n + value, 0);
export const packingActors = run => missionFieldAllies(run, createCombat(run).combatants)
  .filter(a => a.hp > 0)
  .map(a => {const capacity=a.id==='player-jonin'?PACK_SLOTS.jonin:PACK_SLOTS.genin;return {id:a.id,name:a.name,hp:a.hp,chakra:a.chakra,maxChakra:a.maxChakra,canReserve:knowsChakraReserve(a),capacity,...storageProfile(a,capacity)};});
export function packedTotals(packs = {}) {
  const totals = {};
  for (const items of Object.values(packs)) for (const [id, count] of Object.entries(items)) totals[id] = (totals[id] || 0) + count;
  return totals;
}
export const allPackedTotals=packing=>packedTotals({...Object.fromEntries(Object.entries(packing?.packs||{}).map(([id,p])=>[`normal:${id}`,p])),...Object.fromEntries(Object.entries(packing?.sealedPacks||{}).map(([id,p])=>[`sealed:${id}`,p]))});
const canPrepare = run => ['cat-v18', 'herb-v28'].includes(run.missions?.activeMission?.engine) && run.missions.activeMission.status === 'accepted';
export function beginPacking(run) {
  if (!canPrepare(run) || run.missions.activeMission.packing) return run;
  return {...run, missions: {...run.missions, activeMission: {...run.missions.activeMission, packing: {version: 1, packs: {}}}}};
}
export function validatePacking(run, actors = packingActors(run)) {
  const readiness = missionDepartureReason(run);
  if (readiness) return { ok: false, reason: readiness };
  const packing = run.missions?.activeMission?.packing;
  if(scrollPackingReason(run))return {ok:false,reason:scrollPackingReason(run)};
  if(readyPackingReason(run))return {ok:false,reason:readyPackingReason(run)};
  if (!packing) return {ok: false, reason: 'Open Supplies before deploying.'};
  if (packing.version !== 1 || !packing.packs || typeof packing.packs !== 'object' || Array.isArray(packing.packs)) return {ok: false, reason: 'This supply plan needs to be reset.'};
  if(packing.sealedPacks&&(typeof packing.sealedPacks!=='object'||Array.isArray(packing.sealedPacks)))return {ok:false,reason:'Invalid sealed storage plan.'};
  for(const [sealed,containers] of [[false,packing.packs],[true,packing.sealedPacks||{}]])for (const [actorId, items] of Object.entries(containers)) {
    const actor = actors.find(a => a.id === actorId && a.hp !== 0);
    if (!items || typeof items !== 'object' || Array.isArray(items)) return {ok: false, reason: 'This supply plan needs to be reset.'};
    if (!actor && Object.values(items).some(n => n !== 0)) return {ok: false, reason: 'A packed ninja is no longer available. Clear the packs and assign supplies again.'};
    for (const [id, n] of Object.entries(items)) if (!FIELD_ITEM_LIBRARY[id] || FIELD_ITEM_LIBRARY[id].preparationOnly || !Number.isSafeInteger(n) || n < 0) return {ok: false, reason: 'Invalid supply quantity.'};
    if(Number(items['arsenal-packet']||0)>0&&(sealed||Number(items['weapon-scroll']||0)<1))return {ok:false,reason:'Pack Arsenal Packets ready with a Weapon Scroll on the same ninja before departure.'};
    const capacity = sealed?Number(actor?.sealedCapacity||0):(actor?.capacity ?? (actorId === 'player-jonin' ? PACK_SLOTS.jonin : PACK_SLOTS.genin));
    if(sealed&&packSize(items)>0&&Number(actor?.chakra||0)<Number(actor?.sealingCost||0))return {ok:false,reason:'Not enough Chakra to seal these supplies at departure.'};
    if (packSize(items) > capacity) return {ok: false, reason: 'A pack is over its slot limit.'};
  }
  const inventory = createCombatItemInventory(run), totals = allPackedTotals(packing);
  const reserves=packing.chakraReserves||{};
  if(typeof reserves!=='object'||Array.isArray(reserves))return {ok:false,reason:'Invalid Chakra reserve plan.'};
  let seals=0;
  for(const [id,n] of Object.entries(reserves)){
    const actor=actors.find(a=>a.id===id&&a.hp>0);
    if(!Number.isSafeInteger(n)||n<0||n>10||n>0&&(!actor?.canReserve||n>=actor.maxChakra||n+ (packSize(packing.sealedPacks?.[id])>0?Number(actor.sealingCost||0):0)>actor.chakra))return {ok:false,reason:'Reserve requires a trained available ninja and up to10 available Chakra after storage costs.'};
    if(n>0)seals++;
  }
  if(seals>Number(inventory['reserve-seal']||0))return {ok:false,reason:'Prepare one Reserve Seal per charged ninja at the village first.'};

  if (Object.entries(totals).some(([id, n]) => n > (inventory[id] || 0))) return {ok: false, reason: 'Some packed supplies are no longer in village stock.'};
  return {ok: true, totals, inventory};
}
export function changePacking(run, actorId, itemId, delta, {sealed=false}={}) {
  const bad = reason => ({ok: false, run, reason});
  if (!canPrepare(run)) return bad('Supplies can only be packed before departure.');
  if (!FIELD_ITEM_LIBRARY[itemId] || FIELD_ITEM_LIBRARY[itemId].preparationOnly || ![1, -1].includes(delta)) return bad('Choose a valid supply change.');
  const actors = packingActors(run);
  if (!actors.some(a => a.id === actorId)) return bad('Choose an available ninja.');
  const ready = beginPacking(run), old = ready.missions.activeMission.packing;
  const key=sealed?'sealedPacks':'packs',containers=old[key]||{};
  const n = (containers[actorId]?.[itemId] || 0) + delta;
  if (n < 0) return bad('There is no packed item to remove.');
  const next = {...ready, missions: {...ready.missions, activeMission: {...ready.missions.activeMission, packing: {...old, [key]: {...containers, [actorId]: {...containers[actorId], [itemId]: n}}}}}};
  const check = validatePacking(next, actors);
  return check.ok ? {ok: true, run: next} : bad(check.reason);
}
export function changeChakraReserve(run,actorId,amount){
 if(!canPrepare(run))return {ok:false,run,reason:'Prepare reserves before departure.'};
 const ready=beginPacking(run),m=ready.missions.activeMission;
 const next={...ready,missions:{...ready.missions,activeMission:{...m,packing:{...m.packing,chakraReserves:{...m.packing.chakraReserves,[actorId]:amount}}}}};
 const check=validatePacking(next);return check.ok?{ok:true,run:next}:{ok:false,run,reason:check.reason};
}
export function clearPacking(run) {
  return canPrepare(run) ? {...run, missions: {...run.missions, activeMission: {...run.missions.activeMission, packing: {version: 1, packs: {}}}}} : run;
}
export function deploymentSupplies(run, actors, legacyInventory) {
  const readiness = missionDepartureReason(run);
  if (readiness) return { ok: false, reason: readiness };
  // In-flight and historical direct-deploy saves keep their original inventory behavior.
  if (!run.missions.activeMission.packing) return {ok: true, inventory: {...legacyInventory}};
  const profiles=packingActors(run);
  const check = validatePacking(run, actors.filter(a => a.hp > 0).map(a=>({...profiles.find(p=>p.id===a.id),...a})));
  if (!check.ok) return check;
  const inventory = Object.fromEntries(Object.keys(check.inventory).map(id => [id, check.totals[id] || 0]));
  const villageReserve = Object.fromEntries(Object.entries(check.inventory).map(([id, n]) => [id, n - (inventory[id] || 0)]));
  const sealedPacks=structuredClone(run.missions.activeMission.packing.sealedPacks||{});
  const sealingCosts=Object.fromEntries(profiles.filter(a=>packSize(sealedPacks[a.id])>0).map(a=>[a.id,a.sealingCost]));
  const chakraReserves={...run.missions.activeMission.packing.chakraReserves};
  villageReserve['reserve-seal']=Number(villageReserve['reserve-seal']||0)-Object.values(chakraReserves).filter(n=>n>0).length;
  return {ok:true,inventory,villageReserve,chakraReserves,scrollWeapons:[...(run.missions.activeMission.packing.scrollWeapons||[])],readyWeapons:missionIncludesShinobi(run,'player-jonin')?(run.missions.activeMission.packing.readyWeapons??readyPackingOptions(run).filter(w=>w.equipped).map(w=>w.id)):[],storageAccessVersion:2,storageProfiles:Object.fromEntries(profiles.map(a=>[a.id,{quickRetrieval:a.quickRetrieval}])),departurePacks:structuredClone(run.missions.activeMission.packing.packs),sealedPacks,sealingCosts};
}
export function returnedSupplies(field, remaining) {
  const items = {...remaining};
  for (const [id, n] of Object.entries(field?.villageReserve || {})) items[id] = (items[id] || 0) + n;
  return items;
}

