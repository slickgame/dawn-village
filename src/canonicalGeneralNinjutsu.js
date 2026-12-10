const base={category:'Ninjutsu',type:'Ninjutsu',branch:'General Ninjutsu',tab:'Ninjutsu',menu:'Fight',handSigns:0,
  element:null,pose:'ninjutsu',requiredEquipment:[],combatUsable:true,runtimeReady:true,accuracyBase:100};
const support={...base,formula:'support',targetType:'self',basePower:0};

export const CANONICAL_GENERAL_NINJUTSU=[
  {...support,id:'chakra-signature-suppression',sourceId:'NIN-010',sourceName:'Chakra Suppression',
    label:'Chakra Suppression: Signature Control',rank:'D',tp:1,cost:4,cooldown:0,effect:'stealth-suppression',
    signatureSuppression:true,sensoryNinjutsuAccess:true,tags:['Ninjutsu','Support','Stealth'],
    description:'Dampen your Chakra signature for 2 Chakra each subsequent turn. Control and Resolve set its strength. High-output Ninjutsu briefly halves the bonus; the effect can be ended freely.'},
  {...support,id:'chakra-pulse-scan',sourceId:'NIN-011',sourceName:'Chakra Pulse',label:'Chakra Pulse: Scan',
    rank:'D',tp:1,cost:7,cooldown:1,effect:'sensory-pulse',canonicalChakraPulse:true,sensoryPerceptionAccess:85,
    tags:['Ninjutsu','Sensory','Support'],
    description:'Sweep for nearby signatures. Strong Perception, Chakra and Control extend the sweep and improve information. Confirmed contacts become Detected for two turns; weak signals stay anonymous. Briefly exposes your signature to hostile sensors.'},
  {...base,id:'chakra-burst-shockwave',sourceId:'NIN-017',sourceName:'Chakra Burst',label:'Chakra Burst: Shockwave',
    rank:'C',tp:2,cost:12,cooldown:2,formula:'ninjutsu',targetType:'enemy',basePower:18,area:true,bandTargets:true,
    chakraShockwave:true,fastRecovery:10,highOutput:true,requiresCreatorNinjutsu:true,minimumCreatorChakra:75,
    tags:['Ninjutsu','Chakra','Area'],
    description:'An automatic short-range Chakra shockwave hits nearby visible or Detected enemies. A survivor that takes HP damage may be pushed back one band or briefly delayed if it cannot move. Normal Guard and boundary hazards apply.'},
  {...support,id:'concealment-veil-squad',sourceId:'NIN-019',sourceName:'Concealment Veil',
    label:'Concealment Veil: Squad',rank:'C',tp:2,cost:8,cooldown:2,effect:'stealth-veil',groupConcealment:true,
    sensoryNinjutsuAccess:true,requiresAny:['chakra-signature-suppression','chakra-suppression'],
    tags:['Ninjutsu','Support','Stealth'],
    description:'Cover yourself or up to three same-band allies including you. Larger groups weaken the concealment and each ally contests observation individually. Attacks, high-output Ninjutsu, separation and being Revealed can break each member’s coverage.'},
];

export function shockwaveReach(actor,target){
 const bands=['Front','Mid','Back'];
 const depth=member=>Math.max(0,bands.indexOf(member?.formationBand));
 return depth(actor)+depth(target)<=1;
}
