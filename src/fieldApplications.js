// Field applications describe a technique's use here, independently of its battle action.
const APPLICATIONS=[
 {key:'earth-steps',techniques:['Earthen Guard','Stone Spear'],label:'Shape steps through the broken footing',detail:'Reshape nearby earth into stable footholds. Cross this stretch without the normal travel delay.',cost:5,flag:'earthSteps',tag:'terrain',applies:m=>['Rocky Hills','Riverland'].includes(m.route?.terrain)},
 {key:'plain-parcel',techniques:['Transformation'],label:'Travel as an ordinary courier',detail:'The student adopts a civilian courier’s appearance to carry the parcel inconspicuously. Helps protect the delivery; identity checks still matter.',cost:4,flag:'concealedCargo',tag:'deception',applies:m=>m.archetype==='delivery'},
 {key:'advance-line',techniques:['Gale Step','Flash Step'],label:'Mark safe footing beyond the rough stretch',detail:'Use a burst of movement to reach stable ground and mark a safer path for the squad. Save one travel-time step.',cost:5,flag:'guideLine',tag:'traversal',applies:m=>['Rocky Hills','Riverland','Wetlands'].includes(m.route?.terrain)}
];
function sources(run,names){return [{id:'player-jonin',name:run.jonin?.name||'Player Jonin',techniques:run.jonin?.knownTechniques||[]},...(run.squad||[]).map(s=>({id:s.id,name:s.name,techniques:s.visible?.techniques||[]}))].flatMap(a=>a.techniques.filter(t=>names.includes(t)).map(t=>({actorId:a.id,actorName:a.name,source:t,kind:'technique'})));}
export function fieldApplicationChoices(run){
 const m=run.missions?.activeMission,s=m?.fieldState,node=s?.nodes[s.currentNodeIndex];
 if(!s||s.routeComplete||node?.resolved||node?.type!=='travel')return [];
 return APPLICATIONS.filter(a=>a.applies(m)&&!s.applications?.[a.flag]).flatMap(a=>{
  const candidates=sources(run,a.techniques);if(!candidates.length)return [];
  const source=candidates.find(c=>{const r=m.resources?.allies?.[c.actorId];return r&&r.hp>0&&r.chakra>=a.cost;})||candidates[0],resource=m.resources?.allies?.[source.actorId];
  const available=!!resource&&resource.hp>0&&resource.chakra>=a.cost;
  return [{id:`v17-${node.index}-${a.key}`,label:a.label,detail:a.detail,source,fieldChakraCost:a.cost,available,requirement:a.tag,application:a,unavailableReason:available?null:`${source.actorName} needs ${a.cost} Chakra and must be conscious.`}];
 });
}
export function resolveFieldApplication(run,id,base){
 if(!id.startsWith('v17-'))return null;
 const choice=fieldApplicationChoices(run).find(c=>c.id===id);
 if(!choice?.available)return {ok:false,run,reason:choice?.unavailableReason||'This field application is no longer available.'};
 const baseline=base.fieldChoicesForCurrentNode(run).find(c=>!c.requirement&&c.available);
 if(!baseline)return {ok:false,run,reason:'No route transition available.'};
 const result=base.resolveFieldChoice(run,baseline.id);if(!result.ok)return result;
 const m=result.run.missions.activeMission,s=m.fieldState,a=choice.application,r=m.resources.allies[choice.source.actorId];
 const saved=a.flag==='concealedCargo'?0:Math.min(1,Number(result.outcome.time||0));
 const effect=a.flag==='concealedCargo'?'The student travels under a civilian courier disguise, drawing less attention to the parcel. Delivery quality improves by 8; the seal remains intact.':`The squad follows the prepared footing across this stretch. Saved ${saved} travel-time step.`;
 const narrative=`${choice.source.actorName} uses ${choice.source.source}. ${effect}`;
 const outcome={...result.outcome,choiceId:id,label:choice.label,source:choice.source,requirement:choice.requirement,fieldChakraCost:a.cost,time:Number(result.outcome.time||0)-saved,narrative};
 const oldIndex=run.missions.activeMission.fieldState.currentNodeIndex;
 const next={...m,resources:{...m.resources,allies:{...m.resources.allies,[choice.source.actorId]:{...r,chakra:r.chakra-a.cost,chakraRatio:(r.chakra-a.cost)/r.maxChakra}}},fieldState:{...s,timeSpent:s.timeSpent-saved,applications:{...s.applications,[a.flag]:true},nodes:s.nodes.map(n=>n.index===oldIndex?{...n,outcome}:n),lastConsequence:outcome,log:s.log.map(x=>x===result.outcome.narrative?narrative:x)}};
 return {...result,outcome,mission:next,run:{...result.run,missions:{...result.run.missions,activeMission:next}}};
}
