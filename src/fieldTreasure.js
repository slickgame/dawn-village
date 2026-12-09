import {CHEST_TABLES,TREASURE_TIER_WEIGHTS,weightedChoice,weightedKey} from './dRankBalance.js';
import {rngFromSeed} from './generator.js';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {offerFieldFind} from './carriedSupplies.js';
import {routeFieldState,routeFieldKey} from './routeFieldState.js';
import {applyCacheLootVariant,cacheLootPlan,rollCacheLootVariant} from './cachePilotLoot.js';
import {equipmentById} from './equipment.js';
import {campaignGoldReward,usesGoldSignatureHunt} from './goldChestLoot.js';

export const KEY_TIERS = ['Bronze', 'Silver', 'Gold'];
// Draft review calibration, not final tier distributions. Existing usable recovery items only.
export const CHEST_POOLS = {
  Bronze: {rarity:'Common', items:['first-aid-kit','chakra-ration']},
  Silver: {rarity:'Rare', items:['field-medicine','concentrated-ration']},
  Gold: {rarity:'Epic', items:['field-medicine','concentrated-ration']}
};
export const keyCount = (run,tier) => Math.max(0,Number(run.fieldInventory?.keys?.[tier] || 0));
export function createTreasure(missionId,node,version=42,context,silverStudyPlan=null) {
  const rng=rngFromSeed(`${missionId}:treasure-v42:${node.id}`), roll=rng();
  const tier=version>=45?weightedKey(TREASURE_TIER_WEIGHTS,roll):roll<.7?'Bronze':roll<.95?'Silver':'Gold';
  const treasure={id:`${missionId}:treasure:${node.id}`,nodeId:node.id,kind:node.event,tier,status:'unopened'};
  if(node.event!=='chest')return treasure;
  return {...treasure,contents:rollTreasureContents(missionId,node.id,tier,version,context,silverStudyPlan)};
}

// Callers that already know a reward tier can use the same mission loot pool.
// Skip the tier roll to leave every existing field chest's seeded draw intact.
export function rollTreasureContents(missionId,nodeId,tier,version=42,context,silverStudyPlan=null) {
  const rng=rngFromSeed(`${missionId}:treasure-v42:${nodeId}`);
  rng();
  const pool=CHEST_POOLS[tier];
  const item=pool.items[Math.floor(rng()*pool.items.length)], count=tier==='Gold'?3:1;
  const baseItems=version>=45?weightedChoice(CHEST_TABLES[tier],rng()).items:{[item]:count};
  const plan=(tier==='Silver' && silverStudyPlan) || cacheLootPlan(tier,version,context);
  const rewards=tier==='Gold' && usesGoldSignatureHunt(version,context)
    ? campaignGoldReward(baseItems,missionId,nodeId,context.kind)
    : applyCacheLootVariant(baseItems,plan,rollCacheLootVariant(plan,tier,missionId,nodeId));
  const labels=Object.entries(rewards.items).map(([id,n])=>`${FIELD_ITEM_LIBRARY[id].label} ×${n}`);
  for(const [id,n] of Object.entries(rewards.equipment||{}))labels.push(`${equipmentById(id).label} ×${n}`);
  return {id:`${missionId}:chest:${nodeId}`,channel:'chest',rarity:pool.rarity,...rewards,
    label:labels.join(' · '),chestTier:tier,chestNodeId:nodeId};
}
export function resolveTreasure(run,choice,node) {
  const old=routeFieldState(run), treasure=old?.treasures?.[node.id], bad=reason=>({ok:false,run,reason});
  if(!old?.carriedPacks || !treasure || treasure.status!=='unopened')return bad('This treasure decision has already changed.');
  if(!['skip',node.event==='key'?'take-key':'open-chest'].includes(choice.mode))return bad('Choose an action offered here.');
  const actor=old.actors.find(a=>a.id===choice.actorId&&a.hp>0);
  if(choice.mode!=='skip'&&!actor)return bad('Choose an available ninja.');
  if(choice.mode==='open-chest'&&keyCount(run,treasure.tier)<1)return bad(`A ${treasure.tier} Key is required. Other tiers do not fit.`);
  const next=structuredClone(run), state=routeFieldState(next), saved=state.treasures[node.id];
  const finder=actor?{id:actor.id,name:actor.name}:null;
  const before=keyCount(next,saved.tier);
  if(choice.mode==='skip'){
    saved.status='left-unopened';
    return {ok:true,run:next,outcome:{kind:'treasure',tier:saved.tier,keyBefore:before,keyAfter:before,name:node.event==='key'?'Key left behind':'Chest left unopened',text:node.event==='key'?'The squad leaves the key at the training stop. Your keys are unchanged.':'The squad leaves the chest at the training stop. No key was used; its contents were not collected.'}};
  }
  const after=before+(node.event==='key'?1:-1);
  next.fieldInventory={...next.fieldInventory,keys:{...next.fieldInventory?.keys,[saved.tier]:after}};
  saved.finder=finder;
  if(node.event==='key'){
    saved.status='collected';
    state.loot=[...(state.loot||[]),{id:saved.id,channel:'key',label:`${saved.tier} Key ×1 · ${actor.name}`,items:{},keys:{[saved.tier]:1},status:'collected'}];
    return {ok:true,run:next,outcome:{kind:'treasure',tier:saved.tier,name:'Key found',finder,keyBefore:before,keyAfter:after,text:`${actor.name} collects a ${saved.tier} Key. It opens one ${saved.tier} Chest and stays available on later missions until used.`}};
  }
  saved.status='opened';saved.keySpent=true;
  const drop={...saved.contents,keySpent:true};
  const updated=offerFieldFind(state,drop);
  next.missions.activeMission[routeFieldKey(next)]=updated;
  return {ok:true,run:next,outcome:{kind:'loot',chestTier:saved.tier,keySpent:true,keyBefore:before,keyAfter:after,herb:!!next.missions.activeMission.herb,finder,inventoryBefore:{...state.inventory},inventoryAfter:{...updated.inventory},drop:updated.loot.at(-1),text:`${actor.name} opens the ${saved.tier} Chest. One ${saved.tier} Key was used. Choose whether to carry the contents.`}};
}
