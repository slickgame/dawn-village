import {reconcileCarriedSupplies} from './carriedSupplies.js';
import {repeatContractId,grantFieldDrop,settleMissionRewards} from './missionRewards.js';
import {mutantCatEncounter} from './mutantCat.js';
import {rngFromSeed} from './generator.js';
// Authored prototype frequency, not a universal mission-generation distribution.
export const CAT_MUTATION_CHANCE=.01;
export const catMutationFor = missionId => rngFromSeed(`${missionId}:mutation-v21`)() < CAT_MUTATION_CHANCE;
export function catRelocationContract(run){
 const id=repeatContractId(run,`cat-relocation-v21-${run.seed||'campaign'}`);
 if(run.missions?.history?.some(r=>r.missionId===id))return null;
 return {id,engine:'cat-v18',variant:'relocation',title:'Mutated Cat Relocation',rank:'C',archetypeLabel:'Wildlife Containment',destination:'Dawn market outskirts',terrain:'Village',distanceDays:0,reward:330,
 objective:'Locate the chakra-mutated calico, subdue her alive, then secure specialist transport.',client:'Dawn wildlife handler',requestedUtility:['tracking'],publicRisk:'C-rank · large chakra-mutated animal',expectedOpposition:'One mutated calico',civilianRisk:'Moderate',briefingConfidence:'Confirmed',
 briefingNotes:['Gather clues through up to three investigations, then choose one location. No reliable clues or a wrong location fails the mission. A correct search leads to a known C-rank containment fight.','Guard the target marked for a pounce. After subdual, a wildlife handler will stabilize and transport the cat.','330 ryō gross: 231 squad, 99 Dawn. Withdrawal from this known threat pays no completion reward.'],route:{terrain:'Village',hazards:['Unstable chakra','Clear civilians before containment'],nodes:[]}};
}
export function beginCatContainment(run){
 const m=run.missions?.activeMission,s=m?.cat;
 if(s?.stage!=='warning')return {ok:false,run,reason:'Containment is not ready.'};
 const spec=mutantCatEncounter(m);
 const resources={allies:Object.fromEntries(s.actors.map(a=>[a.id,{...a,hpRatio:a.hp/a.maxHp,chakraRatio:a.chakra/a.maxChakra,supplies:{...(a.supplies||{})}}])),inventory:{...s.inventory},encountersCompleted:0};
 return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,resources,encounterState:{status:'combat',spec},cat:{...s,stage:'combat',step:s.step+1,log:[...s.log,{text:'The squad clears civilians from the street and commits to nonlethal containment.'}]}}}}};
}
export function withdrawCatEscalation(run){
 const m=run.missions?.activeMission,s=m?.cat;
 if(s?.stage!=='warning')return {ok:false,run,reason:'Use the current mission action.'};
 const justified=m.variant!=='relocation';
 return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,cat:{...s,stage:'return',step:s.step+1,withdrawn:true,justified,log:[...s.log,{text:justified?'The squad evacuates the lane and reports the verified mutation. Dawn dispatches a containment team. Justified withdrawal: no reputation penalty; 55 ryō gross for the report.':'The squad marks the sighting for the wildlife handler and withdraws before combat. The known C-rank assignment remains incomplete; no completion reward.'}]}}}}};
}
export function applyCatCombatResult(run,report){
 const m=run.missions?.activeMission,s=m?.cat;
 if(s?.stage!=='combat'||report?.missionEncounterId!==m.encounterState?.spec?.id||report?.missionId!==m.id||!report.endingState?.allies)return run;
 const won=report.winner==='ally';
 const actors=s.actors.map(a=>({...a,...report.endingState.allies.find(e=>e.id===a.id)}));
 const remaining=reconcileCarriedSupplies({...s,actors,inventory:{...report.endingState.inventory},...(report.endingState.carriedPacks?{carriedPacks:structuredClone(report.endingState.carriedPacks)}:{}),...(report.endingState.sealedPacks?{sealedPacks:structuredClone(report.endingState.sealedPacks)}:{})}),rewarded=won?grantFieldDrop(remaining,m.id,'mutant-cat','victory',true):remaining;
 return {...run,missions:{...run.missions,activeMission:{...m,encounterState:{...m.encounterState,status:won?'victory':'defeat'},cat:{...rewarded,stage:won?'pacify':'return',step:s.step+1,actors,inventory:rewarded.inventory,defeated:!won,subdued:won,combatReportId:report.id,minutes:s.minutes+10,log:[...s.log,{text:won?'The calico is subdued and breathing. Keep your distance while the wildlife handler stabilizes her chakra; the recovery is not complete yet.':'The squad cannot maintain containment. The wildlife team takes over; the assignment ends without completion pay.'}]}}}};
}
export function finishCatPacification(run){
 const m=run.missions?.activeMission,s=m?.cat;
 if(s?.pendingFinds?.length)return {ok:false,run,reason:'Collect or leave the pending find first.'};
 if(s?.stage!=='pacify')return {ok:false,run,reason:'Subdue the cat before securing transport.'};
 const text=m.variant==='relocation'?'The handler calms the subdued cat and secures a reinforced carrier. The squad escorts her to the wildlife enclosure for observation. The mutation remains under investigation.':'With the lane quiet, the handler stabilizes the calico and secures a reinforced carrier. Her owner accompanies her to supervised care. The mutation is recorded for investigation; she has not magically returned to normal.';
 return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,cat:{...s,stage:'return',step:s.step+1,recovered:true,minutes:s.minutes+45,log:[...s.log,{text}]}}}}};
}

