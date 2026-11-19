import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField} from '../src/fieldMissionM41b.js';
import {generateMission} from '../src/missionGeneration.js';
import {generateSquad} from '../src/generator.js';
import {beginRoutineEncounter, checkForRoutineEncounter, routineEncounterSummary} from '../src/routineEncounter.js';
import {buildMissionReport, initializeMissionResources} from '../src/missionPersistence.js';
import {createMissionCombat} from '../src/missionCombat.js';
import {meterSpeed} from '../src/combatConditions.js';

const actorId = 'player-jonin';
const routeId = 'campaign-route-test';
const patrolId = 'patrol-near-bend';
const technique = {
  voice:'Distant Voice',
  corridor:'Looping Corridor',
  pulse:'Chakra Pulse: Scan',
  suppress:'Chakra Suppression: Signature Control',
  veil:'Concealment Veil: Squad'
};
const field = run => run.missions.activeMission.fieldState;
const resources = run => run.missions.activeMission.resources;
const option = (run, label) => fieldChoicesForCurrentNode(run).find(row=>row.source?.source===label && row.id.startsWith('route-technique:'));
const clone = value => JSON.parse(JSON.stringify(value));

function fixture({mandatory=false, noPatrol=false, labels=Object.values(technique)}={}) {
  const seed = 'route-techniques-v179-fixture';
  const run = {
    seed,day:3,ryo:1000,
    jonin:{name:'Mika',primary:'Genjutsu',secondary:'Ninjutsu',affinity:'Water',
      specialty:'Sensory Arts',sensoryProficiency:68,
      attributes:{Control:68,Perception:62,Chakra:73,Resolve:68,Agility:64,Vitality:70,Strength:70},
      knownTechniques:labels},
    squad:generateSquad(seed).map(actor=>({...actor,visible:{...actor.visible,techniques:['Substitution']}}))
  };
  const posted = generateMission(run,0,0);
  const mission = {
    ...posted,id:routeId,status:'accepted',rank:'C',archetype:mandatory?'suppression':'patrol',
    hidden:{escalation:{active:false},generationSeed:seed},
    route:{...posted.route,terrain:'Woodland'},
    routineEncounters:{
      plan:noPatrol ? [] : [{id:patrolId,nodeIndex:2,mandatory,reason:mandatory?'mission-objective':'route-contact',seed:7}],
      history:[],resolvedIds:[],active:null
    }
  };
  const initial = startMissionField(initializeMissionResources({...run,missions:{activeMission:mission}}));
  assert.equal(initial.ok,true);
  const departure = fieldChoicesForCurrentNode(initial.run).find(row=>!row.requirement);
  const onRoute = resolveFieldChoice(initial.run,departure.id);
  assert.equal(onRoute.ok,true);
  return onRoute.run;
}

function castForTier(run, label, wanted) {
  const row = option(run,label);
  assert.ok(row,label);
  assert.equal(row.available,true,label);
  const candidate = clone(run);
  for (let seed=0; seed<250; seed++) {
    candidate.missions.activeMission.hidden.generationSeed = `route-tier-${seed}`;
    const cast = resolveFieldChoice(candidate,row.id);
    assert.equal(cast.ok,true,cast.reason);
    if (wanted.includes(cast.outcome.fieldTechnique.tier)) return {before:clone(candidate), row, cast};
  }
  assert.fail(`Missing a seeded ${wanted.join('/')} result for ${label}`);
}

test('Distant Voice bypasses the adjacent optional patrol, spends Chakra, and persists usage and route credit once', () => {
  const {before,row,cast} = castForTier(fixture(),technique.voice,['strong','success']);
  const after = cast.run;
  assert.equal(row.fieldChakraCost,4);
  assert.match(row.detail,/empty side trail/);
  assert.equal(field(after).currentNodeIndex,2);
  assert.equal(resources(before).allies[actorId].chakra-resources(after).allies[actorId].chakra,4);
  assert.equal(after.jonin.techniqueUsage[technique.voice],1);
  assert.equal(routineEncounterSummary(after.missions.activeMission).avoided,1);
  assert.equal(checkForRoutineEncounter(after).triggered,false);
  const saved = clone(after);
  assert.deepEqual(field(saved).nodes[1].outcome,cast.outcome);
  assert.equal(field(saved).lastConsequence.fieldTechnique.encounterId,patrolId);
  assert.equal(resolveFieldChoice(saved,row.id).run,saved);
  assert.deepEqual(resolveFieldChoice(before,row.id).run,after);
  const report = buildMissionReport(saved);
  assert.ok(report.contributions.some(entry=>entry.source===technique.voice && entry.actorId===actorId));
});

test('failed Distant Voice still pays and spends route time while the optional contact remains', () => {
  const {before,cast} = castForTier(fixture(),technique.voice,['failed']);
  assert.equal(cast.outcome.fieldTechnique.bypass,false);
  assert.match(cast.outcome.narrative,/recognizes the false call/);
  assert.equal(cast.outcome.time,2);
  assert.equal(resources(cast.run).allies[actorId].chakra,resources(before).allies[actorId].chakra-4);
  assert.equal(checkForRoutineEncounter(cast.run).triggered,true);
});

test('Looping Corridor affects the named lookout in actual mission combat without bypassing mandatory opposition', () => {
  const run = fixture({mandatory:true});
  assert.equal(option(run,technique.voice),undefined);
  const {before,cast} = castForTier(run,technique.corridor,['strong','success','partial']);
  const read=cast.outcome.fieldTechnique;
  assert.ok(read.delayPoints>0);
  assert.equal(resources(before).allies[actorId].chakra-resources(cast.run).allies[actorId].chakra,12);
  const contact=checkForRoutineEncounter(clone(cast.run));
  assert.equal(contact.triggered,true);
  assert.equal(contact.run.missions.activeMission.routineEncounters.active.mandatory,true);
  const engaged=beginRoutineEncounter(contact.run);
  assert.equal(engaged.ok,true);
  const delayed=createMissionCombat(engaged.run,clone(engaged.spec));
  const base=createMissionCombat(engaged.run,{...engaged.spec,openingDelays:[]});
  const lookout=delayed.combatants.find(actor=>actor.id===read.delayTargetId);
  assert.equal(lookout.externalDelay.points,read.delayPoints);
  assert.ok(Math.abs(delayed.gauge.readyAt[lookout.id]-base.gauge.readyAt[lookout.id]-read.delayPoints/meterSpeed(lookout))<1e-9);
});

test('Pulse tiers grant only proportionate intelligence and a weak scan exposes only its caster', () => {
  const confirmed=castForTier(fixture(),technique.pulse,['strong','success']);
  assert.equal(confirmed.cast.outcome.fieldTechnique.certainty,'Confirmed');
  assert.equal(field(confirmed.cast.run).intel-field(confirmed.before).intel,2);
  assert.ok(confirmed.cast.outcome.warning);
  const weak=castForTier(fixture(),technique.pulse,['failed']);
  assert.equal(weak.cast.outcome.fieldTechnique.certainty,'Ambiguous');
  assert.equal(weak.cast.outcome.warning,null);
  assert.equal(weak.cast.outcome.intel,0);
  const entered=beginRoutineEncounter(checkForRoutineEncounter(weak.cast.run).run);
  assert.deepEqual(entered.spec.openingDelays.map(row=>[row.actorId,row.points]),[[actorId,5]]);
});

test('recon suppression and squad veil spend their authored costs and yield bounded preparation', () => {
  for (const [label,cost,bonus] of [[technique.suppress,6,1],[technique.veil,8,2]]) {
    const {before,cast} = castForTier(fixture(),label,['strong','success']);
    assert.equal(cast.outcome.fieldChakraCost,cost);
    assert.equal(resources(before).allies[actorId].chakra-resources(cast.run).allies[actorId].chakra,cost);
    assert.equal(field(cast.run).readiness-field(before).readiness,bonus);
    assert.equal(checkForRoutineEncounter(cast.run).triggered,true);
  }
});

test('route techniques require a real contact and a ready deployed caster; normal choices stay available', () => {
  const noPatrol=fixture({noPatrol:true});
  assert.equal(option(noPatrol,technique.voice),undefined);
  assert.ok(fieldChoicesForCurrentNode(noPatrol).find(row=>!row.requirement));
  const unknown=fixture({labels:['False Sound']});
  assert.equal(option(unknown,technique.voice),undefined);

  const exhausted=fixture();
  resources(exhausted).allies[actorId].chakra=3;
  const unavailable=option(exhausted,technique.voice);
  assert.equal(unavailable.available,false);
  assert.equal(resolveFieldChoice(exhausted,unavailable.id).run,exhausted);
  const student=exhausted.squad[0];
  student.visible.techniques=[technique.voice];
  const alternate=option(exhausted,technique.voice);
  assert.equal(alternate.available,true);
  assert.equal(alternate.source.actorId,student.id);
  const result=resolveFieldChoice(exhausted,alternate.id);
  assert.equal(result.ok,true);
  assert.equal(result.run.squad[0].development.techniqueUsage[technique.voice],1);
});

test('the two-contact patrol can bypass a lookout and still reaches its required fight', () => {
  const run=fixture();
  run.missions.activeMission.routineEncounters.plan.push({
    id:'required-roadblock',nodeIndex:4,mandatory:true,reason:'mission-objective',seed:19
  });
  const voice=castForTier(run,technique.voice,['strong','success']).cast.run;
  assert.equal(checkForRoutineEncounter(voice).triggered,false);
  const baseline=fieldChoicesForCurrentNode(voice).find(row=>!row.requirement);
  const next=resolveFieldChoice(voice,baseline.id);
  assert.equal(next.ok,true);
  assert.equal(field(next.run).currentNodeIndex,3);
  assert.equal(option(next.run,technique.voice),undefined);
  const corridor=castForTier(next.run,technique.corridor,['strong','success','partial']).cast.run;
  const contact=checkForRoutineEncounter(clone(corridor));
  assert.equal(contact.triggered,true);
  const active=contact.run.missions.activeMission.routineEncounters.active;
  assert.equal(active.id,'required-roadblock');
  assert.equal(active.fieldTechnique.moveId,'looping-corridor');
  assert.equal(routineEncounterSummary(contact.run.missions.activeMission).avoided,1);
});

test('a higher-priority interruption lets Looping Corridor expire before a later routine contact', () => {
  const {cast}=castForTier(fixture(),technique.corridor,['strong','success','partial']);
  const blocked = clone(cast.run);
  blocked.missions.activeMission.encounterState={status:'revealed'};
  assert.equal(checkForRoutineEncounter(blocked).triggered,false);
  blocked.missions.activeMission.encounterState={status:'cleared'};
  const baseline=fieldChoicesForCurrentNode(blocked).find(row=>!row.requirement);
  const advanced=resolveFieldChoice(blocked,baseline.id);
  assert.equal(advanced.ok,true);
  const encounter=checkForRoutineEncounter(advanced.run);
  assert.equal(encounter.triggered,true);
  const combat=beginRoutineEncounter(encounter.run);
  assert.equal(combat.spec.openingDelays,undefined);
});
