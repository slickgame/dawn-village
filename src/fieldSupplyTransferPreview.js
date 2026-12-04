// This resolver is used by the disposable route preview only.
import {carriedCount, carrierLimit, reconcileCarriedSupplies} from './carriedSupplies.js';
import {carriedFindPack,findPackItems} from './cacheEquipment.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {routeFieldState,routeFieldKey} from './routeFieldState.js';

const record = v => v != null && typeof v === 'object' && !Array.isArray(v);
const validCount = n => Number.isSafeInteger(n) && n >= 0;
const validItems = items => record(items) && Object.values(items).every(validCount);
const validPacks = packs => record(packs) && Object.values(packs).every(validItems);
export const transferableSupply = id => Object.hasOwn(FIELD_ITEM_LIBRARY,id) &&
  FIELD_ITEM_LIBRARY[id].effect !== 'material' && !FIELD_ITEM_LIBRARY[id].preparationOnly;

function pendingGoldChest(field,{findId,carrierId}) {
  const route = field.routeMap, [find] = field.pendingFinds || [];
  const treasure = field.treasures?.[find?.chestNodeId];
  return findId && find?.id === findId && field.pendingFinds.length === 1 && find.chestTier === 'Gold' &&
    find.channel === 'chest' && find.keySpent === true && treasure?.status === 'opened' &&
    treasure.tier === 'Gold' && treasure.keySpent === true && !route?.active &&
    route?.visited?.at(-1) === find.chestNodeId && route?.outcome?.kind === 'loot' &&
    route.outcome.drop?.id === findId && field.actors.some(a=>a.id === carrierId && a.hp > 0)
      ? find : null;
}

export function supplyTransferField(run, chest = null) {
  const mission = run?.missions?.activeMission;
  if (mission?.status !== 'deployed') return null;
  const field = routeFieldState(run), route = field?.routeMap;
  if (field?.stage !== 'route' || !Array.isArray(field.actors) || !validPacks(field.carriedPacks) ||
      !validPacks(field.sealedPacks ?? {}) || !validPacks(field.carriedCacheGear ?? {}) ||
      !validItems(field.inventory)) return null;
  if (chest) {
    if (!pendingGoldChest(field,chest)) return null;
  } else {
    const rest = route?.nodes?.find(node=>node.id === route.active && node.event === 'rest');
    if (!rest || route.outcome || field.pendingFinds?.length) return null;
  }
  return reconcileCarriedSupplies(field);
}

// Pick the conscious squadmate with the most ordinary pack room (cargo also uses slots).
export function goldChestTransferSetup(run,chest) {
  const field = chest && supplyTransferField(run,chest);
  if (!field) return null;
  const {carrierId} = chest;
  const free = id => Math.max(0,carrierLimit(id)-carriedCount(carriedFindPack(field,id)));
  const needed = carriedCount(findPackItems(field.pendingFinds[0]));
  const teammates = field.actors.filter(a=>a.hp > 0 && a.id !== carrierId);
  const recipient = teammates.filter(a=>free(a.id) > 0).sort((a,b)=>free(b.id)-free(a.id))[0];
  const hasSupplies = Object.entries(field.carriedPacks[carrierId] || {}).some(([id,n])=>n > 0 && transferableSupply(id));
  const blocked = !teammates.length ? 'No conscious squadmate can take a supply.'
    : !recipient ? 'Every other conscious squadmate’s pack is full.'
    : !hasSupplies ? 'This carrier has no ordinary supplies to transfer.' : '';
  return {needed,free:free(carrierId),recipientId:recipient?.id || '',blocked};
}

function receive(pack,sent,received) {
  const counts = {...pack};
  for (const [id,n] of Object.entries(sent)) counts[id] = (counts[id] || 0) - n;
  for (const [id,n] of Object.entries(received)) counts[id] = (counts[id] || 0) + n;
  return Object.fromEntries(Object.entries(counts).filter(([,n])=>n > 0));
}

export function previewSupplyTransfer(run,{leftId,rightId,left={},right={}} = {}, chest = null) {
  const field = supplyTransferField(run,chest);
  const bad = (reason, detail={}) => ({ok:false,reason,...detail});
  if (!field) return bad(chest ? 'This Gold Chest or its selected carrier is no longer available.'
    : 'Use Transfer Supplies at an active Recovery stop.');
  if (chest && leftId !== chest.carrierId) return bad('Keep the selected Gold Chest carrier on the left.');
  if (!leftId || !rightId || leftId === rightId) return bad('Choose two different squadmates.');
  const leftActor=field.actors.find(a=>a.id===leftId && a.hp>0), rightActor=field.actors.find(a=>a.id===rightId && a.hp>0);
  if (!leftActor || !rightActor) return bad('Both squadmates must be conscious and deployed.');
  const leftPack=field.carriedPacks[leftId] || {}, rightPack=field.carriedPacks[rightId] || {};
  for (const [out,pack] of [[left,leftPack],[right,rightPack]]) {
    if (!validItems(out) || Object.entries(out).some(([id,count])=>count>0 &&
      (!transferableSupply(id) || !Object.hasOwn(pack,id) || count>pack[id]))) {
      return bad('A marked supply is no longer available in its ordinary pack.');
    }
  }
  const outgoing=[left,right].map(items=>Object.fromEntries(Object.entries(items).filter(([,n])=>n>0)));
  const nextPacks=[receive(leftPack,...outgoing),receive(rightPack,outgoing[1],outgoing[0])];
  const sides=[leftActor,rightActor].map((a,i)=>{
    const before=carriedCount(carriedFindPack(field,a.id));
    return {id:a.id,name:a.name,before,after:before-carriedCount(outgoing[i])+carriedCount(outgoing[1-i]),
      capacity:carrierLimit(a.id),outgoing:outgoing[i]};
  });
  const detail={sides};
  const over=sides.filter(side=>side.after>side.capacity);
  if (over.length) return bad(over.map(p=>`${p.name} needs ${p.after-p.capacity} more ${p.after-p.capacity===1?'slot':'slots'}.`).join(' '),detail);
  const leftSent=outgoing[0],rightSent=outgoing[1];
  if (![...new Set([...Object.keys(leftSent),...Object.keys(rightSent)])].some(id=>(leftSent[id]||0)!==(rightSent[id]||0))) {
    return bad(Object.keys(leftSent).length || Object.keys(rightSent).length
      ? 'Identical supplies on both sides would leave both packs unchanged.' : 'Mark a supply to send.',detail);
  }
  if (chest && sides[0].after >= sides[0].before) {
    return bad('Free at least one slot in the Gold Chest carrier’s pack.',detail);
  }
  return {ok:true,...detail,carriedPacks:{...field.carriedPacks,[leftId]:nextPacks[0],[rightId]:nextPacks[1]}};
}

export function applySupplyTransfer(run, request, chest = null) {
  const plan=previewSupplyTransfer(run,request,chest);
  if (!plan.ok) return {...plan,run};
  const key=routeFieldKey(run), mission=run.missions.activeMission;
  const next={...run,missions:{...run.missions,activeMission:{...mission,[key]:{...mission[key],carriedPacks:plan.carriedPacks}}}};
  return {ok:true,run:next,receipt:{sides:plan.sides}};
}
