import {barrierEnvelope} from './puppetEffects.js';
import {conscious} from './summonSupport.js';
import {formationBandOf} from './formation.js';
import {meterSpeed} from './combatConditions.js';
import {suppressedOutput} from './sealing.js';
export const isDead=a=>!!a&&(a.dead===true||a.deceased===true||a.status==='dead'||a.lifeState==='dead');
export const cocoonEligible=(a,t)=>conscious(a)&&!!t&&a.side===t.side&&t.hp===0&&!isDead(t)&&!['puppet','summon'].includes(t.kind)&&!t.kannaCocoonUsed;
export const sanctuaryBand=a=>['Front','Mid','Back'].includes(a?.wallBandChoice)?a.wallBandChoice:formationBandOf(a);
export function placeSanctuary(a,m){a.sanctuaryWard={band:m.committedWallBand||sanctuaryBand(a),side:a.side,integrity:Math.round(36*suppressedOutput(a)),until:Number(a.conditionTurn||0)+3};}
export function sanctuaryOwner(s,t,m={}){if(m.bypassBarrier||m.tags?.includes('Bypass Barrier'))return null;return s?.combatants?.find(a=>a.hp>0&&a.summonId==='SUM-015'&&a.sanctuaryWard?.integrity>0&&Number(a.conditionTurn||0)<a.sanctuaryWard.until&&a.sanctuaryWard.side===t?.side&&a.sanctuaryWard.band===formationBandOf(t));}
export function applyCocoon(a,t,s){
 t.kannaCocoonUsed=true;t.incapacitated=true;
 const until=Number(s.gauge?.clock||0)+300/meterSpeed(t);
 t.emergencyStabilizationUntil=Math.max(Number(t.emergencyStabilizationUntil||0),until);
 t.kannaCocoon={ownerId:a.id,until};
 const old=t.conditions?.barrier,revision=Number(t.conditionRevision||0)+1;
 const layers=old?.remaining>0?(old.layers||[{...old}]):[];
 const barrier=barrierEnvelope({...old,source:old?.source||'summon',damageOnly:old?.damageOnly??true,revision},[...layers,{source:'summon',sourceAction:'kanna-cocoon',colonyOwnerId:a.id,integrity:Math.round(18*suppressedOutput(a)),remaining:3,expiresAt:until,sourceRevision:revision}]);
 t.conditionRevision=revision;t.conditions={...t.conditions,barrier};
}
export const SANCTUARY_ACTIONS=[
 {id:'kanna-ward',label:'Sanctuary Ward',category:'Ninjutsu',type:'Ninjutsu',formula:'support',pose:'cast',targetType:'self',effect:'sanctuary-ward',handSigns:0,cost:9,cooldown:3,basePower:0,tags:['Summon','Support'],description:'One selected allied band: one shared 36-integrity Barrier until broken or 2 subsequent Kanna turns. Entrants share remaining protection; leaving loses it. Costs9 own Chakra,CD3. Does not add to personal Barrier integrity.'},
 {id:'kanna-cocoon',label:'Emergency Cocoon',category:'Ninjutsu',type:'Ninjutsu',formula:'support',pose:'cast',targetType:'ally',effect:'sanctuary-cocoon',handSigns:0,cost:8,cooldown:3,basePower:0,tags:['Summon','Support'],description:'One living 0-HP ally in any band: Stabilize for3 nominal target turns plus Barrier18. Remains0HP/incapacitated,no revival. Once per recipient per encounter,even after dismissal. Costs8 own Chakra,CD3.'},
 {id:'kanna-pellet',label:'Mucus Pellet',category:'Ninjutsu',type:'Ninjutsu',formula:'ninjutsu',pose:'cast',targetType:'enemy',handSigns:0,cost:0,cooldown:0,basePower:5,accuracyBase:82,tags:['Summon','Ranged'],description:'Ranged Power5/Accuracy82 fallback,no status rider.'}
];

export function expireCocoons(s){const clock=Number(s?.gauge?.clock||0);return {...s,combatants:s.combatants.map(a=>{const b=a.conditions?.barrier;if(!b?.layers?.some(l=>l.sourceAction==='kanna-cocoon'&&l.expiresAt<=clock))return a;const barrier=barrierEnvelope(b,b.layers.filter(l=>l.sourceAction!=='kanna-cocoon'||l.expiresAt>clock)),conditions={...a.conditions};if(barrier)conditions.barrier=barrier;else delete conditions.barrier;return {...a,conditions};})};}
