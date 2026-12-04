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
export function decideFieldFind(run, {findId, mode, actorId, discard = {}}) {
  const mission = run.missions?.activeMission, key = mission?.herb ? 'herb' : 'cat', old = mission?.[key], find = old?.pendingFinds?.[0];
  const bad = reason => ({ok: false, run, reason});
  if (!find || find.id !== findId) return bad('This find has already changed.');
  if (!['collect', 'leave'].includes(mode)) return bad('Choose collect or leave.');
  const state = reconcileCarriedSupplies(structuredClone(old));
  let actor, removed = {};
  if (mode === 'collect') {
    actor = state.actors.find(a => a.id === actorId && a.hp > 0);
    if (!actor) return bad('Choose an available carrier.');
    if (!discard || typeof discard !== 'object' || Array.isArray(discard)) return bad('Choose valid items to leave.');
    const pack = carriedFindPack(state, actorId);
    for (const [id, count] of Object.entries(discard)) {
      if (!fieldPackItem(id) || !Number.isSafeInteger(count) || count < 0 || count > (pack[id] || 0)) return bad('A selected item is no longer in this pack.');
      if (count) {removed[id] = count;pack[id] -= count;}
    }
    const contents = findPackItems(find);
    if (carriedCount(pack) + carriedCount(contents) > carrierLimit(actorId)) return bad('Make room in this pack or choose another ninja.');
    for (const [id, n] of Object.entries(removed)) if (!cacheGearId(id)) state.inventory[id] -= n;
    for (const [id, n] of Object.entries(contents)) {
      pack[id] = (pack[id] || 0) + n;
      if (!cacheGearId(id)) state.inventory[id] = (state.inventory[id] || 0) + n;
    }
    // Armory cargo occupies ordinary pack space but is never exposed to combat as a usable item.
    const supplies = {}, gear = {};
    for (const [token, count] of Object.entries(pack)) {
      const id = cacheGearId(token);
      if (id) { if (count > 0) gear[id] = count; }
      else supplies[token] = count;
    }
    state.carriedPacks[actorId] = supplies;
    if (state.carriedCacheGear || Object.keys(gear).length) (state.carriedCacheGear ||= {})[actorId] = gear;
  }
  const decision = {...find, offeredItems: {...find.items}, items: mode === 'collect' ? {...find.items} : {},
    ...(find.equipment ? {equipment:mode === 'collect' ? {...find.equipment} : {}, offeredEquipment:{...find.equipment}} : {}),
    status: mode === 'collect' ? 'collected' : 'left', carrier: actor ? {id: actor.id, name: actor.name} : null, discarded: removed, label: mode === 'collect' ? `${find.label} · ${actor.name}` : `${find.label} (left behind)`};
  state.loot = state.loot.map(d => d.id === findId ? decision : d);
  state.pendingFinds.shift();
  state.lastFindDecision = decision;
  if(find.chestNodeId && state.treasures?.[find.chestNodeId]) state.treasures[find.chestNodeId].status = decision.status;
  if (state.routeMap?.outcome?.drop?.id === findId) {
    const o = state.routeMap.outcome;
    state.routeMap.outcome = {...o, drop: decision, inventoryAfter: {...state.inventory}, carrier: decision.carrier, discarded: removed, text: mode === 'collect' ? `${actor.name} collects ${find.label}.${Object.keys(removed).length ? ' The selected items were left behind to make room.' : ''}` : `The squad leaves ${find.label} at the location. Carried supplies are unchanged.`};
  }
  const text = mode === 'collect' ? `${actor.name} collects ${find.label}${Object.keys(removed).length ? '; leaves '+Object.entries(removed).map(([id,n])=>`${fieldPackItem(id).label} ×${n}`).join(', ') : ''}.` : `Left ${find.label} behind.`;
  state.log.push(key === 'herb' ? text : {text});
  const next = {...run, missions: {...run.missions, activeMission: {...mission, [key]: state}}};
  return {ok: true, run: recordCollectedChestLoot(next, decision)};
}

