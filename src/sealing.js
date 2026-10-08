const base={category:'Sealing Arts',type:'Sealing Arts',tab:'Sealing Arts',menu:'Fight',element:null,formula:'support',pose:'ninjutsu',tags:['Sealing','Support'],combatUsable:true,runtimeReady:true,requiredEquipment:[],basePower:0,accuracyBase:100};
export const SEALING_CATALOGUE=[
 {...base,id:'storage-seal',sourceId:'FUU-001',label:'Storage Seal',branch:'Storage',rank:'D',tp:1,cost:2,handSigns:1,cooldown:0,targetType:'self',effect:'sealing-storage',combatUsable:false,storageFraction:.2,description:'Mission Supplies: separate sealed storage equal to20% normal capacity. Pay2 Chakra at departure if used. Real packed stock; saved contents; no ordinary slots used.'},
 {...base,id:'expanded-storage-seal',sourceId:'FUU-010',label:'Expanded Storage Seal',branch:'Storage',rank:'C',tp:2,cost:5,handSigns:0,cooldown:0,targetType:'self',effect:'sealing-storage',combatUsable:false,storageFraction:.4,requires:'storage-seal',description:'Replaces Storage Seal allowance with40% normal capacity; does not add both. Pay5 Chakra at departure if used. Real packed stock; saved contents.'},
 {...base,id:'minor-barrier-seal',sourceId:'FUU-002',label:'Minor Barrier Seal',branch:'Barrier',rank:'D',tp:1,cost:5,handSigns:2,cooldown:2,targetType:'ally',effect:'sealing-barrier',barrierValue:18,barrierTurns:1,description:'Self or one ally:18 non-additive Barrier until broken or the recipient completes their next turn.'},
 {...base,id:'barrier-seal',sourceId:'FUU-011',label:'Barrier Seal',branch:'Barrier',rank:'C',tp:2,cost:9,handSigns:3,cooldown:2,targetType:'ally',effect:'sealing-barrier',barrierValue:32,barrierTurns:2,requires:'minor-barrier-seal',description:'Self or one ally:32 non-additive Barrier until broken or2 recipient own turns. Each barrier contribution retains its own expiry.'}
];
export const SEALING_ACTIONS=Object.fromEntries(SEALING_CATALOGUE.map(a=>[a.label,a]));
export function storageProfile(actor,normalCapacity){
 const known=actor?.jonin?.knownTechniques||actor?.knownTechniques||actor?.sourceStudent?.visible?.techniques||actor?.techniques||[];
 const technique=SEALING_CATALOGUE.filter(a=>a.storageFraction&&known.includes(a.label)).sort((a,b)=>b.storageFraction-a.storageFraction)[0];
 return {sealedCapacity:technique?Math.floor(normalCapacity*technique.storageFraction):0,sealingCost:technique?.cost||0,sealingLabel:technique?.label||null,storageFraction:technique?.storageFraction||0};
}
