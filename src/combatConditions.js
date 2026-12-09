import {smokeCovers} from './toolFields.js';
import {weaponOpeningApplies} from './ninjaTools.js';
import {sealingPower,sealingConditionKeys,chakraOutput,dampeningFactor} from './sealing.js';
import {puppetSupportEligible,barrierLayers,barrierEnvelope} from './puppetEffects.js';
import {tetherPlan} from './chakraThread.js';
import {illusionStat,falseOpeningBonus} from './illusionStats.js';
import {poisonSuppressed,toxinRiderPower} from './toxinState.js';
import {toxinTargetValid} from './toxinCombat.js';
import {medicalPotency} from './medicalMath.js';
import {defenseVulnerability} from './expansionCombat.js';
import {injuryPenalty,medicalExtractionPlan} from './medicalSupport.js';
import {clinicalTreatmentPlan} from './canonicalMedicalSupport.js';
import {allyReleaseDistance} from './canonicalGenjutsu.js';
import {flowingGuardReduction,minorWaterBurn} from './canonicalWater.js';
import {stoneArmorAgility,stoneArmorReduction,wearStoneArmor} from './canonicalEarth.js';
// Combat-only state. No permanent attributes or mission inventory are changed here.
export const CONDITIONS = {
 'flicker-evasion':{label:'Body Flicker · Evasion',turns:1,buff:true},
 'flicker-opening':{label:'Feint Step · next direct attack aim',turns:1,buff:true},
 'hunt-order':{label:'Hunt Order · next Contact/Reach against Marked Prey +10 aim / first advance free',turns:1,buff:true},
 'commanded-strike':{label:'Commanded Strike · next Contact/Reach +10 aim / +10% damage',turns:1,buff:true},
 'sword-deflection':{label:'Deflecting Guard · one weapon strike',turns:2,buff:true},
 disarmed:{label:'Disarmed · selected weapon unavailable',turns:2},
 'vaulting-counter':{label:'Vaulting Counter · next melee evade',turns:2,buff:true},
 'iron-circle':{label:'Iron Circle · physical Evasion +15',turns:2,buff:true},
 'caltrop-slow':{label:'Caltrops · Gauge −20%',turns:1},
 'flash-accuracy-down':{label:'Flash · Accuracy −15',turns:1},
 'weapon-opening':{label:'Weapon Opening · next allied weapon attempt +10',turns:2},
 'adaptive-kunai':{label:'Adaptive Kunai Form · aim and one evasion/cycle',turns:2,buff:true},
 'kunai-deflection':{label:'Kunai Deflection · one light physical packet',turns:2,buff:true},
 'deflection-current':{label:'Deflection Current · next eligible landed projectile',turns:2,buff:true},
 'crosswind-screen':{label:'Crosswind Screen · weapon-projectile aim −15',turns:2,buff:true},
 'false-opening':{label:'Exposed to caster · next attack +10 accuracy',turns:2},
 'sensory-noise':{label:'Sensory interference · unreliable Perception',turns:2},
 'distance-distortion':{label:'Distorted Distance · ranged aim −15, movement recovery +10/band',turns:2},
 'bind':{label:'Illusory Bind · movement blocked; Release available',turns:1},
 'dread':{label:'Dread · Resolve −10',turns:2},
 'focus-fracture':{label:'Shattered Focus',turns:2},
 'flowing-guard-current':{label:'Flowing Guard: Current · direct ranged and Fire damage −25%',turns:2,buff:true},
 'water-prison':{label:'Water Prison · attempt Escape on your turn',turns:3},
 'water-prison-channel':{label:'Water Prison · Maintain or Release on your turn',turns:999,buff:true},
 'false-footing':{label:'False Footing',turns:2},
 'phantom-double':{label:'Phantom Double · viewer-scoped decoy',turns:2},
 'looping-corridor':{label:'Looping Corridor',turns:2},
 'fear-echo':{label:'Fear Echo',turns:2},
 'chakra-guard':{label:'Chakra Guard · next hit',turns:1,buff:true},
 'stone-armor':{label:'Stone Armor',turns:2,buff:true},
 'antitoxin':{label:'Antitoxin protection',turns:2,buff:true},'toxin-suppression':{label:'Toxin Suppression',turns:2,buff:true},
 bleed:{label:'Bleed',turns:3},'trauma-guard':{label:'Trauma Guard · −30% next hit',turns:999,buff:true},
 'pain-suppression':{label:'Pain Suppression · −15% next two hits',turns:2,buff:true},
 'bleed-treatment':{label:'Bleeding Controlled · temporary',turns:2,buff:true},
 'injury-pain-suppression':{label:'Pain Masked · injury remains',turns:2,buff:true},
 regeneration:{label:'Regeneration I',turns:2,buff:true},barrier:{label:'Barrier',turns:2,buff:true},protect:{label:'Protect',turns:1,buff:true},
 'slow-ward':{label:'Physical Slow Ward · once',turns:1,buff:true},
 'counterstep-ready':{label:'Counterstep Ready · one melee contest',turns:1,buff:true},
 'anatomical-disruption':{label:'Anatomical Disruption',turns:1},
 'off-balance':{label:'Off-Balance',turns:1},'defense-down':{label:'Defense Down',turns:2},
 'sealing-chakra-lock':{label:'Chakra Seal · Chakra-costing techniques blocked',turns:1},
 'sealing-suppression':{label:'Chakra Suppression · cost +25%, chakra output −10%',turns:2},'sealing-dampening':{label:'Element Dampening · selected band −35%',turns:2,buff:true},
 'sealing-bind':{label:'Binding Seal · voluntary movement blocked',turns:1},'sealing-anchor':{label:'Anchoring Seal · ignore next hostile forced move',turns:2,buff:true},
 'sealing-chakra-drag':{label:'Chakra Drag · cost +10%',turns:2},'sealing-chakra-friction':{label:'Chakra Friction · cost +15%',turns:2},'sealing-weakening':{label:'Weakening Seal · Damage −20%',turns:2},
 'sealing-slow':{label:'Hindering Seal · Gauge −10%',turns:2},'sealing-accuracy-down':{label:'Disrupting Seal · Accuracy −5',turns:2},'sealing-damage-down':{label:'Dulling Seal · Damage −10%',turns:2},'sealing-defense-up':{label:'Fortifying Seal · physical −10%',turns:2,buff:true},
 slow:{label:'Slow',turns:2},'damage-down':{label:'Damage Output Decrease',turns:2},
 'veiled-target':{label:'Veiled Target',turns:2},
 'dust-mark':{label:'Dust Mark',turns:2},
 'called-opening':{label:'Called Opening · next ally',turns:2},
 'linked-opening':{label:'Linked Opening',turns:1},
 'coordination-opening':{label:'Coordination Opening',turns:1},
 'mark-prey':{label:'Mark Prey',turns:2},
 'accuracy-down':{label:'Accuracy Down',turns:2},burn:{label:'Burn',turns:4},paralysis:{label:'Paralysis',turns:4},
 poison:{label:'Poison',turns:4},wet:{label:'Wet',turns:3},sleep:{label:'Sleep',turns:1},chill:{label:'Chill',turns:2},freeze:{label:'Freeze',turns:1},
 'damage-up':{label:'Damage Up',turns:2,buff:true},'speed-up':{label:'Speed Up',turns:2,buff:true},
 'defense-up':{label:'Defense Up',turns:2,buff:true},'accuracy-up':{label:'Accuracy Up',turns:2,buff:true}
};
export const statusId=label=>Object.keys(CONDITIONS).find(id=>CONDITIONS[id].label===label)||({Weakened:'damage-down',Intimidated:'damage-down',Disrupted:'off-balance'})[label];
export const hasCondition=(a,id)=>Number(a?.conditions?.[id]?.remaining||0)>0;
function illusionConditionLabel(id,condition){
 const {power,controlPenalty,dodgePenalty,movementRecovery,resolvePenalty,casterName}=condition;
 switch(id){
  case 'focus-fracture':return `Shattered Focus · Control −${controlPenalty}, Accuracy −${power}`;
  case 'false-footing':return `False Footing · melee aim −${power}, physical evasion −${dodgePenalty}, +${movementRecovery} recovery/band`;
  case 'phantom-double':return `Phantom Double · ${casterName||'caster'} only`;
  case 'looping-corridor':return `Looping Corridor · +${movementRecovery} recovery/band`;
  case 'fear-echo':return `Fear Echo · Damage −${Math.round(power*100)}%, Resolve −${resolvePenalty}`;
  case 'stone-armor':return `Stone Armor · physical damage −${Math.round(power*100)}% · ${condition.integrity} integrity · Agility −${condition.agilityPenalty} · +${movementRecovery} recovery/band · Piercing and Lightning weakness`;
  case 'sealing-anchor':return condition.source==='earth'?'Anchored Ground · ignore next hostile forced move':null;
  default:return null;
 }
}
export const conditionDisclosed = status => status.hidden !== true || status.detected === true;
export const conditionRows=a=>Object.entries(a?.conditions||{}).filter(([,s])=>s.remaining>0&&conditionDisclosed(s)).map(([id,s])=>({id,label:id==='burn'&&s.tier?`Burn ${['','I','II','III'][s.tier]||s.tier} · ${[0,4,7,10][s.tier]} HP/tick`:id==='bind'?`Bind · movement only${s.source==='illusion'?' · Release':s.puppetSource?' · escape/source break':''}`:id==='sensory-noise'?`Perception −${s.power} · Analyze unreliable`:id==='chakra-guard'?`Chakra Guard · ${s.integrity} next hit`:id==='poison'?`Poison ${s.tier||''} · ${s.tickDamage??'ordinary'} HP/tick${poisonSuppressed(a)?' · suppressed':''}${s.rider?.remaining>0?` · ${s.rider.id} (${s.rider.power}, ${s.rider.remaining} turns)`:''}`:id==='pain-suppression'?`Pain Suppression · −15% · ${s.hits} hit(s)`:id==='barrier'?`Barrier · ${s.integrity} integrity`:id==='regeneration'?'Regeneration I · Heal 4':id==='protect'&&s.source==='loyal-rush'?'Loyal Rush · one redirect':id==='defense-up'&&s.contactOnly?'Contact Cover · until turn':id==='defense-up'&&s.projectileOnly?'Projectile Cover · once':id==='damage-down'&&s.consumeOnAttack&&!s.physicalOnly?'Attack Down · next':id==='veiled-target'?`${s.source==='footwork'?'Quiet':'Veiled'}: ${s.casterName||'caster'}`:(id==='damage-down'&&s.physicalOnly?'Physical Attack Down · next':illusionConditionLabel(id,s)||CONDITIONS[id]?.label||id),durationText:id==='water-prison-channel'?'Until the link breaks or the caster releases it':id==='protect'&&s.source==='pack-guard'?'One shared redirect or Gento’s next main action':id==='chakra-guard'?'Until next own turn or one direct hit':id==='trauma-guard'?'Until the next positive direct hit':`${s.remaining} target turns remaining`,remaining:s.remaining,buff:!!CONDITIONS[id]?.buff}));
const lockIds=['paralysis','sleep','freeze'];
export const lockToken=a=>`${a.conditionTurn||0}:${lockIds.map(id=>a.conditions?.[id]?.revision||0).join(':')}`;
export const needsLockCheck=a=>lockIds.some(id=>hasCondition(a,id))&&a.controlCheckedAt!==lockToken(a);
export function applyCondition(actor,id,source='physical',options={}){
 if(actor?.kind==='puppet'&&(source==='illusion'||['poison','burn','bleed','sleep','regeneration'].includes(id)))return actor;
 if(!CONDITIONS[id])return actor;
 if(id==='barrier'&&(options.layeredBarrier||options.puppetSource||actor.conditions?.barrier?.layers)){
  const old=actor.conditions?.barrier;options={...options,layers:[...(old?.remaining>0?barrierLayers(old):[]),{...Object.fromEntries(['sourceAction','sourceRank','sealControl','sourceOwnerSide','casterId','dispellable','visible','hidden'].filter(k=>options[k]!==undefined).map(k=>[k,options[k]])),integrity:Number(options.integrity||0),remaining:Number(options.turns||2),source,sourceRevision:Number(actor.conditionRevision||0)+1,...(options.puppetSource?{puppetSource:options.puppetSource}:{})}]};
 }
 if(id==='barrier'&&hasCondition(actor,id)){
  const old=actor.conditions.barrier;options={...options,integrity:Math.max(Number(old.integrity||0),Number(options.integrity||0)),turns:Math.max(old.remaining,Number(options.turns||2))};
 }
 if(id==='poison'){
  if(hasCondition(actor,'antitoxin')&&!options.antidoteResistant)return actor;
  const old=actor.conditions?.poison;
  if(old?.remaining>0&&!poisonSuppressed(actor)&&Number(old.tickDamage??4)>Number(options.tickDamage??4))return actor;
 }
 if(id==='burn'&&hasCondition(actor,id))options={...options,...(actor.conditions.burn.tier?{tier:Math.max(actor.conditions.burn.tier,Number(options.tier||1))}:{}),turns:Math.max(actor.conditions.burn.remaining,Number(options.turns||CONDITIONS.burn.turns))};
 if(id==='bleed'&&hasCondition(actor,id)){const old=actor.conditions[id];if(Number(old.tickDamage)>Number(options.tickDamage))return actor;options={...options,turns:Math.max(old.remaining,Number(options.turns||3))};actor=removeCondition(actor,'bleed-treatment');}
 if(id==='regeneration'&&hasCondition(actor,id)){const old=actor.conditions[id];if(Number(old.heal||4)>Number(options.heal||4))return actor;options={...options,turns:Math.max(old.remaining,Number(options.turns||2))};}
 if(id==='dust-mark'&&hasCondition(actor,'wet'))return actor;
 if(id==='wet'&&hasCondition(actor,'dust-mark'))actor=removeCondition(actor,'dust-mark');
 if(id==='veiled-target'&&hasCondition(actor,id)&&Number(actor.conditions[id].power??20)>Number(options.power??20))return actor;
 if(['slow','caltrop-slow'].includes(id)&&source==='physical'&&hasCondition(actor,'slow-ward'))return removeCondition(actor,'slow-ward');
 if(['accuracy-down','damage-down','slow','sensory-noise','distance-distortion','dread'].includes(id)&&hasCondition(actor,id)){const old=actor.conditions[id],fallback=id==='accuracy-down'?15:id==='slow'?.2:.15;if(Number(old.power??fallback)>Number(options.power??fallback)||!old.physicalOnly&&options.physicalOnly)return actor;options={...options,turns:Math.max(Number(options.turns||CONDITIONS[id].turns),old.remaining)};}
 if(id==='defense-up'&&(options.projectileOnly||options.contactOnly)&&hasCondition(actor,id)&&!actor.conditions[id].projectileOnly&&!actor.conditions[id].contactOnly)return actor;
 if(id==='defense-down'&&hasCondition(actor,id)){
  const old=actor.conditions[id];
  const turns=Number(options.turns||CONDITIONS[id].turns);
  // A short reapplication cannot inherit the old status's duration or change its cure source.
  if(old.remaining>turns||Number(old.power??.15)>Number(options.power??.15)||!old.physicalOnly&&options.physicalOnly)return actor;
 }
 if(id==='damage-down'&&options.consumeOnAttack&&hasCondition(actor,id)&&!actor.conditions[id].consumeOnAttack)return actor;
 if(id==='accuracy-down'&&options.consumeOnAttack&&hasCondition(actor,id)&&!actor.conditions[id].consumeOnAttack)return actor;
 if(id==='damage-up'&&options.physicalOnly&&hasCondition(actor,id)&&!actor.conditions[id].physicalOnly)return actor;
 // A next-projectile buff must not narrow an existing all-action accuracy buff.
 if(id==='accuracy-up'&&(options.projectileOnly||options.swordOnly)&&hasCondition(actor,id)&&!actor.conditions[id].projectileOnly&&!actor.conditions[id].swordOnly)return actor;
 // A one-attack physical penalty cannot replace an existing broader penalty.
 if(id==='damage-down'&&options.physicalOnly&&hasCondition(actor,id)&&!actor.conditions[id].physicalOnly)return actor;
 // Consume only a successful non-illusion balance application, never its damage.
 if(id==='off-balance'&&source!=='illusion'&&actor.footingProtection)return {...actor,footingProtection:null};
 if(CONDITIONS[id].buff&&hasCondition(actor,id)&&Number(actor.conditions[id].power??(id==='speed-up'?.2:id==='damage-up'?.15:0))>Number(options.power??(id==='speed-up'?.2:id==='damage-up'?.15:0)))return actor;
 if(lockIds.includes(id)&&(hasCondition(actor,id)||actor.controlRecovery>0||actor.controlProtected||id==='paralysis'&&actor.paralysisRecovery>0))return actor;
 const revision=Number(actor.conditionRevision||0)+1;
 const remaining=options.turns||CONDITIONS[id].turns+(id==='chill'&&hasCondition(actor,'wet')?1:0);
 const normalizedOptions=options.expireAtOwnTurnStart?{...options,armedAtConditionTurn:Number(actor.conditionTurn||0)}:options;
 return {...actor,conditionRevision:revision,conditions:{...actor.conditions,[id]:{remaining,source,revision,...normalizedOptions}}};
}
export function removeCondition(actor,id,protect=false){const conditions={...actor.conditions};delete conditions[id];if(id==='bleed')delete conditions['bleed-treatment'];return {...actor,conditions,...(protect&&lockIds.includes(id)?{controlRecovery:1,controlProtected:true,...(id==='paralysis'?{paralysisRecovery:1}:{} )}:{})};}
export function canCure(actor,id){return hasCondition(actor,id)&&actor.conditions[id].source!=='illusion'||sealingPower(actor,id)>0||id==='accuracy-down'&&hasCondition(actor,'flash-accuracy-down')||id==='slow'&&hasCondition(actor,'caltrop-slow');}
export function cureCondition(actor,id){if(id==='slow'&&hasCondition(actor,'caltrop-slow'))actor=removeCondition(actor,'caltrop-slow');if(id==='accuracy-down'&&hasCondition(actor,'flash-accuracy-down'))actor=removeCondition(actor,'flash-accuracy-down');let next=hasCondition(actor,id)&&actor.conditions[id].source!=='illusion'?removeCondition(actor,id,true):actor;if(sealingPower(next,id)>0)for(const key of sealingConditionKeys(id))next=removeCondition(next,key);return next;}
export const releasableIllusions=a=>Object.entries(a?.conditions||{})
 .filter(([,s])=>s.remaining>0&&s.source==='illusion'&&conditionDisclosed(s)).map(([id])=>id);
export function supportTargetValid(actor,target,action,state=null){
 if(!actor||!target)return false;
 if(action.clinicalTreatment)return !!clinicalTreatmentPlan(actor,target,action);
 if(target.kind==='puppet'&&!action.effect?.startsWith('puppet-')&&!action.effect?.startsWith('toxin-'))return false;
 if(action.effect?.startsWith('toxin-'))return toxinTargetValid(actor,target,action);
 if(['puppet-shelter','puppet-fortress'].includes(action.effect))return puppetSupportEligible(actor,target);
 if(action.effect==='chakra-tether')return !!tetherPlan(null,actor,target,action);
 if(action.effect==='medical-extraction')return !!medicalExtractionPlan(actor,target);
 if(action.effect==='medical-stabilize')return actor.hp>0&&actor.side===target.side&&target.hp===0&&target.kind!=='summon'&&!target.emergencyStabilizationUsed&&(actor.formationBand||'Front')===(target.formationBand||'Front');
 if(target.hp<=0)return false;
 if(action.medicalTouch&&(actor.formationBand||'Front')!==(target.formationBand||'Front'))return false;
 if(action.effect==='medical-tempo'&&actor.id===target.id)return false;
 if(action.effect==='medical-purify')return actor.side===target.side&&(canCure(target,'poison')||canCure(target,'burn'));
 const actorBand=actor.formationBand||'Front',targetBand=target.formationBand||'Front';
 if(action.sameBand&&actorBand!==targetBand)return false;
 if(action.effect==='formation-shift-ally'){
  if(actor.side!==target.side||actor.id===target.id)return false;
  const bands=['Front','Mid','Back'],index=bands.indexOf(targetBand),delta=action.shiftDirection==='Front'?-1:1,next=index+delta;
  const blocked=!!target.formationMovementBlocked||['sealing-bind','bind','restrained','immobilized'].some(id=>Number(target.conditions?.[id]?.remaining||0)>0);
  return !blocked&&index>=0&&next>=0&&next<bands.length;
 }
 if(action.effect==='cleanse-one')return actor.side===target.side&&canCure(target,action.cure);
 if(action.effect==='quiet-footfall')return actor.side!==target.side;
 if(action.effect==='call-opening')return actor.side!==target.side&&target.analyzedBy?.includes(actor.id);
 if(actor.side!==target.side)return false;
 if(action.effect==='clearing-gust')return smokeCovers(state,target)||hasCondition(target,'accuracy-down')&&!['illusion','injury'].includes(target.conditions['accuracy-down'].source)&&['smoke','dust'].includes(target.conditions['accuracy-down'].sourceTag);
 if(action.id==='covering-retreat')return actor.id!==target.id;
 if(action.id==='rallying-signal')return actor.id!==target.id&&canCure(target,'off-balance')&&target.conditions['off-balance'].source!=='injury';
 if(action.effect==='pivot')return actor.id===target.id&&canCure(target,'off-balance');
 if(action.effect==='rinse')return canCure(target,'burn');
 if(action.effect==='cure')return canCure(target,action.cure);
 if(action.effect==='wake')return hasCondition(target,'sleep');
 if(action.effect==='release')return releasableIllusions(target).length>0&&
  (action.id!=='ally-release'||actor.id!==target.id&&!target.incapacitated&&allyReleaseDistance(actor,target)<=1);
 return true;
}
export const cooldownRemaining=(a,id)=>Math.max(0,Number(a?.cooldowns?.[id]||0));
export function startCooldown(actor,action){if(action?.oncePerEncounter)actor={...actor,encounterUses:{...actor.encounterUses,[action.id]:true}};const key=action?.cooldownKey||action?.id;return action?.cooldown&&key?{...actor,cooldowns:{...actor.cooldowns,[key]:action.cooldown+1}}:actor;}
export const medicalHealing=(actor,target,action)=>poisonHealing(target,chakraOutput(actor,action,action.basePower*(action.medicalScaling?1+medicalPotency(actor)/100:1)*(action.category==='Medical' && actor.id===target.id ? .8 : 1)));
export function criticalDeteriorationPaused(actor,clock){return actor.hp===0&&Number(actor.emergencyStabilizationUntil||0)>Number(clock||0);}
export const poisonHealing=(a,amount)=>Math.max(0,Math.floor(amount*(hasCondition(a,'poison')?.75:1)));
export const burnTick=a=>[1,2,3].includes(a.conditions?.burn?.tier)?[0,4,7,10][a.conditions.burn.tier]:Math.min(6,Math.max(1,Math.ceil(a.maxHp*.02)));
export function endConditionTurn(before,actor,state=null){
 const conditions={...actor.conditions},cooldowns={...actor.cooldowns};let burnDamage=0,poisonDamage=0,regeneration=0;
 for(const[id,old]of Object.entries(before.conditions||{})){
  const current=conditions[id];if(id==='barrier'&&current?.layers){const next=barrierEnvelope(current,current.layers.map(l=>({...l,remaining:l.remaining-(Number(l.sourceRevision||0)>Number(before.conditionRevision||0)?0:1)})));if(next)conditions[id]=next;else delete conditions[id];continue;}if(!current||current.revision!==old.revision||current.startTick||current.source==='pack-guard'||['trauma-guard','chakra-guard'].includes(id)||id==='poison'&&poisonSuppressed(before))continue;
  if(id==='regeneration'&&actor.hp>0)regeneration=poisonHealing(actor,Number(current.heal||4));
  if(id==='burn'&&actor.hp>0)burnDamage=Math.min(actor.hp,Math.max(1,Math.round(burnTick(actor)*dampeningFactor(state,actor,{element:'Fire'}))));
  if(id==='poison'&&actor.hp>0){const fallback=Math.min(4,Math.max(1,Math.ceil(actor.maxHp*.01)));poisonDamage=Math.min(actor.hp,Math.max(1,Number(current?.tickDamage??fallback)));}
  if(id==='barrier'&&current.layers){const next=barrierEnvelope(current,current.layers.map(l=>({...l,remaining:l.remaining-1})));if(next)conditions[id]=next;else delete conditions[id];continue;}
  if(current.remaining<=1)delete conditions[id];else conditions[id]={...current,remaining:current.remaining-1,...(id==='poison'&&current.rider?{rider:{...current.rider,remaining:Math.max(0,current.rider.remaining-1)}}:{})};
 }
 poisonDamage=Math.min(poisonDamage,Math.max(0,actor.hp-burnDamage));
 for(const[id,n]of Object.entries(cooldowns))if(n<=1)delete cooldowns[id];else cooldowns[id]=n-1;
 const expiredParalysis=hasCondition(before,'paralysis')&&!conditions.paralysis;
 const expiredLock=lockIds.some(id=>hasCondition(before,id)&&!conditions[id]);
 const recovery=expiredLock?1:actor.controlRecovery>Number(before.controlRecovery||0)?actor.controlRecovery:Math.max(0,Number(before.controlRecovery||0)-1);
 const coating=actor.toxinCoating;const toxinCoating=coating&&coating.armedAt!==Number(actor.conditionTurn||0)?(coating.remaining>1?{...coating,remaining:coating.remaining-1}:null):coating;
 return {actor:{...actor,toxinCoating,conditionTurn:Number(actor.conditionTurn||0)+1,...(burnDamage+poisonDamage>0?{disguise:null}:{}),conditions,cooldowns,hp:actor.hp-burnDamage-poisonDamage>0?Math.min(actor.maxHp,actor.hp-burnDamage-poisonDamage+regeneration):0,...(burnDamage+poisonDamage>=actor.hp&&burnDamage+poisonDamage?{pose:'ko'}:{}),controlRecovery:recovery,controlProtected:actor.controlSkippedTurn===Number(before.conditionTurn||0),paralysisRecovery:expiredParalysis?1:actor.paralysisRecovery>Number(before.paralysisRecovery||0)?actor.paralysisRecovery:Math.max(0,Number(before.paralysisRecovery||0)-1),paralysisProtected:conditions.paralysis?!!actor.paralysisProtected:false},burnDamage,poisonDamage,regenerationHealing:actor.hp-burnDamage-poisonDamage>0?Math.max(0,Math.min(actor.maxHp,actor.hp-burnDamage-poisonDamage+regeneration)-(actor.hp-burnDamage-poisonDamage)):0};
}
export function paralysisSkips(actor,roll=Math.random()){return hasCondition(actor,'paralysis')&&!actor.paralysisProtected&&!actor.controlProtected&&roll<.25;}
export function controlSkips(actor,roll=Math.random()){
 if(actor.controlProtected||actor.controlRecovery>0)return false;
 return hasCondition(actor,'sleep')||hasCondition(actor,'freeze')||paralysisSkips(actor,roll);
}
export const conditionPower=(a,id,fallback)=>Math.max(hasCondition(a,id)?Number(a.conditions[id].power??fallback):0,toxinRiderPower(a,id));
export const damageFactor=(a,action)=>1+(hasCondition(a,'damage-up')&&(!a.conditions['damage-up'].physicalOnly||['taijutsu','weapon'].includes(action.formula))?conditionPower(a,'damage-up',.15):0)-Math.max(sealingPower(a,'damage-down'),toxinRiderPower(a,'damage-down'),conditionPower(a,'fear-echo',.10),hasCondition(a,'damage-down')&&(!a.conditions['damage-down'].physicalOnly||['taijutsu','weapon'].includes(action.formula))?injuryPenalty(a,'damage-down',.15):0);
export const projectileCoverApplies=(a,action)=>hasCondition(a,'defense-up')&&a.conditions['defense-up'].projectileOnly&&action?.basePower>0&&action.tags?.includes('Ranged')&&!action.area;
export const contactCoverApplies=(a,action)=>hasCondition(a,'defense-up')&&a.conditions['defense-up'].contactOnly&&action?.basePower>0&&['taijutsu','weapon'].includes(action.formula)&&!action.tags?.includes('Ranged')&&!action.area&&!action.tags?.includes('AoE');
export function defenseReduction(a,action){
 const physical=['taijutsu','weapon'].includes(action?.formula),c=a?.conditions?.['defense-up'];
 const applies=hasCondition(a,'defense-up')&&(!c.projectileOnly&&!c.contactOnly||projectileCoverApplies(a,action)||contactCoverApplies(a,action));
 const ordinary=physical&&c?.source==='physical'&&!c.projectileOnly&&!c.contactOnly;
 const ignore=ordinary?Math.max(0,Math.min(1,Number(action?.ordinaryMitigationIgnore||0))):0;
 return Math.max(physical?sealingPower(a,'defense-up'):0,applies?.15*(1-ignore):0,stoneArmorReduction(a,action),flowingGuardReduction(a,action));
}
export const expireContactCoverAtOwnTurn=actor=>actor?.conditions?.['defense-up']?.contactOnly?removeCondition(actor,'defense-up'):actor;
export function expireOwnTurnStartConditions(actor){
 let next=actor;
 if(hasCondition(next,'chakra-guard')&&Number(next.conditionTurn||0)>Number(next.conditions['chakra-guard'].armedAt||0))next=removeCondition(next,'chakra-guard');
 if(hasCondition(next,'counterstep-ready')&&Number(next.conditionTurn||0)>Number(next.conditions['counterstep-ready'].preparedOnTurn||0))next=removeCondition(next,'counterstep-ready');
 for(const [id,condition] of Object.entries(actor?.conditions||{})){
  if(condition?.expireAtOwnTurnStart&&Number(condition.armedAtConditionTurn??-1)===Number(actor?.conditionTurn||0))next=removeCondition(next,id);
 }
 return next;
}
export const defenseFactor=(a,action)=>1+defenseVulnerability(a,action)-defenseReduction(a,action);
export const accuracyBuffApplies=(a,action)=>hasCondition(a,'accuracy-up')&&(!a.conditions['accuracy-up'].projectileOnly&&!a.conditions['accuracy-up'].swordOnly||a.conditions['accuracy-up'].projectileOnly&&action.tags?.includes('Ranged')&&action.formula==='weapon'||a.conditions['accuracy-up'].swordOnly&&action.tags?.includes('Sword')&&action.formula==='weapon'&&action.basePower>0);
export const accuracyBonus=(a,action)=>accuracyBuffApplies(a,action)?10:0;
export const meterSpeed=a=>Math.max(1,(Math.max(0,Number(a.stats?.Agility||0)-stoneArmorAgility(a))+illusionStat(a,'Perception')*.35)*(1+conditionPower(a,'speed-up',.2)-Math.max(conditionPower(a,'caltrop-slow',.2),sealingPower(a,'slow'),conditionPower(a,'slow',.2),hasCondition(a,'chill')?.2:0,hasCondition(a,'anatomical-disruption')&&a.conditions['anatomical-disruption'].type==='movement'?.2:0))*Number(a?.summonTempoMult||1));
export const wetMultiplier=(target,action)=>hasCondition(target,'wet')?(action.element==='Lightning'?1.2:action.element==='Fire'?.8:1):1;
export function directHitConditions(target,action,damage){
 if(damage>0&&projectileCoverApplies(target,action))target=removeCondition(target,'defense-up');
 let next=damage>0?wearStoneArmor({...target,disguise:null},action,damage):target;
 if(damage>0)for(const id of ['sleep','freeze'])if(hasCondition(next,id))next=removeCondition(next,id,true);
 if(action.element==='Water'&&(!action.wetOnPositiveDamage||damage>0)){if(!action.mildBurnCleanup||minorWaterBurn(next))next=removeCondition(next,'burn');next=applyCondition(next,'wet','water',action.wetTurns?{turns:Math.max(action.wetTurns,Number(next.conditions?.wet?.remaining||0))}:{});}
 if(action.element==='Fire'){for(const id of ['wet','chill','freeze'])if(hasCondition(next,id))next=removeCondition(next,id,true);}
 if(action.element==='Lightning'&&hasCondition(next,'wet'))next=removeCondition(next,'wet');
 return next;
}
export function initializeGauge(state){
 if(state.gauge)return state;
 const readyAt=Object.fromEntries(state.combatants.filter(a=>a.hp>0&&!a.noIndependentTurn).map(a=>[a.id,100/meterSpeed(a)]));
 return orderGauge({...state,gauge:{clock:0,readyAt}});
}
export function orderGauge(state){
 const ready=state.gauge.readyAt;
 const order=state.combatants.filter(a=>a.hp>0&&!a.noIndependentTurn).map(a=>a.id).sort((a,b)=>(ready[a]??Infinity)-(ready[b]??Infinity)||a.localeCompare(b));
 return {...state,order,turnIndex:0};
}
function clearFormationRecovery(actor){
 if(!actor)return actor;const next={...actor};delete next.formationShiftBandsThisTurn;delete next.pendingFormationRecovery;delete next.pendingGaugeAdvance;delete next.shallowsActionDelay;return next;
}
export function advanceGauge(before,after,actorId){
 if(!before.gauge)return {...after,combatants:after.combatants.map(a=>a.id===actorId?clearFormationRecovery(a):a)};
 const clock=before.gauge.readyAt[actorId]??before.gauge.clock,readyAt={...before.gauge.readyAt,...after.gauge?.readyAt};
 for(const a of after.combatants){const old=before.combatants.find(b=>b.id===a.id);if(!old)continue;
  const recovery=a.id===actorId?Math.max(0,Number(a.pendingFormationRecovery||0)):0;
  readyAt[a.id]=a.id===actorId?clock+(100+recovery-Math.min(90,Math.max(0,Number(a.pendingGaugeAdvance||0))))/meterSpeed(a):clock+Math.max(0,(readyAt[a.id]??clock)-clock)*meterSpeed(old)/meterSpeed(a);
 }
 const turns={...before.gauge.turns,[actorId]:Number(before.gauge.turns?.[actorId]||0)+1};
 const combatants=after.combatants.map(a=>{let next=a.id===actorId?clearFormationRecovery(a):a;return next.hp>0&&next.emergencyStabilizationUsed?{...next,emergencyStabilizationUsed:false,emergencyStabilizationUntil:null}:next;});
 return orderGauge({...after,combatants,gauge:{clock,readyAt,turns},round:1+Math.min(...combatants.filter(a=>a.hp>0&&!a.noIndependentTurn).map(a=>turns[a.id]||0))});
}

export function releaseChance(actor,target,bonus=0){const id=releasableIllusions(target)[0],strength=Number(target?.conditions?.[id]?.strength||60);return Math.round(Math.max(35,Math.min(90,65+(illusionStat(actor,'Control')+illusionStat(target,'Resolve')*.25-strength)*.25+bonus)));}

export function expireFootingAtOwnTurn(actor){return actor?.footingProtection&&Number(actor.conditionTurn||0)>actor.footingProtection.armedAt?{...actor,footingProtection:null}:actor;}


export const isOffensiveAction=action=>action?.targetType==='enemy'&&!['quiet-footfall','call-opening','toxin-assess'].includes(action.effect);
export const calledOpeningApplies=(actor,target,action)=>action?.basePower>0&&hasCondition(target,'called-opening')&&target.conditions['called-opening'].callerSide===actor.side&&target.conditions['called-opening'].callerId!==actor.id&&actor.side!==target.side;
export const dustMarkApplies=(actor,target,action)=>action?.basePower>0&&action.formula==='weapon'&&action.tags?.includes('Ranged')&&hasCondition(target,'dust-mark')&&!hasCondition(target,'wet')&&target.conditions['dust-mark'].callerSide===actor.side&&actor.side!==target.side;
const contactAttempt=action=>!!(action?.tags?.includes('Contact')||action?.formula==='taijutsu'&&!action?.tags?.includes('Reach')&&!action?.tags?.includes('Ranged')||action?.formula==='weapon'&&!action?.tags?.includes('Reach')&&!action?.tags?.includes('Ranged'));
export const coordinationOpeningApplies=(actor,target,action)=>action?.basePower>0&&contactAttempt(action)&&hasCondition(target,'coordination-opening')&&target.conditions['coordination-opening'].callerSide===actor.side&&target.conditions['coordination-opening'].callerId!==actor.id&&actor.side!==target.side;
export const commandedStrikeApplies=(actor,action)=>action?.basePower>0&&(contactAttempt(action)||action.tags?.includes('Reach'))&&hasCondition(actor,'commanded-strike');
export const huntOrderApplies=(actor,target,action)=>commandedStrikeApplies({...actor,conditions:{...actor.conditions,'commanded-strike':actor.conditions?.['hunt-order']}},action)&&hasCondition(target,'mark-prey');
export const linkedOpeningApplies=(actor,target,action)=>action?.basePower>0&&(contactAttempt(action)||action.tags?.includes('Reach'))&&hasCondition(target,'linked-opening')&&target.conditions['linked-opening'].callerSide===actor.side&&target.conditions['linked-opening'].callerId!==actor.id&&actor.side!==target.side;
export const conditionalAccuracyBonus=(target,action)=>action?.accuracyBonusIfCondition?.id&&hasCondition(target,action.accuracyBonusIfCondition.id)?Number(action.accuracyBonusIfCondition.bonus||0):0;
export const attackAccuracyBonus=(actor,target,action)=>Math.max(weaponOpeningApplies(actor,target,action)?10:0,falseOpeningBonus(actor,target,action),accuracyBonus(actor,action),calledOpeningApplies(actor,target,action)||dustMarkApplies(actor,target,action)||coordinationOpeningApplies(actor,target,action)||linkedOpeningApplies(actor,target,action)||commandedStrikeApplies(actor,action)||huntOrderApplies(actor,target,action)?10:0,conditionalAccuracyBonus(target,action));
export function breakQuietPreparations(combatants,actor,action){
 if(!isOffensiveAction(action))return combatants;
 return combatants.map(a=>a.conditions?.['veiled-target']?.source==='footwork'&&a.conditions['veiled-target'].casterId===actor.id?removeCondition(a,'veiled-target'):a);
}
