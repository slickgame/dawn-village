const staff={category:'Weapon Arts',type:'Weapon Arts',formula:'taijutsu',pose:'attack',targetType:'enemy',handSigns:0,tags:['Weapon Arts','Reach','Staff','Summon']};
export const GAKU_ACTIONS=[
 {...staff,id:'gaku-heavy-smash',label:'Heavy Staff Smash',cost:0,cooldown:0,basePower:15,accuracyBase:84,description:'Reach Power15/Accuracy84. Front or Mid against the frontmost occupied enemy band; Back requires ordinary movement. No rider.'},
 {...staff,id:'gaku-linked-assault',label:'Linked Assault',cost:4,cooldown:2,basePower:10,accuracyBase:88,linkedAssault:true,description:'Reach Power10/Accuracy88. On hit, Linked Opening until the target begins its next turn. Another ally’s next Contact/Reach attempt gains10 Accuracy and15% final damage on landing; spent on hit or miss. Costs4 own Chakra,CD2.'},
 {...staff,id:'gaku-warstaff-sweep',label:'Warstaff Sweep',cost:4,cooldown:2,basePower:9,accuracyBase:82,bandTargets:true,frontmostBandOnly:true,maxTargets:2,area:true,description:'Reach: select up to2 enemies in their frontmost occupied band. Independent Power9/Accuracy82 hits,one4-Chakra payment,CD2. No Push,Bind or status rider.'}
];
