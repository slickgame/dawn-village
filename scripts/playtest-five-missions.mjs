// Scripted playthrough through production mission/combat APIs, not assumed item demand.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {generateSquad,rngFromSeed} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {acceptHerb,deployHerb,actHerb,herbKey,fileHerb,applyHerbCombatResult} from '../src/herbMission.js';
import {acceptCat,deployCat,actCat,catKey,fileCat,catChoices} from '../src/catMission.js';
import {herbRisk} from '../src/herbThreat.js';
import {catMutationFor,withdrawCatEscalation,beginCatContainment,applyCatCombatResult,finishCatPacification} from '../src/catEscalation.js';
import {beginPacking,changePacking,packedTotals} from '../src/missionPacking.js';
import {routeFieldState as field} from '../src/routeFieldState.js';
import {enterRouteNode,resolveRouteNode,dismissRouteOutcome,routeStatus} from '../src/missionRoute.js';
import {keyCount} from '../src/fieldTreasure.js';
import {decideFieldFind,carriedCount,carrierLimit} from '../src/carriedSupplies.js';
import {createCombatItemInventory,FIELD_ITEM_LIBRARY,projectileCostForAction} from '../src/fieldInventory.js';
import {studyHerbalIrritant,prepareHerbalPouch,herbLearners} from '../src/naoHerbLearning.js';
import {restartMissionCombat} from '../src/missionCombat.js';
import {getCurrentActor,getAvailableActions,playerAct,playerUseItem,getActionPreview} from '../src/combat.js';
import {createCombatTelemetry,recordCombatResolution,finalizeCombatTelemetry,applyCombatGrowth} from '../src/combatGrowth.js';
import {CAT_LOCATIONS} from '../src/catSearch.js';
import {settleMissionRewards} from '../src/missionRewards.js';
const {values:options}=parseArgs({options:{'practice-route':{type:'boolean'},'conserve-chakra':{type:'boolean'},containment:{type:'boolean'},'heel-pivot':{type:'boolean'},'squad-pivot':{type:'boolean'},output:{type:'string'}}});
const containment=!!options.containment,practiceRoute=!!options['practice-route'],conserveChakra=!!options['conserve-chakra'];
const output=options.output||'docs/visual-review-v55/five-missions.json';
let seed;
for(let i=0;i<200000;i++){
 const s='five-missions-v55-'+i;
 if(herbRisk('herb-v28-'+s)!=='D'&&herbRisk('herb-v28-'+s+':repeat:2')==='D'&&herbRisk('herb-v28-'+s+':repeat:3')!=='D'&&!catMutationFor('cat-v18-'+s)&&(containment?catMutationFor('cat-v18-'+s+':repeat:2'):!catMutationFor('cat-v18-'+s+':repeat:2'))){seed=s;break;}
}
assert.ok(seed);
const random=Math.random;Math.random=rngFromSeed(seed+':combat');
let run=ensureMissionState(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',specialty:'Medical',primary:'Ninjutsu',secondary:'Medical',knownTechniques:['Straight Punch','Guard','Water Bullet','Healing Palm']},squad:generateSquad(seed)}));
// Review-only fixture: compare an already-trained Jōnin, without changing saves or learning rules.
if(options['heel-pivot'])run.jonin.knownTechniques.push('Heel Pivot');
if(options['squad-pivot']){run.jonin.knownTechniques.push('Heel Pivot');for(const member of run.squad)member.visible.techniques.push('Heel Pivot');}
const pivotReview={eligible:0,used:0,physicalWindows:0};
const initial=structuredClone(run),reports=[],journal=[];
let row;
const reload=()=>{run=JSON.parse(JSON.stringify(run));};
function take(result,label){assert.ok(result.ok,`${label}: ${result.reason}`);run=result.run;reload();}
function ledger(){const s=field(run);if(!s)return;assert.deepEqual(Object.fromEntries(Object.entries(s.inventory).filter(([,n])=>n)),Object.fromEntries(Object.entries(packedTotals(s.carriedPacks)).filter(([,n])=>n)));for(const[id,items]of Object.entries(s.carriedPacks))assert.ok(carriedCount(items)<=carrierLimit(id));}
function collect(){while(field(run)?.pendingFinds?.length){const s=field(run),offer=s.pendingFinds[0],id=s.actors.find(a=>a.hp>0&&carriedCount(s.carriedPacks[a.id])+carriedCount(offer.items)<=carrierLimit(a.id))?.id;const choice={findId:offer.id,mode:id?'collect':'leave',actorId:id};take(decideFieldFind(run,choice),'find');row.finds.push({items:offer.items,decision:choice.mode});assert.equal(decideFieldFind(run,choice).ok,false);ledger();}}
function resolve(choice){const id=field(run).routeMap.active;take(resolveRouteNode(run,choice,id),'route '+choice.mode);collect();}
function dismiss(){if(field(run).routeMap.outcome)take(dismissRouteOutcome(run),'continue');}
function herb(id){take(actHerb(run,id,'player-jonin',herbKey(field(run))),'herb '+id);collect();}
function study(){const before=run;run=studyHerbalIrritant(run,'player-jonin');reload();if(before.ryo!==run.ryo){row.learningCost+=before.ryo-run.ryo;journal.push({day:run.day,action:'study',progress:run.jonin.techniqueProgress['Herbal Irritant'],ryo:run.ryo});assert.equal(studyHerbalIrritant(run,'player-jonin'),run);}}
function fight(){
 let b=restartMissionCombat(run,run.missions.activeMission.encounterState.spec),telemetry=createCombatTelemetry(run,b);let usedPowder=false;
 for(let turns=0;!b.winner&&turns<180;turns++){
  const a=getCurrentActor(b);assert.equal(a.side,'ally');const enemies=b.combatants.filter(a=>a.side==='enemy'&&a.hp>0),allies=b.combatants.filter(a=>a.side==='ally'&&a.hp>0),target=enemies[0];
  const hurt=allies.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];const moves=getAvailableActions(a,b).filter(x=>!x.disabledReason);let after,decision;
  const pivot=moves.find(x=>x.id==='heel-pivot'&&!x.disabled);
  if(a.conditions?.['off-balance']&&a.conditions['off-balance'].source!=='illusion')pivotReview.physicalWindows++;
  if(pivot)pivotReview.eligible++;
  if((options['heel-pivot']||options['squad-pivot'])&&pivot){after=playerAct(b,pivot.id,a.id);decision=pivot.label;pivotReview.used++;assert.equal(getCurrentActor(after).id,a.id);assert.deepEqual(after.gauge,b.gauge);assert.deepEqual(after.inventory,b.inventory);}
  else if(hurt.hp/hurt.maxHp<.65&&b.inventory['first-aid-kit']>0){after=playerUseItem(b,'first-aid-kit',hurt.id);decision='First Aid Kit';}
  else if(a.chakra/a.maxChakra<.35&&b.inventory['chakra-ration']>0){after=playerUseItem(b,'chakra-ration',a.id);decision='Chakra Ration';}
  else {
   const powder=moves.find(x=>x.id==='herbal-irritant');
   const candidates=moves.filter(x=>x.basePower>0&&x.targetType==='enemy').sort((x,y)=>(getActionPreview(b,a.id,y.id,target.id)?.maxDamage||0)-(getActionPreview(b,a.id,x.id,target.id)?.maxDamage||0));
   const economical=candidates.filter(x=>!x.cost&&!Object.keys(projectileCostForAction(x.id)).length);
   const move=!usedPowder&&powder&&!target.guarding?powder:(conserveChakra?economical[0]:candidates[0])||candidates[0]||moves.find(x=>x.id==='guard');assert.ok(move,'valid combat move');
   after=playerAct(b,move.id,target.id);decision=move.label;if(move.id==='herbal-irritant')usedPowder=true;
  }
  assert.notDeepEqual(after,b,'combat must advance');
  for(const[id,count]of Object.entries(b.inventory)){const spent=count-(after.inventory[id]||0);if(spent>0)row.consumed[id]=(row.consumed[id]||0)+spent;}
  const item=Object.values(FIELD_ITEM_LIBRARY).find(x=>x.label===decision);if(item)assert.equal(b.inventory[item.id]-after.inventory[item.id],1,'one item spent per committed use');
  const command=moves.find(x=>x.label===decision)||Object.values(FIELD_ITEM_LIBRARY).find(x=>x.label===decision);telemetry=recordCombatResolution(telemetry,{actor:a,command,kind:command?.category==='Recovery'?'item':'fight',beforeState:b,afterState:after,targetId:decision==='First Aid Kit'?hurt.id:decision==='Chakra Ration'?a.id:target.id});row.combat.push({actor:a.name,decision,inventory:{...after.inventory},hp:after.combatants.map(a=>({id:a.id,hp:a.hp})),log:after.log});b=JSON.parse(JSON.stringify(after));
 }
 assert.ok(b.winner,'combat terminates');const report=finalizeCombatTelemetry(telemetry,b);assert.equal(report.commands?.length||telemetry.commands.length,row.combat.length);const growth=applyCombatGrowth(run,report);run=growth.run;assert.equal(applyCombatGrowth(run,report).duplicate,true);row.growth=growth.summary;run=(row.kind==='herb'?applyHerbCombatResult:applyCatCombatResult)(run,report);reload();for(const[id,n]of Object.entries(b.inventory))assert.equal(field(run).inventory[id]||0,n,'combat remainder persists before new loot');collect();row.winner=b.winner;row.powderUsed=usedPowder;ledger();
}
try{
for(let mission=1;mission<=5;mission++){
 const herbMission=mission%2===1;
 row={mission,kind:herbMission?'herb':'cat',dayBefore:run.day,ryoBefore:run.ryo,stockBefore:createCombatItemInventory(run),keysBefore:{...run.fieldInventory?.keys},finds:[],nodes:[],combat:[],consumed:{},learningCost:0,preparationCost:0,locked:[],keysFound:[],opened:[],packingShortages:[]};
 if(mission===5){const before=run.ryo;run=prepareHerbalPouch(run);row.preparationCost=before-run.ryo;assert.equal(row.preparationCost,15);}
 take((herbMission?acceptHerb:acceptCat)(run),'accept');run=beginPacking(run);
 const desired={'first-aid-kit':2,'chakra-ration':1,'smoke-bomb':1,...(mission===5?{'herbal-pouch':1}:{})};
 for(const[id,n]of Object.entries(desired))for(let i=0;i<n;i++){const x=changePacking(run,'player-jonin',id,1);if(x.ok)run=x.run;else row.packingShortages.push({item:id,reason:x.reason});}
 take((herbMission?deployHerb:deployCat)(run,{branching:true}),'deploy');row.id=run.missions.activeMission.id;row.packed={...field(run).inventory};ledger();
 for(let stage=1;stage<=12;stage++){
  const route=field(run).routeMap,choices=route.nodes.filter(n=>routeStatus(route,n)==='Reachable');
  const score=n=>(practiceRoute?{hands:8,rest:7,key:2,chest:2,supplies:1,herbSupplies:1}:{chest:8,key:7,supplies:6,herbSupplies:6,rest:4,hands:3})[n.event]||1;
  const node=choices.sort((a,b)=>score(b)-score(a))[0];assert.ok(node);take(enterRouteNode(run,node.id),'enter');row.nodes.push({id:node.id,event:node.event});
  const s=field(run),actual=s.routeMap.nodes.find(n=>n.id===node.id).event;
  if(stage===12)break;
  if(actual==='herbSurvey'){for(const mode of ['leaves','soil','tracks'])resolve({mode,actorId:'player-jonin'});resolve({mode:'leave'});}
  else if(actual==='midpoint'){for(const mode of ['witness','prints','survey'])resolve({mode,actorId:'player-jonin'});resolve({mode:'leave'});}
  else if(actual==='key'){row.keysFound.push(s.treasures[node.id].tier);resolve({mode:'take-key',actorId:'player-jonin'});}
  else if(actual==='chest'){const tier=s.treasures[node.id].tier,open=keyCount(run,tier)>0;row[open?'opened':'locked'].push(tier);resolve({mode:open?'open-chest':'skip',actorId:'player-jonin'});}
  else if(['supplies','herbSupplies'].includes(actual))resolve({mode:'search',actorId:'player-jonin'});
  else if(actual==='hands')resolve({mode:'hands',actorId:run.squad[0].id});
  else if(actual==='rest')resolve({mode:'rest'});
  else resolve({mode:'skip'});
  dismiss();ledger();
 }
 if(herbMission){if(field(run).stage==='claimant'){herb('listen');if(mission===5){herb('fight');herb('engage');fight();}else herb('give');}if(field(run).stage==='harvest'){if(!field(run).identified)herb('chart');herb('pluck');}take(fileHerb(run),'file herb');}
 else {
  const clues=field(run).searchPlan.clues,possible=CAT_LOCATIONS.filter(l=>clues.every(c=>c.text.split(', ').every(f=>l.facts.includes(f))));
  const location=possible[0]?.id||'roof';take(actCat(run,'location:'+location,'player-jonin',catKey(field(run))),'deduce');
  if(field(run).stage==='warning'){if(containment){take(beginCatContainment(run),'containment');fight();if(field(run).stage==='pacify')take(finishCatPacification(run),'pacify');}else take(withdrawCatEscalation(run),'withdraw threat');}
  if(field(run).stage==='recovery')take(actCat(run,catChoices(run)[0].id,run.squad[0].id,catKey(field(run))),'recover');
  take(fileCat(run),'file cat');
 }
 row.report=run.lastMissionReport;assert.equal(row.report.routeMap.visited.length,12);assert.equal(run.missions.history.length,mission);
 const settled=JSON.stringify(run.fieldInventory);run=settleMissionRewards(run);assert.equal(JSON.stringify(run.fieldInventory),settled,'report rewards cannot repeat');
 if(mission<=4)study();
 row.dayAfter=run.day;row.ryoAfter=run.ryo;row.stockAfter=createCombatItemInventory(run);row.keysAfter={...run.fieldInventory?.keys};row.learning=herbLearners(run).find(a=>a.id==='player-jonin')?.progress;row.fatigue=run.jonin.fatigue;reports.push(row);
}
assert.ok(run.jonin.knownTechniques.includes('Herbal Irritant'));for(const t of initial.jonin.knownTechniques)assert.ok(run.jonin.knownTechniques.includes(t));
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify({...((options['heel-pivot']||options['squad-pivot'])?{pivotReview,fixture:options['squad-pivot']?'Entire squad starts knowing Heel Pivot; controlled access comparison, not earned learning.':'Jōnin starts knowing Heel Pivot for availability comparison; no learning-cost inference.'}:{}),seed,containment,routePolicy:practiceRoute?'practice-rest':'loot',combatPolicy:conserveChakra?'conserve-chakra':'highest-damage',scope:'Scripted production-API playthrough: five complete twelve-stage missions, one persistent save, real drops and resolved final combat. Not manual browser play or population balance calibration.',policy:'Start with default stock and zero ryō. A naturally generated seed selected for peaceful Nao on mission 1 and combat Nao on mission 5; alternating herb/cat. Containment additionally selects a natural mutation on mission 4 and commits to the authored containment fight. No threat stats are modified. Route/combat policy fields specify the selected comparison. Default prefers chest, key, supplies, rest, hand signs; practice route prefers hand signs and rest. Conservative combat prefers zero-chakra attacks without projectile costs. Take safe ordinary cat recovery. Study one qualified Medical Jōnin after missions 1–4; prepare one pouch before mission 5. No injected loot, keys, learning or combat outcomes; seeded combat randomness. Reload JSON after decisions. Heal below 65%; ration below 35% chakra. No shop purchases, quest claims or free stock resets.',reports,journal,final:{day:run.day,ryo:run.ryo,stock:createCombatItemInventory(run),keys:run.fieldInventory.keys,learning:run.jonin.techniqueProgress,fatigue:run.jonin.fatigue,nao:run.missionContacts?.nao}},null,2));
console.log(JSON.stringify({seed,missions:reports.map(r=>({mission:r.mission,outcome:r.report.outcome,ryo:r.ryoAfter,locked:r.locked,opened:r.opened,shortages:r.packingShortages,learning:r.learning,combatActions:r.combat.length,winner:r.winner,powderUsed:r.powderUsed})),stock:run.fieldInventory.items},null,2));
}finally{Math.random=random;}
