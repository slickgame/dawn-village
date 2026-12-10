import {effectiveValue} from './medicalMath.js';
import {illusionStat} from './illusionStats.js';
import {CHARTED_SENSE_RANGE,chartedDistance,chartedPosition,chartedTileLabel,isChartedBattlefield} from './chartedBattlefield.js';
const live=(a,id)=>a?.conditions?.[id]?.remaining>0;
const turn=a=>Number(a?.conditionTurn||0);
export const consciousSensor=a=>!!a&&a.hp>0&&!a.incapacitated&&!['sleep','freeze','stun'].some(k=>live(a,k));
export const sensoryRange=(a,t,battle)=>!!a&&!!t&&a.side!==t.side&&t.hp>0&&t.kind!=='puppet'&&t.chakraSignature!==false&&t.outsideSensoryRange!==true&&!t.sensoryBlockedFrom?.includes(a.side)&&
 (isChartedBattlefield(battle)?chartedDistance(chartedPosition(battle,a.id),chartedPosition(battle,t.id))<=CHARTED_SENSE_RANGE:['Nearby',undefined,null].includes(t.sensoryDistance));
export const sensorScore=a=>.6*effectiveValue(illusionStat(a,'Perception'))+.4*effectiveValue(a.sensoryProficiency||0);
export const hasBasicSense=a=>a?.jonin?.knownTechniques?.includes('Basic Chakra Sense')||a?.knownTechniques?.includes('Basic Chakra Sense');
export const groupConcealmentActive=a=>!!a?.squadConcealment&&Number(a.squadConcealment.until)>turn(a);
export const pulseExposed=a=>Number(a?.pulseExposureUntil||0)>turn(a);
export const concealed=a=>a?.hidden===true||live(a,'hidden')||a?.chakraSuppressed===true||live(a,'chakra-suppression')||Number(a?.concealmentVeil?.until||0)>turn(a)||groupConcealmentActive(a);
export const detectedFor=(a,t)=>!!(t?.detectedBy?.includes(a?.side)||t?.revealed===true||live(t,'revealed')||!concealed(t)&&Number(t?.sensoryIntel?.[a?.side]?.ordinaryUntil||0)>turn(t)||Number(t?.sensoryIntel?.[a?.side]?.detectedUntil||0)>turn(t)||Number(t?.sensoryIntel?.[a?.side]?.revealedUntil||0)>turn(t));
export const revealedFor=(a,t)=>t?.revealed===true||live(t,'revealed')||Number(t?.sensoryIntel?.[a?.side]?.revealedUntil||0)>turn(t);
export const sensoryVisibleTo=(a,t)=>!!a&&!!t&&t.targetable!==false&&(!(t.hidden===true||live(t,'hidden'))||detectedFor(a,t)||live(t,'mark-prey')&&t.conditions['mark-prey'].markerSide===a.side);
export const sensoryTargetValid=(a,t)=>consciousSensor(a)&&sensoryRange(a,t)&&t.targetable!==false&&detectedFor(a,t);
export const signatureSuppressionPower=a=>Math.max(12,Math.min(24,Math.round(
  9+.14*(.65*effectiveValue(a?.stats?.Control)+.35*effectiveValue(a?.stats?.Resolve))
)));
export const signatureStrained=a=>Number(a?.suppressionMaintenance?.strainUntil||0)>turn(a);
export function signatureSuppressionBonus(a){
 const maintenance=a?.suppressionMaintenance;
 if(!maintenance||!a.chakraSuppressed)return 0;
 if(!maintenance.signature)return 20;
 const power=Number(maintenance.power)||signatureSuppressionPower(a);
 return signatureStrained(a)?Math.round(power/2):power;
}
function concealmentScore(t){
 const base=Number(t.concealmentScore??(.6*effectiveValue(t.stats?.Control)+.4*effectiveValue(t.sensoryProficiency||0)));
 const veil=groupConcealmentActive(t)?Number(t.squadConcealment.power)||0:0;
 return base+Math.max(Number(t.concealmentBonus||0),signatureSuppressionBonus(t),Number(t.concealmentVeil?.until||0)>turn(t)?20:0,veil)-(pulseExposed(t)?12:0);
}
export function detectionChance(a,t,bonus=0){
 return Math.max(5,Math.min(95,50+(sensorScore(a)+bonus+(Number(t.sensoryFocus?.[a.id]?.until||0)>turn(t)?15:0)-concealmentScore(t))));
}
export function intel(target,side,turns,reveal=false){
 const old=target.sensoryIntel?.[side]||{},until=turn(target)+turns;
 target.sensoryIntel={...target.sensoryIntel,[side]:{...old,detectedUntil:Math.max(Number(old.detectedUntil||0),until),...(reveal?{revealedUntil:Math.max(Number(old.revealedUntil||0),until)}:{})}};
}
export function sensoryBandRead(state,side,target){return detectedFor({side},target)&&(state?.combatants||[]).some(a=>a.side===side&&consciousSensor(a)&&hasBasicSense(a)&&sensoryRange(a,target,state))?(isChartedBattlefield(state)?chartedTileLabel(chartedPosition(state,target.id)):target.formationBand||'Front'):null;}
const eventKey=t=>JSON.stringify([t.hidden===true,t.conditions?.hidden?.revision||0,live(t,'hidden'),t.chakraSuppressed===true,t.conditions?.['chakra-suppression']?.revision||0,live(t,'chakra-suppression'),t.concealmentRevision||0,Number(t.concealmentVeil?.until||0)>turn(t)])+
 (t.suppressionMaintenance?.signature&&signatureStrained(t)?'|signature-strain':'')+(pulseExposed(t)?'|pulse-exposed':'')+(groupConcealmentActive(t)?'|squad-veil':'');
// Only call on committed gameplay transitions. Preview/target hover must not roll.
export const battlefieldActive=a=>consciousSensor(a)&&Number(a.battlefieldSense?.until||0)>turn(a);
export function syncBattlefield(state){
 const sources=state.combatants.filter(battlefieldActive);
 for(const a of state.combatants){const bonus=consciousSensor(a)&&a.kind!=='puppet'&&sources.some(s=>s.side===a.side)?10:0;if(bonus||a.battlefieldSenseBonus!==undefined)a.battlefieldSenseBonus=bonus;}
 return state;
}
export function resolveSensoryEvents(input,roll=Math.random){
 if(!input?.combatants||input.winner||!input.combatants.some(a=>hasBasicSense(a)||a.battlefieldSense||a.battlefieldSenseBonus))return input;
 const state=syncBattlefield({...input,combatants:input.combatants.map(a=>({...a})),sensoryEvents:{...input.sensoryEvents}});
 const eligible=a=>hasBasicSense(a)||battlefieldActive(a);
 for(const side of new Set(state.combatants.filter(eligible).map(a=>a.side))){
  for(const target of state.combatants.filter(t=>t.side!==side)){
   const key=`${side}:${target.id}`,sensors=state.combatants.filter(a=>a.side===side&&eligible(a)&&consciousSensor(a)&&sensoryRange(a,target,state));
   if(!sensors.length){if(!isChartedBattlefield(state))delete state.sensoryEvents[key];continue;}
   const aura=sensors.filter(battlefieldActive).map(a=>`${a.id}:${a.battlefieldSense.revision}`).sort().join(',');
   const event=eventKey(target)+(aura?`|battlefield:${aura}`:'');
   if(!concealed(target)){target.sensoryIntel={...target.sensoryIntel,[side]:{...target.sensoryIntel?.[side],ordinaryUntil:turn(target)+1}};state.sensoryEvents[key]=event;continue;}
   if(state.sensoryEvents[key]===event)continue;
   // Loss/expiry of an aura does not constitute a new concealment event.
   const previous=state.sensoryEvents[key];state.sensoryEvents[key]=event;
   if(previous?.split('|battlefield:')[0]===eventKey(target)){const oldAuras=(previous.split('|battlefield:')[1]||'').split(',');if(!aura||aura.split(',').every(a=>oldAuras.includes(a)))continue;}
   const best=sensors.map(a=>({a,bonus:battlefieldActive(a)?20:0})).sort((a,b)=>detectionChance(b.a,target,b.bonus)-detectionChance(a.a,target,a.bonus))[0];
   if(roll()*100<detectionChance(best.a,target,best.bonus))intel(target,side,1);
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
SENSORY_CATALOGUE.push(
 {...base,id:'battlefield-sense',sourceId:'PLN-SEN-040',label:'Battlefield Sense',rank:'A',tp:5,cost:18,handSigns:8,cooldown:4,targetType:'self',effect:'elite-battlefield',branch:'Tactical Relay',requires:'combat-relay',minimumSensory:65,description:'For2 caster turns, conscious allies gain +10 Accuracy/Evasion, strongest only. Activation and new concealment events check every in-range Hidden/suppressed enemy at +20 detection; squad-shared Detection, not Reveal.'},
 {...base,id:'coordinated-opening',sourceId:'PLN-SEN-041',label:'Coordinated Opening',rank:'A',tp:5,cost:20,handSigns:6,cooldown:0,oncePerEncounter:true,targetType:'self',effect:'elite-coordinated',branch:'Tactical Relay',requires:'tactical-advance',minimumSensory:65,description:'Once per encounter:conscious allies gain +20% Gauge and next damaging attack +15 Accuracy/+15pp Critical Chance, strongest only. Consumed hit/miss; expires after2 recipient main turns. No direct damage bonus.'},
 {...base,id:'wide-signature-sweep',sourceId:'PLN-SEN-042',label:'Wide Signature Sweep',rank:'A',tp:5,cost:18,handSigns:10,cooldown:4,targetType:'self',effect:'elite-sweep',requires:'signature-pursuit',minimumSensory:65,description:'All in-range enemies:unsuppressed signatures automatically Detected. Hidden/suppressed or already Detected enemies contest at +30 for2-turn Revealed. Already Revealed refreshes2 turns; failure preserves Detection. No secret statistics or clone identity.'}
);
export const SENSORY_ACTIONS=Object.fromEntries(SENSORY_CATALOGUE.map(a=>[a.label,a]));
const pulseStrength=a=>.50*effectiveValue(illusionStat(a,'Perception'))+.25*effectiveValue(a?.stats?.Chakra)+.25*effectiveValue(illusionStat(a,'Control'));
export const canonicalPulseRadius=(a,battle)=>isChartedBattlefield(battle)
  ? `within ${CHARTED_SENSE_RANGE} tiles` : pulseStrength(a)>=60?'Nearby and Medium':'Nearby';
export const canonicalPulseContact=(a,t,battle)=>sensoryRange(a,t,battle)||
  (!isChartedBattlefield(battle)&&t?.sensoryDistance==='Medium'&&pulseStrength(a)>=60&&sensoryRange(a,{...t,sensoryDistance:'Nearby'}));
export function latestCanonicalPulseReport(state,side){
  return state?.combatants?.filter(a=>a.side===side&&a.canonicalPulseReport?.side===side)
    .map(a=>a.canonicalPulseReport).sort((a,b)=>b.sequence-a.sequence)[0]||null;
}
function applyCanonicalPulse(state,owner,logs,roll){
  owner.pulseExposureUntil=turn(owner)+2;
  const contacts=[];
  const charted = isChartedBattlefield(state);
  for(const target of state.combatants.filter(t=>canonicalPulseContact(owner,t,state))){
    const focus=Number(target.sensoryFocus?.[owner.id]?.until||0)>turn(target)?15:0;
    const chance=Math.max(5,Math.min(95,65+pulseStrength(owner)+focus-concealmentScore(target)));
    const margin=!concealed(target)||detectedFor(owner,target)?100:chance-roll()*100;
    if(margin>=18){
      intel(target,owner.side,2);
      const position = charted ? { tile: chartedTileLabel(chartedPosition(state,target.id)) }
        : { band: target.formationBand || 'Front' };
      contacts.push({tier:'Confirmed',id:target.id,name:target.name,...position});
    }else if(margin>=0)contacts.push({tier:'Probable',...(charted ? {} : { band: target.formationBand || 'Front' })});
    else if(margin>=-20)contacts.push({tier:'Ambiguous'});
  }
  const sequence=1+Math.max(0,...state.combatants.filter(a=>a.side===owner.side).map(a=>a.canonicalPulseReport?.sequence||0));
  owner.canonicalPulseReport={side:owner.side,contacts,radius:canonicalPulseRadius(owner,state),sequence};
  logs.push(`${owner.name} scans ${canonicalPulseRadius(owner,state)}. ${contacts.filter(c=>c.tier==='Confirmed').length} confirmed contact(s); their own signature is briefly exposed.`);
}
export function applySensoryAction(state,owner,action,target,logs,roll=Math.random){
 if(action.canonicalChakraPulse){applyCanonicalPulse(state,owner,logs,roll);return;}
 if(action.effect==='sensory-focus'){target.sensoryFocus={...target.sensoryFocus,[owner.id]:{until:Math.max(turn(target)+2,Number(target.sensoryFocus?.[owner.id]?.until||0))}};logs.push(`${owner.name} focuses on ${target.name}'s signature for two target turns.`);return;}
 for(const t of action.effect==='sensory-pulse'?state.combatants.filter(t=>sensoryRange(owner,t,state)):[target]){
  const success=action.effect==='sensory-pulse'&&!concealed(t)||roll()*100<detectionChance(owner,t,action.effect==='sensory-pursuit'?25:20);
  if(success){intel(t,owner.side,2,action.effect==='sensory-pursuit');logs.push(`${t.name}: ${action.effect==='sensory-pursuit'?'Revealed':'Detected'} for two target turns; squad information shared.`);}else logs.push('The sensory contest yields no additional information.');
 }
}
