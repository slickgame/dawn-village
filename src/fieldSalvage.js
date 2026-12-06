const celRoot='/images/field-salvage/cel/';
const catCelItems=new Set([
  'first-aid-kit','chakra-ration','smoke-bomb','stabilizing-salve','poison-dose',
  'field-medicine','concentrated-ration','explosive-tag','phoenix-medicine','sage-ration',
]);
const catHandoffArt='/images/missions/lantern-trail/';

// A new encounter supplies its outcome match, scene art, and copy.
// All entries use the same Field Salvage layout and pack/leave flow.
const scenes = [
  {
    route:'cat', stage:'pacify', encounter:'mutant-cat', receipt:'mutant-cat',
    source:'Containment site', title:'The calico is subdued', next:'Secure transport',
    description:'The calico is breathing steadily beside the open carrier. Secure transport when the squad is ready.',
    backdrop:catHandoffArt+'containment-yard-cel.webp',
    alt:'The lantern-lit service lane at night.',
    subject:celRoot+'calico-resting.webp',
    subjectAlt:'The calico rests with her eyes closed and chin on her front paws.',
    support:celRoot+'reinforced-carrier-open.webp',
    supportAlt:'A reinforced carrier with an open barred door.',
    lootArtwork:'containment-cutouts',
  },
  {
    route:'herb', stage:'harvest', encounter:'nao', receipt:'nao-victory',
    source:'Silverleaf clearing', title:'The clearing is quiet', next:'Return to the harvest',
    description:'The fight is over. The silverleaf still needs to be gathered and brought back to the clinic.',
    backdrop:'/images/field-salvage/nao-silverleaf-clearing.webp',
    alt:'Nao rests on a rock by the silverleaf stream.',
    framing:'art-left',
  },
];

// Keep the revised cutouts on the containment screen. Nao and the shared
// inventory, chest, combat and debrief presentations keep their established art.
export function fieldSalvageItemArt(scene,itemId) {
  if (scene?.lootArtwork!=='containment-cutouts' || !catCelItems.has(itemId)) return null;
  return celRoot+(itemId==='first-aid-kit'?'first-aid-kit-ledger':itemId)+'.webp';
}

// This is a presentation of a pending victory find, not a new reward.
export function fieldSalvageScene(mission,find) {
  if (mission?.status !== 'deployed' || mission.encounterState?.status !== 'victory' ||
      find?.channel !== 'victory' || find.technique || find.chestTier) return null;
  const encounter=mission.encounterState.spec?.id;
  return scenes.find(scene=>mission[scene.route]?.stage===scene.stage &&
    encounter===mission.id+':'+scene.encounter && find.id===mission.id+':'+scene.receipt) || null;
}
