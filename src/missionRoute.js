import { restRouteSquad } from './routeRecovery.js';
import {completeTrailKnotDrill} from './trailKnotDrills.js';
import {D_ROUTE_WEIGHTS,weightedKey} from './dRankBalance.js';
import {FUNDAMENTALS,fundamentalAvailable,resolveFundamental} from './fundamentalPractice.js';
import {createTreasure,resolveTreasure} from './fieldTreasure.js';
import {cacheLootContext} from './cachePilotLoot.js';
import {GOLD_SIGNATURE_ROUTE_VERSION} from './goldChestLoot.js';
import {handSignCandidates,HAND_EXERCISES} from './handSignFieldPractice.js';
import {createFieldMoment,hasFieldMomentPair,patrolAmbitionOfferedAt,resolveFieldMoment} from './fieldRelationships.js';
import {actHerb,herbKey} from './herbMission.js';
import {routeFieldState,routeFieldKey,routeLog} from './routeFieldState.js';
import {pairedChoices,resolvePairedPractice} from './pairedFieldPractice.js';
import {SPARRING_EXERCISES} from './sparringPractice.js';
import {rngFromSeed} from './generator.js';
import {resolveFieldPractice,fieldLearners,ELEMENT_EXERCISES,previewFieldPractice,practiceTechniques} from './fieldPractice.js';
import {actCatSearch} from './catSearch.js';
import {grantFieldDrop} from './missionRewards.js';
import {finishJointFieldNote} from './fieldCreditNotes.js';
import {commitRouteCallback,recordRecoveryIncident,routeIncidentDetails} from './sharedRouteIncident.js';

import { ACTIVITY_ROUTE_STAGES, createMissionRouteTopology, ROUTE_MIDPOINT, ROUTE_STAGES } from './missionRouteTopology.js';
import { FIRST_RECOVERY_STAGE, nativeRouteActivityWeights, rollMissionRouteActivities } from './missionRoutePools.js';

export { ROUTE_STAGES };
export const ROUTE_EVENTS={...Object.fromEntries(Object.entries(FUNDAMENTALS).map(([id,f])=>[id,{title:f.title,category:{throwing:'Throwing practice',control:'Chakra control',aid:'First aid'}[id],description:f.intro}])),chest:{title:'A Chest for Passing Shinobi',category:'Treasure chest',description:'A marked training chest offers supplies to anyone with its matching key. Open it here or leave it untouched.'},key:{title:'Among the Discarded Supplies',category:'Loose key',description:'A key remains among abandoned practice-ground supplies. Collect it for a matching chest or leave it here.'},relationship:{title:'Between Squadmates',category:'Squad moment',description:'A small exchange offers a chance to understand how the team gets along.'},herbSurvey:{title:'Trace the Silverleaf',category:'Herb survey',description:'Study the clinic chart and investigate the growing patch. Findings carry into the final harvest.'},herbFinale:{title:'The Silverleaf Harvest',category:'Final encounter',description:'Collect verified leaves or respond to a competing claimant.'},herbSupplies:{title:'The Gatherers’ Rest',category:'Possible supplies',description:'Check an old gathering shelter for supplies left for passing teams.'},spar:{title:'A Friendly Bout',category:'Paired sparring',description:'Practice controlled exchanges with another student.'},teach:{title:'A Moment of Instruction',category:'Squad instruction',description:'Learn from a qualified teammate or your Jōnin.'},hands:{title:'Between the Drops',category:'Hand signs',description:'Shelter under an awning and practice a short hand-sign sequence.'},element:{title:'Elemental Development',category:'Nature practice',description:'Choose a nature your deployed squad can practice.'},rest:{title:'A Sheltered Clearing',category:'Recovery',description:'Rest at a sheltered stop. Recover a little health and chakra and ease fatigue.'},supplies:{title:'What the Target Kept',category:'Possible supplies',description:'Look beneath an abandoned training target for usable supplies. There may be nothing left.'},midpoint:{title:'Where Did She Go?',category:'Cat investigation',description:'Gather up to three clues and borrow a familiar lure before choosing the final search location.'},finale:{title:'Find the Calico',category:'Final encounter',description:'Use your evidence to select one location. A wrong choice fails the recovery.'}};
const pool=['hands','element','rest','supplies','spar','teach','relationship'];
export function createMissionRoute(id,kind='cat',{treasure=false,fundamentals=false,routePools=false}={}){
 const topology=createMissionRouteTopology(`field:${kind}:${id}`);
 const version=fundamentals?GOLD_SIGNATURE_ROUTE_VERSION:treasure?42:33;
 if(routePools){
  const events=new Map(ACTIVITY_ROUTE_STAGES.map(stage=>[stage,rollMissionRouteActivities(
   nativeRouteActivityWeights(kind,stage,{treasure,fundamentals}),
   rngFromSeed(`${id}:field-pool-v1:${kind}:${stage}`)
  )]));
  const nodes=topology.map(({id,stage,lane,next})=>({id,stage,lane,
   event:stage===ROUTE_MIDPOINT?(kind==='herb'?'herbSurvey':'midpoint')
    :stage===ROUTE_STAGES?(kind==='herb'?'herbFinale':'finale'):events.get(stage)[lane],next
  }));
  return {version,kind,nodes,visited:[],active:null,outcome:null,minimumRecoveryStage:FIRST_RECOVERY_STAGE};
 }
 // Historical inputs remain available to balance audits and fixtures.
 // A deployed route is always loaded from the saved nodes, never rebuilt.
 const eventPool=[...pool,...(treasure?['key','chest']:[]),...(fundamentals?Object.keys(FUNDAMENTALS):[])];
 const rng=rngFromSeed(id+':route-v33'),nodes=[];
 for(let stage=1;stage<=ROUTE_STAGES;stage++){
  const offset=Math.floor(rng()*eventPool.length), weights={...D_ROUTE_WEIGHTS};
  for(const {id,lane,next} of topology.filter(node=>node.stage===stage)){
   const event=fundamentals?weightedKey(weights,rng()):eventPool[(offset+lane)%eventPool.length];
   delete weights[event];
   nodes.push({id,stage,lane,event:stage===ROUTE_MIDPOINT?'midpoint':stage===ROUTE_STAGES?'finale':event,next});
  }
 }
 if(kind==='herb')for(const n of nodes)n.event=({midpoint:'herbSurvey',finale:'herbFinale',supplies:'herbSupplies'})[n.event]||n.event;
 return {version,kind,nodes,visited:[],active:null,outcome:null};
}
export function routeStatus(route,node){
 if(route.visited.includes(node.id))return node.id===route.visited.at(-1)?'You are here':'Completed';
 const next=route.visited.length+1;
 if(node.stage<next)return 'Not taken';
 if(node.stage>next)return 'Future';
 const previous=route.nodes.find(n=>n.id===route.visited.at(-1));
 return !previous||previous.next.includes(node.id)?'Reachable':'Unreachable';
}
const bad=(run,reason)=>({ok:false,run,reason});
const routeOf=run=>routeFieldState(run)?.routeMap;
// An inspection may disclose that the activity is unavailable, but never
// constructs the seeded treasure, encounter or relationship moment.
export function routeActivityAdaptation(run,node){
 const event=node?.event;
 if(event==='hands'&&!Object.entries(HAND_EXERCISES).some(([kind,spec])=>handSignCandidates(run,kind).length>=spec.count))return 'No available hand-sign drill.';
 if(event==='element'&&!availableRouteElement(run).length)return 'No eligible nature practice.';
 if(event==='spar'&&!Object.keys(SPARRING_EXERCISES).some(exercise=>pairedChoices(run,'spar',exercise).length))return 'No eligible sparring pair.';
 if(event==='teach'&&!pairedChoices(run,'teach').length)return 'No qualified teacher and learner match.';
 if(Object.hasOwn(FUNDAMENTALS,event)&&!fundamentalAvailable(run,event))return event==='aid'?'No eligible treatment or lesson.':'No eligible exercise.';
 if(event==='relationship'&&!hasFieldMomentPair(run,node.id))return 'No eligible pair for a squad moment.';
 if(['key','chest'].includes(event)&&!routeFieldState(run)?.carriedPacks)return 'This route has no field packs.';
 return null;
}
// Only new charts opt into the opening restriction. Older itineraries keep
// their original fallback even if an activity was not yet inspected or entered.
export function routeActivityFallback(run,node){
 const reason=routeActivityAdaptation(run,node);
 if(!reason)return null;
 return {event:node.stage<(routeOf(run)?.minimumRecoveryStage??1)?'direct':'rest',reason};
}
export function enterRouteNode(run,id){
 if(routeFieldState(run)?.pendingFinds?.length)return bad(run,'Collect or leave the pending find first.');
 const route=routeOf(run),node=route?.nodes.find(n=>n.id===id);
 if(!node||route.active||route.outcome||routeStatus(route,node)!=='Reachable')return bad(run,'Choose a reachable node on the next stage.');
 const next=structuredClone(run),s=routeFieldState(next);s.routeMap.active=id;
 const entered=s.routeMap.nodes.find(n=>n.id===id);
 const previousAmbition=patrolAmbitionOfferedAt(run);
 if(previousAmbition&&!s.routeMap.ambitionOfferedAt)s.routeMap.ambitionOfferedAt=previousAmbition;
 const fallback=routeActivityFallback(run,node);
 if(fallback){
  entered.event=fallback.event;entered.adapted=true;
  if(fallback.event==='direct')return finish(next,{
   kind:'routePass',skipped:true,
   text:fallback.reason+' The squad continues without gaining resources or practice.'
  });
 }
 else if(node.event==='relationship'){
  const moment=createFieldMoment(run,id);
  s.routeMap.moment=moment;
  if(moment?.kind==='reconciliation')s.routeMap.offeredDisagreements=[...(s.routeMap.offeredDisagreements||[]),moment.sourceMemoryId];
  if(moment?.kind==='credit')s.routeMap.offeredCreditNotes=[...(s.routeMap.offeredCreditNotes||[]),moment.sourceNoteId];
  if(moment?.kind==='handoff')s.routeMap.packHandoffOffered=true;
  if(moment?.kind==='ambition')s.routeMap.ambitionOfferedAt=id;
  if(moment?.kind==='banter'&&moment.sourceIncidentId)
   s.routeMap.sharedIncident={...s.routeMap.sharedIncident,offeredAt:id};
 }
 else if(['key','chest'].includes(node.event)){
  const mission=next.missions.activeMission;
  s.treasures||={};s.treasures[id]||=createTreasure(mission.id,node,route.version,cacheLootContext(mission,route));
 }
 if(node.event==='finale')s.stage='deduction';
 if(node.event==='herbFinale'){s.stage='survey';return actHerb(next,'finish',null,herbKey(s));}
 return {ok:true,run:next};
}
export function availableRouteElement(run){return Object.keys(ELEMENT_EXERCISES).filter(element=>fieldLearners(run,element).some(a=>['nature','learn'].some(mode=>previewFieldPractice(run,{mode,element,actorId:a.id}).ok)||practiceTechniques(run,a.id,element).some(t=>previewFieldPractice(run,{mode:'known',element,actorId:a.id,technique:t.label}).ok)));}
function finish(run,outcome){const s=routeFieldState(run),r=s.routeMap;r.visited.push(r.active);r.active=null;r.outcome=outcome;s.step++;routeLog(run,s,outcome.text);return {ok:true,run};}
function finishInvestigation(run,outcome){
 const {run:updated,note}=finishJointFieldNote(run);
 return finish(updated,note?{...outcome,text:outcome.text+' '+note.writtenText,fieldCreditNote:structuredClone(note)}:outcome);
}
export function resolveRouteNode(run,choice,expectedNode){
 if(routeFieldState(run)?.pendingFinds?.length)return bad(run,'Collect or leave the pending find first.');
 const r=routeOf(run),node=r?.nodes.find(n=>n.id===r.active);
 if(!node||r.active!==expectedNode||r.outcome||['finale','herbFinale'].includes(node.event))return bad(run,'This route decision has already changed.');
 if(['chest','key'].includes(node.event)){const result=resolveTreasure(run,choice,node);return result.ok?finish(result.run,result.outcome):result;}
 if(node.event==='relationship'){
  if(choice.mode==='skip'){
   const next=structuredClone(run),callback=commitRouteCallback(next,node.id,'skip');
   return finish(next,{kind:'relationship',skipped:true,text:'The squad leaves the exchange behind and continues along the route.',...(callback&&{callback})});
  }
  const result=resolveFieldMoment(run,choice);
  return result.ok?finish(result.run,{...result.outcome,kind:'relationship',response:choice.mode}):result;
 }
 if(choice.mode==='skip'&&!['midpoint','herbSurvey'].includes(node.event)){
  const recovery=node.event==='rest'?{kind:'recovery',skipped:true}:{};
  const text=node.event==='rest'?'The squad moves on without taking a rest.'
   :node.event==='aid'?'The squad moves on without applying first aid.':'The squad continues without practicing or gathering supplies.';
  return finish(structuredClone(run),{...recovery,text});
 }
 if(FUNDAMENTALS[node.event]){if(choice.mode!==node.event)return bad(run,'Choose an exercise offered here.');const result=resolveFundamental(run,choice);return result.ok?finish(result.run,result.outcome):result;}
 if(['spar','teach'].includes(node.event)){
  if(choice.mode!==node.event)return bad(run,'Choose the paired exercise offered here.');
  const result=resolvePairedPractice(run,choice);return result.ok?finish(result.run,result.outcome):result;
 }
 if(node.event==='hands'||node.event==='element'){
  if(node.event==='hands'?choice.mode!=='hands':!['nature','known','learn'].includes(choice.mode))return bad(run,'Choose an exercise offered here.');
  const result=resolveFieldPractice(run,choice);return result.ok?finish(result.run,result.outcome):result;
 }
 if(node.event==='herbSurvey'){
  if(choice.mode==='leave'){
   const text=routeFieldState(run).identified
    ?'The squad records its findings. Silverleaf is verified for the final harvest.'
    :'The squad records its findings and packs the clinic chart for verification at the final patch.';
   return finishInvestigation(structuredClone(run),{kind:'herbSurvey',surveyChecks:structuredClone(r.surveyChecks??{}),text});
  }
  if(!['leaves','soil','tracks'].includes(choice.mode))return bad(run,'Choose a survey activity.');
  const input=structuredClone(run),s=routeFieldState(input);s.stage='survey';const minutes=s.minutes;
  const result=actHerb(input,choice.mode,choice.actorId,herbKey(s));if(!result.ok)return result;
  const updated=routeFieldState(result.run);updated.stage='route';updated.minutes=minutes;updated.threatRevealed=false;
  if(updated.log.at(-1)?.includes('A woman steps between'))updated.log[updated.log.length-1]=updated.log.at(-1).split(' A woman steps between')[0];
  const map=updated.routeMap;
  const investigator=updated.actors.find(actor=>actor.id===choice.actorId);
  const text=updated.log.at(-1);
  map.investigation=text;
  map.surveyChecks={...map.surveyChecks,[choice.mode]:{
   actorId:investigator.id,name:investigator.name,text,verified:updated.clues.includes(choice.mode)
  }};
  return result;
 }
 if(node.event==='midpoint'){
  const s=routeFieldState(run);
  if(choice.mode==='leave'){const next=structuredClone(run);routeFieldState(next).fish=true;return finishInvestigation(next,{text:'The shopkeeper lends the squad a little fish and describes the cat’s feeding call. The recorded clues remain available for the final search.'});}
  if(!['witness','prints','survey'].includes(choice.mode))return bad(run,'Choose an investigation.');
  const input=structuredClone(run);routeFieldState(input).stage='search';
  const x=actCatSearch(input,choice.mode,choice.actorId,`search:${s.step}`);if(!x.ok)return bad(run,x.reason);
  const result=routeFieldState(x.run);result.stage='route';result.minutes=s.minutes;
  result.routeMap.investigation=result.log.slice(s.log.length).map(e=>e.text).join(' ');
  return {ok:true,run:x.run};
 }
 if(node.event==='rest'){
  if (choice.mode === 'trail-knots') {
   const result = completeTrailKnotDrill(structuredClone(run), node, choice);
   if (!result.ok) return bad(run, result.reason);
   const recovery = restRouteSquad(result.run);
   return finish(result.run,{kind:'recovery',recovery,trailKnotDrill:structuredClone(result.drill),text:result.text});
  }
  if (choice.mode !== 'rest') return bad(run,'Choose recovery or a trail-knot drill for two deployed shinobi.');
  const next=structuredClone(run);
  const recovery=restRouteSquad(next);
  const sharedIncident=recordRecoveryIncident(next,node);
  const incident=routeIncidentDetails(sharedIncident?.kind);
  return finish(next,{kind:'recovery',text:'The squad rests in the shade, checks their supplies and gets ready to move on.'+
   (incident?' '+incident.text:''),recovery,...(sharedIncident&&{sharedIncident:structuredClone(sharedIncident)})});
 }
 const next=structuredClone(run),s=routeFieldState(next);
 if(['supplies','herbSupplies'].includes(node.event)){
  if(choice.mode!=='search')return bad(run,'Choose search or continue onward.');
  const finder=fieldLearners(next).find(a=>a.id===choice.actorId);if(!finder)return bad(run,'Choose an available ninja to search.');
  const updated=grantFieldDrop(s,next.missions.activeMission.id,'route:'+node.id);next.missions.activeMission[routeFieldKey(next)]=updated;
  const drop=updated.loot.at(-1),place=node.event==='herbSupplies'?'inside the gathering shelter':'beneath the old target';return finish(next,{kind:'loot',herb:node.event==='herbSupplies',finder:{id:finder.id,name:finder.name},inventoryBefore:{...s.inventory},inventoryAfter:{...updated.inventory},text:drop.rarity==='None'?`${finder.name} checks ${place}. The useful supplies have already been collected.`:`${finder.name} finds ${drop.label} ${place}. Added to carried supplies.`,drop});
 }
 return bad(run,'Unknown route event.');
}
export function dismissRouteOutcome(run){if(routeFieldState(run)?.pendingFinds?.length)return bad(run,'Collect or leave the pending find first.');const r=routeOf(run);if(!r?.outcome)return bad(run,'No outcome to dismiss.');const next=structuredClone(run);routeFieldState(next).routeMap.outcome=null;return {ok:true,run:next};}
export function withdrawRoute(run){
 if(routeFieldState(run)?.pendingFinds?.length)return bad(run,'Collect or leave the pending find first.');
 const r=routeOf(run);if(!r||routeFieldState(run).stage!=='route')return bad(run,'This mission is no longer on the route.');
 const next=structuredClone(run),s=routeFieldState(next);s.stage='return';s.withdrawn=true;s.aborted=true;s.resolution='abort';s.step++;routeLog(next,s,'The squad withdraws from the route. Earned progress and carried finds are retained; no completion pay is claimed.');return {ok:true,run:next};
}
