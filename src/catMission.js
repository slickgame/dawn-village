import {mergeMissionAttributeEvidence} from './missionAttributeEvidence.js';
import {returnedEquipment} from './cacheEquipment.js';
import {prepareChakraReserve} from './chakraReserve.js';
import {deploymentSupplies, returnedSupplies} from './missionPacking.js';
import { missionFieldAllies } from './missionDeployment.js';
import {createMissionRoute} from './missionRoute.js';
import {repeatContractId,grantFieldDrop,settleMissionRewards,splitSpecialistPay} from './missionRewards.js';
import {newCatSearch,actCatSearch} from './catSearch.js';
import {catCloneCasters,attemptCatClone} from './catClone.js';
import {applyMissionRelationshipReport} from './relationships.js';
import {createCombat} from './combatFixes.js';
import {catMutationFor,catRelocationContract} from './catEscalation.js';
import {skillProfile,resolveCheck,addPractice} from './fieldChecks.js';
import {snapshotFieldGear} from './fieldGearPassives.js';
export const CAT_TYPE='cat-v18';
export const CAT_ART=Object.fromEntries(['market','tracks','rooftop','shopkeeper'].map(k=>[k,`/images/missions/cat_${k}_v18.png`]));
export function catContract(run){
 const id=repeatContractId(run,`cat-v18-${run.seed||'campaign'}`);
 if(run.missions?.history?.some(m=>m.missionId===id))return null;
 return {id,engine:CAT_TYPE,title:'Missing Cat Recovery',rank:'D',archetypeLabel:'Animal Recovery',destination:'Dawn market',terrain:'Village',distanceDays:0,reward:110,objective:'Return the cat unharmed. Avoid property damage.',client:'Market resident',requestedUtility:['tracking'],publicRisk:'Low · ordinary domestic cat',expectedOpposition:'None',civilianRisk:'Low',briefingConfidence:'Confirmed',briefingNotes:['The owner supplies a basket. Choose a path across 12 stages. Investigate at stage 6, then commit to a location at stage 12. No reliable clues or the wrong location means failure.','A rooftop misstep can damage property.','Gross pay: 110 ryō; squad 77, Dawn 33. Normally noncombat; report any unexpected threat before committing.'],route:{terrain:'Village',hazards:['Busy awnings','Loose roof tiles'],nodes:[]}};
}
export function acceptCat(run,relocation=false){const m=relocation?catRelocationContract(run):catContract(run);return !m||run.missions?.activeMission?{ok:false,run,reason:'A mission is active or this recovery is complete.'}:{ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,status:'accepted',acceptedDay:run.day||1}}}};}
export function deployCat(run,{branching=false,routePools=true}={}){
 const m=run.missions?.activeMission;if(m?.engine!==CAT_TYPE)return {ok:false,run,reason:'No cat recovery accepted.'};if(m.cat)return {ok:true,run};
 const b=createCombat(run),actors=missionFieldAllies(run,b.combatants).map(a=>({id:a.id,name:a.name,hp:a.hp,maxHp:a.maxHp,chakra:a.chakra,maxChakra:a.maxChakra,stats:a.stats,supplies:{...a.supplies},techniques:a.actions.map(x=>x.label),fieldSkills:a.id==='player-jonin'?run.jonin?.fieldSkills||{}:skillProfile(run.squad.find(s=>s.id===a.id),run.seed),...snapshotFieldGear(a)}));
 if(!actors.some(a=>a.id!=='player-jonin'&&a.hp>0))return {ok:false,run,reason:'Select an available student first.'};
 const packed=deploymentSupplies(run,actors,b.inventory);if(!packed.ok)return {...packed,run};for(const a of actors){a.chakra-=Number(packed.sealingCosts?.[a.id]||0);Object.assign(a,prepareChakraReserve(a,Number(packed.chakraReserves?.[a.id]||0),m.id));}
 return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,status:'deployed',cat:{searchPlan:newCatSearch(m.id),mutation:m.variant==='relocation'||catMutationFor(m.id),stage:branching?'route':'search',...(branching?{routeMap:createMissionRoute(m.id,'cat',{treasure:!!packed.departurePacks,fundamentals:!!packed.departurePacks,routePools})}:{}),step:0,minutes:0,actors,inventory:packed.inventory,...(packed.villageReserve?{villageReserve:packed.villageReserve,departurePacks:packed.departurePacks,carriedPacks:structuredClone(packed.departurePacks),sealedPacks:structuredClone(packed.sealedPacks||{}),readyWeapons:packed.readyWeapons,scrollWeapons:packed.scrollWeapons,storageAccessVersion:packed.storageAccessVersion,storageProfiles:packed.storageProfiles,sealingCosts:packed.sealingCosts||{}}:{}),log:[],gains:{},used:[],recovered:false,damaged:false}}}}};
}
export const catKey=s=>`${s.stage}:${s.step}`;
export function catChoices(run){
 const s=run.missions?.activeMission?.cat;if(!s)return [];
 if(s.stage==='search'&&run.missions.activeMission.variant==='relocation')return [
 {id:'tracks',title:'Track the heavy pawprints',detail:'Trace her route · 45 min',art:'tracks'},
 {id:'watch',title:'Observe from a safe roof',detail:'Locate the animal · 30 min',art:'rooftop'},
 {id:'keeper',title:'Question the shopkeeper',detail:'Find the latest sighting · 20 min',art:'shopkeeper'}];
 if(s.stage==='search')return [
  {id:'tracks',title:'Follow the pawprints',detail:'Careful search · 45 min',art:'tracks'},
  {id:'roof',title:'Search the rooftops',detail:'Agility approach · loose tiles · 15–45 min',art:'rooftop'},
  {id:'shop',title:'Ask the shopkeeper',detail:'Learn a familiar lure · 20 min',art:'shopkeeper'}];
 if(s.stage!=='recovery')return [];
 const choices=[
  s.fish?{id:'lure',title:'Use the familiar feeding call',detail:'Borrowed fish · calm recovery · 20 min',art:'shopkeeper'}:s.safeRoute?{id:'stairs',title:s.searchPlan?'Use the quiet approach':'Use the sheltered stairway',detail:'Quiet route · safe recovery · 30 min',art:'tracks'}:{id:'owner',title:'Bring the owner to the cat',detail:'Familiar voice · safe recovery · 60 min',art:'shopkeeper'},
  {id:'patience',title:'Wait beside the open basket',detail:'Give the cat space · safe recovery · 45 min',art:'tracks'}
 ];
 if(!s.used.includes('reach'))choices.push({id:'reach',title:s.position?'Reach from the stable ridge':'Approach with an open hand',detail:'Animal handling · may spook the cat · 10 min',art:'rooftop'});
 const caster=s.actors.find(a=>a.hp>0&&a.chakra>=4&&a.techniques.includes('Clone Technique'));
 if(caster&&!s.used.includes('clone'))choices.push({id:'clone',title:'Draw the crowd away with a clone',detail:'Choose a caster · 4 Chakra · proficiency affects success',art:'shopkeeper',casterId:caster.id});
 return choices;
}
export function actCat(run,id,leadId,key,casterId){
 if(run.missions?.activeMission?.cat?.pendingFinds?.length)return {ok:false,run,reason:'Collect or leave the pending find first.'};
 if(run.missions?.activeMission?.cat?.searchPlan&&['search','deduction'].includes(run.missions.activeMission.cat.stage)&&id!=='withdraw')return actCatSearch(run,id,leadId,key);
 const m=run.missions?.activeMission,s0=m?.cat,bad=reason=>({ok:false,run,reason});
 if(m?.engine!==CAT_TYPE||!s0||!['search','deduction','recovery'].includes(s0.stage)||key!==catKey(s0))return bad('This decision has already changed.');
 const choice=catChoices(run).find(c=>c.id===id);
 if(!choice&&id!=='withdraw')return bad('This approach is not available.');
 const s=structuredClone(s0),lead=s.actors.find(a=>a.id===leadId&&a.hp>0&&a.id!=='player-jonin');
 if(!lead&&id!=='withdraw')return bad('Choose an available student.');
 let text='',skill=null,check=null;
 if(id==='withdraw'){s.stage='return';s.withdrawn=true;text='The squad returned without the cat. The owner is still waiting; no contract pay is claimed.';}
 if(id==='watch'||id==='keeper'){s.minutes+=id==='watch'?30:20;s.stage='recovery';skill=id==='watch'?'Tracking':'Negotiation';text=id==='watch'?`${lead.name} spots the oversized calico pacing behind the market. The lane must be cleared before anyone approaches.`:`The shopkeeper points ${lead.name} toward an empty service lane. Deep claw marks confirm the animal has passed that way.`;}
 if(id==='tracks'){s.minutes+=45;s.safeRoute=true;s.stage='recovery';skill='Tracking';text=`${lead.name} follows the prints behind the stalls. They lead to a sheltered stairway beneath the cat’s perch: the squad can approach without crossing the loose roof.`;}
 if(id==='shop'){s.minutes+=20;s.fish=true;s.stage='recovery';skill='Negotiation';text=`The shopkeeper recognizes the calico. “Tap the bowl twice—she comes for supper.” He lends ${lead.name} a piece of fish, opening a quiet way to lure her down.`;}
 if(id==='roof'){skill='Stealth';check=resolveCheck(m.id,'search:roof',lead,skill,{difficulty:24});s.minutes+=15;s.stage='recovery';s.position=check.progress>=2;
  if(s.position)text=`${lead.name} crosses the sound tiles and spots the cat beside a stable roof ridge. The closer position makes a gentle reach easier.`;
  else{s.minutes+=30;s.damaged=true;text=`A loose tile cracks under ${lead.name}’s foot. The squad backs away safely and spends 30 minutes finding another view of the cat. The damaged tiles must be repaired before leaving.`;}}
 if(['lure','stairs','owner','patience'].includes(id)){s.minutes+=({lure:20,stairs:30,owner:60,patience:45})[id];s.recovered=true;s.stage='return';skill='Animal Handling';text=({lure:'Two taps, a little fish, and the calico climbs into the borrowed basket. The feeding advice makes the recovery quiet and uneventful.',stairs:s.searchPlan?'The squad follows the cleared approach to the cat’s hiding place. With no one chasing her, she steps into the basket.':'The sheltered stairs bring the squad level with the perch. With no one chasing her across the roof, the cat steps into the basket.',owner:'The owner arrives and calls softly. The cat recognizes the voice and comes down; the extra trip costs an hour.',patience:'The squad settles away from the basket and stops reaching. After a long watch, curiosity wins: the cat climbs inside on her own.'})[id];}
 if(id==='reach'){skill='Animal Handling';check=resolveCheck(m.id,'recovery:reach',lead,skill,{difficulty:24,modifier:(s.position?5:0)+(s.crowdClear?5:0)});s.minutes+=10;
  if(check.progress>=2){s.recovered=true;s.stage='return';text=`${lead.name} holds still until the cat leans into their hand, then lifts her into the basket. No chase, no scratches.`;}
  else{text=`The cat flattens her ears and retreats from ${lead.name}’s hand. Reaching again would only frighten her; use a lure, familiar voice, or give her space.`;}}
 if(id==='clone'){const result=attemptCatClone(run,s,casterId,'crowd');if(!result)return bad('Choose an eligible Clone Technique user.');s.cloneAttempt=result;s.crowdClear=result.success;s.safeRoute=s.safeRoute||result.success;text=result.success?`${result.name}'s visual clone draws the onlookers away, opening a quiet approach.`:`${result.name}'s clone flickers and the crowd stays put. The attempt costs 4 Chakra without clearing the approach.`;text+=` Success chance: ${result.chance}%.`;}

 if(skill){s.gains[lead.id]||={};s.gains[lead.id][skill]=(s.gains[lead.id][skill]||0)+(check&&check.capability-check.difficulty>=12?0:10);}
 if(s0.stage==='search'&&m.variant==='relocation'&&id==='tracks')text=`${lead.name} follows deep pawprints through the service lanes. The oversized calico is pacing behind the stalls; the squad marks a safe perimeter.`;
 if(s0.stage==='search'&&s.stage==='recovery'&&s.mutation){s.stage='warning';text+=' Beyond the awnings, the calico’s body is swollen with unstable chakra. This is a C-rank containment threat. The squad stops at a safe distance.';}
 s.used.push(id);s.step++;s.log.push({action:id,text,actorId:lead?.id,skill,check});
 return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,cat:s}}}};
}
export function catReport(run){const m=run.missions?.activeMission,s=m?.cat;if(!s)return run.lastMissionReport;
 const gross=s.recovered?(s.mutation?330:110):s.justified?55:0,repair=s.damaged?30:0;
 const attributeEvidence=mergeMissionAttributeEvidence(s.attributeEvidence,m.resources?.attributeEvidence);
 return {id:`report-${m.id}`,engine:CAT_TYPE,missionId:m.id,title:m.title,postedRank:m.rank,actualRank:s.mutation&&(!s.searchPlan||s.searchPlan.found)?'C':m.rank,mutated:!!s.mutation&&(!s.searchPlan||s.searchPlan.found),relocation:m.variant==='relocation',justified:!!s.justified,defeated:!!s.defeated,outcome:s.recovered?'Success':s.justified?'Justified Withdrawal':(s.defeated||s.searchFailed)?'Failure':'Withdrawn',recovered:s.recovered,repair,minutes:s.minutes+repair,elapsedDays:1,...(s.routeMap?{routeMap:{...s.routeMap,visited:[...new Set([...s.routeMap.visited,...(s.routeMap.active==='12:0'?['12:0']:[])])]}}:{}),reward:splitSpecialistPay(gross),loot:s.loot||[],...returnedEquipment(s),successfulFieldCast:!!s.cloneAttempt?.success,foundRyo:s.foundRyo||0,foundScrolls:s.foundScrolls||[],relationshipHooks:s.relationshipHooks||[],searchPlan:s.searchPlan||null,contaminationLead:s.contaminationLead||null,fieldChoices:[...(s.fieldChoices||[])],inventory:{...s.inventory},actors:s.actors,gains:s.gains,log:[...s.log,...(repair?[{text:'The squad replaces the cracked tiles before returning. Property restored; 30 extra minutes.'}]:[])],...(attributeEvidence?{attributeEvidence}:{}),finalized:false,acknowledged:false};}
function fileCatBase(run){const m=run.missions?.activeMission;if(m?.cat?.pendingFinds?.length)return {ok:false,run,reason:'Collect or leave the pending find first.'};if(m?.engine!==CAT_TYPE||m.cat?.stage!=='return')return {ok:false,run,reason:'Complete the recovery or withdraw first.'};
 const report={...catReport(run),finalized:true,completedDay:Number(run.day||1)+1};
 run=report.relationshipHooks.length?applyMissionRelationshipReport(run,report):run;
 const mentorPractice=report.gains?.['player-jonin'];
 if(run.jonin && mentorPractice) run={...run,jonin:{...run.jonin,fieldSkills:addPractice(run.jonin.fieldSkills||{},mentorPractice)}};
 const squad=(run.squad||[]).map(s=>{const a=report.actors.find(a=>a.id===s.id);return a?{...s,fieldSkills:addPractice(a.fieldSkills,report.gains[s.id]),development:{...s.development,fatigue:Math.min(100,Number(s.development?.fatigue||0)+2),history:[...(s.development?.history||[]),{type:'Mission',day:report.completedDay,mission:report.title,outcome:report.outcome}]}}:s;});
 return {ok:true,run:{...run,squad,worldLeads:report.contaminationLead?{...run.worldLeads,[report.contaminationLead.id]:{...report.contaminationLead,missionId:report.missionId,reportedDay:report.completedDay}}:run.worldLeads,fieldInventory:{...run.fieldInventory,items:returnedSupplies(m.cat,report.inventory)},day:report.completedDay,collectedScrolls:[...(run.collectedScrolls||[]),...report.foundScrolls],ryo:Number(run.ryo||0)+report.reward.squad+report.foundRyo,villageTreasury:Number(run.villageTreasury||0)+report.reward.dawn,lastMissionReport:report,missions:{...run.missions,activeMission:null,history:[...(run.missions.history||[]),report]}}};
}

export function fileCat(...args){const result=fileCatBase(...args);if(!result.ok)return result;const run=settleMissionRewards(result.run);return {...result,run,...(result.report?{report:run.lastMissionReport}:{})};}

