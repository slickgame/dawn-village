// Keep the locked-cache field notes and the opened-cache tray on the same art.
const supplyArt = {
  'first-aid-kit': '/images/field-first-aid/bandage.webp',
  'chakra-ration': '/images/mission-preparation/supply-items/chakra-ration.webp',
  'stabilizing-salve': '/images/mission-preparation/supply-items/stabilizing-salve.webp',
  'smoke-bomb': '/images/mission-preparation/supply-items/smoke-bomb.webp',
  'explosive-tag': '/images/mission-preparation/supply-items/explosive-tag.webp',
  'field-medicine': '/images/wayside-cache/field-medicine.webp',
  'concentrated-ration': '/images/wayside-cache/concentrated-ration.webp',
};

export function chestItemArt(id, equipmentArt) {
  return equipmentArt || (Object.hasOwn(supplyArt,id) ? supplyArt[id] : null);
}
