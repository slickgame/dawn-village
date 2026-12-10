// Working equipment-control bridge: suppress one removable capability, never delete gear.
const handheld=['Sword','Staff','Kunai','Chain & Sickle','War Fan','Chakra Blades','Shuriken','Senbon'];
export const removableWeapon=a=>handheld.find(w=>a?.equipment?.includes(w)&&!a.boundWeapons?.includes(w)&&a.equipmentTraits?.[w]?.removable!==false&&!a.equipmentTraits?.[w]?.bound)||null;
export const disarmedWeapon=a=>a?.conditions?.disarmed?.remaining>0?a.conditions.disarmed.weapon:null;
export function disarmBlocks(a,m){const w=disarmedWeapon(a);return !!(w&&!m?.unarmed&&!m?.innate&&!m?.boundWeapon&&!a.boundWeapons?.includes(w)&&!a.equipmentTraits?.[w]?.bound&&((m?.requiredEquipment||[]).includes(w)||m?.weaponSkill===w||m?.formula==='weapon'&&!m.weaponSkill&&!m.requiredEquipment?.length&&removableWeapon(a)===w));}
