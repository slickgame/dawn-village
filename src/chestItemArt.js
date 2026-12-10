// Keep locked-chest notes and the opened-chest tray on the same art.
const supplyArt = {
  'first-aid-kit': '/images/field-first-aid/bandage.webp',
  'chakra-ration': '/images/mission-preparation/supply-items/chakra-ration.webp',
  'stabilizing-salve': '/images/mission-preparation/supply-items/stabilizing-salve.webp',
  'smoke-bomb': '/images/mission-preparation/supply-items/smoke-bomb.webp',
  'explosive-tag': '/images/mission-preparation/supply-items/explosive-tag.webp',
  'field-medicine': '/images/wayside-cache/field-medicine.webp',
  'concentrated-ration': '/images/wayside-cache/concentrated-ration.webp',
};

// Older Armory tiles baked in a solid navy backdrop. Use real alpha cutouts
// on chest surfaces, without replacing the original Armory thumbnails.
const gearCutouts = {
  'gear:field-staff': 'staff.webp',
  'gear:scout-cloak': 'cloak.webp',
  'gear:dawn-cord': 'cord.webp',
  'gear:hand-wraps': 'hands.webp',
  'gear:scout-hood': 'hood.webp',
};

export function chestItemArt(id, equipmentArt) {
  if (Object.hasOwn(gearCutouts,id)) return '/images/wayside-cache/cutouts/' + gearCutouts[id];
  return equipmentArt || (Object.hasOwn(supplyArt,id) ? supplyArt[id] : null);
}
