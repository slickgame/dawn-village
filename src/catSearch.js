import {grantFieldDrop} from './missionRewards.js';
import {rngFromSeed} from './generator.js';
import {resolveFieldGearCheck} from './fieldGearPassives.js';
import {recordMissionAttributeEvidence} from './missionAttributeEvidence.js';
export const CAT_LOCATIONS=[{id:'roof',title:'Sunlit awning roof',art:'rooftop',facts:['high above the street','dry and warm']},{id:'drain',title:'Shaded irrigation drain',art:'tracks',facts:['at ground level','damp and shaded']},{id:'store',title:'Shuttered fish storeroom',art:'shopkeeper',facts:['at ground level','dry and dark']}];
export function newCatSearch(id){return {location:CAT_LOCATIONS[Math.floor(rngFromSeed(id+':location23')()*3)].id,visited:[],clues:[],events:[],found:false};}
export const SEARCH_APPROACHES=[{id:'witness',title:'Question the shopkeeper',skill:'Negotiation',art:'shopkeeper'},{id:'prints',title:'Examine the tracks',skill:'Tracking',art:'tracks'},{id:'survey',title:'Investigate the service lanes',skill:'Investigation',art:'market'}];
export function actCatSearch(run,id,leadId,key){
 const m=run.missions?.activeMission,s0=m?.cat,p=s0?.searchPlan;
 const bad=reason=>({ok:false,run,reason});
 if(s0?.pendingFinds?.length)return bad('Collect or leave the pending find first.');
 if(!p||!['search','deduction'].includes(s0.stage)||key!==`${s0.stage}:${s0.step}`)return bad('This search decision has already changed.');
 let s=structuredClone(s0);const q=s.searchPlan;
 if(id==='deduce'){s.stage='deduction';}
 else if(id.startsWith('location:')){
  if(s.stage!=='deduction')return bad('Review the clues before committing to a location.');
  const loc=CAT_LOCATIONS.find(l=>l.id===id.slice(9));if(!loc)return bad('Unknown location.');
  s.minutes+=30;q.chosen=loc.id;q.found=q.clues.length>0&&q.location===loc.id;
  if(!q.found){s.stage='return';s.searchFailed=true;s.log.push({text:q.clues.length===0?'With no reliable clue to follow, the search loses the trail before the district closes. The cat is not recovered. Mission failed.':`The squad searches the ${loc.title.toLowerCase()}, but the evidence led elsewhere. By the time they return, the trail has gone cold. Mission failed.`});}
  else{s.stage=s.mutation?'warning':'recovery';s.safeRoute=true;s.log.push({text:`The clues fit the ${loc.title.toLowerCase()}. The squad finds the calico there.${s.mutation?' Unstable chakra has swollen her into a dangerous animal. Stop and assess the C-rank threat.':' Keep her calm and choose a recovery approach.'}`});}
 }
 else{
  if(s.stage!=='search'||q.visited.length>=3)return bad('Commit to a location now.');
  const a=SEARCH_APPROACHES.find(a=>a.id===id),actor=s.actors.find(a=>a.id===leadId&&a.hp>0);if(!a||!actor||q.visited.includes(id))return bad('Choose an available ninja and an unvisited approach.');
  const check=resolveFieldGearCheck(s,m.id,'search23:'+id,actor,a.skill,{difficulty:m.rank==='C'?32:24,partial:false});
  const loc=CAT_LOCATIONS.find(l=>l.id===q.location);s.minutes+=20;q.visited.push(id);
  let text;
  if(check.progress>=2){
   if(id==='prints'||id==='survey') s.attributeEvidence=recordMissionAttributeEvidence(s.attributeEvidence,actor.id,'Perception');
   const fact=id==='witness'?loc.facts[0]:id==='prints'?loc.facts[1]:`${loc.facts[0]}, ${loc.facts[1]}`;text=`${actor.name} finds a reliable clue: the cat sought somewhere ${fact}.`;const narrative=id==='witness'?({roof:'“I saw her on the roof across from my shop. She climbed up beside the awning.”',drain:'“She ran under the footbridge, right beside the irrigation channel.”',store:'“She slipped behind the fish shop and disappeared through a shutter.”'})[loc.id]:id==='prints'?({roof:'The prints cross dusty tiles warmed by the sun.',drain:'Small pawprints press into the wet soil beneath the bridge.',store:'Dry fish scales cling to the pawprints near a dark doorway.'})[loc.id]:`The signs point somewhere ${fact}.`; q.clues.push({source:a.title,text:fact,narrative}); text=`${actor.name} records a reliable clue. ${narrative}`;s.gains[actor.id]||={};s.gains[actor.id][a.skill]=(s.gains[actor.id][a.skill]||0)+10;}
  else text=`${actor.name} cannot establish a reliable clue here. ${id==='witness'?'The witness confuses today’s sighting with yesterday’s.':id==='prints'?'Foot traffic has smeared the prints.':'The lanes show too many unrelated disturbances.'}`;
  s.log.push({action:id,actorId:actor.id,text,check});
  const roll=rngFromSeed(m.id+':event23:'+id)();
  if(roll<.12){s.foundRyo=(s.foundRyo||0)+8;text='The shopkeeper offers 8 ryō for helping lift a fallen stall shutter. The money is kept even if the cat search fails.';}
  else if(roll<.32){s.foundScrolls=[...(s.foundScrolls||[]),{id:`${m.id}:${id}:scroll`,title:'Weathered animal-tracking notes',description:'A field reference scroll; it does not teach a combat jutsu.'}];text='Under an abandoned stall, the squad finds a weathered animal-tracking scroll. Kept as a field reference; no jutsu is learned automatically.';}
  else if(roll<.44){const peer=s.actors.find(a=>a.id!==actor.id&&a.id!=='player-jonin'&&a.hp>0);if(peer){s.relationshipHooks=[...(s.relationshipHooks||[]),{id:`${m.id}:${id}:help`,type:'professional-respect',fromId:actor.id,fromName:actor.name,towardId:peer.id,towardName:peer.name,intensity:1,positive:true,trigger:'Help during the cat search',note:`${peer.name} helps ${actor.name} secure a loose awning while searching.`}];text=`${peer.name} steadies a loose awning for ${actor.name}. The small act of cooperation earns professional respect.`;}else text=null;}
  else text=null;
  if(text){q.events.push(text);s.log.push({text});}
  s=grantFieldDrop(s,m.id,'search:'+id);const find=s.loot.at(-1);if(find.rarity!=='None'){const note=`Found ${find.label} · ${find.rarity}. Added to carried supplies.`;q.events.push(note);s.log.push({text:note});}
  if(q.visited.length===3)s.stage='deduction';
 }
 s.step++;
 return {ok:true,run:{...run,missions:{...run.missions,activeMission:{...m,cat:s}}}};
}

