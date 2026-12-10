import {carrierLimit,carriedCount,carriedFindPack,itemMaps,reconcileCarriedSupplies,settleFieldFind} from './carriedSupplies.js';
import {fieldPackItem,findPackItems,cacheGearId} from './cacheEquipment.js';
import {orderedPackTokens,packTokenUnits} from './packSlotOrder.js';
import {transferableSupply} from './fieldSupplyTransferPreview.js';
import {fieldSalvageScene} from './fieldSalvage.js';

const add=(obj,id,n=1)=>{obj[id]=(obj[id]||0)+n;};
const count=(tokens)=>tokens.reduce((total,id)=>{if(id)add(total,id);return total;},{});
const owns=(obj,id)=>Object.hasOwn(obj,id);
const noun=(n)=>n===1?'item':'items';
const title=(token)=>fieldPackItem(token)?.label || token;
const receiptLabel=(items)=>Object.entries(items).map(([token,n])=>title(token)+' ×'+n).join(', ');

export function goldDragModel(field,find) {
  const units={},loot=[],packs={},people={};
  for(const [i,token] of packTokenUnits(findPackItems(find)).entries()) {
    const key='loot:'+i;
    units[key]={key,token,owner:null};
    loot.push(key);
  }
  for(const [i,actor] of field.actors.entries()) {
    if (!(actor.hp>0)) continue;
    people[actor.id]=actor;
    const pack=carriedFindPack(field,actor.id);
    const tokens=orderedPackTokens(pack,carrierLimit(actor.id),field.packSlotOrder?.[actor.id]);
    packs[actor.id]=tokens.map((token,j)=>{
      if(!token)return null;
      const key='pack:'+i+':'+j;
      units[key]={key,token,owner:actor.id};
      return key;
    });
  }
  return {findId:find.id,people,loot,units,initial:{packs,discarded:[]}};
}

export function unitLocation(draft,key) {
  for(const [actor,slots] of Object.entries(draft.packs)) {
    const index=slots.indexOf(key);
    if(index>=0)return {actor,index};
  }
  return null;
}

export function moveGoldUnit(model,draft,key,target,origin='chest') {
  const u=model.units[key], bad=(error)=>({ok:false,draft,error});
  if(!u)return bad('That item is no longer available.');
  const source=unitLocation(draft,key), discarded=draft.discarded.includes(key);
  const packs={...draft.packs};
  const remove=()=>{
    if(source){packs[source.actor]=[...packs[source.actor]];packs[source.actor][source.index]=null;}
  };
  const good=(newDiscarded=draft.discarded, note='')=>({ok:true,draft:{packs,discarded:newDiscarded},note});
  if(target.kind==='discard') {
    if(u.owner===null)return moveGoldUnit(model,draft,key,{kind:'chest'},origin);
    if(!source)return bad('Only a carried item can be left behind.');
    remove();
    return good([...draft.discarded,key],title(u.token)+' marked to leave behind.');
  }
  if(target.kind==='chest') {
    if(u.owner!==null)return bad(origin==='chest'?'Only chest loot can be returned here. Drop carried items outside the packs to discard them.':'Only recovered supplies can be returned here. Drop carried items outside the packs to discard them.');
    remove();
    return good(draft.discarded,title(u.token)+(origin==='chest'?' returned to the chest.':' returned to the salvage.'));
  }
  const actor=target.actor;
  if(target.kind!=='pack'||!owns(packs,actor))return bad('Choose a conscious squadmate.');
  const slots=packs[actor], exact=Number.isInteger(target.index) && target.index>=0 && target.index<slots.length;
  if(source?.actor===actor) {
    if(!exact||source.index===target.index)return {ok:true,draft};
    const next=[...slots];
    [next[target.index],next[source.index]]=[next[source.index],next[target.index]];
    packs[actor]=next;
    return good(draft.discarded,title(u.token)+' moved to slot '+(target.index+1)+'.');
  }
  if(u.owner!==null && (source?.actor || u.owner)!==actor && !transferableSupply(u.token)) {
    return bad('Only ordinary consumables can be handed to another squadmate.');
  }
  const index=exact && !slots[target.index]?target.index:slots.indexOf(null);
  if(index<0)return bad(model.people[actor].name+' has no free slots. Move or discard something first.');
  remove();
  packs[actor]=[...slots];
  packs[actor][index]=key;
  return good(discarded?draft.discarded.filter(id=>id!==key):draft.discarded,
    title(u.token)+' placed in '+model.people[actor].name+'’s pack.');
}

// Loot already in any draft pack is no longer on the chest side.
export function goldDragChestUnits(model,draft) {
  const packed=new Set(Object.values(draft.packs).flat());
  return model.loot.filter(key=>!packed.has(key));
}

// Stack artwork always points to the first unassigned unit, not the whole stack.
export function goldDragLootStacks(model,draft) {
  const available=new Set(goldDragChestUnits(model,draft)), stacks=new Map();
  for(const key of model.loot) {
    const {token}=model.units[key];
    if(!stacks.has(token))stacks.set(token,{token,offered:0,keys:[]});
    const stack=stacks.get(token);
    stack.offered++;
    if(available.has(key))stack.keys.push(key);
  }
  return [...stacks.values()].filter(stack=>stack.keys.length)
    .sort((a,b)=>Number(!!fieldPackItem(b.token)?.equipment)-Number(!!fieldPackItem(a.token)?.equipment));
}

export function goldDragSummary(model,draft){
  const left=goldDragChestUnits(model,draft).length;
  const changed=draft.discarded.length>0 || Object.entries(draft.packs)
    .some(([id,slots])=>slots.some((key,i)=>key!==model.initial.packs[id][i]));
  return {collected:model.loot.length-left,left,changed};
}

function openedGoldFind(run,findId) {
  const mission=run.missions?.activeMission, key=mission?.herb?'herb':'cat', field=mission?.[key], find=field?.pendingFinds?.[0];
  if (mission?.status!=='deployed'||field?.stage!=='route'||!field.carriedPacks||!field.inventory||
      find?.id!==findId||find?.channel!=='chest'||find?.chestTier!=='Gold'||find?.keySpent!==true||
      field.routeMap?.outcome?.drop?.id!==findId||field.treasures?.[find.chestNodeId]?.status!=='opened') {
    return null;
  }
  return {mission,key,field,find};
}

// A normal opened campaign chest uses the same packboard as the playtest.
// Very old pending finds without the opened-chest receipt keep their classic screen.
export function goldChestPackingMode(run,find,presentation) {
  if(find?.chestTier!=='Gold')return null;
  const override=presentation?.isolated && presentation.nodeId===find.chestNodeId ? presentation : null;
  if(override?.classicPacking||!openedGoldFind(run,find.id))return 'classic';
  return override?.assignGold?'assign':'drag';
}

export function commitGoldDragBoard(run,findId,draft) {
  const pending=openedGoldFind(run,findId);
  if(!pending)return {ok:false,run,reason:'This Gold Chest has already changed.'};
  return commitDragPlan(run,pending,draft,false);
}

export function commitSalvageDragBoard(run,findId,draft) {
  const mission=run.missions?.activeMission, key=mission?.herb?'herb':'cat', field=mission?.[key], find=field?.pendingFinds?.[0];
  if (!field?.carriedPacks || !field.inventory || find?.id!==findId || !fieldSalvageScene(mission,find)) {
    return {ok:false,run,reason:'This salvage find has already changed.'};
  }
  return commitDragPlan(run,{mission,key,field,find},draft,true);
}

function commitDragPlan(run,{mission,key,field,find},draft,salvage) {
  const bad=(reason)=>({ok:false,run,reason});
  const state=reconcileCarriedSupplies(structuredClone(field)), model=goldDragModel(state,find);
  const owners=Object.keys(model.initial.packs), claimed={}, discarded={}, visited=new Set(), carriers=[], handoffs=[];
  const supplies={}, cargo={}, order={...state.packSlotOrder};
  if(owners.some(id=>model.initial.packs[id].filter(Boolean).length!==carriedCount(carriedFindPack(state,id)))) {
    return bad('A pack exceeds its current capacity. No items were changed.');
  }
  if(!draft?.packs||!Array.isArray(draft.discarded)||Object.keys(draft.packs).length!==owners.length) {
    return bad('Review the current pack layout.');
  }
  for(const owner of owners) {
    const slots=draft.packs[owner], assigned={};
    if(!Array.isArray(slots)||slots.length!==carrierLimit(owner))return bad('Pack capacity changed. Review the current layout.');
    for(const id of slots) {
      if(id===null)continue;
      const u=owns(model.units,id)&&model.units[id];
      if(!u||visited.has(id))return bad('One of the items moved or was assigned twice.');
      if(u.owner!==null&&u.owner!==owner&&!transferableSupply(u.token))return bad('A packed item cannot be transferred.');
      if(u.owner===null){add(claimed,u.token);add(assigned,u.token);}
      else if(u.owner!==owner)handoffs.push({token:u.token,from:model.people[u.owner].name,to:model.people[owner].name});
      visited.add(id);
    }
    order[owner]=slots.map(id=>id===null?null:model.units[id].token);
    const {items,equipment}=itemMaps(count(order[owner]));
    supplies[owner]=items;cargo[owner]=equipment;
    if(carriedCount(assigned))carriers.push({id:owner,name:model.people[owner].name,...itemMaps(assigned)});
  }
  for(const id of draft.discarded) {
    const unit=owns(model.units,id)&&model.units[id];
    if(!unit||unit.owner===null||visited.has(id))return bad('An item can only be left once.');
    add(discarded,unit.token);visited.add(id);
  }
  if(Object.values(model.units).some(u=>u.owner!==null&&!visited.has(u.key)))return bad('A carried item is missing without a discard.');
  if(salvage&&!carriedCount(claimed))return bad('Assign at least one recovered item to a pack.');
  const left=count(model.loot.filter(id=>!visited.has(id)).map(id=>model.units[id].token));
  for(const [id,n] of Object.entries(discarded))if(!cacheGearId(id))state.inventory[id]-=n;
  for(const [id,n] of Object.entries(claimed))if(!cacheGearId(id))add(state.inventory,id,n);
  for(const owner of owners) {
    state.carriedPacks[owner]=supplies[owner];
    (state.carriedCacheGear ||= {})[owner]=cargo[owner];
  }
  state.packSlotOrder=order;
  const taken=itemMaps(claimed), remaining=itemMaps(left), total=carriedCount(claimed);
  const carrier=carriers.length===1?{id:carriers[0].id,name:carriers[0].name}:null;
  const decision={...find,offeredItems:{...find.items},items:taken.items,
    ...(find.equipment?{equipment:taken.equipment,offeredEquipment:{...find.equipment},leftEquipment:remaining.equipment}:{}),
    leftItems:remaining.items,status:total?'collected':'left',carrier,carriers,discarded,handoffs,
    label:total?receiptLabel(claimed)+' · '+(carrier?.name||'Split across the squad'):find.label+' (left behind)'};
  const summary=total?(carrier?carrier.name+' packs '+total+' '+noun(total)+(salvage?' from the salvage.':' from the chest.'):
    'The squad splits '+total+' items between '+carriers.length+' carriers.'):'The squad leaves all chest loot behind.';
  return settleFieldFind(run,mission,key,state,find,decision,summary,
    summary+(Object.keys(left).length?(salvage?' Left at the site: ':' Left in chest: ')+receiptLabel(left)+'.':''));
}
