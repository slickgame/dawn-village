import {rngFromSeed} from './generator.js';

export function consequenceChoices(run,choices) {
  const m=run?.missions?.activeMission,s=m?.fieldState;if(!s)return choices;
  const result=choices.map(c=>{
    if(c.source?.source==='Clone Technique'&&!c.id?.startsWith('reed-flood-markers-'))return {...c,label:'Scout behind a visual decoy',detail:'The student checks the route while a decoy draws attention. It cannot carry people or supplies.'};
    if(c.id?.endsWith('delivery-verify')&&s.discoveries?.recipient)return {...c,label:'Match the recipient to the dispatch record',detail:'Use the name and seal learned on the route before handing over the cargo.',requirement:'Recipient details recorded',unavailableReason:c.available?null:c.unavailableReason};
    return c;
  });
  if(s.cache?.status==='spotted')result.push({id:'v16-cache-collect',label:'Recover the roadside pouch',detail:'Inspect the discarded pouch and take its sealed smoke bomb. Costs one route-time step.',available:true,requirement:null,source:null});
  return result;
}
export function collectFieldCache(run,id) {
  if(id!=='v16-cache-collect')return null;
  const m=run?.missions?.activeMission,s=m?.fieldState;
  if(s?.cache?.status!=='spotted'||!m.resources)return {ok:false,run,reason:'There is no unclaimed pouch here.'};
  const inventory={...m.resources.inventory,'smoke-bomb':Number(m.resources.inventory?.['smoke-bomb']||0)+1};
  const narrative='The pouch contains one sealed smoke bomb. Added to mission supplies; it can be used in the next fight. Unused recovered supplies return with the squad.';
  const outcome={label:'Roadside pouch recovered',narrative};
  const mission={...m,resources:{...m.resources,inventory},fieldState:{...s,timeSpent:s.timeSpent+1,cache:{...s.cache,status:'collected'},recoveredItems:{...s.recoveredItems,'smoke-bomb':Number(s.recoveredItems?.['smoke-bomb']||0)+1},log:[...s.log,narrative],lastConsequence:outcome}};
  return {ok:true,fieldEvent:true,outcome,mission,run:{...run,missions:{...run.missions,activeMission:mission}}};
}
export function applyFieldConsequence(before,result) {
  if(!result.ok||!result.outcome?.source||result.outcome.objectiveAction)return result;
  const previous=before.missions.activeMission,node=previous.fieldState.nodes[previous.fieldState.currentNodeIndex];
  if(!node||node.type==='objective')return result;
  const m=result.run.missions.activeMission,s=m.fieldState,source=result.outcome.source;
  const discoveries={...s.discoveries};let cache=s.cache,extra='',narrative=result.outcome.narrative;
  const scout=['scouting','tracking','sensing','routefinding','ambush-warning'].includes(result.outcome.requirement);
  if(scout){
    const opening=source.source==='Clone Technique'?`${source.actorName} moves ahead while a visual decoy distracts attention.`:`${source.actorName} checks the route using ${source.source}.`;
    if(node.scenario?.id==='reed-flood-markers'){
      discoveries.route=true;narrative=`${opening} The squad marks firm ground on the chart and spots a lookout behind the flood marker.`;
    }else if(m.archetype==='delivery'&&!discoveries.recipient){
      discoveries.recipient=true;narrative=`${opening} At a route checkpoint, the student confirms the recipient's name and dispatch seal. The squad can now check those details at the handoff.`;
    }else if(!discoveries.route){
      discoveries.route=true;narrative=`${opening} The student marks a sheltered approach and checks the blind corner before the squad enters. This reconnaissance will support the final approach.`;
    }else{
      narrative=`${opening} The next stretch is checked without uncovering a new lead. The squad advances with its earlier findings intact.`;
    }
    if(!cache&&m.resources&&node.scenario?.id!=='reed-flood-markers'){
      const found=rngFromSeed(`${m.hidden?.generationSeed||m.id}|roadside-pouch-v16`)()<.35;
      cache={status:found?'spotted':'absent'};
      if(found)extra=' A discarded equipment pouch lies below the trail. Recovering it is optional and will take extra time.';
    }
  }else if(result.outcome.requirement==='terrain'){
    discoveries.crossing=true;narrative=`${source.actorName} uses ${source.source} to steady the damaged crossing. The squad and its cargo cross without taking the longer route.`;
  }else if(['medical','stabilization'].includes(result.outcome.requirement)){
    discoveries.witness=true;narrative=`${source.actorName} provides aid using ${source.source}. The traveler can describe the approach they came from; that account is added to the mission notes.`;
  }
  narrative+=extra;
  const outcome={...result.outcome,narrative};
  const nodes=s.nodes.map(n=>n.index===node.index?{...n,outcome:{...n.outcome,...outcome}}:n);
  const log=s.log.map(l=>l===result.outcome.narrative?narrative:l);
  const mission={...m,fieldState:{...s,nodes,log,discoveries,cache,lastConsequence:outcome}};
  return {...result,outcome,mission,run:{...result.run,missions:{...result.run.missions,activeMission:mission}}};
}

export function recoveredSupplies(mission) {
  // Award only recovered items still present at return, never spent items.
  return Object.fromEntries(Object.entries(mission?.fieldState?.recoveredItems||{}).map(([id,n])=>[id,Math.min(n,Number(mission.resources?.inventory?.[id]||0))]).filter(([,n])=>n>0));
}
