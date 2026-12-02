import assert from 'node:assert/strict';
import {generateSquad,rngFromSeed} from '../../src/generator.js';
import {freshCreator,finalizeCreator} from '../../src/joninCreation.js';
import {ensureIntegratedRun} from '../../src/trainingIntegration.js';
import {ensureMissionState} from '../../src/missionGeneration.js';
import {ensurePrototypeVisuals} from '../../src/geninAssets.js';
import {beginMissionDeployment,setMissionDeploymentSlot,setMissionDeploymentLeader,missionDeploymentRoster} from '../../src/missionDeployment.js';
import {beginPacking,changePacking,validatePacking} from '../../src/missionPacking.js';
import {createCombatItemInventory} from '../../src/fieldInventory.js';
import {acceptCat,deployCat,actCat,catKey,fileCat} from '../../src/catMission.js';
import {acceptHerb,deployHerb,actHerb,herbKey,fileHerb} from '../../src/herbMission.js';
import {withdrawCatEscalation} from '../../src/catEscalation.js';
import {routeFieldState} from '../../src/routeFieldState.js';
import {routeStatus,enterRouteNode,resolveRouteNode,dismissRouteOutcome} from '../../src/missionRoute.js';
import {fieldLearners,previewFieldPractice} from '../../src/fieldPractice.js';
import {handSignCandidates} from '../../src/handSignFieldPractice.js';
import {pairedChoices} from '../../src/pairedFieldPractice.js';
import {FUNDAMENTALS,fundamentalChoices} from '../../src/fundamentalPractice.js';
import {trailKnotPartners} from '../../src/trailKnotDrills.js';
import {relationshipChoicesFor} from '../../src/fieldRelationships.js';
import {readRouteCallback} from '../../src/sharedRouteIncident.js';
import {fieldPackHandoffCandidates} from '../../src/fieldPackHandoff.js';
import {decideFieldFind,carriedCount,carrierLimit} from '../../src/carriedSupplies.js';
import {keyCount} from '../../src/fieldTreasure.js';
import {CAT_LOCATIONS,SEARCH_APPROACHES} from '../../src/catSearch.js';
import {checkPreview} from '../../src/fieldChecks.js';

const M='player-jonin', n=Number(process.argv[2]??96);
assert.ok(Number.isSafeInteger(n) && n > 0, 'Pass a positive number of starting seeds.');
const weightedChoices = {hands:1,element:1.1,rest:.65,supplies:.85,herbSupplies:.85,spar:1.1,teach:.9,relationship:1,key:1.25,chest:.65,throwing:.95,control:1.1,aid:.5};
const concern = (v,why) => {assert.equal(v?.ok,true, v?.reason||why);return v.run;};
const field=routeFieldState, map=r=>field(r).routeMap, resolve=(r,c)=>concern(resolveRouteNode(r,c,map(r).active),c.mode);
const range=(n)=>Array.from({length:n},(_,i)=>i);
function summarizePatrolStart(seed) {
  const creator=freshCreator();
  const jonin=finalizeCreator({...creator,name:'Kaede',selectedTechniqueIds:['wind-cutter','sweeping-kick','guard-break','low-feint']});
  return ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed,day:1,squadNumber:1,jonin,squad:generateSquad(seed)})));
}
function deploy(kind,run,group) {
  run=beginMissionDeployment(concern((kind==='cat'?acceptCat:acceptHerb)(run),'accept'));
  const roster=missionDeploymentRoster(run).filter(x=>x.available).slice(0,4).map(p=>p.id);
  roster.forEach((id,i)=>{run=concern(setMissionDeploymentSlot(run,i,id),'slot');});
  run=beginPacking(concern(setMissionDeploymentLeader(run,M),'leader'));
  const supplies=createCombatItemInventory(run);
  const bag=[[M,'first-aid-kit'],[roster[1],'smoke-bomb']];
  // Half pack both default rations together, half split them as a sensible backup.
  if(group==='together') bag.push([roster[1],'chakra-ration'],[roster[1],'chakra-ration']);
  else bag.push([roster[1],'chakra-ration'],[roster[2],'chakra-ration']);
  const used={};
  for(const [owner,item] of bag) {
    if(!owner||(used[item]||0)>=(supplies[item]||0)) continue;
    run=concern(changePacking(run,owner,item,1),'packing');
    used[item]=(used[item]||0)+1;
  }
  assert.ok(validatePacking(run).ok);
  return concern((kind==='cat'?deployCat:deployHerb)(run,{branching:true}),'deploy');
}
function settleFinds(run) {
  while (field(run).pendingFinds?.length) {
    const f=field(run),find=f.pendingFinds[0],size=carriedCount(find.items);
    const owner=f.actors.find(a=>a.hp>0&&a.id!==M&&carriedCount(f.carriedPacks?.[a.id])+size<=carrierLimit(a.id))
      ?? f.actors.find(a=>a.hp>0&&carriedCount(f.carriedPacks?.[a.id])+size<=carrierLimit(a.id));
    run=concern(decideFieldFind(run,{findId:find.id,mode:owner?'collect':'leave',actorId:owner?.id}),'find');
  }
  return run;
}
function getCheckLead(run,skill,mode,prior,delegates) {
  const available=fieldLearners(run).sort((a,b)=>checkPreview(b,skill).capability-checkPreview(a,skill).capability);
  if(!delegates || !prior.length) return available[0];
  if(prior.length===1) return available.find(a=>a.id!==prior[0])??available[0];
  return available.find(a=>prior.includes(a.id))??available[0];
}
function midpoint(run,kind,delegates) {
  const checks=kind==='cat'?SEARCH_APPROACHES.map(a=>[a.id,a.skill]):[['leaves','Field Medicine'],['soil','Survival'],['tracks','Reconnaissance']];
  const prior=[];
  for(const [mode,skill] of checks) {
    const lead=getCheckLead(run,skill,mode,prior,delegates);
    if(!lead) continue;
    run=settleFinds(resolve(run,{mode,actorId:lead.id}));
    prior.push(lead.id);
  }
  return resolve(run,{mode:'leave'});
}
function walkFuture(nodes,id,target) {
  const all=new Map(nodes.map(a=>[a.id,a])),seen=new Set(),queue=[id];
  while(queue.length){const key=queue.pop();if(seen.has(key))continue;seen.add(key);
    const node=all.get(key);if(!node)continue;if(key!==id && node.event===target)return true;queue.push(...node.next);}
  return false;
}
function routeNode(run,reachable,policy,roll,tape) {
  if(reachable.length===1) return reachable[0];
  const current=map(run);
  if(policy==='story-seeking') {
    const rel=reachable.find(n=>n.event==='relationship');
    const rest=reachable.find(n=>n.event==='rest');
    const drillForStory=(run.relationships?.trailKnotDrills||[]).some(d=>d.missionId===run.missions.activeMission.id);
    // Seeking deliberately prioritizes an available callback, otherwise authors a first
    // clearing source, then a single trail-knot source if a second clearing can be taken.
    if(rel&&(current.sharedIncident||!rest||drillForStory)) return rel;
    if(rest&&(!current.sharedIncident||!drillForStory)) return rest;
    if(rel) return rel;
  }
  const topFatigue=Math.max(0,...fieldLearners(run).map(x=>x.fatigue));
  const weight=node=>{
    let w=weightedChoices[node.event]||1;
    if(node.event==='rest') w*=topFatigue>=8?2.8:topFatigue>=4?1.65:1;
    if(node.event==='aid'&&!field(run).actors.some(a=>a.hp<a.maxHp&&a.hp>0)) w*=.45;
    if(node.event==='relationship' && tape.at(-1)?.chosen==='relationship') w*=.55;
    if(tape.at(-1)?.chosen===node.event) w*=.7;
    return w;
  };
  const weights=reachable.map(weight);
  let pick=roll*weights.reduce((a,b)=>a+b,0);
  return reachable.find((_,i)=>((pick-=weights[i])<0))??reachable.at(-1);
}
function actNode(run,node,roll,policy,tape) {
  const f=field(run), route=map(run);
  const available=fieldLearners(run);
  const depleted=available.toSorted((a,b)=>a.fatigue-b.fatigue);
  const learner=depleted.find(x=>x.id!==M)??depleted[0];
  let action={mode:'skip'};
  if(node.event==='rest'){
    const previousDrill=(run.relationships?.trailKnotDrills||[]).some(d=>d.missionId===run.missions.activeMission.id);
    const canKnots=!node.adapted&&trailKnotPartners(run).length>=2&&!previousDrill;
    if(canKnots&&((policy==='story-seeking'&&route.sharedIncident)||roll<(route.sharedIncident?.response?0.36:0.16))){
      const pairs=trailKnotPartners(run),from=roll<.45?pairs.find(a=>a.id===M)??pairs[0]:pairs.find(a=>a.id!==M)??pairs[0];
      const react=roll<.45?pairs.find(a=>a.id!==from.id):pairs.toReversed().find(a=>a.id!==from.id);
      action={mode:'trail-knots',fromId:from.id,towardId:react.id};
    }else action={mode:'rest'};
  }
  if(node.event==='relationship') {
    const m=route.moment, offered=relationshipChoicesFor(m).map(c=>c.id);
    const pick={help:'natural',handoff:'accept',ambition:'support',banter:'pair',contest:'team',reconciliation:'cooperate',credit:'both',disagreement:roll<.35?'natural':'guide'};
    action={mode:offered.includes(pick[m?.kind])?pick[m.kind]:offered[0]??'skip'};
  }
  if(node.event==='hands') {
    const p=handSignCandidates(run,'pair').toSorted((a,b)=>a.fatigue-b.fatigue);
    const a=handSignCandidates(run,'steady').toSorted((a,b)=>a.fatigue-b.fatigue);
    if(p.length>=2&&roll<.55) action={mode:'hands',exercise:'pair',actorId:p[0].id,partnerId:p[1].id};
    else if(a[0]) action={mode:'hands',exercise:'steady',actorId:a[0].id};
  }
  if(node.event==='element') {
    for(const a of depleted) {
      const c={mode:'nature',element:a.affinity,actorId:a.id};
      if(previewFieldPractice(run,c).ok){action=c;break;}
    }
  }
  if(node.event==='spar'||node.event==='teach'){
    const choices=pairedChoices(run,node.event,node.event==='spar'?'technical':null);
    const a=choices[0]??(node.event==='spar'?pairedChoices(run,'spar')[0]:null);
    if(a) action=a;
  }
  if(FUNDAMENTALS[node.event]){
    const exercise=Object.keys(FUNDAMENTALS[node.event].options);
    for(const e of exercise){
      const choices=fundamentalChoices(run,node.event,e);
      const a=choices.find(c=>c.actorId===learner?.id)??choices[0];
      if(a){action=a;break;}
    }
  }
  if(['supplies','herbSupplies'].includes(node.event)&&learner) action={mode:'search',actorId:learner.id};
  if(node.event==='key'&&learner) action={mode:'take-key',actorId:learner.id};
  if(node.event==='chest'&&learner&&keyCount(run,f.treasures[node.id].tier)>0) action={mode:'open-chest',actorId:learner.id};
  return action;
}
function finishObjective(run,kind) {
  if(kind==='cat'){
    const s=field(run), clueList=s.searchPlan.clues;
    // Match the two printed facts to the actual verified evidence, never the hidden location.
    const includes=(clue,fact)=>clue.text.includes(fact);
    const correct=CAT_LOCATIONS.find(l=>clueList.length&&clueList.every(c=>l.facts.some(fact=>includes(c,fact))));
    const guess=correct||CAT_LOCATIONS[0];
    const lead=fieldLearners(run).find(x=>x.id!==M);
    run=concern(actCat(run,'location:'+guess.id,lead?.id,catKey(s)),'deduction');
    if(field(run).stage==='recovery') run=concern(actCat(run,'lure',lead?.id,catKey(field(run))),'cat recovery');
    if(field(run).stage==='warning') run=concern(withdrawCatEscalation(run),'verified C-rank threat withdrawal');
    assert.equal(field(run).stage,'return');
    return concern(fileCat(settleFinds(run)),'file Cat');
  }
  const act=id=>{run=concern(actHerb(run,id,null,herbKey(field(run))),id);};
  if(field(run).stage==='claimant') {act('listen');act('share');}
  if(field(run).stage==='harvest') {if(!field(run).identified)act('chart');act('pluck');}
  assert.equal(field(run).stage,'return');
  return concern(fileHerb(settleFinds(run)),'file Herb');
}
function patrol(run,kind,policy,i,round) {
  const group=i%2?'together':'spread', delegates=i%2===0;
  run=deploy(kind,run,group);
  let tape=[], original=map(run).nodes.map(x=>({...x}));
  assert.equal(map(run).version,45);
  const roll=rngFromSeed(run.missions.activeMission.id+':pacing-choice');
  while(field(run).stage==='route'){
    const current=map(run), reachable=current.nodes.filter(node=>routeStatus(current,node)==='Reachable');
    assert.ok(reachable.length);
    const node=routeNode(run,reachable,policy,roll(),tape);
    const row={id:node.id,stage:node.stage,chosen:node.event,reachable:reachable.map(n=>n.event),
      readyCallback: node.event==='relationship'&&Boolean(readRouteCallback(run,node.id)),
      readyHandoff: node.event==='relationship'&&!current.packHandoffOffered&&fieldPackHandoffCandidates(run).length>0};
    run=concern(enterRouteNode(run,node.id),'enter');
    if(node.stage===12){tape.push(row);break;}
    const active=map(run).nodes.find(n=>n.id===map(run).active);
    if(active.adapted){row.adapted=true;row.effective=active.event;}
    if(active.event==='relationship'){
      const m=map(run).moment;
      row.moment=m?.kind;row.source=m?.sourceIncidentId??m?.sourceDrillId??m?.sourceNoteId??m?.sourceMemoryId;
      row.text=m?.text;row.pair=m?[m.fromId,m.towardId]:[];
    }
    row.action=active.stage===6?{mode:'investigate'}:actNode(run,active,roll(),policy,tape);
    run=active.stage===6?midpoint(run,kind,delegates):resolve(run,row.action);
    run=settleFinds(run);
    row.authoredIncident=Boolean(map(run).outcome?.sharedIncident);
    row.responseText=row.moment?(map(run).outcome?.text??''):undefined;
    row.fieldCredit=map(run).outcome?.fieldCreditNote;
    if(map(run).outcome) run=concern(dismissRouteOutcome(run),'dismiss');
    tape.push(row);
  }
  const activeId=run.missions.activeMission.id;
  const source=map(run).sharedIncident;
  const conclusion=finishObjective(run,kind), report=conclusion.lastMissionReport;
  assert.equal(report.missionId,activeId);
  assert.equal(report.finalized,true);assert.equal(report.routeMap.visited.length,12);
  assert.equal(conclusion.missions.activeMission,null);
  const anyPathByType=original.some(x=>x.event==='relationship');
  const anyStructuralCallback=original.some(x=>x.event==='rest'&&walkFuture(original,x.id,'relationship'));
  const callbackBranchOpen=source&&walkFuture(original,source.nodeId,'relationship');
  const fileSource=report.routeMap.sharedIncident;
  assert.deepEqual(fileSource,source);
  return {run:conclusion,row:{seed:run.seed,group,delegates,kind,policy,round,report:report.outcome,day:report.completedDay,minutes:report.minutes,anyPathByType,anyStructuralCallback,callbackBranchOpen,source,tape,
    sourceAvailableSelected:!!source,success:report.outcome==='Success'}};
}
const all=[];
for(const i of range(n)){
  // Paired seeds between both policies. Their starting patrols also counterbalance route order.
  for(const policy of ['balanced','story-seeking']){
    // Independent first patrols give an unbiased by-contract comparison; each then
    // naturally moves to the other D-rank contract on the same filed campaign.
    for(const first of ['herb','cat']){
      let run=summarizePatrolStart('natural-route-pacing-'+i);
      for(const [idx,kind] of [first, first==='cat'?'herb':'cat'].entries()){
        const p=patrol(run,kind,policy,i,idx+1);
        run=p.run;all.push(p.row);
      }
    }
  }
  if((i+1)%8===0) console.error(i+1+' seed pairs completed ('+all.length+' filed patrols)');
}
process.stdout.write(JSON.stringify(all,null,2)+'\n');
