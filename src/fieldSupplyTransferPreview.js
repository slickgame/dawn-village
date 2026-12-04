// This resolver is used by the disposable route preview only.
import {carriedCount, carrierLimit, reconcileCarriedSupplies} from './carriedSupplies.js';
import {carriedFindPack} from './cacheEquipment.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {routeFieldState,routeFieldKey} from './routeFieldState.js';

const record = v => v != null && typeof v === 'object' && !Array.isArray(v);
const validCount = n => Number.isSafeInteger(n) && n >= 0;
const validItems = items => record(items) && Object.values(items).every(validCount);
const validPacks = packs => record(packs) && Object.values(packs).every(validItems);
export const transferableSupply = id => Object.hasOwn(FIELD_ITEM_LIBRARY,id) &&
  FIELD_ITEM_LIBRARY[id].effect !== 'material' && !FIELD_ITEM_LIBRARY[id].preparationOnly;

export function supplyTransferField(run) {
  const mission = run?.missions?.activeMission;
  if (mission?.status !== 'deployed') return null;
  const field = routeFieldState(run), route = field?.routeMap;
  const rest = route?.nodes?.find(node=>node.id === route.active && node.event === 'rest');
  if (field?.stage !== 'route' || !rest || route.outcome || field.pendingFinds?.length ||
      !Array.isArray(field.actors) || !validPacks(field.carriedPacks) || !validPacks(field.sealedPacks ?? {}) ||
      !validPacks(field.carriedCacheGear ?? {}) || !validItems(field.inventory)) return null;
  return reconcileCarriedSupplies(field);
}

function receive(pack,sent,received) {
  const counts = {...pack};
  for (const [id,n] of Object.entries(sent)) counts[id] = (counts[id] || 0) - n;
  for (const [id,n] of Object.entries(received)) counts[id] = (counts[id] || 0) + n;
  return Object.fromEntries(Object.entries(counts).filter(([,n])=>n > 0));
}

export function previewSupplyTransfer(run,{leftId,rightId,left={},right={}} = {}) {
  const field = supplyTransferField(run);
  const bad = (reason, detail={}) => ({ok:false,reason,...detail});
  if (!field) return bad('Use Transfer Supplies at an active Recovery stop.');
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
  return {ok:true,...detail,carriedPacks:{...field.carriedPacks,[leftId]:nextPacks[0],[rightId]:nextPacks[1]}};
}

export function applySupplyTransfer(run, request) {
  const plan=previewSupplyTransfer(run,request);
  if (!plan.ok) return {...plan,run};
  const key=routeFieldKey(run), mission=run.missions.activeMission;
  const next={...run,missions:{...run.missions,activeMission:{...mission,[key]:{...mission[key],carriedPacks:plan.carriedPacks}}}};
  return {ok:true,run:next,receipt:{sides:plan.sides}};
}
