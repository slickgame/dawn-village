// Disposable route fixtures. Reach both real finale encounters and feed the
// ordinary result handler a saved victory, so the actual victory and packing
// systems supply the loot and process the player's decisions. The optional
// carousel fixture and the encounter study run only after the real reward is rolled.
import {routeStatus,enterRouteNode,resolveRouteNode,dismissRouteOutcome} from './missionRoute.js';
import {routeFieldState as field} from './routeFieldState.js';
import {actCatSearch} from './catSearch.js';
import {applyCatCombatResult,beginCatContainment} from './catEscalation.js';
import {actHerb,applyHerbCombatResult,herbKey} from './herbMission.js';
import {decideFieldFind} from './carriedSupplies.js';
import {applyFieldSalvageStudy,fieldSalvageStudy} from './fieldSalvageStudy.js';

export const fieldSalvagePreviewSeeds = {cat:'salvage-screen-1039',herb:'salvage-screen-8'};

const unwrap = result => {
  if (!result.ok) throw new Error(result.reason||'Unable to reach the Field Salvage fixture.');
  return result.run;
};
function enter(run) {
  const route=field(run).routeMap;
  const next=route.nodes.find(node=>routeStatus(route,node)==='Reachable');
  return unwrap(enterRouteNode(run,next.id));
}
const resolve=(run,mode,actorId)=>unwrap(resolveRouteNode(run,{mode,actorId},field(run).routeMap.active));
const dismiss=run=>unwrap(dismissRouteOutcome(run));
function advanceToStop(run,steps) {
  for(let i=0;i<steps;i++)run=dismiss(resolve(enter(run),'skip'));
  return enter(run);
}

export function fieldSalvageVictoryPreview(deployed,contract,{bundle=false,study=null}={}) {
  const cat=contract==='cat';
  let run=advanceToStop(deployed,5);
  if (cat) {
    const investigator=field(run).actors.find(actor=>actor.id!=='player-jonin'&&actor.hp>0);
    // Only the disposable clue check is assisted. Victory loot is never set or forced.
    investigator.stats={...investigator.stats,Resolve:100,Control:100,Perception:100};
    for (const mode of ['witness','prints','survey']) {
      run=resolve(run,mode,investigator.id);
      const pending=field(run).pendingFinds?.[0];
      if(pending)run=unwrap(decideFieldFind(run,{findId:pending.id,mode:'leave'}));
    }
  }
  run=advanceToStop(dismiss(resolve(run,'leave')),5);
  if (cat) {
    const {searchPlan,step}=field(run);
    run=unwrap(actCatSearch(run,'location:'+searchPlan.location,run.squad[0].id,'deduction:'+step));
    run=unwrap(beginCatContainment(run));
  } else {
    for(const mode of ['listen','fight','engage'])run=unwrap(actHerb(run,mode,null,herbKey(field(run))));
  }
  const mission=run.missions.activeMission,s=field(run),spec=mission.encounterState.spec;
  const report={id:spec.id+':preview-victory',missionId:mission.id,missionEncounterId:spec.id,winner:'ally',
    endingState:{allies:s.actors,inventory:s.inventory,carriedPacks:s.carriedPacks,sealedPacks:s.sealedPacks}};
  const result=cat?applyCatCombatResult(run,report):applyHerbCombatResult(run,report);
  if(Object.hasOwn(fieldSalvageStudy,study))return applyFieldSalvageStudy(result,contract,study);
  if(!bundle)return result;
  const active=result.missions.activeMission, state=field(result);
  const receipt=cat?spec.id:active.id+':nao-victory';
  const pendingFinds=state.pendingFinds.map(find=>find.id===receipt?{...find,
    items:{...find.items,'field-medicine':1,'concentrated-ration':2}}:find);
  return {...result,missions:{...result.missions,activeMission:{...active,[contract]:{...state,pendingFinds}}}};
}
