import {findPackItems} from './cacheEquipment.js';
import {carriedCount} from './carriedSupplies.js';

export function chestFieldRecordStyle({opened,tier,previewStyle}={}) {
  if(!opened||!['Bronze','Silver','Gold'].includes(tier)||previewStyle==='classic')return 'classic';
  if(tier==='Gold')return previewStyle==='compare'?'compare':previewStyle==='ink'?'ink':'classic';
  return 'ink';
}

// This projection reads settled loot only, never the offered loot as packed.
// Ordinary tier receipts store one carrier, while the Gold preview can split the haul.
export function chestFieldRecordModel(drop={},outcome={}) {
  drop=drop??{};
  const contents=findPackItems(drop);
  const packed=carriedCount(contents);
  const carrier=drop.carrier??outcome.carrier;
  const carriers=drop.carriers?.length?drop.carriers:packed&&carrier?[{...carrier,items:drop.items,equipment:drop.equipment}]:[];
  const left=drop.leftItems||drop.leftEquipment
    ? findPackItems({items:drop.leftItems,equipment:drop.leftEquipment})
    : drop.status==='left'?findPackItems({items:drop.offeredItems,equipment:drop.offeredEquipment}):{};
  const discarded=drop.discarded||outcome.discarded||{};
  const leftCount=carriedCount(left), dropped=carriedCount(discarded);
  const cards=[
    ...carriers.map((entry,index)=>({id:entry.id??'carrier-'+index,kind:'packed',name:entry.name||'Squad pack',actorId:entry.id,items:findPackItems(entry)})),
    ...(packed&&!carriers.length?[{id:'squad-pack',kind:'packed',name:'Squad pack',items:contents}]:[]),
    ...(leftCount?[{id:'left',kind:'left',name:'Left in Chest',items:left}]:[]),
    ...(dropped?[{id:'discarded',kind:'discarded',name:'Left from Packs',items:discarded}]:[]),
  ];
  if(!cards.length)cards.push({id:'empty',kind:'empty',name:'No Loot Packed',items:{}});
  return {cards,packed,leftCount,dropped,discarded,handoffs:drop.handoffs||[]};
}
