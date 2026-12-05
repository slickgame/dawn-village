const celRoot='/images/field-salvage/cel/';
const catCelItems=new Set([
  'first-aid-kit','chakra-ration','smoke-bomb','stabilizing-salve','poison-dose',
  'field-medicine','concentrated-ration','explosive-tag','phoenix-medicine','sage-ration',
]);
const catHandoffArt='/images/missions/lantern-trail/';

const scenes = {
  cat:{
    source:'Containment site', title:'The calico is subdued', next:'Secure transport',
    description:'The calico is breathing. A wildlife handler is ready to stabilize her and secure transport.',
    backdrop:catHandoffArt+'containment-yard-cel.webp',
    alt:'The lantern-lit service lane at night.',
    subject:catHandoffArt+'calico-subdued.webp',
    subjectAlt:'The subdued calico is resting with her eyes open.',
    support:celRoot+'handler-and-carrier.webp',
    supportAlt:'A wildlife handler holds the reinforced carrier door open.',
    look:'containment-cel',
  },
  herb:{
    source:'Silverleaf clearing', title:'The clearing is quiet', next:'Return to the harvest',
    description:'The fight is over. The silverleaf still needs to be gathered and brought back to the clinic.',
    backdrop:'/images/field-salvage/nao-silverleaf-clearing.webp',
    alt:'Nao rests on a rock by the silverleaf stream.',
  },
};

// Keep the revised cutouts on the containment screen. Nao and the shared
// inventory, chest, combat and debrief presentations keep their established art.
export function fieldSalvageItemArt(scene,itemId) {
  return scene?.look==='containment-cel' && catCelItems.has(itemId) ? celRoot+itemId+'.webp' : null;
}

// This is a presentation of a pending victory find, not a new reward.
export function fieldSalvageScene(mission,find) {
  if (mission?.status !== 'deployed' || mission.encounterState?.status !== 'victory' ||
      find?.channel !== 'victory' || find.technique || find.chestTier) return null;
  const encounter=mission.encounterState.spec?.id;
  if (mission.cat?.stage === 'pacify' && encounter === mission.id+':mutant-cat' && find.id === encounter) return scenes.cat;
  if (mission.herb?.stage === 'harvest' && encounter === mission.id+':nao' && find.id === mission.id+':nao-victory') return scenes.herb;
  return null;
}
