import {suppressedOutput} from './sealing.js';
import {formationBandOf} from './formation.js';
const bands=['Front','Mid','Back'];
export function wallBand(actor,action) {
 const origin=formationBandOf(actor), selected=actor?.wallBandChoice;
 if(!bands.includes(selected)||action?.wallProfile==='stone-rampart'&&Math.abs(bands.indexOf(origin)-bands.indexOf(selected))>1)return origin;
 return selected;
}
export const wallClock=s=>Number(s?.gauge?.clock||0);
export function wallAction(action,state){if(action?.effect!=='band-wall'||action.environmentPrepared)return action;return {...action,environmentPrepared:true,cost:action.cost+(action.element==='Water'&&state?.environment?.waterSource!==true?6:0)};}
export function wallReason(state,actor,action){
 if(action?.effect!=='band-wall'||action.element!=='Earth')return null;
 if(state?.environment?.groundAvailable===false||actor?.grounded===false||actor?.airborne===true)return `${action.label} requires suitable ground.`;
 if(action.wallProfile==='stone-rampart'&&actor){
  const band=bands.indexOf(action.committedWallBand??wallBand(actor,action));
  if(band<0||Math.abs(bands.indexOf(formationBandOf(actor))-band)>1)return 'Stone Rampart must protect your own or an adjacent band.';
 }
 return null;
}
export const wallName=wall=>wall.profile==='stone-rampart'?'Stone Rampart':`${wall.element} Wall`;
export function wallIntegrityFor(actor,action){
 const starting=action.wallProfile==='stone-rampart'
  ? action.wallIntegrity+((.55*Number(actor.stats?.Chakra??50)+.45*Number(actor.stats?.Control??50))-50)*.2
  : action.wallIntegrity;
 return Math.round(starting*suppressedOutput(actor));
}
export function wallFor(walls,target,action,clock=0){
 const w=walls?.[`${target?.side}:${formationBandOf(target)}`];
 if(!w||w.integrity<=0||w.expiresAt<=clock||!(action.basePower>0)||action.bypassWall||action.tags?.includes('Bypass Wall')||action.zone)return null;
 if(w.profile==='stone-rampart'&&(!action.tags?.includes('Ranged')||action.area||action.damageOverTime||action.environmental))return null;
 if(w.element==='Water'&&!(action.element==='Fire'||action.tags?.includes('Ranged')||action.effect==='damage'))return null;
 return w;
}
export function wallMultiplier(w,action){return w.element==='Water'?(action.element==='Fire'?.5:['Earth','Lightning'].includes(action.element)||action.tags?.includes('Heavy')?1.5:1):action.element==='Lightning'?1.5:action.tags?.includes('Heavy')?1.25:1;}
export function absorbBandWall(walls,target,action,damage,clock=0,logs=[],{precise=false}={}){
 const w=wallFor(walls,target,action,clock);if(!w||damage<=0)return damage;
 const multiplier=wallMultiplier(w,action),incoming=precise?damage:Math.round(damage),absorbed=Math.min(incoming,w.integrity/multiplier),spent=absorbed*multiplier;
 w.integrity=Math.max(0,w.integrity-spent);logs.push(`${wallName(w)} (${w.band}) absorbs ${Math.round(absorbed)} damage; ${Math.round(w.integrity)} shared integrity remains.`);
 return Math.max(0,precise?incoming-absorbed:Math.round(incoming-absorbed));
}
export function createBandWall(walls,actor,action,state){
 const band=action.committedWallBand||wallBand(actor,action),key=`${actor.side}:${band}`,clock=wallClock(state),old=walls[key],speed=Math.max(1,(Number(actor.stats?.Agility||0)+Number(actor.stats?.Perception||0)*.35));
 const fresh={element:action.element,band,side:actor.side,integrity:wallIntegrityFor(actor,action),expiresAt:clock+200/speed,sourceId:actor.id,...(action.wallProfile?{profile:action.wallProfile}:{})};
 if(old?.expiresAt>clock&&old.integrity>0){fresh.expiresAt=Math.max(fresh.expiresAt,old.expiresAt);if(old.integrity>fresh.integrity){fresh.integrity=old.integrity;fresh.element=old.element;if(old.profile||fresh.profile)fresh.sourceId=old.sourceId;if(old.profile)fresh.profile=old.profile;else delete fresh.profile;}}
 walls[key]=fresh;return fresh;
}
export const wallRows=state=>Object.values(state?.bandWalls||{}).filter(w=>w.integrity>0&&w.expiresAt>wallClock(state));
const base={category:'Ninjutsu',type:'Ninjutsu',tab:'Ninjutsu',menu:'Fight',targetType:'self',targetLabel:'One selected friendly formation band',basePower:0,accuracyBase:100,formula:'support',pose:'ninjutsu',rank:'C',tp:2,cooldown:2,handSigns:0,combatUsable:true,minimumDiscipline:35,requiredEquipment:[],effect:'band-wall',tags:['Ninjutsu','Defensive'],duration:'2 nominal caster turns; shared pool until broken'};
export const WALL_CATALOGUE=[
 {...base,id:'water-wall',sourceId:'NIN-212',label:'Water Wall',element:'Water',branch:'Water',cost:10,wallIntegrity:32,prerequisiteText:'Water affinity; basic Water shaping',description:'Create one shared32-integrity wall in a friendly band. Eligible Fire and ranged/chakra projectiles hit the wall before personal defense. Fire spends half integrity; Earth/Lightning/heavy packets spend1.5×. Base10 Chakra with a confirmed source,16 when creating the water. No automatic Wet or per-ally shield.'},
 {...base,id:'earth-wall',sourceId:'NIN-311',label:'Earth Wall',element:'Earth',branch:'Earth',cost:12,wallIntegrity:40,prerequisiteText:'Earth affinity; suitable ground; basic Earth shaping',description:'Create one shared40-integrity wall in a friendly band. Eligible direct pressure hits the wall before personal defense. Lightning spends1.5× integrity; Heavy spends1.25×. Explicit wall bypass and ongoing zones ignore it. Does not block formation movement or grant individual shields.'}
];
export const WALL_ACTIONS=Object.fromEntries(WALL_CATALOGUE.map(t=>[t.label,t]));

