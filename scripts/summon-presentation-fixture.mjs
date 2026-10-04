import * as combat from '../src/combat.js';
import {playerCallSummon} from '../src/combatTimeline.js';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensurePrototypeVisuals} from '../src/geninAssets.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {beginSummonEncounter,createSummonMissionState,summonActorId} from '../src/summoning.js';
import {orderGauge} from '../src/combatConditions.js';
export const unit=(s,id)=>s.combatants.find(a=>a.id===id);
export function fixture(id='SUM-002') {
 const seed='summon-presentation-v84-'+id;
 const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed,day:1,jonin:{name:'Sensei',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Summoning',affinity:'Wind',knownTechniques:['Guard'],summoning:{knownSummonIds:[id]}},squad:generateSquad(seed)})));
 let state=combat.createCombat(run);
 state.summonState=beginSummonEncounter(createSummonMissionState([id]),[id]);
 const ready=id=>{state=orderGauge({...state,gauge:{...state.gauge,clock:0,readyAt:Object.fromEntries(state.combatants.map((a,i)=>[a.id,a.id===id?0:a.id==='player-jonin'?1:1000+i]))}});};
 ready('player-jonin');state=playerCallSummon(state,id);
 const actorId=summonActorId(id),targetId=state.combatants.find(a=>a.side==='enemy').id;
 Object.assign(unit(state,targetId),{formationBand:'Front',stats:{...unit(state,targetId).stats,Strength:24,Agility:24}});
 ready(actorId);return {run,state,actorId,targetId};
}
export function withRoll(value,fn){const old=Math.random;Math.random=()=>value;try{return fn();}finally{Math.random=old;}}
export const scenarios=[
 {key:'rescue',sum:'SUM-002',id:'gamae-rescue-tongue',setup:f=>{f.targetId='player-jonin';unit(f.state,f.targetId).formationBand='Front';}},
 {key:'lash',sum:'SUM-002',id:'gamae-tongue-lash'},
 {key:'pull-shift',sum:'SUM-002',id:'gamae-tongue-pull',setup:f=>{unit(f.state,f.targetId).formationBand='Back';}},
 {key:'pull-delay',sum:'SUM-002',id:'gamae-tongue-pull'},
 {key:'snare',sum:'SUM-002',id:'gamae-tongue-snare'},
 {key:'resisted',sum:'SUM-002',id:'gamae-tongue-snare',roll:.99999},
 {key:'clone',sum:'SUM-002',id:'gamae-tongue-snare',setup:f=>{unit(f.state,f.targetId).cloneDecoy={expiresAt:99};}},
 {key:'stronger-bind',sum:'SUM-002',id:'gamae-tongue-snare',setup:f=>{unit(f.state,f.targetId).conditions={bind:{remaining:2,strength:55,source:'physical',revision:3}};}},
 {key:'fang',sum:'SUM-008',id:'seki-venom-fang'},
 {key:'advance-strike',sum:'SUM-008',id:'seki-coiling-advance',setup:f=>{f.targetId=f.actorId;unit(f.state,f.actorId).formationBand='Mid';}},
 {key:'advance-only',sum:'SUM-008',id:'seki-coiling-advance',setup:f=>{f.targetId=f.actorId;unit(f.state,f.actorId).formationBand='Back';}},
 {key:'coil',sum:'SUM-008',id:'seki-constricting-coil'},
 {key:'protect',sum:'SUM-008',id:'seki-constricting-coil',setup:f=>{const t=unit(f.state,f.targetId),guardian=f.state.combatants.find(a=>a.side===t.side&&a.id!==t.id);t.conditions={protect:{remaining:1,protectorId:guardian.id,interceptsControl:true,contactOnly:true}};guardian.formationBand='Front';guardian.stats={...guardian.stats,Strength:60,Agility:60};guardian.conditions={poison:{remaining:3,tickDamage:3}};}},
 {key:'screened',sum:'SUM-008',id:'seki-constricting-coil',invalid:true,setup:f=>{unit(f.state,f.targetId).formationBand='Back';}},
];
