import {windPath,moveThroughWindPath} from './windMovement.js';
import {oilRecovery} from './oilTerrain.js';
import {resolveToolMovement} from './toolFields.js';
import {routeReady} from './criticalCombat.js';
import {sensoryVisibleTo} from './sensory.js';
import {distanceRecovery} from './illusionStats.js';
// Three-band combat formation substrate.
// Undefined legacy bands intentionally read as Front so existing encounters keep their old targeting shape.
export const FORMATION_BANDS=['Front','Mid','Back'];
export const FORMATION_RECOVERY_PER_BAND=10;
const bandIndex=band=>FORMATION_BANDS.indexOf(band);
export const formationBandOf=actor=>FORMATION_BANDS.includes(actor?.formationBand)?actor.formationBand:'Front';
export function frontmostOccupiedBand(state,side){
 const living=(state?.combatants||[]).filter(actor=>actor.side===side&&actor.hp>0);
 for(const band of FORMATION_BANDS)if(living.some(actor=>formationBandOf(actor)===band))return band;
 return null;
}
export function formationMode(action){
 if(!action||action.targetType!=='enemy')return 'none';
 const tags=action.tags||[];
 if(action.bandGeometryOnly)return 'noncontact';
 if(tags.includes('Ranged'))return 'ranged';
 if(tags.includes('Reach'))return 'reach';
 if(tags.includes('Contact')||tags.includes('Melee'))return 'contact';
 if(action.formula==='taijutsu')return 'contact';
 if(action.formula==='weapon'&&!tags.includes('Ranged'))return 'contact';
 return 'noncontact';
}
export const formationMovementBlocked=(actor,{forced=false}={})=>!forced&&Number(actor?.conditions?.['sealing-bind']?.remaining||0)>0||!!actor?.formationMovementBlocked||['bind','restrained','immobilized'].some(id=>Number(actor?.conditions?.[id]?.remaining||0)>0);
function requiredBandFor(actor,mode){
 const band=formationBandOf(actor);
 if(mode==='contact')return 'Front';
 if(mode==='reach'&&band==='Back')return 'Mid';
 return band;
}
export function formationActionAvailabilityReason(actor,action){
 const mode=formationMode(action);
 if(!['contact','reach'].includes(mode))return null;
 const current=formationBandOf(actor),required=requiredBandFor(actor,mode);
 const bands=Math.max(0,bandIndex(current)-bandIndex(required));
 if(!bands)return null;
 if(formationMovementBlocked(actor))return 'Formation movement is blocked.';
 if(Number(actor?.formationShiftBandsThisTurn||0)+bands>2)return 'Formation shift limit reached for this turn.';
 return null;
}
export function formationPlanForAction(state,actor,action,target){
 const mode=formationMode(action);
 const base={legal:true,relevant:false,mode,originBand:formationBandOf(actor),destinationBand:formationBandOf(actor),bandsMoved:0,recoveryAdded:0,frontmostBand:null,targetBand:target?formationBandOf(target):null,reason:null};
 if(!actor||!action||action.targetType!=='enemy'||!target)return base;
 if(!action.area&&!sensoryVisibleTo(actor,target))return {...base,legal:false,relevant:true,reason:'Target is Hidden and not Detected by your squad.'};
 if(target.side===actor.side)return {...base,legal:false,relevant:true,reason:'Invalid target side.'};
 const frontmost=frontmostOccupiedBand(state,target.side),targetBand=formationBandOf(target),bypass=(action.tags||[]).includes('Bypass Front');
 if(['contact','reach'].includes(mode)&&!bypass&&frontmost&&targetBand!==frontmost)return {...base,legal:false,relevant:true,frontmostBand:frontmost,targetBand,reason:`Screened by the ${frontmost} band.`};
 const required=requiredBandFor(actor,mode);
 const origin=formationBandOf(actor);
 const bands=['contact','reach'].includes(mode)?Math.max(0,bandIndex(origin)-bandIndex(required)):0;
 const markedFree=!!(bands&&(action.freeAdvanceIfCondition&&Number(target?.conditions?.[action.freeAdvanceIfCondition]?.remaining||0)>0||action.basePower>0&&['contact','reach'].includes(mode)&&Number(actor.conditions?.['hunt-order']?.remaining||0)>0&&Number(target.conditions?.['mark-prey']?.remaining||0)>0));
 const recoveryAdded=Math.max(0,bands-(markedFree||actor.summonPassives?.includes('great-frog-leap')?1:0))*FORMATION_RECOVERY_PER_BAND+bands*distanceRecovery(actor)+oilRecovery(state,actor,origin,required);
 if(bands&&(actor.summonPassives?.includes('great-frog-leap')||['SUM-024','SUM-025'].includes(actor.summonId)||Number(actor.conditions?.['hunt-order']?.remaining||0)>0)&&!windPath(state,actor,required))return {...base,legal:false,relevant:true,reason:'Blocked formation boundary.'};
 if(bands&&formationMovementBlocked(actor))return {...base,legal:false,relevant:true,frontmostBand:frontmost,targetBand,destinationBand:required,bandsMoved:bands,recoveryAdded,reason:'Formation movement is blocked.'};
 if(Number(actor?.formationShiftBandsThisTurn||0)+bands>2)return {...base,legal:false,relevant:true,frontmostBand:frontmost,targetBand,destinationBand:required,bandsMoved:bands,recoveryAdded,reason:'Formation shift limit reached for this turn.'};
 return {...base,relevant:bands>0||actor.formationBand!=null||target.formationBand!=null,frontmostBand:frontmost,targetBand,destinationBand:required,bandsMoved:bands,recoveryAdded};
}
export function applyFormationPlan(state,actorId,plan,{free=false}={}){
 if(!plan?.legal||!plan.bandsMoved)return state;
 if(state.combatants.some(a=>a.id===actorId&&(a.summonPassives?.includes('great-frog-leap')||['SUM-024','SUM-025'].includes(a.summonId)||Number(a.conditions?.['hunt-order']?.remaining||0)>0)))return moveGreatFrog(state,actorId,plan.destinationBand,free?0:plan.recoveryAdded);
 return resolveToolMovement(state,{...state,combatants:(state.combatants||[]).map(actor=>actor.id===actorId?{...actor,formationBand:plan.destinationBand,formationShiftBandsThisTurn:Number(actor.formationShiftBandsThisTurn||0)+plan.bandsMoved,pendingFormationRecovery:Number(actor.pendingFormationRecovery||0)+(free?plan.bandsMoved*distanceRecovery(actor):plan.recoveryAdded)}:actor)});
}
export function shiftFormationActor(state,actorId,destination,{free=false}={}){
 const actor=(state?.combatants||[]).find(candidate=>candidate.id===actorId);
 if(!actor||!FORMATION_BANDS.includes(destination))return {ok:false,state,reason:'Invalid formation shift.'};
 const origin=formationBandOf(actor),bands=Math.abs(bandIndex(origin)-bandIndex(destination));
 if(!bands)return {ok:true,state,bandsMoved:0,recoveryAdded:0,originBand:origin,destinationBand:origin};
 if(bands>2||Number(actor.formationShiftBandsThisTurn||0)+bands>2)return {ok:false,state,reason:'Formation shift limit reached for this turn.'};
 if(formationMovementBlocked(actor))return {ok:false,state,reason:'Formation movement is blocked.'};
 if(actor.summonPassives?.includes('great-frog-leap')&&!windPath(state,actor,destination))return {ok:false,state,reason:'Blocked formation boundary.'};
 const pursuitFree=!free&&bands===1&&bandIndex(destination)===bandIndex(origin)-1&&actor.summonPassives?.includes('serpentine-pursuit')&&!actor.summonPerTurnFlags?.pursuitUsed;
 const effectiveFree=free||pursuitFree,route=!free&&routeReady(actor),recoveryAdded=bands*distanceRecovery(actor)+Math.max(0,bands*(effectiveFree?0:FORMATION_RECOVERY_PER_BAND)-(!effectiveFree&&actor.summonPassives?.includes('great-frog-leap')?10:0)-(route&&!effectiveFree?FORMATION_RECOVERY_PER_BAND:0))+oilRecovery(state,actor,origin,destination);
 if(actor.summonPassives?.includes('great-frog-leap'))return {ok:true,bandsMoved:bands,recoveryAdded,originBand:origin,destinationBand:destination,state:moveGreatFrog(state,actorId,destination,recoveryAdded,route)};
 return {ok:true,bandsMoved:bands,recoveryAdded,originBand:origin,destinationBand:destination,state:resolveToolMovement(state,{...state,combatants:state.combatants.map(candidate=>candidate.id===actorId?{...candidate,formationBand:destination,...(route?{routeCallout:{...candidate.routeCallout,uses:0}}:{}),formationShiftBandsThisTurn:Number(candidate.formationShiftBandsThisTurn||0)+bands,pendingFormationRecovery:Number(candidate.pendingFormationRecovery||0)+recoveryAdded,...(pursuitFree?{summonPerTurnFlags:{...(candidate.summonPerTurnFlags||{}),pursuitUsed:true}}:{})}:candidate)})};
}
export function legalFormationTargets(state,actor,action,candidates){
 return (candidates||[]).filter(target=>formationPlanForAction(state,actor,action,target).legal);
}
export function clearFormationTurnState(actor){
 if(!actor)return actor;
 const next={...actor};delete next.formationShiftBandsThisTurn;delete next.pendingFormationRecovery;
 if(next.summonPerTurnFlags?.pursuitUsed){const flags={...next.summonPerTurnFlags};delete flags.pursuitUsed;next.summonPerTurnFlags=flags;}
 return next;
}



function moveGreatFrog(state,id,to,recovery,route=false){
 const combatants=state.combatants.map(a=>a.id===id?{...a}:a),a=combatants.find(a=>a.id===id),logs=[];
 const moved=moveThroughWindPath({...state,combatants},a,to,logs);
 a.formationShiftBandsThisTurn=Number(a.formationShiftBandsThisTurn||0)+moved;
 a.pendingFormationRecovery=Number(a.pendingFormationRecovery||0)+recovery;
 if(route)a.routeCallout={...a.routeCallout,uses:0};
 return resolveToolMovement(state,{...state,combatants,log:[...(state.log||[]),...logs].slice(-18)});
}
