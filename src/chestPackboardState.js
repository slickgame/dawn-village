import {carriedCount} from './carriedSupplies.js';

export function chestPackboardSlots(pack, capacity) {
  const slots = [];
  for (const [id, count] of Object.entries(pack || {})) {
    if (!Number.isSafeInteger(count) || count < 1) continue;
    for (let i = 0; i < count && slots.length < capacity; i++) {
      slots.push({key:`${id}:${i}`, id});
    }
  }
  return Array.from({length:capacity}, (_,index) => slots[index] || {key:'empty:' + index, id:null});
}

export function chestPackboardDecision(pack, capacity, contents, marked) {
  const slots = chestPackboardSlots(pack, capacity);
  const occupied = carriedCount(pack);
  const incoming = carriedCount(contents);
  const free = Math.max(0, capacity - occupied);
  const discard = {};
  for (const {key,id} of slots) if (id && marked.has(key)) discard[id] = (discard[id] || 0) + 1;
  const leaving = carriedCount(discard);
  return {slots, occupied, incoming, free, discard, leaving,
    shortfall:Math.max(0, occupied - leaving + incoming - capacity),
    after:occupied - leaving + incoming};
}
