import {cacheGearId, carriedFindPack, fieldPackItem, findPackItems} from './cacheEquipment.js';
import {recordCollectedChestLoot} from './chestLootDiscovery.js';
export {carriedFindPack} from './cacheEquipment.js';

// Same provisional consumable allowance as departure preparation.
export const PACK_SLOTS = {jonin:8, genin:6};
export const carrierLimit = id => id === 'player-jonin' ? PACK_SLOTS.jonin : PACK_SLOTS.genin;
export const carriedCount = items => Object.values(items || {}).reduce((sum, n) => sum + n, 0);
export function reconcileCarriedSupplies(field) {
  if (!field.carriedPacks) return field;
  const remaining = {...field.inventory}, packs = {},sealedPacks={};
  // Combat uses the pooled inventory. Preserve allocations in departure order; depleted units come from later packs first.
  // An unconscious carrier keeps their belongings; KO never discards supplies.
  const order=field.storageAccessVersion===2?[[field.sealedPacks||{},sealedPacks],[field.carriedPacks,packs]]:[[field.carriedPacks,packs],[field.sealedPacks||{},sealedPacks]];
  for(const [containers,output] of order)for (const [actorId, items] of Object.entries(containers)) {
    output[actorId] = {};
    for (const [id, count] of Object.entries(items)) {
      const kept = Math.min(count, Math.max(0, remaining[id] || 0));
      output[actorId][id] = kept;
      remaining[id] = (remaining[id] || 0) - kept;
    }
  }
  return {...field,carriedPacks:packs,...(field.sealedPacks?{sealedPacks}: {})};
}
export function offerFieldFind(field, drop) {
  const next = reconcileCarriedSupplies(field);
  if (!next.carriedPacks || !Object.values(findPackItems(drop)).some(n => n > 0)) return null;
  return {...next, pendingFinds: [...(next.pendingFinds || []), drop], loot: [...(next.loot || []), {...drop, offeredItems: {...drop.items}, items: {},
    ...(drop.equipment ? {equipment:{}, offeredEquipment:{...drop.equipment}} : {}), status: 'pending', label: `${drop.label} (awaiting collection)`}]};
}
const record = value => !!value && typeof value === 'object' && !Array.isArray(value);
const add = (target,id,n) => { target[id] = (target[id] || 0) + n; };
const itemSummary = items => Object.entries(items).map(([id,n])=>`${fieldPackItem(id)?.label || id} ×${n}`).join(', ');

export function itemMaps(tokens) {
  const items = {}, equipment = {};
  for (const [token,count] of Object.entries(tokens)) {
    const gear = cacheGearId(token);
    if (gear) { if (count > 0) equipment[gear] = count; }
    else items[token] = count;
  }
  return {items,equipment};
}

// Validate a single pack against current inventory before committing the chest decision.
function planPack(state,actor,take,discard) {
  if (!record(discard)) return {reason:'Choose valid items to leave.'};
  const pack = carriedFindPack(state,actor.id), removed = {};
  for (const [id,count] of Object.entries(discard)) {
    if (!fieldPackItem(id) || !Number.isSafeInteger(count) || count < 0 || count > (pack[id] || 0)) {
      return {reason:'A selected item is no longer in this pack.'};
    }
    if (count) { removed[id] = count; pack[id] -= count; }
  }
  if (carriedCount(pack) + carriedCount(take) > carrierLimit(actor.id)) {
    return {reason:'Make room in this pack or choose another ninja.'};
  }
  return {pack,take,removed,actor};
}

function commitPack(state,plan) {
  const {pack,take,removed,actor} = plan;
  for (const [id,n] of Object.entries(removed)) if (!cacheGearId(id)) state.inventory[id] -= n;
  for (const [id,n] of Object.entries(take)) {
    add(pack,id,n);
    if (!cacheGearId(id)) add(state.inventory,id,n);
  }
  // Armory cargo takes ordinary slots but is not usable combat inventory.
  const {items,equipment} = itemMaps(pack);
  state.carriedPacks[actor.id] = items;
  if (state.carriedCacheGear || Object.keys(equipment).length) (state.carriedCacheGear ||= {})[actor.id] = equipment;
}

export function settleFieldFind(run,mission,key,state,find,decision,text,log=text) {
  const findId = find.id;
  state.loot = state.loot.map(d => d.id === findId ? decision : d);
  state.pendingFinds.shift();
  state.lastFindDecision = decision;
  if (find.chestNodeId && state.treasures?.[find.chestNodeId]) state.treasures[find.chestNodeId].status = decision.status;
  if (state.routeMap?.outcome?.drop?.id === findId) {
    const outcome = state.routeMap.outcome;
    state.routeMap.outcome = {...outcome,drop:decision,inventoryAfter:{...state.inventory},
      carrier:decision.carrier,discarded:decision.discarded,text};
  }
  state.log.push(key === 'herb' ? log : {text:log});
  const next = {...run,missions:{...run.missions,activeMission:{...mission,[key]:state}}};
  return {ok:true,run:recordCollectedChestLoot(next,decision)};
}

export function decideFieldFind(run, {findId, mode, actorId, discard = {}}) {
  const mission = run.missions?.activeMission, key = mission?.herb ? 'herb' : 'cat', old = mission?.[key], find = old?.pendingFinds?.[0];
  const bad = reason => ({ok:false,run,reason});
  if (!find || find.id !== findId) return bad('This find has already changed.');
  if (!['collect','leave'].includes(mode)) return bad('Choose collect or leave.');
  const state = reconcileCarriedSupplies(structuredClone(old));
  let actor, removed = {};
  if (mode === 'collect') {
    actor = state.actors.find(a => a.id === actorId && a.hp > 0);
    if (!actor) return bad('Choose an available carrier.');
    const plan = planPack(state,actor,findPackItems(find),discard);
    if (plan.reason) return bad(plan.reason);
    commitPack(state,plan);
    removed = plan.removed;
  }
  const decision = {...find, offeredItems:{...find.items}, items:actor ? {...find.items} : {},
    ...(find.equipment ? {equipment:actor ? {...find.equipment} : {}, offeredEquipment:{...find.equipment}} : {}),
    status:actor ? 'collected' : 'left', carrier:actor ? {id:actor.id,name:actor.name} : null, discarded:removed,
    label:actor ? `${find.label} · ${actor.name}` : `${find.label} (left behind)`};
  const departures = itemSummary(removed);
  const text = actor ? `${actor.name} collects ${find.label}.${departures ? ' The selected items were left behind to make room.' : ''}`
    : `The squad leaves ${find.label} at the location. Carried supplies are unchanged.`;
  const log = actor ? `${actor.name} collects ${find.label}${departures ? '; leaves ' + departures : ''}.` : `Left ${find.label} behind.`;
  return settleFieldFind(run,mission,key,state,find,decision,text,log);
}

// A Gold Chest draft commits once. Revalidate all participants, quantities and
// capacities before changing any pack or adding the selected loot to inventory.
export function decideGoldChestPacking(run,{findId,allocations} = {}) {
  const mission = run.missions?.activeMission, key = mission?.herb ? 'herb' : 'cat', old = mission?.[key], find = old?.pendingFinds?.[0];
  const bad = reason => ({ok:false,run,reason});
  if (mission?.status !== 'deployed' || old?.stage !== 'route' || !old.carriedPacks || !old.inventory || !find || find.id !== findId ||
      find.channel !== 'chest' || find.chestTier !== 'Gold' || find.keySpent !== true ||
      old.treasures?.[find.chestNodeId]?.status !== 'opened' || old.routeMap?.outcome?.drop?.id !== findId) {
    return bad('This Gold Chest has already changed.');
  }
  if (!Array.isArray(allocations) || !allocations.length) return bad('Assign at least one item to pack.');
  const state = reconcileCarriedSupplies(structuredClone(old)), offered = findPackItems(find);
  const plans = [], claimed = {}, discarded = {}, seen = new Set();
  for (const allocation of allocations) {
    const {actorId,take,discard = {}} = allocation || {};
    const actor = state.actors.find(a=>a.id === actorId && a.hp > 0);
    if (!actor || seen.has(actorId)) return bad('Choose distinct, conscious carriers.');
    if (!record(take) || !Object.keys(take).length) return bad('Assign at least one item to each chosen carrier.');
    for (const [id,n] of Object.entries(take)) {
      if (!fieldPackItem(id) || !Object.hasOwn(offered,id) || !Number.isSafeInteger(n) ||
          n < 1 || (claimed[id] || 0) + n > offered[id]) return bad('An assigned item is no longer available in the chest.');
      add(claimed,id,n);
    }
    const plan = planPack(state,actor,take,discard);
    if (plan.reason) return bad(`${actor.name}: ${plan.reason}`);
    if (carriedCount(plan.removed) > Math.max(0,carriedCount(carriedFindPack(state,actorId))+carriedCount(take)-carrierLimit(actorId))) {
      return bad('Only leave as many carried items as needed for the assigned loot.');
    }
    for (const [id,n] of Object.entries(plan.removed)) add(discarded,id,n);
    seen.add(actorId);
    plans.push(plan);
  }
  for (const plan of plans) commitPack(state,plan);
  const left = Object.fromEntries(Object.entries(offered).map(([id,n])=>[id,n-(claimed[id] || 0)]).filter(([,n])=>n>0));
  const taken = itemMaps(claimed), remaining = itemMaps(left);
  const carriers = plans.map(({actor,take,removed})=>({id:actor.id,name:actor.name,...itemMaps(take),discarded:removed}));
  const carrier = carriers.length === 1 ? {id:carriers[0].id,name:carriers[0].name} : null;
  const decision = {...find, offeredItems:{...find.items},items:taken.items,
    ...(find.equipment ? {equipment:taken.equipment,offeredEquipment:{...find.equipment},leftEquipment:remaining.equipment} : {}),
    leftItems:remaining.items,status:'collected',carrier,carriers,discarded,
    label:`${itemSummary(claimed)} · ${carrier?.name || 'Split across the squad'}`};
  const count = carriedCount(claimed), leftCount = carriedCount(left);
  const text = carrier ? `${carrier.name} packs ${count} ${count === 1 ? 'item' : 'items'} from the chest.`
    : `The squad splits ${count} items between ${carriers.length} carriers.`;
  const log = text + (leftCount ? ` Left in chest: ${itemSummary(left)}.` : '');
  return settleFieldFind(run,mission,key,state,find,decision,text,log);
}
