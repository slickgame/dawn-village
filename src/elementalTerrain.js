import {applyCondition,removeCondition,meterSpeed} from './combatConditions.js';
import {windPath,moveThroughWindPath,windPullChance} from './windMovement.js';
import {consumeSealingAnchor} from './sealing.js';
import {sealE as E} from './sealing.js';
import {resolveElementalPacket} from './elementalPacket.js';
import {formationMovementBlocked} from './formation.js';
const bands=['Front','Mid','Back'];
export const terrainChoice=a=>({band:bands.includes(a?.terrainBandChoice)?a.terrainBandChoice:'Mid',side:['ally','enemy'].includes(a?.terrainSideChoice)?a.terrainSideChoice:a.side==='ally'?'enemy':'ally',direction:a?.terrainDirectionChoice==='Front'?'Front':'Back'});
export const activeElementalTerrain=s=>(s.combatants||[]).flatMap(a=>(a.elementalFields||[]).filter(f=>f.expiresAt>Number(s.gauge?.clock||0)));
export function terrainReason(s,a,m){if(!['slick-ground','ground-shift'].includes(m?.id))return null;if(s?.environment?.groundAvailable===false||a?.airborne||a?.grounded===false)return 'Requires connected suitable ground.';const c=m.committedTerrain||terrainChoice(a);if(!bands.includes(c.band)||!['ally','enemy'].includes(c.side)||!['Front','Back'].includes(c.direction))return 'Invalid committed terrain geometry.';if(m.id==='ground-shift'&&!bands[bands.indexOf(c.band)+(c.direction==='Front'?-1:1)])return 'No formation band in that direction.';return null;}
export function exposeElementalTerrain(s,a,roll=Math.random){
 if(a.hp<=0||a.airborne||a.grounded===false)return;
 for(const f of activeElementalTerrain(s).filter(f=>f.kind==='slick'&&f.band===(a.formationBand||'Front'))){
  // Once per recipient opportunity: reload and repeated entry cannot reroll.
  const token=String(a.conditionTurn||0);if(a.terrainExposure?.[f.id]===token)continue;
  a.terrainExposure={...a.terrainExposure,[f.id]:token};Object.assign(a,applyCondition(removeCondition(a,'burn'),'wet','water',{turns:2}));
  if(!a.controlImmune&&roll()<.35)Object.assign(a,applyCondition(a,'slow','physical',{turns:1,power:.1}));
 }
}
export function placeSlickGround(s,a,m,logs=[]){
 const c=m.committedTerrain||terrainChoice(a);if(!bands.includes(c.band)||terrainReason(s,a,m))return false;
 a.terrainRevision=Number(a.terrainRevision||0)+1;
 const f={id:a.id+':slick:'+a.terrainRevision,kind:'slick',band:c.band,ownerId:a.id,ownerSide:a.side,expiresAt:Number(s.gauge?.clock||0)+200/Math.max(1,meterSpeed(a))};
 a.elementalFields=[...(a.elementalFields||[]).filter(f=>f.kind!=='slick'),f];
 for(const t of s.combatants)exposeElementalTerrain(s,t);
 logs.push(`${a.name} creates Slick Ground in ${c.band}; both sides are exposed.`);return true;
}
export function shiftGround(s,a,m,logs=[],roll=Math.random){
 if(terrainReason(s,a,m))return false;const c=m.committedTerrain||terrainChoice(a),to=bands[bands.indexOf(c.band)+(c.direction==='Front'?-1:1)];if(!to)return false;
 for(const t of s.combatants.filter(t=>t.hp>0&&t.side===c.side&&(t.formationBand||'Front')===c.band&&!t.airborne&&t.grounded!==false)){
  const friendly=t.side===a.side;
  if(!friendly){const hit=resolveElementalPacket(s,t,{id:'ground-shift',element:'Earth',basePower:8,area:true,targetType:'enemy',tags:['Ninjutsu','AoE']},8*(1+E(a.stats?.Control)/100)*(1+.004*E(a.disciplines?.Ninjutsu)),logs);if(hit.substituted||t.hp<=0)continue;}
  if(!friendly&&(t.controlImmune||roll()*100>=windPullChance(a,t,60)))continue;
  if(!windPath(s,t,to)||formationMovementBlocked(t,{forced:true})||t.forcedMovementImmune||t.anchored||!friendly&&consumeSealingAnchor(t,logs))continue;
  moveThroughWindPath(s,t,to,logs,roll);logs.push(`${a.name} shifts ${t.name} to ${to}.`);
 }
 return true;
}
const base={category:'Ninjutsu',type:'Ninjutsu',tab:'Ninjutsu',menu:'Fight',targetType:'self',formula:'support',pose:'ninjutsu',combatUsable:true,requiredEquipment:[],basePower:0,accuracyBase:100,cooldown:2,handSigns:0,tags:['Ninjutsu','Terrain']};
export const TERRAIN_CATALOGUE=[
 {...base,id:'slick-ground',sourceId:'NIN-213',label:'Slick Ground',rank:'C',tp:2,element:'Water',branch:'Water',cost:8,minimumDiscipline:35,requires:'water-bullet',effect:'slick-ground',description:'Flood one band for2 nominal caster turns. Grounded occupants on BOTH sides gain Wet2 turns and35% working Slow10%/1 turn. No HP damage; requires suitable ground. Saved exposure gates prevent rerolls.',targetLabel:'Selected band / both sides'},
 {...base,id:'ground-shift',sourceId:'NIN-314',label:'Ground Shift',rank:'B',tp:3,element:'Earth',branch:'Earth',cost:15,handSigns:4,minimumDiscipline:50,requires:'earth-wall',effect:'ground-shift',description:'Shift grounded occupants of one selected side/band exactly1 band Frontward or Backward. Willing allies move without damage/contest; enemies receive Power8 Earth pressure and separately resist at60 base. Anchors, blocked terrain and hazards apply. Cover reconstruction and alternative Mud Bind prerequisite remain tracked.',targetLabel:'Selected side and band / one-step direction'}
];
export const TERRAIN_ACTIONS=Object.fromEntries(TERRAIN_CATALOGUE.map(m=>[m.label,m]));
