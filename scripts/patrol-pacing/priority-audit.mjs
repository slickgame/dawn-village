import assert from 'node:assert/strict';
import {cpSync, mkdirSync, mkdtempSync, fsyncSync, openSync, closeSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {spawn} from 'node:child_process';

// Run from the Dawn Village repo root. Variants are installed only in a temporary
// copy of the campaign engine used by this headless replay, never in the game.
const names = ['baseline','strict','guarded'];
const root = resolve(process.cwd());
const seeds = Number(process.argv[2] ?? 96);
const out = process.argv[3] ? resolve(process.argv[3]) : mkdtempSync(join(tmpdir(),'dawn-priority-results-'));
const reuse = process.argv.includes('--reuse');
assert(Number.isSafeInteger(seeds) && seeds > 0);
mkdirSync(out,{recursive:true});
const stages = 'baseline lets the newest eligible contest go first; strict gives a strictly older eligible joke its place; guarded does that only if the entered stop has no map-connected later relationship stop';

function replaceOnce(source, expected, substitute) {
  assert.equal(source.split(expected).length,2,'The audit patch no longer matches the campaign source.');
  return source.replace(expected,substitute);
}

function prepare(directory) {
  cpSync(join(root,'src'),join(directory,'src'),{recursive:true});
  const runnerDir = join(directory,'scripts','patrol-pacing');
  mkdirSync(runnerDir,{recursive:true});
  writeFileSync(join(directory,'package.json'),'{"type":"module"}\n');
  const logic = join(directory,'src','fieldRelationships.js');
  let source = readFileSync(logic,'utf8');
  const previousOrder = ' if (freshDrill) return contestMoment(run, nodeId, drillPartners, freshDrill);';
  const shippedOrder = ` if (freshDrill) {
  const lastCallback = readLastConnectedCallback(run, nodeId, freshDrill.stage);
  return lastCallback ? callbackMoment(run,nodeId,lastCallback) : contestMoment(run,nodeId,drillPartners,freshDrill);
 }`;
  source = replaceOnce(source,source.includes(shippedOrder) ? shippedOrder : previousOrder,`
 if (freshDrill) {
  const candidate = comparePriorityReplay(run,nodeId,freshDrill);
  const order = process.env.DAWN_PRIORITY_VARIANT || 'baseline';
  if (candidate?.older && (order === 'strict' || (order === 'guarded' && !candidate.laterReachable)))
   return callbackMoment(run,nodeId,readRouteCallback(run,nodeId));
  return contestMoment(run,nodeId,drillPartners,freshDrill);
 }`.trimStart().replace(/^if/,' if'));
  const insertion = 'export function createFieldMoment(run,nodeId){';
  source = replaceOnce(source,insertion,`
function comparePriorityReplay(run,nodeId,mostRecentDrill) {
 const callback = readRouteCallback(run,nodeId);
 if (!callback || !mostRecentDrill) return null;
 const route = routeFieldState(run)?.routeMap;
 const map = new Map(route.nodes.map(node=>[node.id,node]));
 const seen=new Set(), queue=[...(map.get(nodeId)?.next||[])];
 let laterReachable=false;
 while(queue.length) {
  const next=queue.pop();
  if (seen.has(next)) continue;
  seen.add(next);
  const node=map.get(next);
  if (node?.event==='relationship') {laterReachable=true;break;}
  queue.push(...(node?.next||[]));
 }
 return {jokeId:callback.source.id,drillId:mostRecentDrill.id,jokeStage:callback.source.stage,
  drillStage:mostRecentDrill.stage,older:callback.source.stage<mostRecentDrill.stage,laterReachable};
}
export function inspectPriorityReplay(run,nodeId){
 const drill = pendingContestDrills(run,contestPartners(run)).at(-1);
 return comparePriorityReplay(run,nodeId,drill);
}

${insertion}`);
  writeFileSync(logic,source);
  let runner = readFileSync(join(root,'scripts','patrol-pacing','run.mjs'),'utf8');
  runner = replaceOnce(runner,'import {relationshipChoicesFor}', 'import {inspectPriorityReplay,relationshipChoicesFor}');
  runner = replaceOnce(runner,"    run=concern(enterRouteNode(run,node.id),'enter');",`
    if(node.event==='relationship') row.collision=inspectPriorityReplay(run,node.id);
    run=concern(enterRouteNode(run,node.id),'enter');`.slice(1));
  const path = join(runnerDir,'run.mjs');
  writeFileSync(path,runner);
  return path;
}

function replay(variant,runner,directory) {
  const data = openSync(join(out,variant+'.json'),'w');
  const log = openSync(join(out,variant+'.log'),'w');
  return new Promise((done,fail)=>{
    const proc = spawn(process.execPath,[runner,String(seeds)],{
      cwd:directory,env:{...process.env,DAWN_PRIORITY_VARIANT:variant},
      stdio:['ignore',data,log]
    });
    proc.on('close',code=>{
      fsyncSync(data);
      closeSync(data);
      closeSync(log);
      code === 0 ? done() : fail(Error(variant+' exited '+code+'; see '+join(out,variant+'.log')));
    });
    proc.on('error',fail);
  });
}

const identity = run => [run.seed,run.kind,run.policy,run.round].join('/');
const score = (rows,group) => {
  const all=rows.flatMap(row=>row.tape);
  const scenes=all.filter(row=>row.moment);
  const games=rows.filter(row=>row.tape.some(node=>node.moment));
  const counts=Object.fromEntries(['banter','contest','credit','reconciliation','handoff','ambition','help','disagreement'].map(
    name=>[name,scenes.filter(row=>row.moment===name).length]));
  const response=rows.filter(row=>row.source?.response);
  const collisions=scenes.filter(row=>row.collision?.older);
  const waits = response.map(row=>row.tape.find(node=>node.moment==='banter').stage-row.source.stage).sort((a,b)=>a-b);
  const median=values=>values.length===0?null:(values[Math.floor((values.length-1)/2)]+values[Math.floor(values.length/2)])/2;
  assert.equal(response.length,counts.banter);
  return {
    patrols:rows.length, patrolsWithScenes:games.length, scenes:scenes.length, counts,
    contestPatrols:rows.filter(row=>row.tape.some(node=>node.moment==='contest')).length,
    jokeMedianWaitInStages:median(waits),
    olderJokeCollisionSlots:collisions.length,
    olderJokeCollisionPatrols:rows.filter(row=>row.tape.some(node=>node.collision?.older)).length,
    olderJokesChosenOverContest:collisions.filter(node=>node.moment==='banter').length,
    olderJokeFinalConnectedSlots:collisions.filter(node=>node.collision?.laterReachable===false).length
  };
};

function compare(base,option) {
 const keyed=new Map(option.map(row=>[identity(row),row]));
 assert.equal(base.length,option.length);
 assert.equal(keyed.size,option.length);
 const comparison={sameStageSequence:0,sameFiledOutcome:0,directSwaps:0,swapsBeforeStructurallyFinalStop:0,
  swapsWithSameContestLater:0,swapsWithSameContestAbsent:0,swapsWhereBaselineJokeLater:0,
  swapsThatRescuedJoke:0,examples:[],outcomeChanges:[]};
 for(const original of base){
  const next=keyed.get(identity(original));
  assert(next);
  if(original.tape.map(row=>row.id).join(',')===next.tape.map(row=>row.id).join(',')) comparison.sameStageSequence++;
  if(original.report===next.report) comparison.sameFiledOutcome++;
  else comparison.outcomeChanges.push({identity:identity(original),before:original.report,after:next.report});
  for(const previous of original.tape){
   if(previous.moment!=='contest' || !previous.collision?.older) continue;
   const replacement=next.tape.find(node=>node.id===previous.id);
   const {jokeId,drillId,laterReachable,jokeStage,drillStage}=previous.collision;
   if(replacement?.moment!=='banter'||replacement.source!==jokeId)continue;
   comparison.directSwaps++;
   if(laterReachable)comparison.swapsBeforeStructurallyFinalStop++;
   const later=next.tape.find(node=>node.stage>previous.stage&&node.moment==='contest'&&node.source===drillId);
   const previously=original.tape.find(node=>node.stage>previous.stage&&node.moment==='banter'&&node.source===jokeId);
   if(later)comparison.swapsWithSameContestLater++;
   else comparison.swapsWithSameContestAbsent++;
   if(previously)comparison.swapsWhereBaselineJokeLater++;
   else comparison.swapsThatRescuedJoke++;
   comparison.examples.push({key:identity(original),node:previous.id,jokeStage,drillStage,laterReachable,laterContest:later?.stage,baselineJoke:previously?.stage});
  }
 }
 return comparison;
}

let copy;
if(!reuse){
 try {
  copy=mkdtempSync(join(tmpdir(),'dawn-priority-engine-'));
  const runner=prepare(copy);
  await Promise.all(names.map(name=>replay(name,runner,copy)));
 } finally {
  if(copy)rmSync(copy,{recursive:true,force:true});
 }
}
const tapes=Object.fromEntries(names.map(name=>[name,JSON.parse(readFileSync(join(out,name+'.json'),'utf8'))]));
const groups={
 all:()=>true,
 balanced:row=>row.policy==='balanced',
 'story-seeking':row=>row.policy==='story-seeking',
 cat:row=>row.kind==='cat',
 herb:row=>row.kind==='herb'
};
const summary={method:stages,seeds,groups:Object.fromEntries(Object.entries(groups).map(([key,pick])=>{
 const subsets=Object.fromEntries(names.map(name=>[name,tapes[name].filter(pick)]));
 return [key,{variants:Object.fromEntries(names.map(name=>[name,score(subsets[name],key)])),
   paired:Object.fromEntries(names.slice(1).map(name=>[name,compare(subsets.baseline,subsets[name])]))}];
}))};
writeFileSync(join(out,'priority-results.json'),JSON.stringify(summary,null,2)+'\n');
console.log(join(out,'priority-results.json'));
