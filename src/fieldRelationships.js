import {rngFromSeed} from './generator.js';
import {fieldLearners} from './fieldPractice.js';
import {routeFieldState} from './routeFieldState.js';
import {relationshipEdge,applyFieldRelationshipEvent} from './relationships.js';
export const relationshipMembers=run=>fieldLearners(run).filter(a=>a.id!=='player-jonin');
const trait=(run,id)=>{const s=run.squad.find(s=>s.id===id);return s?.hidden?.coreTrait||s?.coreTrait||s?.visible?.coreTrait;};
export function createFieldMoment(run,nodeId){
 const members=relationshipMembers(run);if(members.length<2)return null;
 const random=rngFromSeed(run.missions.activeMission.id+':relationships:'+nodeId);
 const a=members.splice(Math.floor(random()*members.length),1)[0],b=members[Math.floor(random()*members.length)];
 const edge=relationshipEdge(run,a.id,b.id),competitive=['Competitive','Proud','Ambitious'].includes(trait(run,a.id));
 const roll=random(),kind=edge.friction>=45||competitive&&roll<.45?'disagreement':roll<.6?'banter':'help';
 const text=kind==='disagreement'?`${a.name} questions how ${b.name} handled the last task. The answer comes back sharper than expected.`:kind==='banter'?`${a.name} imitates the squad’s overly formal mission briefing. ${b.name} starts laughing and adds a line of their own.`:`${b.name} notices a strap coming loose on ${a.name}’s pack and stops to secure it before anything falls out.`;
 return {id:run.missions.activeMission.id+':'+nodeId,fromId:a.id,towardId:b.id,fromName:a.name,towardName:b.name,kind,text};
}
export const RELATIONSHIP_CHOICES=[{id:'guide',title:'Offer guidance',detail:'Hear both sides and suggest a way forward. They may not be receptive.'},{id:'natural',title:'Let them work it out',detail:'Give the pair room to respond naturally. Existing tension can deepen.'},{id:'space',title:'Refocus on the mission',detail:'End the exchange without forcing a resolution. No relationship change.'}];
export function resolveFieldMoment(run,choice){
 const moment=routeFieldState(run)?.routeMap?.moment;
 if(!moment||!RELATIONSHIP_CHOICES.some(c=>c.id===choice.mode))return {ok:false,run,reason:'Choose a response to this squad moment.'};
 const members=relationshipMembers(run);if(![moment.fromId,moment.towardId].every(id=>members.some(a=>a.id===id)))return {ok:false,run,reason:'These participants are no longer available.'};
 const {fromId:a,towardId:b}=moment,edge=relationshipEdge(run,a,b),other=relationshipEdge(run,b,a);
 const competitive=['Competitive','Proud','Ambitious'].includes(trait(run,a)),reserved=['Reserved','Independent'].includes(trait(run,a));
 const mentor=relationshipEdge(run,a,'player-jonin');
 const chance=Math.max(.1,Math.min(.9,.6+(mentor.trust-50)*.004-edge.friction*.004+(trait(run,a)==='Patient'?.1:0)-(reserved?.12:0)));
 const roll=rngFromSeed(moment.id+':response')();
 let type=null,positive=true,text;
 if(choice.mode==='space')text=`The squad moves on. ${moment.fromName} and ${moment.towardName} leave the conversation unfinished. No relationship change.`;
 else if(choice.mode==='guide'){
  if(roll<chance){type='professional-respect';text=`${moment.fromName} listens to your suggestion and acknowledges ${moment.towardName}’s part in the task. The exchange ends more respectfully.`;}
  else text=`${moment.fromName} hears you out but does not take the suggestion on board. ${edge.friction>=45?'The earlier tension is still unresolved.':mentor.trust<45?'Your advice has not yet earned their confidence.':'They would rather settle this in their own way.'} No relationship change.`;
 }else if(moment.kind==='help'){type='protective-trust';text=`${moment.fromName} thanks ${moment.towardName} for catching the loose strap. It is a small reason to rely on them next time.`;}
 else if(moment.kind==='banter'&&edge.friction<45){type='routine-cohesion';text=`The joke keeps going for a few steps. ${moment.fromName} and ${moment.towardName} now have something to laugh about together.`;}
 else if(competitive&&edge.trust>=45){type='rivalry-inspiration';text=`${moment.fromName} challenges ${moment.towardName} to do better on the next task. There is an edge to it, but also respect.`;}
 else if(roll<.35||trait(run,a)==='Patient'){type='professional-respect';text=`${moment.fromName} lets ${moment.towardName} finish explaining. They still disagree, but understand the decision better.`;}
 else {type='field-disagreement';positive=false;text=`Neither backs down. ${moment.fromName} carries more resentment toward ${moment.towardName} into the next part of the mission.`;}
 const seeds=type?[{id:moment.id+':resolved',type,positive,intensity:1,fromId:a,towardId:b,fromName:moment.fromName,towardName:moment.towardName,trigger:moment.kind,note:text}]:[];
 const next=applyFieldRelationshipEvent(structuredClone(run),seeds),rows=[];
 for(const [from,to,before] of [[a,b,edge],[b,a,other]]){
  const after=relationshipEdge(next,from,to),changes=['trust','respect','rivalry','friction','familiarity'].filter(k=>after[k]!==before[k]).map(k=>`${k} ${before[k]} → ${after[k]}`);
  if(changes.length)rows.push(`${members.find(x=>x.id===from).name} toward ${members.find(x=>x.id===to).name}: ${changes.join(' · ')}`);
 }
 return {ok:true,run:next,outcome:{text,rows:rows.length?rows:['No relationship values changed.']}};
}
