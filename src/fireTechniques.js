// Canonical area Fire chain. Working signs/Burn choices recorded in v106 notes.
const base={category:'Ninjutsu',type:'Fire Release',tab:'Ninjutsu',menu:'Fight',branch:'Fire',element:'Fire',targetType:'enemy',formula:'ninjutsu',pose:'ninjutsu',tags:['Ninjutsu','Fire Release','Ranged','AoE'],combatUsable:true,runtimeReady:true,requiredEquipment:[],area:true,bandTargets:true,positiveDamageRider:true,debuffSource:'chakra'};
const projectileTags=['Ninjutsu','Fire Release','Ranged'];
export const EMBER_SHOT={
 ...base,id:'ember-shot',sourceId:'NIN-110',sourceName:'Fire Release: Ember Shot',label:'Ember Shot',
 rank:'D',tp:1,cost:6,handSigns:0,cooldown:0,basePower:14,accuracyBase:82,fastRecovery:10,
 tags:projectileTags,area:false,bandTargets:false,maxTargets:1,targetLabel:'One enemy',
 debuff:{label:'Burn',baseChance:25,options:{turns:4}},
 description:'Fire an immediate compact ember at one enemy. Positive HP damage allows a 25% base Burn contest for four target turns. Wet weakens the hit and prevents Burn. Fast recovery advances the turn gauge by 10 points.'
};
export const PHOENIX_EMBER_VOLLEY={
 ...base,id:'phoenix-ember-volley',sourceId:'NIN-102',sourceName:'Fire Release: Phoenix Ember Volley',label:'Phoenix Ember Volley',
 rank:'C',tp:2,cost:10,handSigns:0,cooldown:1,basePower:18,accuracyBase:75,
 minimumDiscipline:35,requiresCreatorNinjutsu:true,requires:'ember-shot',
 phoenixVolley:true,maxTargets:3,targetLabel:'One enemy or up to three in one band',
 prerequisiteText:'Ember Shot · Fire affinity · Primary or Secondary Ninjutsu',
 description:'Launch three embers with independent hit checks and one shared damage budget. Focus all three on one enemy or choose up to three enemies in one band. Against two targets, the first receives two embers and the second receives one.'
};

export function phoenixVolleyForTarget(action,targetId,ids=action.committedTargetIds){
 const targets=ids?.includes(targetId)?ids:[targetId];
 const focused=targets.length===1;
 const hitCount=focused?3:targets.length===2&&targets[0]===targetId?2:1;
 return {...action,area:!focused,bandTargets:!focused,tags:focused?projectileTags:action.tags,hitCount,
  damageScale:Number(action.damageScale??1)*hitCount/3};
}

export const FIRE_CATALOGUE=[
 EMBER_SHOT,PHOENIX_EMBER_VOLLEY,
 {category:'Ninjutsu',type:'Fire Release',tab:'Ninjutsu',menu:'Fight',branch:'Fire',element:'Fire',targetType:'self',formula:'support',pose:'ninjutsu',tags:['Ninjutsu','Fire Release','Trap'],combatUsable:true,runtimeReady:true,requiredEquipment:[],id:'cinder-mine',sourceId:'NIN-113',label:'Cinder Mine',rank:'B',tp:3,cost:14,handSigns:5,cooldown:2,basePower:0,accuracyBase:100,minimumDiscipline:50,requiresAny:['flame-arc','fire-wall'],requiresTrapTraining:true,effect:'cinder-mine',targetLabel:'One enemy band / concealed one-shot trap',duration:'Until triggered,disarmed,replaced or encounter ends',prerequisiteText:'Flame Arc OR Fire Wall;Fire affinity;Ninjutsu50;Ninja Tools trap training',description:'Arm one concealed mine in an enemy band. First entrant triggers base24 scaled Fire exposure;positive HP damage permits45% Burn2. Detonate utility spends a main action on a legal occupant. Inspect/Disarm provide counterplay. One live mine per caster;placement has no immediate damage.'},
 {category:'Ninjutsu',type:'Fire Release',tab:'Ninjutsu',menu:'Fight',branch:'Fire',element:'Fire',targetType:'self',formula:'support',pose:'ninjutsu',tags:['Ninjutsu','Fire Release','Zone'],combatUsable:true,runtimeReady:true,requiredEquipment:[],id:'fire-wall',sourceId:'NIN-112',label:'Fire Wall',rank:'C',tp:2,cost:12,handSigns:3,cooldown:2,basePower:0,accuracyBase:100,minimumDiscipline:35,requires:'ember-shot',effect:'fire-wall',targetLabel:'Enemy Front↔Mid or Mid↔Back boundary',duration:'2 subsequent caster turns',prerequisiteText:'Ember Shot; Fire affinity; Ninjutsu35 (other basic Fire routes pending)',description:'Choose one enemy boundary. Each voluntary or forced crossing takes automatic Fire exposure (working base8, Control/Ninjutsu scaling); positive HP damage has30% Burn for2 turns. Wet reduces exposure and prevents Burn; barriers absorb it. Does not block movement or projectiles. One active wall per caster; environmental and combo adapters remain open.'},
 {...base,id:'flame-arc',sourceId:'NIN-111',label:'Flame Arc',rank:'C',tp:2,cost:10,handSigns:3,cooldown:1,basePower:14,accuracyBase:75,minimumDiscipline:35,requires:'ember-shot',maxTargets:3,frontmostBandOnly:true,targetLabel:'1–3 enemies / frontmost occupied enemy band',duration:'Instant; Burn 2 target turns',prerequisiteText:'Ember Shot; Fire affinity; Ninjutsu 35',debuff:{label:'Burn',baseChance:30,options:{turns:2}},description:'Sweep the opposing frontmost occupied band. Independent Fire hit per selected enemy; positive HP damage makes a separate 30% base Burn contest for two target turns. Wet weakens Fire and prevents this Burn. No automatic hit, lingering zone or replacement targets.'},
 {...base,id:'furnace-wave',sourceId:'NIN-114',label:'Furnace Wave',rank:'B',tp:3,cost:22,handSigns:7,cooldown:3,basePower:30,accuracyBase:68,minimumDiscipline:50,requiresAny:['flame-arc','fire-wall'],maxTargets:4,adjacentBands:true,targetLabel:'1–4 enemies / Front+Mid or Mid+Back',duration:'Instant; Burn 3 target turns',prerequisiteText:'Flame Arc OR Fire Wall; Fire affinity; Ninjutsu 50',debuff:{label:'Burn',baseChance:45,options:{turns:3}},description:'A telegraphed rolling Fire wave across a selected adjacent band pair. Independent hit per selected enemy; positive HP damage makes a separate 45% base Burn contest for three target turns. Wet weakens Fire and blocks Burn. One cost/cooldown; target IDs and band pair commit when signs begin. No automatic heated zone; authored collateral and aftermath remain separate integrations.'}
];
export const FIRE_ACTIONS=Object.fromEntries(FIRE_CATALOGUE.map(t=>[t.label,t]));
