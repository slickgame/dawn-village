import {itemById} from './fieldInventory.js';
// New departures only. Legacy pooled inventories are never split during migration.
export function installSealedInventory(battle,field){
 if(battle.storageAccess||field?.storageAccessVersion!==2)return battle;
 const inventory={...battle.inventory},containers={};
 for(const [owner,items] of Object.entries(field.sealedPacks||{})){
  const contents={};for(const [id,n]of Object.entries(items)){const kept=Math.min(Math.max(0,Number(n)||0),Math.max(0,Number(inventory[id])||0));if(kept){contents[id]=kept;inventory[id]-=kept;}}
  if(Object.keys(contents).length)containers[owner]={items:contents,retrieved:{},quick:!!field.storageProfiles?.[owner]?.quickRetrieval};
 }
 return {...battle,inventory,...(field.carriedPacks?{carriedPacks:structuredClone(field.carriedPacks)}:{}),storageAccess:{version:2,containers,initialReady:{...inventory}}};
}
export const quickRetrievalReady=(state,actor)=>!!state?.storageAccess?.containers?.[actor?.id]?.quick&&actor?.quickRetrievedAt!==Number(actor?.conditionTurn||0);
export function storageRetrievalRows(state,actor){return Object.entries(state?.storageAccess?.containers?.[actor?.id]?.items||{}).filter(([,n])=>n>0).map(([id,quantity])=>({id,label:itemById(id)?.label||id,quantity,quick:quickRetrievalReady(state,actor)}));}
export function retrieveSealedItem(state,actorId,itemId,{quick=false}={}){
 const actor=state?.combatants?.find(a=>a.id===actorId),box=state?.storageAccess?.containers?.[actorId];
 if(!actor||actor.hp<=0||actor.side!=='ally'||actor.casting||state.winner||state.order?.[state.turnIndex]!==actorId||!box||!(box.items[itemId]>0)||!itemById(itemId)||quick&&!quickRetrievalReady(state,actor))return null;
 // Swap an unused readied supply back into its original seal before retrieving another.
 const settled=settleSealedInventory(state),items={...box.items},retrieved={...box.retrieved},inventory={...state.inventory};
 for(const [id,n]of Object.entries(settled.sealedPacks[actorId]||{})){const unused=n-Number(box.items[id]||0);if(unused>0){items[id]=Number(items[id]||0)+unused;retrieved[id]=Math.max(0,Number(retrieved[id]||0)-unused);inventory[id]-=unused;}}
 items[itemId]-=1;retrieved[itemId]=Number(retrieved[itemId]||0)+1;inventory[itemId]=Number(inventory[itemId]||0)+1;
 const containers={...state.storageAccess.containers,[actorId]:{...box,items,retrieved}};
 return {...state,inventory,storageAccess:{...state.storageAccess,containers},combatants:state.combatants.map(a=>a.id===actorId&&quick?{...a,quickRetrievedAt:Number(a.conditionTurn||0)}:a),log:[...(state.log||[]),`${actor.name} ${quick?'quickly retrieves':'retrieves'} one ${itemById(itemId).label}. Item use still costs its normal action.`].slice(-18)};
}
// Field inventory remains a total ownership ledger. Unused retrieved units return
// to their original seal; ready units are consumed before still-sealed stock.
export function settleSealedInventory(state){
 if(!state?.storageAccess)return {inventory:{...state?.inventory},...(state?.carriedPacks?{carriedPacks:structuredClone(state.carriedPacks)}:{})};
 const inventory={...state.inventory},available={};
 for(const [id,n] of Object.entries(state.inventory||{}))available[id]=Math.max(0,n-Number(state.storageAccess.initialReady[id]||0));
 const sealedPacks={};
 for(const [owner,box]of Object.entries(state.storageAccess.containers)){
  const items={...box.items};
  for(const [id,n]of Object.entries(box.retrieved)){const putBack=['flash-bomb','smoke-bomb','caltrop-pouch','wire-charge','anchor-tool','explosive-tag'].includes(id)?n:Math.min(n,available[id]||0);items[id]=Number(items[id]||0)+putBack;available[id]=Number(available[id]||0)-putBack;}
  sealedPacks[owner]=items;
  for(const [id,n]of Object.entries(box.items))inventory[id]=Number(inventory[id]||0)+n;
 }
 return {inventory,sealedPacks,...(state.carriedPacks?{carriedPacks:structuredClone(state.carriedPacks)}:{})};
}
