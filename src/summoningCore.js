const SIZE_TEMPO = Object.freeze({ Small: 0.85, Medium: 0.70, Large: 0.55, Giant: 0.40 });
const THREAT_VALUE = Object.freeze({ Low: 0, Moderate: 1, High: 2, Crisis: 3 });
const RANK_VALUE = Object.freeze({ D: 0, C: 1, B: 2, A: 3, S: 4 });

export const SUMMON_HOLD_ACTION = Object.freeze({
  id: 'summon-hold', label: 'Hold Position', category: 'Tactics', type: 'Tactics', cost: 0,
  targetType: 'self', formula: 'support', pose: 'idle', effect: 'guard',
  tags: ['Tactics', 'Defense', 'Summon'],
  description: 'Hold position and brace without restoring Chakra. Temporary actor-plumbing action until the approved named summon move lists are implemented.'
});


export const D_RANK_SUMMON_ACTIONS = Object.freeze({
  'SUM-001': Object.freeze([
    Object.freeze({id:'mito-spring-assist-front',label:'Spring Assist · Forward',category:'Tactics',type:'Tactics',cost:0,cooldown:0,targetType:'ally',formula:'support',pose:'idle',effect:'formation-shift-ally',shiftDirection:'Front',tags:['Tactics','Formation','Summon'],description:'Help one willing ally shift one band toward Front with no Formation Shift recovery.'}),
    Object.freeze({id:'mito-spring-assist-back',label:'Spring Assist · Back',category:'Tactics',type:'Tactics',cost:0,cooldown:0,targetType:'ally',formula:'support',pose:'idle',effect:'formation-shift-ally',shiftDirection:'Back',tags:['Tactics','Formation','Summon'],description:'Help one willing ally shift one band toward Back with no Formation Shift recovery.'}),
    Object.freeze({id:'mito-tongue-snap',label:'Tongue Snap',category:'Taijutsu',type:'Taijutsu',cost:0,cooldown:0,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:4,accuracyBase:82,tags:['Taijutsu','Contact','Summon'],description:'A light tongue strike.'})
  ]),
  'SUM-007': Object.freeze([
    Object.freeze({id:'nagi-venom-bite',label:'Venom Bite',category:'Taijutsu',type:'Taijutsu',cost:0,cooldown:1,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:5,accuracyBase:88,tags:['Taijutsu','Contact','Summon'],debuff:{label:'Poison',baseChance:45,options:{turns:3,tier:1,tickDamage:3}},description:'A quick bite with a 45% base Poison I application.'}),
    Object.freeze({id:'nagi-coil-check',label:'Coil Check',category:'Taijutsu',type:'Taijutsu',cost:2,cooldown:1,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:3,accuracyBase:84,tags:['Taijutsu','Contact','Summon'],timelineDelayPoints:10,timelineDelayBonusIfCondition:{id:'poison',points:5},description:'A light checking strike that delays the target; Poisoned targets are delayed more.'})
  ]),
  'SUM-012': Object.freeze([
    Object.freeze({id:'mitsu-soothing-mucus',label:'Soothing Mucus',category:'Ninjutsu',type:'Ninjutsu',cost:3,cooldown:1,targetType:'ally',formula:'support',pose:'cast',effect:'heal',basePower:8,sameBand:true,tags:['Support','Heal','Summon'],description:'Restore 8 HP to one same-band ally.'}),
    Object.freeze({id:'mitsu-cleansing-film-burn',cooldownKey:'mitsu-cleansing-film',label:'Cleansing Film · Burn',category:'Ninjutsu',type:'Ninjutsu',cost:3,cooldown:2,targetType:'ally',formula:'support',pose:'cast',effect:'cleanse-one',cure:'burn',sameBand:true,tags:['Support','Cleanse','Summon'],description:'Remove one eligible Burn from a same-band ally.'}),
    Object.freeze({id:'mitsu-cleansing-film-poison',cooldownKey:'mitsu-cleansing-film',label:'Cleansing Film · Poison',category:'Ninjutsu',type:'Ninjutsu',cost:3,cooldown:2,targetType:'ally',formula:'support',pose:'cast',effect:'cleanse-one',cure:'poison',sameBand:true,tags:['Support','Cleanse','Summon'],description:'Remove one eligible Poison from a same-band ally.'}),
    Object.freeze({id:'mitsu-mucus-dab',label:'Mucus Dab',category:'Ninjutsu',type:'Ninjutsu',cost:0,cooldown:0,targetType:'enemy',formula:'ninjutsu',pose:'cast',basePower:2,accuracyBase:82,tags:['Ninjutsu','Ranged','Summon'],description:'A negligible ranged mucus projectile.'})
  ]),
  'SUM-017': Object.freeze([
    Object.freeze({id:'kobu-staff-jab',label:'Staff Jab',category:'Weapon Arts',type:'Weapon Arts',cost:0,cooldown:0,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:7,accuracyBase:86,tags:['Weapon Arts','Reach','Staff','Summon'],description:'A reliable staff jab that can attack from Front or Mid.'}),
    Object.freeze({id:'kobu-staff-feint',label:'Staff Feint',category:'Weapon Arts',type:'Weapon Arts',cost:2,cooldown:1,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:4,accuracyBase:88,tags:['Weapon Arts','Reach','Staff','Summon'],debuff:{label:'Coordination Opening',baseChance:100,guaranteed:true,options:{turns:1,expireAtOwnTurnStart:true}},description:'On hit, creates a one-use +10 Accuracy opening for another ally’s next Contact attack before the target acts.'})
  ]),
  'SUM-022': Object.freeze([
    Object.freeze({id:'maro-scent-mark',label:'Scent Mark',category:'Tactics',type:'Tactics',cost:2,cooldown:1,targetType:'enemy',formula:'support',pose:'idle',effect:'mark-prey',accuracyBase:100,tags:['Tracking','Ranged','Summon'],description:'Mark one currently targetable enemy as Prey for two target turns.'}),
    Object.freeze({id:'maro-pursuit-bite',label:'Pursuit Bite',category:'Taijutsu',type:'Taijutsu',cost:0,cooldown:0,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:7,accuracyBase:86,tags:['Taijutsu','Contact','Summon'],accuracyBonusIfCondition:{id:'mark-prey',bonus:10},freeAdvanceIfCondition:'mark-prey',description:'A Contact bite that gains +10 Accuracy against Marked Prey and waives the first required one-band advance recovery.'})
  ])
});

const D_RANK_SUMMON_TRAITS = Object.freeze({
  'SUM-015':Object.freeze({passives:['sanctuary-colony','sanctuary-adhesion','clinging-crawl'],forcedMovementResistance:30}),
  'SUM-014':Object.freeze({passives:['colony-division','colony-adhesion','clinging-crawl'],forcedMovementResistance:25}),
  'SUM-010':Object.freeze({passives:['ironcoil-mass','ground-serpent'],forcedMovementResistance:20}),
  'SUM-001': Object.freeze({passives:['amphibious-leap']}),
  'SUM-007': Object.freeze({passives:['serpentine-pursuit','low-profile']}),
  'SUM-012': Object.freeze({passives:['clinging-crawl'],forcedMovementResistance:15}),
  'SUM-017': Object.freeze({passives:['nimble-climber']}),
  'SUM-025': Object.freeze({passives:['keen-nose'],missionBonuses:{scentTracking:20}}),
  'SUM-024': Object.freeze({passives:['keen-nose','pack-momentum'],missionBonuses:{scentTracking:15}}),
  'SUM-022': Object.freeze({passives:['keen-nose'],missionBonuses:{scentTracking:10}})
});

export const SUMMON_CATALOG = Object.freeze({
  "SUM-001": Object.freeze({"id":"SUM-001","name":"Mito","contract":"Frog","rank":"D","callCost":6,"handSigns":2,"size":"Small","maxHp":40,"maxChakra":10,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":22,"strength":20,"agility":36,"chakra":16,"control":20,"perception":34,"resolve":20},"proficiencies":{"taijutsu":30},"roles":["mobility","rescue","formation"]}),
  "SUM-002": Object.freeze({"id":"SUM-002","name":"Gamae","contract":"Frog","rank":"C","callCost":10,"handSigns":3,"size":"Medium","maxHp":70,"maxChakra":18,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":34,"strength":34,"agility":40,"chakra":22,"control":24,"perception":42,"resolve":28},"proficiencies":{"taijutsu":44},"roles":["formation","rescue","control"]}),
  "SUM-003": Object.freeze({"id":"SUM-003","name":"Numako","contract":"Frog","rank":"B","callCost":16,"handSigns":5,"size":"Medium","maxHp":90,"maxChakra":30,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":42,"strength":34,"agility":40,"chakra":48,"control":54,"perception":40,"resolve":36},"proficiencies":{"ninjutsu":60,"taijutsu":44},"roles":["setup","control","elemental"]}),
  "SUM-004": Object.freeze({"id":"SUM-004","name":"Buntao","contract":"Frog","rank":"A","callCost":24,"handSigns":7,"size":"Large","maxHp":150,"maxChakra":24,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":66,"strength":67,"agility":46,"chakra":42,"control":44,"perception":46,"resolve":53},"proficiencies":{"taijutsu":72},"roles":["transport","disruption","physical"]}),
  "SUM-005": Object.freeze({"id":"SUM-005","name":"Uru","contract":"Frog","rank":"A","callCost":28,"handSigns":8,"size":"Large","maxHp":130,"maxChakra":50,"progressionOnly":true,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":56,"strength":46,"agility":50,"chakra":72,"control":72,"perception":58,"resolve":52},"proficiencies":{"ninjutsu":80},"roles":["control","protection","elemental"]}),
  "SUM-006": Object.freeze({"id":"SUM-006","name":"Daigoro","contract":"Frog","rank":"S","callCost":42,"handSigns":12,"size":"Giant","maxHp":240,"maxChakra":80,"progressionOnly":true,"oncePerMission":true,"spaceRequired":true,"authoredStats":{"vitality":80,"strength":83,"agility":54,"chakra":76,"control":68,"perception":58,"resolve":57},"proficiencies":{"ninjutsu":90,"taijutsu":88},"roles":["crisis","control","transport","damage"]}),
  "SUM-007": Object.freeze({"id":"SUM-007","name":"Nagi","contract":"Snake","rank":"D","callCost":6,"handSigns":2,"size":"Small","maxHp":32,"maxChakra":10,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":18,"strength":28,"agility":36,"chakra":18,"control":18,"perception":30,"resolve":20},"proficiencies":{"taijutsu":34},"roles":["poison","pursuit"]}),
  "SUM-008": Object.freeze({"id":"SUM-008","name":"Seki","contract":"Snake","rank":"C","callCost":10,"handSigns":3,"size":"Medium","maxHp":68,"maxChakra":18,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":30,"strength":40,"agility":42,"chakra":20,"control":20,"perception":40,"resolve":32},"proficiencies":{"taijutsu":44},"roles":["restraint","poison","pursuit"]}),
  "SUM-009": Object.freeze({"id":"SUM-009","name":"Moro","contract":"Snake","rank":"B","callCost":16,"handSigns":5,"size":"Medium","maxHp":88,"maxChakra":26,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":36,"strength":54,"agility":54,"chakra":28,"control":30,"perception":52,"resolve":40},"proficiencies":{"taijutsu":60},"roles":["poison","pursuit","damage"]}),
  "SUM-010": Object.freeze({"id":"SUM-010","name":"Renga","contract":"Snake","rank":"A","callCost":24,"handSigns":7,"size":"Large","maxHp":150,"maxChakra":28,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":64,"strength":67,"agility":52,"chakra":40,"control":42,"perception":55,"resolve":44},"proficiencies":{"taijutsu":72},"roles":["restraint","pursuit","physical"]}),
  "SUM-011": Object.freeze({"id":"SUM-011","name":"Sairen","contract":"Snake","rank":"A","callCost":30,"handSigns":8,"size":"Large","maxHp":135,"maxChakra":52,"progressionOnly":true,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":52,"strength":62,"agility":70,"chakra":44,"control":48,"perception":72,"resolve":58},"proficiencies":{"taijutsu":80},"roles":["concealment","isolation","pursuit"]}),
  "SUM-012": Object.freeze({"id":"SUM-012","name":"Mitsu","contract":"Slug","rank":"D","callCost":6,"handSigns":2,"size":"Small","maxHp":42,"maxChakra":14,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":30,"strength":12,"agility":14,"chakra":28,"control":36,"perception":22,"resolve":26},"proficiencies":{"ninjutsu":24},"roles":["heal","cleanse","support"]}),
  "SUM-013": Object.freeze({"id":"SUM-013","name":"Yura","contract":"Slug","rank":"C","callCost":10,"handSigns":3,"size":"Medium","maxHp":78,"maxChakra":24,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":40,"strength":18,"agility":20,"chakra":38,"control":44,"perception":28,"resolve":36},"proficiencies":{"ninjutsu":32},"roles":["sustain","protection","cleanse"]}),
  "SUM-014": Object.freeze({"id":"SUM-014","name":"Nuri","contract":"Slug","rank":"B","callCost":16,"handSigns":5,"size":"Medium","maxHp":102,"maxChakra":38,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":52,"strength":26,"agility":28,"chakra":54,"control":58,"perception":34,"resolve":42},"proficiencies":{"ninjutsu":44},"roles":["sustain","protection","cleanse"]}),
  "SUM-015": Object.freeze({"id":"SUM-015","name":"Kanna","contract":"Slug","rank":"A","callCost":24,"handSigns":7,"size":"Large","maxHp":150,"maxChakra":64,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":62,"strength":36,"agility":38,"chakra":66,"control":67,"perception":42,"resolve":53},"proficiencies":{"ninjutsu":52},"roles":["stabilization","protection","cleanse","sustain"]}),
  "SUM-016": Object.freeze({"id":"SUM-016","name":"Miyo","contract":"Slug","rank":"A","callCost":30,"handSigns":8,"size":"Large","maxHp":165,"maxChakra":90,"progressionOnly":true,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":70,"strength":38,"agility":44,"chakra":73,"control":73,"perception":50,"resolve":58},"proficiencies":{"ninjutsu":60},"roles":["sustain","protection","cleanse"]}),
  "SUM-017": Object.freeze({"id":"SUM-017","name":"Kobu","contract":"Monkey","rank":"D","callCost":6,"handSigns":2,"size":"Small","maxHp":46,"maxChakra":10,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":24,"strength":30,"agility":30,"chakra":14,"control":16,"perception":32,"resolve":22},"proficiencies":{"staff":36},"roles":["coordination","reach"]}),
  "SUM-018": Object.freeze({"id":"SUM-018","name":"Roku","contract":"Monkey","rank":"C","callCost":10,"handSigns":3,"size":"Medium","maxHp":76,"maxChakra":16,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":34,"strength":38,"agility":38,"chakra":20,"control":18,"perception":40,"resolve":36},"proficiencies":{"staff":48},"roles":["protection","counter","reach"]}),
  "SUM-019": Object.freeze({"id":"SUM-019","name":"Gaku","contract":"Monkey","rank":"B","callCost":16,"handSigns":5,"size":"Medium","maxHp":108,"maxChakra":24,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":44,"strength":56,"agility":46,"chakra":28,"control":24,"perception":54,"resolve":42},"proficiencies":{"staff":60},"roles":["coordination","damage","reach"]}),
  "SUM-020": Object.freeze({"id":"SUM-020","name":"Tetsu","contract":"Monkey","rank":"A","callCost":24,"handSigns":7,"size":"Large","maxHp":148,"maxChakra":40,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":54,"strength":67,"agility":52,"chakra":38,"control":36,"perception":65,"resolve":52},"proficiencies":{"staff":72},"roles":["coordination","protection","damage"]}),
  "SUM-021": Object.freeze({"id":"SUM-021","name":"Hakuzen","contract":"Monkey","rank":"A","callCost":30,"handSigns":8,"size":"Large","maxHp":160,"maxChakra":56,"progressionOnly":true,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":58,"strength":68,"agility":58,"chakra":44,"control":42,"perception":73,"resolve":63},"proficiencies":{"staff":80},"roles":["coordination","protection","formation"]}),
  "SUM-022": Object.freeze({"id":"SUM-022","name":"Maro","contract":"Dog","rank":"D","callCost":6,"handSigns":2,"size":"Small","maxHp":44,"maxChakra":12,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":24,"strength":24,"agility":34,"chakra":16,"control":16,"perception":36,"resolve":18},"proficiencies":{"taijutsu":32},"roles":["tracking","pursuit"]}),
  "SUM-023": Object.freeze({"id":"SUM-023","name":"Rinbo","contract":"Dog","rank":"C","callCost":10,"handSigns":3,"size":"Medium","maxHp":82,"maxChakra":18,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":42,"strength":30,"agility":36,"chakra":22,"control":20,"perception":38,"resolve":36},"proficiencies":{"taijutsu":42},"roles":["protection","tracking"]}),
  "SUM-024": Object.freeze({"id":"SUM-024","name":"Kageo","contract":"Dog","rank":"B","callCost":16,"handSigns":5,"size":"Medium","maxHp":104,"maxChakra":28,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":42,"strength":44,"agility":56,"chakra":32,"control":28,"perception":56,"resolve":36},"proficiencies":{"taijutsu":56},"roles":["pursuit","tracking","tempo"]}),
  "SUM-025": Object.freeze({"id":"SUM-025","name":"Gento","contract":"Dog","rank":"A","callCost":24,"handSigns":7,"size":"Large","maxHp":150,"maxChakra":44,"progressionOnly":false,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":58,"strength":54,"agility":62,"chakra":42,"control":40,"perception":67,"resolve":41},"proficiencies":{"taijutsu":68},"roles":["pursuit","protection","tracking"]}),
  "SUM-026": Object.freeze({"id":"SUM-026","name":"Sengo","contract":"Dog","rank":"A","callCost":30,"handSigns":8,"size":"Large","maxHp":164,"maxChakra":58,"progressionOnly":true,"oncePerMission":false,"spaceRequired":false,"authoredStats":{"vitality":62,"strength":56,"agility":68,"chakra":46,"control":42,"perception":73,"resolve":59},"proficiencies":{"taijutsu":76},"roles":["tracking","formation","protection"]})
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value ?? min)));
}

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function blankEncounterState(definition) {
  return {
    summonId: definition.id,
    formationBand: 'Mid',
    nextActionAt: null,
    cooldowns: {},
    statuses: {},
    perTurnFlags: {},
    encounterFlags: {},
    hp: definition.maxHp,
    chakra: definition.maxChakra
  };
}

function recordFor(definition) {
  return {
    summonId: definition.id,
    currentHP: definition.maxHp,
    maxHP: definition.maxHp,
    currentChakra: definition.maxChakra,
    maxChakra: definition.maxChakra,
    missionAvailable: true,
    defeatedThisMission: false,
    oncePerMissionUsed: false,
    persistentInjuryState: null,
    mentorUnlockState: null,
    suspendedEncounterState: null
  };
}


function combatStatsFor(definition) {
  const s = definition.authoredStats || {};
  return { Vitality:Number(s.vitality||0), Strength:Number(s.strength||0), Agility:Number(s.agility||0), Chakra:Number(s.chakra||0), Control:Number(s.control||0), Perception:Number(s.perception||0), Resolve:Number(s.resolve||0) };
}
function combatDisciplinesFor(definition) {
  const p=definition.proficiencies||{};
  return { Ninjutsu:Number(p.ninjutsu||0), Taijutsu:Number(p.taijutsu||p.staff||0), Genjutsu:0 };
}
function initialSummonMeterSpeed(actor) {
  const raw=Number(actor.stats?.Agility||0)+Number(actor.stats?.Perception||0)*.35;
  return Math.max(1,raw*Number(actor.summonTempoMult||1));
}
export function summonActorId(id){return `summon-${String(id||'').toLowerCase()}`;}
export function summonActorFromState(id,encounterState=null,{side='ally',ownerId='player-jonin'}={}) {
  const definition=SUMMON_CATALOG[id]; if(!definition)return null;
  const state={...blankEncounterState(definition),...(clone(encounterState)||{})};
  const profValues=Object.values(definition.proficiencies||{}).map(value=>Number(value||0));
  return {
    id:summonActorId(id),summonId:id,ownerId,side,kind:'summon',missionSummon:true,name:definition.name,
    role:`${definition.contract} Summon`,contractFamily:definition.contract,summonRank:definition.rank,summonSize:definition.size,
    summonTempoMult:SIZE_TEMPO[definition.size]||1,stats:combatStatsFor(definition),disciplines:combatDisciplinesFor(definition),
    tool:Math.max(0,...profValues),equipment:[],supplies:{},actions:(D_RANK_SUMMON_ACTIONS[id]||[SUMMON_HOLD_ACTION]).map(action=>({...action})),affinity:null,affinityKnown:false,coreTrait:null,
    summonPassives:[...(D_RANK_SUMMON_TRAITS[id]?.passives||[])],forcedMovementResistance:Number(D_RANK_SUMMON_TRAITS[id]?.forcedMovementResistance||0),missionBonuses:clone(D_RANK_SUMMON_TRAITS[id]?.missionBonuses||{}),
    hp:clamp(state.hp,0,definition.maxHp),maxHp:definition.maxHp,chakra:clamp(state.chakra,0,definition.maxChakra),maxChakra:definition.maxChakra,
    guarding:!!state.guarding,guardSource:state.guardSource||null,weakened:0,weakenedLabel:null,conditions:clone(state.statuses||{}),
    packGuard:clone(state.packGuard||null),externalAdvance:clone(state.externalAdvance||null),externalDelay:clone(state.externalDelay||null),sanctuaryWard:clone(state.sanctuaryWard||null),summonReactions:clone(state.summonReactions||{}),cooldowns:clone(state.cooldowns||{}),conditionTurn:Number(state.conditionTurn||0),summonPerTurnFlags:clone(state.perTurnFlags||{}),
    summonEncounterFlags:clone(state.encounterFlags||{}),formationBand:state.formationBand||'Mid',pose:'idle'
  };
}
function encounterStateFromActor(actor,battle){
  const nextActionAt=battle?.gauge?.readyAt?.[actor.id]??null;
  const timelineDelay=Number.isFinite(nextActionAt)?Math.max(0,Number(nextActionAt)-Number(battle?.gauge?.clock||0)):null;
  return {summonId:actor.summonId,formationBand:actor.formationBand||'Mid',nextActionAt,timelineDelay,
    packGuard:clone(actor.packGuard||null),externalAdvance:clone(actor.externalAdvance||null),externalDelay:clone(actor.externalDelay||null),sanctuaryWard:clone(actor.sanctuaryWard||null),summonReactions:clone(actor.summonReactions||{}),cooldowns:clone(actor.cooldowns||{}),statuses:clone(actor.conditions||{}),perTurnFlags:clone(actor.summonPerTurnFlags||{}),
    encounterFlags:clone(actor.summonEncounterFlags||{}),guarding:!!actor.guarding,guardSource:actor.guardSource||null,
    conditionTurn:Number(actor.conditionTurn||0),hp:Math.max(0,Number(actor.hp||0)),chakra:Math.max(0,Number(actor.chakra||0))};
}
export function syncSummonStateFromBattle(battle){
  let state=normalizeSummonMissionState(battle?.summonState);const id=state.activeSummonId;if(!id)return state;
  const actor=(battle?.combatants||[]).find(candidate=>candidate.kind==='summon'&&candidate.summonId===id);if(!actor)return state;
  state=patchActiveSummonEncounter(state,encounterStateFromActor(actor,battle));return actor.hp<=0?defeatSummon(state,id):state;
}
export function callSummonIntoBattle(battleInput,id,{ownerId='player-jonin',ownerTurnToken=null,spaceEligible=true}={}){
 if(battleInput.combatants?.some(a=>a.kind==='puppet'&&a.ownerId===ownerId&&a.hp>0))return {ok:false,reason:'Recall the puppet before calling a summon.',state:battleInput};
  if(!battleInput?.summonState)return {ok:false,reason:'no-summon-state',state:battleInput};
  const owner=(battleInput.combatants||[]).find(actor=>actor.id===ownerId&&actor.hp>0);if(!owner)return {ok:false,reason:'invalid-owner',state:battleInput};
  const called=callSummon(battleInput.summonState,id,{ownerChakra:owner.chakra,ownerMaxChakra:owner.maxChakra,ownerTurnToken,spaceEligible});
  if(!called.ok)return {...called,state:battleInput};
  const actor=summonActorFromState(id,called.state.activeEncounterState,{ownerId,side:owner.side});
  let combatants=(battleInput.combatants||[]).filter(candidate=>!(candidate.kind==='summon'&&candidate.summonId===id))
    .map(candidate=>candidate.id===ownerId?{...candidate,chakra:called.ownerChakra}:candidate);
  combatants=[...combatants,actor];
  let gauge=battleInput.gauge?{...battleInput.gauge,readyAt:{...(battleInput.gauge.readyAt||{})},turns:{...(battleInput.gauge.turns||{})}}:null;
  if(gauge){const requested=called.state.activeEncounterState?.nextActionAt,remaining=called.state.activeEncounterState?.timelineDelay,clock=Number(gauge.clock||0);
    gauge.readyAt[actor.id]=Number.isFinite(remaining)?clock+Math.max(0,Number(remaining)):Number.isFinite(requested)&&Number(requested)>=clock?Number(requested):clock+100/initialSummonMeterSpeed(actor);gauge.turns[actor.id]=Number(gauge.turns[actor.id]||0);}
  return {ok:true,state:{...battleInput,combatants,order:[...(battleInput.order||[]).filter(actorId=>actorId!==actor.id),actor.id],...(gauge?{gauge}:{}),summonState:called.state},actor,callCost:called.callCost,handSigns:called.handSigns};
}
export function dismissSummonFromBattle(battleInput,{ownerTurnToken=null}={}){
  if(!battleInput?.summonState)return {ok:false,reason:'no-summon-state',state:battleInput};
  const syncedDomain=syncSummonStateFromBattle(battleInput),id=syncedDomain.activeSummonId;
  if(!id)return {ok:false,reason:'no-active-summon',state:{...battleInput,summonState:syncedDomain}};
  const actorId=summonActorId(id),dismissed=dismissSummon(syncedDomain,{ownerTurnToken});if(!dismissed.ok)return {...dismissed,state:battleInput};
  const combatants=(battleInput.combatants||[]).filter(actor=>actor.id!==actorId),oldOrder=battleInput.order||[];const removedIndex=oldOrder.indexOf(actorId);
  let turnIndex=Number(battleInput.turnIndex||0);if(removedIndex>=0&&removedIndex<turnIndex)turnIndex=Math.max(0,turnIndex-1);
  let order=oldOrder.filter(candidate=>candidate!==actorId),gauge=battleInput.gauge?{...battleInput.gauge,readyAt:{...(battleInput.gauge.readyAt||{})},turns:{...(battleInput.gauge.turns||{})}}:null;
  if(gauge){delete gauge.readyAt[actorId];delete gauge.turns[actorId];order=combatants.filter(actor=>actor.hp>0).map(actor=>actor.id).sort((a,b)=>(gauge.readyAt[a]??Infinity)-(gauge.readyAt[b]??Infinity)||a.localeCompare(b));turnIndex=0;}
  return {ok:true,state:{...battleInput,combatants,order,turnIndex,...(gauge?{gauge}:{}),summonState:dismissed.state}};
}

export function summonDefinition(id) {
  return SUMMON_CATALOG[id] || null;
}

export function knownSummonIds(run) {
  const candidates = [
    run?.jonin?.summoning?.knownSummonIds,
    run?.jonin?.knownSummonIds,
    run?.jonin?.summonContract?.knownSummonIds
  ].flatMap(value => Array.isArray(value) ? value : []);
  return [...new Set(candidates)].filter(id => !!SUMMON_CATALOG[id]);
}

export function createSummonMissionState(ids = []) {
  const known = [...new Set(ids)].filter(id => !!SUMMON_CATALOG[id]);
  return {
    version: 1,
    records: Object.fromEntries(known.map(id => [id, recordFor(SUMMON_CATALOG[id])])),
    activeSummonId: null,
    activeEncounterState: null,
    lastDismissedTurnToken: null,
    summonerKoPending: false
  };
}

export function normalizeSummonMissionState(input, ids = []) {
  const source = input || {};
  const all = [...new Set([
    ...ids,
    ...Object.keys(source.records || {})
  ])].filter(id => !!SUMMON_CATALOG[id]);
  const records = {};
  for (const id of all) {
    const def = SUMMON_CATALOG[id];
    const old = source.records?.[id] || {};
    records[id] = {
      ...recordFor(def),
      ...clone(old),
      summonId: id,
      maxHP: def.maxHp,
      maxChakra: def.maxChakra,
      currentHP: clamp(old.currentHP ?? def.maxHp, 0, def.maxHp),
      currentChakra: clamp(old.currentChakra ?? def.maxChakra, 0, def.maxChakra),
      missionAvailable: old.missionAvailable !== false && Number(old.currentHP ?? def.maxHp) > 0,
      suspendedEncounterState: old.suspendedEncounterState ? clone(old.suspendedEncounterState) : null
    };
  }
  const active = source.activeSummonId && records[source.activeSummonId] ? source.activeSummonId : null;
  return {
    version: 1,
    records,
    activeSummonId: active,
    activeEncounterState: active && source.activeEncounterState ? clone(source.activeEncounterState) : null,
    lastDismissedTurnToken: source.lastDismissedTurnToken ?? null,
    summonerKoPending: !!source.summonerKoPending
  };
}

export function beginSummonEncounter(input, ids = []) {
  const state = normalizeSummonMissionState(input, ids);
  const records = Object.fromEntries(Object.entries(state.records).map(([id, record]) => [
    id, { ...record, suspendedEncounterState: null }
  ]));
  return {
    ...state,
    records,
    activeSummonId: null,
    activeEncounterState: null,
    lastDismissedTurnToken: null,
    summonerKoPending: false
  };
}

function storeActiveRecord(state) {
  if (!state?.activeSummonId || !state.activeEncounterState) return state;
  const id = state.activeSummonId;
  const def = SUMMON_CATALOG[id];
  const record = state.records[id];
  if (!def || !record) return state;
  const hp = clamp(state.activeEncounterState.hp ?? record.currentHP, 0, def.maxHp);
  const chakra = clamp(state.activeEncounterState.chakra ?? record.currentChakra, 0, def.maxChakra);
  return {
    ...state,
    records: {
      ...state.records,
      [id]: { ...record, currentHP: hp, currentChakra: chakra }
    }
  };
}

export function endSummonEncounter(input) {
  const stored = storeActiveRecord(normalizeSummonMissionState(input));
  const records = Object.fromEntries(Object.entries(stored.records).map(([id, record]) => [
    id,
    { ...record, suspendedEncounterState: null }
  ]));
  return {
    ...stored,
    records,
    activeSummonId: null,
    activeEncounterState: null,
    lastDismissedTurnToken: null,
    summonerKoPending: false
  };
}

export function callSummon(input, id, {
  ownerChakra = 0,
  ownerMaxChakra = Math.max(1, ownerChakra),
  ownerTurnToken = null,
  spaceEligible = true
} = {}) {
  const state = normalizeSummonMissionState(input);
  const def = SUMMON_CATALOG[id];
  const record = state.records[id];
  if (!def || !record) return { ok: false, reason: 'unknown-summon', state, ownerChakra };
  if (state.activeSummonId) return { ok: false, reason: 'active-summon', state, ownerChakra };
  if (!record.missionAvailable || record.currentHP <= 0) return { ok: false, reason: 'mission-unavailable', state, ownerChakra };
  if (def.oncePerMission && record.oncePerMissionUsed) return { ok: false, reason: 'once-per-mission-used', state, ownerChakra };
  if (def.spaceRequired && !spaceEligible) return { ok: false, reason: 'insufficient-space', state, ownerChakra };
  if (ownerChakra < def.callCost) return { ok: false, reason: 'insufficient-chakra', state, ownerChakra };
  if (ownerTurnToken != null && state.lastDismissedTurnToken === ownerTurnToken) {
    return { ok: false, reason: 'same-turn-recall', state, ownerChakra };
  }

  const restored = record.suspendedEncounterState ? clone(record.suspendedEncounterState) : blankEncounterState(def);
  const activeEncounterState = {
    ...blankEncounterState(def),
    ...restored,
    summonId: id,
    hp: record.currentHP,
    chakra: record.currentChakra
  };
  const nextRecord = {
    ...record,
    suspendedEncounterState: null,
    oncePerMissionUsed: record.oncePerMissionUsed || !!def.oncePerMission
  };
  const next = {
    ...state,
    records: { ...state.records, [id]: nextRecord },
    activeSummonId: id,
    activeEncounterState,
    lastDismissedTurnToken: null,
    summonerKoPending: false
  };
  return {
    ok: true,
    state: next,
    ownerChakra: ownerChakra - def.callCost,
    ownerMaxChakra,
    callCost: def.callCost,
    handSigns: def.handSigns,
    tempoMult: SIZE_TEMPO[def.size]
  };
}

export function patchActiveSummonEncounter(input, patch = {}) {
  let state = normalizeSummonMissionState(input);
  if (!state.activeSummonId || !state.activeEncounterState) return state;
  state = {
    ...state,
    activeEncounterState: { ...state.activeEncounterState, ...clone(patch) }
  };
  return storeActiveRecord(state);
}

export function updateSummonResources(input, id, { hp, chakra } = {}) {
  let state = normalizeSummonMissionState(input);
  const def = SUMMON_CATALOG[id];
  const record = state.records[id];
  if (!def || !record) return state;
  const currentHP = clamp(hp ?? record.currentHP, 0, def.maxHp);
  const currentChakra = clamp(chakra ?? record.currentChakra, 0, def.maxChakra);
  state = {
    ...state,
    records: {
      ...state.records,
      [id]: { ...record, currentHP, currentChakra }
    },
    ...(state.activeSummonId === id && state.activeEncounterState ? {
      activeEncounterState: { ...state.activeEncounterState, hp: currentHP, chakra: currentChakra }
    } : {})
  };
  return currentHP <= 0 ? defeatSummon(state, id) : state;
}

export function dismissSummon(input, { ownerTurnToken = null } = {}) {
  let state = storeActiveRecord(normalizeSummonMissionState(input));
  const id = state.activeSummonId;
  if (!id || !state.activeEncounterState) return { ok: false, reason: 'no-active-summon', state };
  const record = state.records[id];
  const suspended = clone(state.activeEncounterState);
  state = {
    ...state,
    records: {
      ...state.records,
      [id]: {
        ...record,
        currentHP: suspended.hp,
        currentChakra: suspended.chakra,
        suspendedEncounterState: suspended
      }
    },
    activeSummonId: null,
    activeEncounterState: null,
    lastDismissedTurnToken: ownerTurnToken ?? '__dismissed__',
    summonerKoPending: false
  };
  return { ok: true, state };
}

export function defeatSummon(input, id = input?.activeSummonId) {
  const state = normalizeSummonMissionState(input);
  const record = state.records[id];
  if (!record) return state;
  return {
    ...state,
    records: {
      ...state.records,
      [id]: {
        ...record,
        currentHP: 0,
        missionAvailable: false,
        defeatedThisMission: true,
        suspendedEncounterState: null
      }
    },
    ...(state.activeSummonId === id ? {
      activeSummonId: null,
      activeEncounterState: null,
      summonerKoPending: false
    } : {})
  };
}

export function applySummonRecovery(input, id, {
  hp = 0,
  chakra = 0,
  explicit = false
} = {}) {
  const state = normalizeSummonMissionState(input);
  if (!explicit) return state;
  const def = SUMMON_CATALOG[id];
  const record = state.records[id];
  if (!def || !record || !record.missionAvailable) return state;
  return updateSummonResources(state, id, {
    hp: record.currentHP + Number(hp || 0),
    chakra: record.currentChakra + Number(chakra || 0)
  });
}

export function resetSummonsAtMissionEnd(input, { persistentOverrides = {} } = {}) {
  const state = normalizeSummonMissionState(input);
  const records = {};
  for (const [id, record] of Object.entries(state.records)) {
    const def = SUMMON_CATALOG[id];
    const override = persistentOverrides[id];
    records[id] = override ? { ...recordFor(def), ...clone(override), summonId: id } : {
      ...recordFor(def),
      persistentInjuryState: record.persistentInjuryState,
      mentorUnlockState: record.mentorUnlockState
    };
  }
  return {
    version: 1,
    records,
    activeSummonId: null,
    activeEncounterState: null,
    lastDismissedTurnToken: null,
    summonerKoPending: false
  };
}

export function markSummonerKo(input) {
  const state = normalizeSummonMissionState(input);
  return state.activeSummonId ? { ...state, summonerKoPending: true } : state;
}

export function completeSummonerKoFinalAction(input) {
  let state = storeActiveRecord(normalizeSummonMissionState(input));
  if (!state.summonerKoPending || !state.activeSummonId) return state;
  return {
    ...state,
    activeSummonId: null,
    activeEncounterState: null,
    lastDismissedTurnToken: null,
    summonerKoPending: false
  };
}

export function serializeSummonState(state) {
  return clone(normalizeSummonMissionState(state));
}

export function hydrateSummonState(raw, ids = []) {
  return normalizeSummonMissionState(clone(raw), ids);
}

function threatValue(value) {
  if (Number.isFinite(value)) return Number(value);
  return THREAT_VALUE[value] ?? THREAT_VALUE.Moderate;
}

function roleFit(def, roleNeeds = []) {
  if (!roleNeeds.length) return 1;
  return def.roles.filter(role => roleNeeds.includes(role)).length;
}

export function autoSummonDecision({
  state: input,
  knownIds = [],
  allowAutoSummon = false,
  cleanup = false,
  emergency = false,
  encounterValue = 'Moderate',
  ownerChakra = 0,
  ownerMaxChakra = Math.max(1, ownerChakra),
  roleNeeds = [],
  spaceEligible = true
} = {}) {
  const state = normalizeSummonMissionState(input, knownIds);
  if (!allowAutoSummon) return { summonId: null, reason: 'auto-summon-disabled' };
  if (cleanup && !emergency) return { summonId: null, reason: 'cleanup' };
  if (state.activeSummonId) return { summonId: null, reason: 'already-active' };

  const threat = threatValue(encounterValue);
  const candidates = [];
  for (const id of knownIds) {
    const def = SUMMON_CATALOG[id];
    const record = state.records[id];
    if (!def || !record?.missionAvailable || record.currentHP <= 0) continue;
    if (def.oncePerMission && record.oncePerMissionUsed) continue;
    if (def.spaceRequired && !spaceEligible) continue;
    const minimumThreat = def.rank === 'S' ? THREAT_VALUE.Crisis
      : def.progressionOnly ? THREAT_VALUE.High
      : ['B', 'A'].includes(def.rank) ? THREAT_VALUE.Moderate
      : THREAT_VALUE.Low;
    if (!emergency && threat < minimumThreat) continue;
    if (def.rank === 'S' && !emergency && threat < THREAT_VALUE.Crisis) continue;
    if (ownerChakra < def.callCost) continue;
    const after = ownerChakra - def.callCost;
    if (!emergency && after / Math.max(1, ownerMaxChakra) < 0.35) continue;

    const fit = roleFit(def, roleNeeds);
    const hpRatio = record.currentHP / def.maxHp;
    const chakraRatio = record.currentChakra / def.maxChakra;
    const rank = RANK_VALUE[def.rank] || 0;
    const score = fit * 100 + hpRatio * 35 + chakraRatio * 25 + rank * 6 - def.callCost * 0.75;
    candidates.push({ id, def, record, score, fit, after });
  }

  candidates.sort((a, b) => b.score - a.score || a.def.callCost - b.def.callCost || a.id.localeCompare(b.id));
  const pick = candidates[0];
  if (!pick) return { summonId: null, reason: 'no-worthwhile-call' };
  return {
    summonId: pick.id,
    reason: emergency ? 'emergency-role-fit' : 'balanced-role-fit',
    score: pick.score,
    ownerChakraAfterCall: pick.after
  };
}

export function autoDismissReason({
  state: input,
  credibleDefeatRisk = false,
  roleValueExhausted = false,
  alternateRoleGain = false
} = {}) {
  const state = normalizeSummonMissionState(input);
  const id = state.activeSummonId;
  if (!id) return null;
  const def = SUMMON_CATALOG[id];
  const record = state.records[id];
  const hp = state.activeEncounterState?.hp ?? record?.currentHP ?? def?.maxHp ?? 1;
  if (credibleDefeatRisk && hp / Math.max(1, def.maxHp) <= 0.25) return 'preserve-low-hp';
  if (roleValueExhausted) return 'role-value-exhausted';
  if (alternateRoleGain) return 'urgent-role-switch';
  return null;
}


