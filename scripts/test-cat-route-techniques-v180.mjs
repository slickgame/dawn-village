import assert from 'node:assert/strict';
import test from 'node:test';
import {decideFieldFind} from '../src/carriedSupplies.js';
import {beginCatContainment} from '../src/catEscalation.js';
import {acceptCat,actCat,catChoices,catKey,catReport,deployCat,fileCat} from '../src/catMission.js';
import {catRouteTechniqueChoices,catRouteTechniqueKey,resolveCatRouteTechnique} from '../src/catRouteTechniques.js';
import {CAT_LOCATIONS} from '../src/catSearch.js';
import {generateSquad} from '../src/generator.js';
import {beginPacking} from '../src/missionPacking.js';
import {dismissRouteOutcome,enterRouteNode,resolveRouteNode,routeStatus} from '../src/missionRoute.js';

const sense = 'Chakra Pulse: Scan';
const dash = 'Body Flicker Technique';
const pulsed = 'chakra-pulse-scan';
const moved = 'body-flicker';
const jonin = 'player-jonin';
const cat = run=>run.missions.activeMission.cat;
const chakra = (run,id=jonin)=>cat(run).actors.find(actor=>actor.id===id).chakra;
const lead = run=>cat(run).actors.find(actor=>actor.id!==jonin && actor.hp>0).id;
const reload = run=>JSON.parse(JSON.stringify(run));
const passed = row=>['strong','success'].includes(row.check.result);

function success(result) {
  assert.equal(result.ok,true,result.reason);
  return result.run;
}

function deploy(seed,{relocation=false,labels=[sense,dash],studentLabels=[],stats={}}={}) {
  const run = {
    seed,day:1,ryo:200,
    jonin:{name:'Mika',primary:'Ninjutsu',secondary:'Genjutsu',specialty:'Sensory Arts',affinity:'Wind',
      sensoryProficiency:80,knownTechniques:labels,attributes:{Control:86,Perception:90,Chakra:80,
        Vitality:78,Strength:74,Agility:85,Resolve:75,...stats}},
    squad:generateSquad(seed).map((student,index)=>({...student,visible:{...student.visible,
      techniques:index===0?studentLabels:[]}}))
  };
  return success(deployCat(beginPacking(success(acceptCat(run,relocation))),{branching:true}));
}

function enterStage(run,target) {
  for (;;) {
    const route = cat(run).routeMap;
    if (route.active) {
      const node = route.nodes.find(n=>n.id===route.active);
      if (node.stage===target) return run;
      run = success(resolveRouteNode(run,{mode:node.event==='midpoint'?'leave':'skip'},node.id));
      continue;
    }
    if (route.outcome) {
      run = success(dismissRouteOutcome(run));
      continue;
    }
    const node = route.nodes.find(n=>routeStatus(route,n)==='Reachable');
    run = success(enterRouteNode(run,node.id));
  }
}

function cast(run,id,caster=jonin,key=catRouteTechniqueKey(run)) {
  return resolveCatRouteTechnique(run,id,caster,key);
}

function choose(run,location) {
  return success(actCat(run,`location:${location}`,lead(run),catKey(cat(run))));
}

function matchingScan(predicate,options) {
  for (let index=0;index<100;index++) {
    const run = enterStage(deploy(`cat-field-v180-${index}`,options),6);
    const result = success(cast(run,pulsed));
    if (predicate(run,result)) return {run,result};
  }
  assert.fail('No deterministic Cat scan matched the case.');
}

test('Cat scan appears at the market with a trained, conscious deployed caster and a valid decision key',()=>{
  const deployed = deploy('cat-v180-gate');
  assert.deepEqual(catRouteTechniqueChoices(deployed),[]);
  const run = enterStage(deployed,6);
  const options = catRouteTechniqueChoices(run);
  assert.deepEqual(options.map(({id,caster})=>[id,caster.id,caster.cost,caster.available]),[[pulsed,jonin,7,true]]);
  assert.equal(cast(run,pulsed,lead(run)).ok,false);
  assert.equal(cast(run,moved).ok,false);
  assert.equal(cast(run,pulsed,jonin,'old-step').ok,false);
  for (const state of [{hp:0},{chakra:6}]) {
    const blocked = reload(run);
    Object.assign(cat(blocked).actors.find(a=>a.id===jonin),state);
    assert.equal(catRouteTechniqueChoices(blocked)[0].caster.available,false);
    assert.equal(cast(blocked,pulsed).run,blocked);
  }
  const untrained = enterStage(deploy('cat-v180-untrained',{labels:[]}),6);
  assert.deepEqual(catRouteTechniqueChoices(untrained),[]);
});

test('a successful scan spends and records one cast, shares the clue limit, and survives file and reload',()=>{
  const {run,result} = matchingScan((_,after)=>passed(cat(after).log.at(-1)));
  const state = cat(result),clue = state.searchPlan.clues[0];
  assert.equal(state.stage,'route');
  assert.equal(state.routeMap.active,'6:0');
  assert.deepEqual(state.searchPlan.visited,[pulsed]);
  assert.equal(clue.source,sense);
  assert.equal(clue.text,CAT_LOCATIONS.find(place=>place.id===state.searchPlan.location).facts.join(', '));
  assert.match(state.routeMap.investigation,/Mika uses Chakra Pulse: Scan/);
  assert.equal(chakra(run)-chakra(result),7);
  assert.equal(result.jonin.techniqueUsage[sense],1);
  assert.deepEqual(cat(run).searchPlan.visited,[]);

  const again = success(cast(reload(run),pulsed));
  assert.deepEqual(cat(again).log.at(-1),state.log.at(-1));
  let resumed = reload(result);
  assert.deepEqual(catRouteTechniqueChoices(resumed),[]);
  assert.equal(cast(resumed,pulsed,jonin,catRouteTechniqueKey(run)).ok,false);
  assert.equal(cast(resumed,pulsed).ok,false);
  for (const mode of ['witness','prints']) {
    resumed = success(resolveRouteNode(resumed,{mode,actorId:lead(resumed)},'6:0'));
  }
  assert.equal(cat(resumed).searchPlan.visited.length,3);
  assert.equal(resolveRouteNode(resumed,{mode:'survey',actorId:lead(resumed)},'6:0').ok,false);
  resumed = enterStage(reload(resumed),12);
  const wrong = CAT_LOCATIONS.find(place=>place.id!==cat(resumed).searchPlan.location).id;
  const mistaken = choose(resumed,wrong);
  assert.equal(catReport(mistaken).outcome,'Failure');
  assert.deepEqual(catRouteTechniqueChoices(mistaken),[]);
  const filed = success(fileCat(mistaken));
  assert.equal(filed.lastMissionReport.log.find(entry=>entry.action===pulsed).chakraSpent,7);
  assert.equal(filed.jonin.techniqueUsage[sense],1);
});

test('a weak scan consumes the attempt without providing false evidence',()=>{
  const {run,result} = matchingScan((_,after)=>!passed(cat(after).log.at(-1)),{stats:{Control:25,Perception:25,Chakra:30}});
  assert.equal(chakra(run)-chakra(result),7);
  assert.deepEqual(cat(result).searchPlan.visited,[pulsed]);
  assert.deepEqual(cat(result).searchPlan.clues,[]);
  assert.match(cat(result).routeMap.investigation,/No reliable clue/);
  const deduction = enterStage(reload(result),12);
  const attempted = choose(deduction,cat(deduction).searchPlan.location);
  assert.equal(catReport(attempted).outcome,'Failure');
});

test('a deployed student can cast with their own Chakra and technique progression',()=>{
  const run = enterStage(deploy('cat-v180-student',{studentLabels:[sense]}),6);
  const studentId = run.squad[0].id;
  assert.ok(catRouteTechniqueChoices(run).some(({caster})=>caster.id===studentId && caster.available));
  const result = success(cast(run,pulsed,studentId));
  assert.equal(chakra(run,studentId)-chakra(result,studentId),7);
  assert.equal(chakra(result),chakra(run));
  assert.equal(result.squad[0].development.techniqueUsage[sense],1);
  assert.equal(result.jonin.techniqueUsage?.[sense],undefined);
});

test('rooftop Body Flicker pays for a position bonus and leaves the gentle recovery check in place',()=>{
  const {result} = matchingScan((run,after)=>!cat(run).mutation && cat(run).searchPlan.location==='roof' && passed(cat(after).log.at(-1)));
  const deduction = enterStage(result,12);
  assert.deepEqual(catRouteTechniqueChoices(deduction),[]);
  const located = choose(reload(deduction),'roof');
  assert.equal(cat(located).stage,'recovery');
  assert.equal(catRouteTechniqueChoices(located)[0].id,moved);

  const positioned = success(cast(located,moved));
  assert.equal(passed(cat(positioned).log.at(-1)),true);
  assert.equal(cat(positioned).position,true);
  assert.equal(cat(positioned).recovered,false);
  assert.equal(cat(positioned).damaged,false);
  assert.equal(cat(positioned).minutes-cat(located).minutes,5);
  assert.equal(chakra(located)-chakra(positioned),8);
  assert.equal(positioned.jonin.techniqueUsage[dash],1);
  assert.deepEqual(catRouteTechniqueChoices(reload(positioned)),[]);
  assert.equal(cast(reload(positioned),moved).ok,false);
  assert.match(catChoices(positioned).find(row=>row.id==='reach').title,/stable ridge/);
  const before = success(actCat(located,'reach',lead(located),catKey(cat(located))));
  const after = success(actCat(positioned,'reach',lead(positioned),catKey(cat(positioned))));
  assert.equal(cat(after).log.at(-1).check.capability-cat(before).log.at(-1).check.capability,5);
  const recovered = success(actCat(positioned,'lure',lead(positioned),catKey(cat(positioned))));
  assert.equal(catReport(recovered).outcome,'Success');
  assert.equal(catReport(recovered).repair,0);
});

test('a Cat scan cannot skip required C-rank containment and its Chakra cost carries into the encounter',()=>{
  const {result} = matchingScan((_,after)=>passed(cat(after).log.at(-1)),{relocation:true});
  const deduction = enterStage(result,12);
  const located = choose(deduction,cat(deduction).searchPlan.location);
  assert.equal(cat(located).stage,'warning');
  assert.equal(cat(located).recovered,false);
  assert.deepEqual(catRouteTechniqueChoices(located),[]);
  assert.equal(cast(located,moved).ok,false);
  assert.equal(actCat(located,'lure',lead(located),catKey(cat(located))).ok,false);
  const combat = success(beginCatContainment(reload(located)));
  assert.equal(cat(combat).stage,'combat');
  assert.equal(combat.missions.activeMission.encounterState.spec.kind,'mutant-cat');
  assert.equal(combat.missions.activeMission.resources.allies[jonin].chakra,chakra(located));
});

test('filing Cat Recovery preserves earned Jōnin field practice through reload',()=>{
  const market = enterStage(deploy('cat-v181-mentor-investigation',{labels:[]}),6);
  let investigated = success(resolveRouteNode(market,{mode:'witness',actorId:jonin},'6:0'));
  assert.equal(cat(investigated).gains[jonin].Negotiation,10);
  assert.equal(investigated.jonin.fieldSkills,undefined);
  const find = cat(investigated).pendingFinds?.[0];
  if (find) investigated = success(decideFieldFind(investigated,{findId:find.id,mode:'leave'}));

  const deduction = enterStage(reload(investigated),12);
  const located = choose(deduction,cat(deduction).searchPlan.location);
  const returned = success(actCat(located,'lure',lead(located),catKey(cat(located))));
  const filed = reload(success(fileCat(returned)));
  assert.equal(filed.lastMissionReport.gains[jonin].Negotiation,10);
  assert.deepEqual(filed.jonin.fieldSkills.Negotiation,{tier:'Untrained',progress:10});
  assert.equal(fileCat(filed).ok,false);
});
