// Poison-linked riders live inside their poison instance, never overwrite unrelated debuffs.
export const poisonSuppressed=a=>!!(a?.conditions?.poison?.remaining>0&&a?.conditions?.['toxin-suppression']?.remaining>0&&a.conditions['toxin-suppression'].poisonRevision===a.conditions.poison.revision);
export function toxinRiderPower(a,id){const p=a?.conditions?.poison;return p?.remaining>0&&!poisonSuppressed(a)&&p.rider?.id===id&&p.rider.remaining>0?Number(p.rider.power):0;}
export const TOXIN_CARRIERS=['Kunai','Shuriken','Senbon','Sword','Chain & Sickle','Chakra Blades'];
export const toxinCarriers=a=>a?.kind==='puppet'&&a.hp>0?['Puppet Contact','Puppet Needles']:(a?.equipment||[]).filter(x=>TOXIN_CARRIERS.includes(x)&&(!['Kunai','Shuriken','Senbon'].includes(x)||Number(a.supplies?.[x]||0)>0));
export const chosenToxinCarrier=a=>toxinCarriers(a).includes(a?.toxinCarrier)?a.toxinCarrier:toxinCarriers(a)[0]||null;
export function coatingAttempt(actor,action){
 if(action?.puppetCommand){const carrier=action.tags?.includes('Ranged')?'Puppet Needles':'Puppet Contact',coating=actor?.puppetState?.modulePayload?.[carrier];if(!coating||coating.remaining<=0||action.basePower<=0||action.area)return null;return coating.carrier===(action.tags?.includes('Ranged')?'Puppet Needles':'Puppet Contact')?coating:null;}
 const coating=actor?.toxinCoating;if(!coating||coating.remaining<=0||action?.basePower<=0||action?.formula!=='weapon')return null;
 return (action.requiredEquipment||[]).includes(coating.carrier)&&toxinCarriers(actor).includes(coating.carrier)?coating:null;
}
export function toxinMaterialCost(action){return action.material?Math.max(1,Number(action.materialCount||1)):0;}

