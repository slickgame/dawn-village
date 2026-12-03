import {campaignInjuries} from './campaignInjuries.js';
import {carriedCount, carriedFindPack, carrierLimit, reconcileCarriedSupplies} from './carriedSupplies.js';
import {itemById} from './fieldInventory.js';
import {fieldLearners} from './fieldPractice.js';
import {campaignFighterUnavailable} from './hospitalCare.js';
import {missionIncludesShinobi} from './missionDeployment.js';
import {routeFieldState} from './routeFieldState.js';

const JONIN = 'player-jonin';
export const PACK_HANDOFF_RULES = Object.freeze({itemId:'chakra-ration', quantity:2, minCarrierFatigue:6});
const itemLabel = itemById(PACK_HANDOFF_RULES.itemId).label;
const countValid = n => Number.isSafeInteger(n) && n >= 0;
const record = value => value != null && typeof value === 'object' && !Array.isArray(value);
const validContainers = containers => record(containers) && Object.values(containers).every(pack =>
 record(pack) && Object.values(pack).every(countValid));
const participantOwner = (run,id) => id === JONIN ? run.jonin : run.squad.find(entry => entry.id === id);

function fieldHandoffState(run) {
 const mission = run?.missions?.activeMission;
 if (mission?.status !== 'deployed' || mission.rank !== 'D') return null;
 const field = routeFieldState(run);
 if (field?.stage !== 'route' || !field.routeMap || !Array.isArray(field.actors) || !Array.isArray(run.squad) ||
  field.pendingFinds?.length || !validContainers(field.carriedPacks) ||
  !validContainers(field.sealedPacks ?? {}) || !record(field.inventory) ||
  !Object.values(field.inventory).every(countValid)) return null;
 // Spending from the shared inventory can leave a stale allocation, especially on old
 // saves. Preserve the engine's ready/sealed precedence when deciding what really remains.
 return reconcileCarriedSupplies(field);
}

function handoffParticipants(run, field) {
 return fieldLearners(run).flatMap(actor => {
  const own = participantOwner(run, actor.id);
  if (!own || actor.id !== JONIN && own.rank && own.rank !== 'Genin' ||
   !missionIncludesShinobi(run, actor.id) || campaignFighterUnavailable(own) ||
   own.injury || campaignInjuries(own).length || actor.medicalEvidence?.injury ||
   !Number.isFinite(actor.fatigue) || actor.fatigue < 0 || actor.fatigue > 100) return [];
  const pack = field.carriedPacks[actor.id] ?? {};
  const capacity = carrierLimit(actor.id), load = carriedCount(carriedFindPack(field, actor.id));
  if (load > capacity) return [];
  return [{id:actor.id, name:actor.name, fatigue:actor.fatigue, load, capacity,
   itemCount:pack[PACK_HANDOFF_RULES.itemId] || 0}];
 });
}

function candidatesFor(run, field) {
 if (!field) return [];
 const {itemId, quantity, minCarrierFatigue} = PACK_HANDOFF_RULES;
 const actors = handoffParticipants(run, field);
 return actors.flatMap(carrier => {
  if (carrier.fatigue < minCarrierFatigue || carrier.itemCount < quantity) return [];
  return actors.flatMap(helper => carrier.id !== helper.id && helper.load + quantity <= helper.capacity ? [{
   missionId:run.missions.activeMission.id, itemId, itemLabel, quantity,
   helperId:helper.id, helperName:helper.name, helperFatigue:helper.fatigue,
   helperLoad:helper.load, helperCapacity:helper.capacity, helperItemCount:helper.itemCount,
   carrierId:carrier.id, carrierName:carrier.name, carrierFatigue:carrier.fatigue,
   carrierLoad:carrier.load, carrierCapacity:carrier.capacity, carrierItemCount:carrier.itemCount
  }] : []);
 }).sort((a,b) => b.carrierFatigue-a.carrierFatigue || b.carrierLoad-a.carrierLoad ||
  a.helperFatigue-b.helperFatigue || (b.helperCapacity-b.helperLoad)-(a.helperCapacity-a.helperLoad));
}

export function fieldPackHandoffCandidates(run) {
 return candidatesFor(run, fieldHandoffState(run));
}

export function resolveFieldPackHandoff(run, offer, mode) {
 const bad = reason => ({ok:false, run, reason});
 if (!['accept','share','ask','keep'].includes(mode)) return bad('Choose how to handle the pack offer.');
 const field = fieldHandoffState(run);
 const pair = candidatesFor(run, field).find(entry => entry.missionId === offer?.missionId &&
  entry.helperId === offer?.helperId && entry.carrierId === offer?.carrierId &&
  entry.itemId === offer?.itemId && entry.quantity === offer?.quantity);
 if (!pair) return bad('The carrier, rations, or space in the helper’s pack is no longer available.');

 const {helperId, helperName, helperLoad, helperItemCount, carrierId, carrierName, carrierLoad, carrierItemCount,
  itemId, quantity} = pair;
 const carrier = participantOwner(run, carrierId);
 const carrierTrait = carrier.hidden?.coreTrait || carrier.coreTrait || carrier.visible?.coreTrait;
 const declined = mode === 'ask' && ['Proud','Reserved'].includes(carrierTrait);
 const moved = mode === 'accept' ? quantity : mode === 'share' || (mode === 'ask' && !declined) ? 1 : 0;
 const transfer = {...pair, moved, declined, helperAfter:helperLoad+moved, carrierAfter:carrierLoad-moved,
  helperItemAfter:helperItemCount+moved, carrierItemAfter:carrierItemCount-moved};
 const relationshipType = moved === 0 ? null : mode === 'share' ? 'shared-responsibility' : 'protective-trust';
 const texts = {
  accept:carrierName+' passes over the two chakra rations. '+helperName+' stows them and waits while the pack straps are tightened.',
  share:carrierName+' hands one of the rations to '+helperName+' and tucks the other back into the pack. They set out together.',
  ask:declined ? carrierName+' leaves the rations in the pack and thanks '+helperName+' for asking first.'
   : carrierName+' chooses to hand over one ration. '+helperName+' takes it without pressing for more.',
  keep:helperName+' waits while '+carrierName+' adjusts the straps. The rations stay in the original pack.'
 };

 const next = structuredClone(run);
 if (moved) {
  // Only ordinary pack allocations move. The pooled item count, sealed storage,
  // current fatigue and village stock cannot change as a result of this handoff.
  const packs = field.carriedPacks;
  routeFieldState(next).carriedPacks = {...packs,
   [carrierId]:{...packs[carrierId], [itemId]:transfer.carrierItemAfter},
   [helperId]:{...packs[helperId], [itemId]:transfer.helperItemAfter}
  };
 }
 return {ok:true, run:next, transfer, text:texts[mode], relationshipType};
}
