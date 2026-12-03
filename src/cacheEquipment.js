import { equipmentById, ensureEquipmentState } from './equipment.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';

export const CACHE_EQUIPMENT_ROUTE_VERSION = 46;
export const SILVER_CACHE_EQUIPMENT_CHANCE = 0.25;
export const SILVER_CACHE_EQUIPMENT_ID = 'trail-boots';

const gearPrefix = 'gear:';
export const cacheGearId = token => token.startsWith(gearPrefix) ? token.slice(gearPrefix.length) : null;
const packGear = (gear = {}) => Object.fromEntries(Object.entries(gear)
  .map(([id, count]) => [gearPrefix + id, count]));

export const findPackItems = find => ({ ...find.items, ...packGear(find.equipment) });
export const carriedFindPack = (field, actorId) => ({
  ...field.carriedPacks?.[actorId],
  ...packGear(field.carriedCacheGear?.[actorId]),
});

export function fieldPackItem(token) {
  const id = cacheGearId(token);
  if (!id) return Object.hasOwn(FIELD_ITEM_LIBRARY, token) ? FIELD_ITEM_LIBRARY[token] : null;
  const item = equipmentById(id);
  return item && { ...item, art: `/images/equipment/${item.art}`, equipment: true };
}

export function returnedEquipment(field) {
  const total = {};
  for (const pack of Object.values(field?.carriedCacheGear || {})) {
    for (const [id, count] of Object.entries(pack)) {
      if (equipmentById(id) && Number.isSafeInteger(count) && count > 0) total[id] = (total[id] || 0) + count;
    }
  }
  return Object.keys(total).length ? { returnedEquipment: total } : {};
}

export function creditReturnedEquipment(run, equipment) {
  if (!equipment || !Object.keys(equipment).length) return run;
  const { armoryStock } = ensureEquipmentState(run);
  for (const [id, count] of Object.entries(equipment)) {
    if (equipmentById(id) && Number.isSafeInteger(count) && count > 0) armoryStock[id] = (armoryStock[id] || 0) + count;
  }
  return { ...run, armoryStock };
}
