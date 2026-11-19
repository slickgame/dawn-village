import {applyCondition,removeCondition,meterSpeed} from './combatConditions.js';
import {windPath,moveThroughWindPath,windPullChance} from './windMovement.js';
import {consumeSealingAnchor,chakraOutput,sealE as E} from './sealing.js';
import {resolveElementalPacket} from './elementalPacket.js';
import {formationMovementBlocked} from './formation.js';
import {lightningConductive, lightningNumbChance, lightningPrecision, isWetForLightning, staticFieldPower} from './canonicalLightning.js';
import {breakHidden} from './stealth.js';
import {sensoryVisibleTo} from './sensory.js';
const bands=['Front','Mid','Back'];
export const terrainChoice=a=>({band:bands.includes(a?.terrainBandChoice)?a.terrainBandChoice:'Mid',side:['ally','enemy'].includes(a?.terrainSideChoice)?a.terrainSideChoice:a.side==='ally'?'enemy':'ally',direction:a?.terrainDirectionChoice==='Front'?'Front':'Back'});
export const activeElementalTerrain=s=>(s.combatants||[]).flatMap(a=>(a.elementalFields||[]).filter(f=>f.expiresAt>Number(s.gauge?.clock||0)));
export function terrainReason(s,a,m){if(!['slick-ground','ground-shift'].includes(m?.id))return null;if(s?.environment?.groundAvailable===false||a?.airborne||a?.grounded===false)return 'Requires connected suitable ground.';const c=m.committedTerrain||terrainChoice(a);if(!bands.includes(c.band)||!['ally','enemy'].includes(c.side)||!['Front','Back'].includes(c.direction))return 'Invalid committed terrain geometry.';if(m.id==='ground-shift'&&!bands[bands.indexOf(c.band)+(c.direction==='Front'?-1:1)])return 'No formation band in that direction.';return null;}
const bandOf=actor=>actor?.formationBand||'Front';
const grounded=actor=>actor?.hp>0&&!actor.airborne&&actor.grounded!==false;
export const staticFieldBand=actor=>actor?.staticFieldBandChoice??'Mid';
const observationClock=state=>Number(state.terrainObservationClock??
 Math.max(state.gauge?.clock||0,state.gauge?.readyAt?.[state.order?.[state.turnIndex]]||0));
export function staticFieldReason(state,actor,action){
 if(action?.effect!=='static-field')return null;
 if(state?.environment?.groundAvailable===false||!grounded(actor))return 'Static Field requires connected ground.';
 if(!bands.includes(action?.committedStaticBand??staticFieldBand(actor)))return 'Choose a formation band for Static Field.';
 return null;
}
export function staticFieldPlan(state,actor,action){
 if(!state||staticFieldReason(state,actor,action))return null;
 const band=action.committedStaticBand??staticFieldBand(actor);
 const targets=state.combatants.filter(target=>grounded(target)&&bandOf(target)===band&&
   (target.side===actor.side||sensoryVisibleTo(actor,target)));
 return {band,targets,power:chakraOutput(actor,action,staticFieldPower(actor,action.basePower))};
}
export function activeStaticFields(state){
 const clock=observationClock(state);
 return activeElementalTerrain(state).filter(field=>field.kind==='static-field'&&field.expiresAt>clock);
}
const staticPacket={id:'static-field-pulse',element:'Lightning',basePower:8,area:true,zone:true,environmental:true,damageOverTime:true,tags:['Ninjutsu','AoE']};
function exposeStaticField(state,target,fields,logs,roll,onDamage){
 const turn=Number(target.conditionTurn||0);
 if(!grounded(target)||target.staticFieldExposedTurn===turn)return;
 const field=fields.filter(row=>row.band===bandOf(target)).sort((a,b)=>b.power-a.power)[0];
 if(!field)return;
 // One receipt per recipient turn across placement, entry, turn start and reload.
 target.staticFieldExposedTurn=turn;
 const conductive=lightningConductive(state,target,field.band);
 const power=field.power*(conductive&&!isWetForLightning(target)?1.2:1);
 const result=resolveElementalPacket(state,target,staticPacket,power,logs);
 if(!result.damage)return;
 onDamage?.(target,result.damage,field);
 Object.assign(target,breakHidden(target));
 target.interruptSource={actorId:field.ownerId,side:field.ownerSide,revision:Number(target.interruptSource?.revision||0)+1};
 logs.push(`${target.name} takes ${result.damage} HP from Static Field${conductive?' (conductive exposure)':''}.`);
 if(target.hp<=0||target.controlImmune)return;
 Object.assign(target,applyCondition(target,'accuracy-down','chakra',{turns:2,power:conductive?10:5,sourceTag:'static-field'}));
 if(roll()*100<lightningNumbChance(field.precision,target,conductive,35)){
  Object.assign(target,applyCondition(target,'slow','chakra',{turns:2,power:conductive?.2:.1,sourceTag:'numb'}));
  logs.push(`${target.name} is numbed by Static Field.`);
 }
}
export function placeStaticField(state,actor,action,logs=[],roll=Math.random,onDamage){
 const plan=staticFieldPlan(state,actor,action);
 if(!plan)return false;
 actor.terrainRevision=Number(actor.terrainRevision||0)+1;
 const field={id:`${actor.id}:static:${actor.terrainRevision}`,kind:'static-field',band:plan.band,
   ownerId:actor.id,ownerSide:actor.side,power:plan.power,precision:lightningPrecision(actor),
   expiresAt:observationClock(state)+200/Math.max(1,meterSpeed(actor))};
 actor.elementalFields=[...(actor.elementalFields||[]).filter(row=>row.kind!==field.kind),field];
 logs.push(`${actor.name} electrifies ${field.band} for two nominal caster turns. Both sides are exposed.`);
 const fields=activeStaticFields(state).filter(row=>row.band===field.band);
 for(const target of state.combatants)exposeStaticField(state,target,fields,logs,roll,(recipient,damage,source)=>{
  if(source===field)onDamage?.(recipient,damage);
 });
 return true;
}
function exposeSlickTerrain(s,a,roll=Math.random){
 if(a.hp<=0||a.airborne||a.grounded===false)return;
 for(const f of activeElementalTerrain(s).filter(f=>f.kind==='slick'&&f.band===(a.formationBand||'Front'))){
  // Once per recipient opportunity: reload and repeated entry cannot reroll.
  const token=String(a.conditionTurn||0);if(a.terrainExposure?.[f.id]===token)continue;
  a.terrainExposure={...a.terrainExposure,[f.id]:token};Object.assign(a,applyCondition(removeCondition(a,'burn'),'wet','water',{turns:2}));
  if(!a.controlImmune&&roll()<.35)Object.assign(a,applyCondition(a,'slow','physical',{turns:1,power:.1}));
 }
}
export function exposeElementalTerrain(s,a,roll=Math.random,logs=[]){
 exposeSlickTerrain(s,a,roll);
 exposeStaticField(s,a,activeStaticFields(s),logs,roll);
}
export function placeSlickGround(s,a,m,logs=[]){
 const c=m.committedTerrain||terrainChoice(a);if(!bands.includes(c.band)||terrainReason(s,a,m))return false;
 a.terrainRevision=Number(a.terrainRevision||0)+1;
 const f={id:a.id+':slick:'+a.terrainRevision,kind:'slick',band:c.band,ownerId:a.id,ownerSide:a.side,expiresAt:Number(s.gauge?.clock||0)+200/Math.max(1,meterSpeed(a))};
 a.elementalFields=[...(a.elementalFields||[]).filter(f=>f.kind!=='slick'),f];
 for(const t of s.combatants)exposeSlickTerrain(s,t);
 logs.push(`${a.name} creates Slick Ground in ${c.band}; both sides are exposed.`);return true;
}
export function shiftGround(s,a,m,logs=[],roll=Math.random,onDamage){
 if(terrainReason(s,a,m))return false;const c=m.committedTerrain||terrainChoice(a),to=bands[bands.indexOf(c.band)+(c.direction==='Front'?-1:1)];if(!to)return false;
 for(const t of s.combatants.filter(t=>t.hp>0&&t.side===c.side&&(t.formationBand||'Front')===c.band&&!t.airborne&&t.grounded!==false)){
  const friendly=t.side===a.side;
  if(!friendly){
   const hit=resolveElementalPacket(s,t,{id:'ground-shift',element:'Earth',basePower:8,area:true,targetType:'enemy',tags:['Ninjutsu','AoE']},8*(1+E(a.stats?.Control)/100)*(1+.004*E(a.disciplines?.Ninjutsu)),logs);
   if(hit.damage>0)onDamage?.(t,hit.damage);
   if(hit.substituted||t.hp<=0)continue;
  }
  if(!friendly&&(t.controlImmune||roll()*100>=windPullChance(a,t,60)))continue;
  if(!windPath(s,t,to)||formationMovementBlocked(t,{forced:true})||t.forcedMovementImmune||t.anchored||!friendly&&consumeSealingAnchor(t,logs))continue;
  moveThroughWindPath(s,t,to,logs,roll);logs.push(`${a.name} shifts ${t.name} to ${to}.`);
 }
 return true;
}
const base={category:'Ninjutsu',type:'Ninjutsu',tab:'Ninjutsu',menu:'Fight',targetType:'self',formula:'support',pose:'ninjutsu',combatUsable:true,requiredEquipment:[],basePower:0,accuracyBase:100,cooldown:2,handSigns:0,tags:['Ninjutsu','Terrain']};
export const TERRAIN_CATALOGUE=[
 {...base,id:'slick-ground',sourceId:'NIN-213',label:'Slick Ground',rank:'C',tp:2,element:'Water',branch:'Water',cost:8,minimumDiscipline:35,requires:'water-bullet',effect:'slick-ground',description:'Flood one band for2 nominal caster turns. Grounded occupants on BOTH sides gain Wet2 turns and35% working Slow10%/1 turn. No HP damage; requires suitable ground. Saved exposure gates prevent rerolls.',targetLabel:'Selected band / both sides'},
 {...base,id:'ground-shift',sourceId:'NIN-314',label:'Ground Shift',rank:'B',tp:3,element:'Earth',branch:'Earth',cost:15,handSigns:4,minimumDiscipline:50,requiresAny:['earth-wall','mud-bind'],prerequisiteText:'Earth Wall or Mud Bind · Earth affinity · Ninjutsu 50',effect:'ground-shift',description:'Shift grounded occupants of one selected side/band exactly1 band Frontward or Backward. Willing allies move without damage/contest; enemies receive Power8 Earth pressure and separately resist at60 base. Anchors, blocked terrain and hazards apply. Cover reconstruction remains tracked.',targetLabel:'Selected side and band / one-step direction'}
];
export const TERRAIN_ACTIONS=Object.fromEntries(TERRAIN_CATALOGUE.map(m=>[m.label,m]));
