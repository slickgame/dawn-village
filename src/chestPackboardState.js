import {orderedPackTokens} from './packSlotOrder.js';
import {carriedCount,carrierLimit,carriedFindPack} from './carriedSupplies.js';

export function chestPackboardSlots(pack, capacity, order) {
  if (Array.isArray(order)) {
    const times = {};
    return orderedPackTokens(pack,capacity,order).map((id,index)=>{
      if (!id) return {key:'empty:'+index,id:null};
      const n=times[id]||0;
      times[id]=n+1;
      return {key:id+':'+n,id};
    });
  }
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

export function chestLootUnits(id,count) {
  if (!Number.isSafeInteger(count) || count < 1) return [];
  return Array.from({length:count},(_,index)=>({id,index,key:`${id}:${index}`}));
}

// This is only the UI draft. The field resolver checks it again on confirmation.
export function chestDistributionPlan(state,contents,{assignments={},marks={}} = {}) {
  const byActor = Object.fromEntries(state.actors.filter(a=>a.hp > 0).map(a=>[a.id,{actor:a,take:{}}]));
  let assigned = 0;
  for (const [id,count] of Object.entries(contents)) for (const {key} of chestLootUnits(id,count)) {
    const aid = assignments[key];
    if (aid && Object.hasOwn(byActor,aid)) {
      const {take} = byActor[aid];
      take[id] = (take[id] || 0) + 1;
      assigned++;
    }
  }
  const allocations = [];
  const over = [];
  let leaving = 0;
  for (const {actor,take} of Object.values(byActor)) {
    const {id} = actor, capacity = carrierLimit(id), pack = carriedFindPack(state,id);
    const maxMarks = Math.max(0,carriedCount(pack)+carriedCount(take)-capacity);
    const allowed = new Set(chestPackboardSlots(pack,capacity).filter(slot=>slot.id).map(slot=>slot.key));
    const marked = new Set([...(marks[id] || [])].filter(key=>allowed.has(key)).slice(0,maxMarks));
    const decision = chestPackboardDecision(pack,capacity,take,marked);
    Object.assign(byActor[id],{decision,maxMarks,marked});
    if (!decision.incoming) continue;
    if (decision.shortfall) over.push({id,name:actor.name,shortfall:decision.shortfall});
    leaving += decision.leaving;
    allocations.push({actorId:id,take,discard:decision.discard});
  }
  return {byActor,allocations,assigned,unassigned:carriedCount(contents)-assigned,leaving,over,ready:assigned>0 && over.length===0};
}
