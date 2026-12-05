const scenes = {
  cat:{
    source:'Containment site', title:'The calico is subdued', next:'Secure transport',
    description:'The calico is breathing. A wildlife handler is ready to stabilize her and secure transport.',
    backdrop:'/images/field-salvage/cat-containment-site.webp',
    alt:'The wildlife handler kneels by the resting calico beside an open carrier.',
  },
  herb:{
    source:'Silverleaf clearing', title:'The clearing is quiet', next:'Return to the harvest',
    description:'The fight is over. The silverleaf still needs to be gathered and brought back to the clinic.',
    backdrop:'/images/field-salvage/nao-silverleaf-clearing.webp',
    alt:'Nao rests on a rock by the silverleaf stream.',
  },
};

// This is a presentation of a pending victory find, not a new reward.
export function fieldSalvageScene(mission,find) {
  if (mission?.status !== 'deployed' || mission.encounterState?.status !== 'victory' ||
      find?.channel !== 'victory' || find.technique || find.chestTier) return null;
  const encounter=mission.encounterState.spec?.id;
  if (mission.cat?.stage === 'pacify' && encounter === mission.id+':mutant-cat' && find.id === encounter) return scenes.cat;
  if (mission.herb?.stage === 'harvest' && encounter === mission.id+':nao' && find.id === mission.id+':nao-victory') return scenes.herb;
  return null;
}
