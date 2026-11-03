import {sealE as E,chakraOutput,dampeningFactor} from './sealing.js';
import {applyCondition,hasCondition} from './combatConditions.js';
import {absorbSummonBarrier} from './summonGuard.js';
import {sensoryVisibleTo} from './sensory.js';
const bands=['Front','Mid','Back'],band=a=>bands.includes(a?.formationBand)?a.formationBand:'Front';
const conscious=a=>a?.hp>0&&!a.incapacitated&&!a.casting&&!['sleep','freeze','stun'].some(k=>hasCondition(a,k));
export const cinderBand=a=>bands.includes(a?.cinderBandChoice)?a.cinderBandChoice:'Front';
const spent=(s,m,recipient)=>(s.combatants||[]).some(a=>a.cinderSpent?.[m.id]||a.cinderReceipts?.[m.id])||recipient?.cinderReceipts?.[m.id];
export const activeCinderMines=s=>(s?.combatants||[]).flatMap(a=>a.cinderMine?.armed&&!spent(s,a.cinderMine)?[a.cinderMine]:[]);
export const mineVisible=(a,m)=>a?.id===m.ownerId||!!a?.cinderDetected?.[m.id];
export const visibleCinderMines=(s,a)=>activeCinderMines(s).filter(m=>mineVisible(a,m));
export function knownMineOnPath(s,a,to){const from=bands.indexOf(band(a)),end=bands.indexOf(to);if(end<0||from===end)return false;const entered=[];for(let i=from;i!==end;i+=Math.sign(end-from))entered.push(bands[i+Math.sign(end-from)]);return visibleCinderMines(s,a).some(m=>m.side===a.side&&m.ownerSide!==a.side&&entered.includes(m.band));}
export const selectedCinderMine=(s,a)=>visibleCinderMines(s,a).find(m=>(!a.cinderMineChoice||m.id===a.cinderMineChoice)&&m.ownerSide!==a.side&&m.side===a.side&&m.band===band(a))||null;
export const detonationTarget=(s,a,t)=>{const m=activeCinderMines(s).find(m=>m.ownerId===a?.id);return m&&t?.hp>0&&t.side===m.side&&band(t)===m.band&&sensoryVisibleTo(a,t)?m:null;};
const utility={category:'Tactics',type:'Tactics',tab:'Tactics',menu:'Fight',formula:'support',pose:'idle',targetType:'self',basePower:0,accuracyBase:100,cost:0,handSigns:0,cooldown:0,tags:['Utility'],cinderUtility:true};
export const CINDER_UTILITIES=[
 {...utility,id:'inspect-cinder-traps',label:'Inspect Traps',effect:'cinder-inspect',description:'Spend a main action inspecting the selected allied band. Perception/Sensory contests concealed Cinder Mines; no exact hidden information on failure.'},
 {...utility,id:'disarm-cinder-mine',label:'Disarm Cinder Mine',effect:'cinder-disarm',description:'Spend a main action on a detected hostile mine in your current band. Control/Tools contest; failure leaves it armed.'},
 {...utility,id:'detonate-cinder-mine',label:'Detonate Cinder Mine',effect:'cinder-detonate',targetType:'enemy',description:'Spend your main action to detonate your live mine against one currently targetable occupant of its band. One charge; no extra Chakra.'}
];
export function cinderCommands(s,a){if(!s||!a||a.kind==='puppet'||a.kind==='summon')return [];return CINDER_UTILITIES.filter(m=>m.effect==='cinder-inspect'||m.effect==='cinder-disarm'&&visibleCinderMines(s,a).some(f=>f.ownerSide!==a.side&&f.band===band(a)&&f.side===a.side)||m.effect==='cinder-detonate'&&s.combatants.some(t=>detonationTarget(s,a,t)));}
export function cinderReason(s,a,m,t=null){if(!m?.cinderUtility)return null;if(!conscious(a)||['puppet','summon'].includes(a.kind))return 'Requires a conscious free human action.';
 if(m.effect==='cinder-disarm'&&!selectedCinderMine(s,a))return 'Select a detected hostile mine in your current band.';
 if(m.effect==='cinder-detonate'&&!(t?detonationTarget(s,a,t):s.combatants.some(t=>detonationTarget(s,a,t))))return 'No legal occupant of your live mine band.';return null;}
export function placeCinderMine(a,m,logs=[]){const where=m.committedCinderBand||cinderBand(a);if(!bands.includes(where))return false;const revision=Number(a.cinderRevision||0)+1;a.cinderRevision=revision;
 a.cinderMine={id:a.id+':cinder:'+revision,ownerId:a.id,ownerSide:a.side,side:a.side==='ally'?'enemy':'ally',band:where,armed:true,power:chakraOutput(a,{...m,basePower:24},24*(1+.004*E(a.stats?.Control)+.003*E(a.disciplines?.Ninjutsu))),concealment:.6*E(a.stats?.Control)+.4*E(a.stats?.Perception)};
 logs.push(a.side==='ally'?a.name+' arms a Cinder Mine in enemy '+where+'.':a.name+' completes a concealed Fire setup.');return true;}
export function detonateMine(s,m,t,logs=[],roll=Math.random){if(!m||spent(s,m,t)||t.hp<=0)return false;t.cinderReceipts={...t.cinderReceipts,[m.id]:true};
 const wet=hasCondition(t,'wet'),incoming=Math.round(m.power*(wet?.75:1)*dampeningFactor(s,t,{element:'Fire'})),damage=Math.min(t.hp,absorbSummonBarrier(t,incoming,logs,s,{element:'Fire',zone:true,tags:['Zone']}));
 t.hp-=damage;if(damage)t.disguise=null;if(damage>0&&t.hp>0&&!wet&&!t.burnImmune&&roll()<.45)Object.assign(t,applyCondition(t,'burn','chakra',{turns:2}));if(t.hp<=0)t.pose='ko';
 logs.push('Cinder Mine detonates on '+t.name+': '+damage+' Fire HP damage; charge spent.');return true;}
export function cinderEntry(s,a,from,to,logs=[],roll=Math.random){if(from===to||a.hp<=0)return;const mines=activeCinderMines(s);if(!mines.length)return;a.trapMovementRevision=Number(a.trapMovementRevision||0)+1;
 for(const m of mines.filter(m=>m.side===a.side&&m.band===to)){detonateMine(s,m,a,logs,roll);if(a.hp<=0)break;}}
const chance=(score,difficulty)=>Math.max(10,Math.min(90,50+.5*(score-difficulty)));
export function inspectCinder(s,a,logs=[],roll=Math.random){let found=0;for(const m of activeCinderMines(s).filter(m=>m.side===a.side&&m.band===cinderBand(a)&&m.ownerSide!==a.side&&!mineVisible(a,m))){if(roll()*100<chance(.6*E(a.stats?.Perception)+.4*E(a.sensoryProficiency),m.concealment)){a.cinderDetected={...a.cinderDetected,[m.id]:true};found++;}}
 logs.push(found?a.name+' detects '+found+' Cinder Mine(s).':a.name+' confirms no new traps; this does not prove the band is safe.');}
export function disarmCinder(s,a,logs=[],roll=Math.random){const m=selectedCinderMine(s,a);if(!m)return false;const success=roll()*100<chance(.5*E(a.stats?.Control)+.5*E(a.tool),m.concealment);if(success)a.cinderReceipts={...a.cinderReceipts,[m.id]:true};logs.push(a.name+(success?' disarms the Cinder Mine.':' fails to disarm; the mine remains armed.'));return success;}
export function commitCinderReceipts(actors){for(const a of actors)if(a.cinderReceipts){for(const id of Object.keys(a.cinderReceipts)){const owner=actors.find(o=>o.cinderMine?.id===id);if(owner)owner.cinderSpent={...owner.cinderSpent,[id]:true};}delete a.cinderReceipts;}}
