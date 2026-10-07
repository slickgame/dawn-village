import {effectiveValue} from './medicalMath.js';
import {illusionStat} from './illusionStats.js';
const live=(a,id)=>a?.conditions?.[id]?.remaining>0;
const turn=a=>Number(a?.conditionTurn||0);
export const consciousSensor=a=>!!a&&a.hp>0&&!a.incapacitated&&!['sleep','freeze','stun'].some(k=>live(a,k));
export const sensoryRange=(a,t)=>!!a&&!!t&&a.side!==t.side&&t.hp>0&&t.kind!=='puppet'&&t.chakraSignature!==false&&t.outsideSensoryRange!==true&&!t.sensoryBlockedFrom?.includes(a.side)&&['Nearby',undefined,null].includes(t.sensoryDistance);
export const sensorScore=a=>.6*effectiveValue(illusionStat(a,'Perception'))+.4*effectiveValue(a.sensoryProficiency||0);
export const hasBasicSense=a=>a?.jonin?.knownTechniques?.includes('Basic Chakra Sense')||a?.knownTechniques?.includes('Basic Chakra Sense');
export const concealed=a=>a?.hidden===true||live(a,'hidden')||a?.chakraSuppressed===true||live(a,'chakra-suppression')||Number(a?.concealmentVeil?.until||0)>turn(a);
export const detectedFor=(a,t)=>!!(t?.detectedBy?.includes(a?.side)||t?.revealed===true||live(t,'revealed')||!concealed(t)&&Number(t?.sensoryIntel?.[a?.side]?.ordinaryUntil||0)>turn(t)||Number(t?.sensoryIntel?.[a?.side]?.detectedUntil||0)>turn(t)||Number(t?.sensoryIntel?.[a?.side]?.revealedUntil||0)>turn(t));
export const revealedFor=(a,t)=>t?.revealed===true||live(t,'revealed')||Number(t?.sensoryIntel?.[a?.side]?.revealedUntil||0)>turn(t);
export const sensoryVisibleTo=(a,t)=>!!a&&!!t&&t.targetable!==false&&(!(t.hidden===true||live(t,'hidden'))||detectedFor(a,t));
export const sensoryTargetValid=(a,t)=>consciousSensor(a)&&sensoryRange(a,t)&&t.targetable!==false&&detectedFor(a,t);
export function detectionChance(a,t,bonus=0){
 const concealment=Number(t.concealmentScore??(.6*effectiveValue(t.stats?.Control)+.4*effectiveValue(t.sensoryProficiency||0)))+Math.max(Number(t.concealmentBonus||0),t.suppressionMaintenance&&t.chakraSuppressed||Number(t.concealmentVeil?.until||0)>turn(t)?20:0);
 return Math.max(5,Math.min(95,50+(sensorScore(a)+bonus+(Number(t.sensoryFocus?.[a.id]?.until||0)>turn(t)?15:0)-concealment)));
}
function intel(target,side,turns,reveal=false){
 const old=target.sensoryIntel?.[side]||{},until=turn(target)+turns;
 target.sensoryIntel={...target.sensoryIntel,[side]:{...old,detectedUntil:Math.max(Number(old.detectedUntil||0),until),...(reveal?{revealedUntil:Math.max(Number(old.revealedUntil||0),until)}:{})}};
}
export function sensoryBandRead(state,side,target){return detectedFor({side},target)&&(state?.combatants||[]).some(a=>a.side===side&&consciousSensor(a)&&hasBasicSense(a)&&sensoryRange(a,target))?(target.formationBand||'Front'):null;}
const eventKey=t=>JSON.stringify([t.hidden===true,t.conditions?.hidden?.revision||0,live(t,'hidden'),t.chakraSuppressed===true,t.conditions?.['chakra-suppression']?.revision||0,live(t,'chakra-suppression'),t.concealmentRevision||0,Number(t.concealmentVeil?.until||0)>turn(t)]);
// Only call on committed gameplay transitions. Preview/target hover must not roll.
export function resolveSensoryEvents(input,roll=Math.random){
 if(input?.winner||!input?.combatants?.some(a=>hasBasicSense(a)))return input;
 const state={...input,combatants:input.combatants.map(a=>({...a})),sensoryEvents:{...input.sensoryEvents}};
 for(const side of new Set(state.combatants.filter(a=>hasBasicSense(a)).map(a=>a.side))){
  for(const target of state.combatants.filter(t=>t.side!==side)){
   const key=`${side}:${target.id}`,sensors=state.combatants.filter(a=>a.side===side&&hasBasicSense(a)&&consciousSensor(a)&&sensoryRange(a,target));
   if(!sensors.length){delete state.sensoryEvents[key];continue;}
   if(!concealed(target)){target.sensoryIntel={...target.sensoryIntel,[side]:{...target.sensoryIntel?.[side],ordinaryUntil:turn(target)+1}};state.sensoryEvents[key]=eventKey(target);continue;}
   const event=eventKey(target);if(state.sensoryEvents[key]===event)continue;
   state.sensoryEvents[key]=event;
   const best=sensors.map(a=>({a,bonus:Number(target.sensoryFocus?.[a.id]?.until||0)>turn(target)?15:0})).sort((a,b)=>sensorScore(b.a)+b.bonus-sensorScore(a.a)-a.bonus)[0];
   if(roll()*100<detectionChance(best.a,target))intel(target,side,1);
  }
 }
 return state;
}
const base={category:'Sensory Arts',type:'Sensory Arts',tab:'Sensory Arts',menu:'Fight',branch:'Detection & Tracking',element:null,formula:'support',pose:'ninjutsu',tags:['Sensory','Support'],combatUsable:true,runtimeReady:true,requiredEquipment:[],basePower:0,accuracyBase:100};
export const SENSORY_CATALOGUE=[
 {...base,id:'basic-chakra-sense',sourceId:'PLN-SEN-001',label:'Basic Chakra Sense',rank:'D',tp:0,cost:0,handSigns:0,cooldown:0,targetType:'self',effect:'sensory-passive',combatUsable:false,description:'Passive Nearby chakra sense while conscious. Unsuppressed signatures automatic; one shared concealment contest per event. Detected shares target access and current band, not secret stats.'},
 {...base,id:'chakra-pulse',sourceId:'PLN-SEN-010',label:'Chakra Pulse',rank:'D',tp:1,cost:7,handSigns:3,cooldown:2,targetType:'self',effect:'sensory-pulse',description:'Scan Nearby enemies. Unsuppressed signatures automatic; +20 detection points against concealment. Detected for2 target turns, squad shared. Does not Reveal.'},
 {...base,id:'signature-focus',sourceId:'PLN-SEN-014',label:'Signature Focus',rank:'D',tp:1,cost:4,handSigns:1,cooldown:2,targetType:'enemy',effect:'sensory-focus',description:'Memorize one Detected enemy for2 target turns. +15 detection points on future concealment events; live band information while Detected and within range. No automatic Reveal.'},
 {...base,id:'signature-pursuit',sourceId:'PLN-SEN-023',label:'Signature Pursuit',rank:'C',tp:2,cost:8,handSigns:3,cooldown:3,targetType:'enemy',effect:'sensory-pursuit',requires:'signature-focus',prerequisiteText:'Signature Focus; target Detected',description:'One tracking contest with +25 detection points against a Detected enemy. Success Reveals to your squad for2 target turns; failure preserves existing detection. Does not expose secret statistics or clone identity.'}
];
SENSORY_CATALOGUE.push(
 {...base,id:'target-callout',sourceId:'PLN-SEN-011',label:'Target Callout',rank:'D',tp:1,cost:0,handSigns:0,cooldown:1,targetType:'enemy',effect:'relay-callout',branch:'Tactical Relay',requiresAny:['basic-chakra-sense','analyze'],description:'Next allied attack against this visible or Detected enemy gains +10 Accuracy. Consumed on hit or miss; expires after2 target turns. Refreshes, never stacks.'},
 {...base,id:'threat-read',sourceId:'PLN-SEN-012',label:'Threat Read',rank:'D',tp:1,cost:0,handSigns:0,cooldown:1,targetType:'enemy',effect:'relay-threat',branch:'Tactical Relay',description:'Enemy next direct attack suffers -10 Accuracy, hit or miss; expires after2 target turns. Strongest penalty applies with Threat Relay.'},
 {...base,id:'threat-relay',sourceId:'PLN-SEN-021',label:'Threat Relay',rank:'C',tp:2,cost:6,handSigns:2,cooldown:2,targetType:'enemy',effect:'relay-threat',branch:'Tactical Relay',requires:'threat-read',description:'Enemy next two direct attacks against your squad suffer -10 Accuracy, hit or miss; expires after2 target turns. Refreshes two uses; does not stack with Threat Read.'}
);
SENSORY_CATALOGUE.push(
 {...base,id:'analyze',sourceId:'PLN-SEN-002',label:'Analyze',rank:'D',tp:0,cost:0,handSigns:0,cooldown:2,targetType:'enemy',effect:'tactical-analyze',combatUsable:false,description:'Tactics: reveal current HP%, chakra band, visible conditions and attack hit chances; record Bingo Book profile. Next squad damaging attack +10pp Critical Chance; expires after2 target turns.'},
 {...base,id:'route-callout',sourceId:'PLN-SEN-015',label:'Route Callout',rank:'D',tp:1,cost:0,handSigns:0,cooldown:1,targetType:'ally',effect:'route-callout',branch:'Tactical Relay',requiresAny:['analyze','basic-chakra-sense'],description:'Next voluntary Formation Shift: first band costs0 ordinary recovery, second costs10. Does not bypass Bind or move the ally. Expires at ally next completed main turn.'},
 {...base,id:'opening-call',sourceId:'PLN-SEN-020',label:'Opening Call',rank:'C',tp:2,cost:0,handSigns:0,cooldown:2,targetType:'enemy',effect:'opening-call',branch:'Tactical Relay',requires:'analyze',description:'Next allied damaging attack +15% damage and +15pp Critical Chance. No Accuracy bonus. Consumed on hit/miss; expires after2 target turns. Refresh only.'}
);
SENSORY_CATALOGUE.push(
 {...base,id:'chakra-suppression',sourceId:'PLN-SEN-013',label:'Chakra Suppression',rank:'D',tp:1,cost:4,handSigns:2,cooldown:0,targetType:'self',effect:'stealth-suppression',branch:'Hunter & Stealth',description:'Maintain +20 anti-sensory Concealment:4 Chakra initially,2 each subsequent own turn. No visual invisibility. Damaging/high-output non-Sensory actions end it; voluntary ending is free.'},
 {...base,id:'blindspot-entry',sourceId:'PLN-SEN-022',label:'Blindspot Entry',rank:'C',tp:2,cost:8,handSigns:2,cooldown:2,targetType:'self',effect:'stealth-entry',branch:'Hunter & Stealth',requires:'chakra-suppression',description:'Optionally shift one legal band without ordinary recovery, then enter Hidden. Unobserved:automatic; observed:+15 entry contest. Revealed blocks Hidden. Ambush Opening:next attack +10 Accuracy/+10% damage.'},
 {...base,id:'concealment-veil',sourceId:'PLN-SEN-024',label:'Concealment Veil',rank:'C',tp:2,cost:10,handSigns:5,cooldown:3,targetType:'ally',effect:'stealth-veil',branch:'Hunter & Stealth',requires:'chakra-suppression',description:'Self and one other ally:+20 anti-sensory Concealment for2 own turns. Each enters Hidden automatically if unobserved, otherwise a separate +10 entry contest. Revealed blocks Hidden; attacking ends Hidden but not the Veil bonus.'}
);
SENSORY_CATALOGUE.push(
 {...base,id:'combat-relay',sourceId:'PLN-SEN-030',label:'Combat Relay',rank:'B',tp:3,cost:12,handSigns:5,cooldown:3,targetType:'enemy',effect:'advanced-relay',branch:'Tactical Relay',requires:'target-callout',description:'For2 target turns all squad damaging attacks against this visible/Detected enemy gain +10 Accuracy and +10pp Critical Chance. Strongest bonuses only; no direct damage bonus. Hidden without Detection suspends benefits.'},
 {...base,id:'cast-read',sourceId:'PLN-SEN-031',label:'Cast Read',rank:'B',tp:3,cost:8,handSigns:2,cooldown:2,targetType:'enemy',effect:'advanced-relay',branch:'Tactical Relay',requires:'analyze',description:'For2 target turns read interruptible casts:rank, type, nature and completion timing; exact name only if known. Squad Interrupt attempts +20pp. Hidden without Detection suspends benefits; instant/uninterruptible techniques gain none.'},
 {...base,id:'predicted-counter',sourceId:'PLN-SEN-032',label:'Predicted Counter',rank:'B',tp:3,cost:8,handSigns:0,cooldown:3,targetType:'ally',effect:'predicted-counter',branch:'Tactical Relay',requires:'threat-read',description:'Self or ally:+15 Evasion against next eligible direct attack, hit or miss. If all incoming hits miss, immediately counter with a valid in-range basic attack at75% normal damage. No recursive reactions. Expires after2 own turns.'}
);
SENSORY_CATALOGUE.push(
 {...base,id:'tactical-advance',sourceId:'PLN-SEN-033',label:'Tactical Advance',rank:'B',tp:3,cost:14,handSigns:5,cooldown:3,targetType:'self',effect:'tactical-advance',branch:'Tactical Relay',requires:'combat-relay',description:'All conscious allies:immediate +10% Turn Gauge and +10 Evasion against their next direct attack, hit or miss. Evasion expires at next completed main turn; strongest Evasion Up only. Does not change Agility.'},
 {...base,id:'hunters-lock',sourceId:'PLN-SEN-034',label:"Hunter's Lock",rank:'B',tp:3,cost:12,handSigns:5,cooldown:3,targetType:'enemy',effect:'sensory-hunter-lock',requires:'signature-pursuit',description:'Detected target:+35 tracking contest; already Revealed:automatic. Revealed for3 target turns; next2 landed allied damaging attacks +10% damage, strongest with Opening Call. Misses preserve uses. Refreshes duration/two uses.'}
);
export const SENSORY_ACTIONS=Object.fromEntries(SENSORY_CATALOGUE.map(a=>[a.label,a]));
export function applySensoryAction(state,owner,action,target,logs,roll=Math.random){
 if(action.effect==='sensory-focus'){target.sensoryFocus={...target.sensoryFocus,[owner.id]:{until:Math.max(turn(target)+2,Number(target.sensoryFocus?.[owner.id]?.until||0))}};logs.push(`${owner.name} focuses on ${target.name}'s signature for two target turns.`);return;}
 for(const t of action.effect==='sensory-pulse'?state.combatants.filter(t=>sensoryRange(owner,t)):[target]){
  const success=action.effect==='sensory-pulse'&&!concealed(t)||roll()*100<detectionChance(owner,t,action.effect==='sensory-pursuit'?25:20);
  if(success){intel(t,owner.side,2,action.effect==='sensory-pursuit');logs.push(`${t.name}: ${action.effect==='sensory-pursuit'?'Revealed':'Detected'} for two target turns; squad information shared.`);}else logs.push('The sensory contest yields no additional information.');
 }
}
