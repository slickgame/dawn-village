import {createCombat} from './combatFixes.js';
import {createCombatItemInventory, FIELD_ITEM_LIBRARY} from './fieldInventory.js';

// Provisional preparation balance: each consumable unit occupies one slot.
// Weapon ammunition and equipped gear retain their existing separate systems.
import {PACK_SLOTS} from './carriedSupplies.js';
export {PACK_SLOTS};
export const packSize = items => Object.values(items || {}).reduce((n, value) => n + value, 0);
export const packingActors = run => createCombat(run).combatants
  .filter(a => a.side === 'ally' && a.hp > 0)
  .map(a => ({id: a.id, name: a.name, capacity: a.id === 'player-jonin' ? PACK_SLOTS.jonin : PACK_SLOTS.genin}));
export function packedTotals(packs = {}) {
  const totals = {};
  for (const items of Object.values(packs)) for (const [id, count] of Object.entries(items)) totals[id] = (totals[id] || 0) + count;
  return totals;
}
const canPrepare = run => ['cat-v18', 'herb-v28'].includes(run.missions?.activeMission?.engine) && run.missions.activeMission.status === 'accepted';
export function beginPacking(run) {
  if (!canPrepare(run) || run.missions.activeMission.packing) return run;
  return {...run, missions: {...run.missions, activeMission: {...run.missions.activeMission, packing: {version: 1, packs: {}}}}};
}
export function validatePacking(run, actors = packingActors(run)) {
  const packing = run.missions?.activeMission?.packing;
  if (!packing) return {ok: false, reason: 'Open Supplies before deploying.'};
  if (packing.version !== 1 || !packing.packs || typeof packing.packs !== 'object' || Array.isArray(packing.packs)) return {ok: false, reason: 'This supply plan needs to be reset.'};
  for (const [actorId, items] of Object.entries(packing.packs)) {
    const actor = actors.find(a => a.id === actorId && a.hp !== 0);
    if (!items || typeof items !== 'object' || Array.isArray(items)) return {ok: false, reason: 'This supply plan needs to be reset.'};
    if (!actor && Object.values(items).some(n => n !== 0)) return {ok: false, reason: 'A packed ninja is no longer available. Clear the packs and assign supplies again.'};
    for (const [id, n] of Object.entries(items)) if (!FIELD_ITEM_LIBRARY[id] || !Number.isSafeInteger(n) || n < 0) return {ok: false, reason: 'Invalid supply quantity.'};
    const capacity = actor?.capacity ?? (actorId === 'player-jonin' ? PACK_SLOTS.jonin : PACK_SLOTS.genin);
    if (packSize(items) > capacity) return {ok: false, reason: 'A pack is over its slot limit.'};
  }
  const inventory = createCombatItemInventory(run), totals = packedTotals(packing.packs);
  if (Object.entries(totals).some(([id, n]) => n > (inventory[id] || 0))) return {ok: false, reason: 'Some packed supplies are no longer in village stock.'};
  return {ok: true, totals, inventory};
}
export function changePacking(run, actorId, itemId, delta) {
  const bad = reason => ({ok: false, run, reason});
  if (!canPrepare(run)) return bad('Supplies can only be packed before departure.');
  if (!FIELD_ITEM_LIBRARY[itemId] || ![1, -1].includes(delta)) return bad('Choose a valid supply change.');
  const actors = packingActors(run);
  if (!actors.some(a => a.id === actorId)) return bad('Choose an available ninja.');
  const ready = beginPacking(run), old = ready.missions.activeMission.packing;
  const n = (old.packs[actorId]?.[itemId] || 0) + delta;
  if (n < 0) return bad('There is no packed item to remove.');
  const next = {...ready, missions: {...ready.missions, activeMission: {...ready.missions.activeMission, packing: {...old, packs: {...old.packs, [actorId]: {...old.packs[actorId], [itemId]: n}}}}}};
  const check = validatePacking(next, actors);
  return check.ok ? {ok: true, run: next} : bad(check.reason);
}
export function clearPacking(run) {
  return canPrepare(run) ? {...run, missions: {...run.missions, activeMission: {...run.missions.activeMission, packing: {version: 1, packs: {}}}}} : run;
}
export function deploymentSupplies(run, actors, legacyInventory) {
  // In-flight and historical direct-deploy saves keep their original inventory behavior.
  if (!run.missions.activeMission.packing) return {ok: true, inventory: {...legacyInventory}};
  const check = validatePacking(run, actors.filter(a => a.hp > 0));
  if (!check.ok) return check;
  const inventory = Object.fromEntries(Object.keys(check.inventory).map(id => [id, check.totals[id] || 0]));
  const villageReserve = Object.fromEntries(Object.entries(check.inventory).map(([id, n]) => [id, n - (inventory[id] || 0)]));
  return {ok: true, inventory, villageReserve, departurePacks: structuredClone(run.missions.activeMission.packing.packs)};
}
export function returnedSupplies(field, remaining) {
  const items = {...remaining};
  for (const [id, n] of Object.entries(field?.villageReserve || {})) items[id] = (items[id] || 0) + n;
  return items;
}
