import assert from 'node:assert/strict';
import test from 'node:test';
import {meterSpeed} from '../src/combatConditions.js';
import {generateSquad} from '../src/generator.js';
import {acceptHerb,actHerb,deployHerb,fileHerb,herbKey,herbReport} from '../src/herbMission.js';
import {herbRouteTechniqueChoices,resolveHerbRouteTechnique} from '../src/herbRouteTechniques.js';
import {createMissionCombat} from '../src/missionCombat.js';
import {ensureMissionState} from '../src/missionGeneration.js';
import {dismissRouteOutcome,enterRouteNode,resolveRouteNode,routeStatus} from '../src/missionRoute.js';

const pulse = 'Chakra Pulse: Scan';
const veil = 'Concealment Veil: Squad';
const corridor = 'Looping Corridor';
const knownTechniques = ['Chakra Suppression: Signature Control',pulse,veil,corridor];
const joninId = 'player-jonin';
const mission = run => run.missions.activeMission;
const herb = run => mission(run).herb;
const actor = (run,id=joninId) => herb(run).actors.find(entry => entry.id===id);
const choice = (run,label) => herbRouteTechniqueChoices(run).find(entry => entry.label===label);
const reload = run => ensureMissionState(JSON.parse(JSON.stringify(run)));

function unwrap(result) {
  assert.equal(result.ok,true,result.reason);
  return result.run;
}

function fixture(seed, {labels=knownTechniques, branching=true}={}) {
  const campaign = {
    seed, day:4, squadNumber:28, ryo:425,
    missions:{history:[],activeMission:null},
    jonin:{name:'Mika',primary:'Genjutsu',secondary:'Ninjutsu',affinity:'Water',
      specialty:'Sensory Arts',sensoryProficiency:90,knownTechniques:labels,
      attributes:{Strength:72, Agility:75, Perception:90, Vitality:78, Chakra:83, Control:90, Resolve:78}},
    squad:generateSquad(seed).map(member => ({...member, visible:{...member.visible,techniques:['Substitution']}}))
  };
  return unwrap(deployHerb(unwrap(acceptHerb(campaign)),{branching}));
}

function enterStage(run,stage) {
  while (!herb(run).routeMap.active) {
    const {routeMap} = herb(run);
    const node = routeMap.nodes.find(entry => routeStatus(routeMap,entry)==='Reachable');
    run = unwrap(enterRouteNode(run,node.id));
    if (node.stage===stage) return run;
    run = unwrap(resolveRouteNode(run,{mode:node.event==='herbSurvey'?'leave':'skip'},node.id));
    run = unwrap(dismissRouteOutcome(run));
  }
  assert.fail(`Route left active before stage ${stage}`);
}

const perform = (run,id) => unwrap(actHerb(run,id,null,herbKey(herb(run))));
const cast = (run,label) => resolveHerbRouteTechnique(run,choice(run,label).id);
const leaveSurvey = run => unwrap(dismissRouteOutcome(unwrap(resolveRouteNode(run,{mode:'leave'},'6:0'))));

function seekSurvey(rank,label,predicate) {
  for (let count=0;count<200;count++) {
    const run = fixture(`v180-silverleaf-${count}`);
    if (herb(run).rank!==rank) continue;
    const before = enterStage(run,6);
    const result = cast(before,label);
    assert.ok(result.ok,result.reason);
    if (predicate(result.outcome)) return {before,result};
  }
  assert.fail(`Missing ${rank}-rank Silverleaf outcome for ${label}`);
}

function reachCommit(run) {
  run = enterStage(leaveSurvey(run),12);
  assert.equal(herb(run).stage,'claimant');
  assert.equal(choice(run,corridor),undefined);
  run = perform(run,'listen');
  assert.equal(choice(run,corridor),undefined);
  return perform(run,'fight');
}

test('stage 6 Scan spends Chakra and persists an outcome without identifying the plant or skipping the D-rank harvest', () => {
  const {before,result} = seekSurvey('D',pulse,outcome=>outcome.cover);
  const selected = choice(before,pulse);
  assert.equal(selected.chakraCost,7);
  assert.equal(selected.actorName,'Mika');
  assert.equal(result.run.jonin.techniqueUsage[pulse],1);
  const saved = reload(result.run);
  assert.equal(actor(saved).chakra,actor(before).chakra-7);
  assert.equal(actor(saved).chakraRatio,actor(saved).chakra/actor(saved).maxChakra);
  assert.equal(herb(saved).routeMap.active,'6:0');
  assert.equal(herb(saved).routeMap.investigation,result.outcome.text);
  assert.equal(herb(saved).stage,'route');
  assert.equal(herb(saved).identified,false);
  assert.equal(herb(saved).threatRevealed,undefined);
  assert.deepEqual(herb(saved).visited,[]);
  assert.equal(resolveHerbRouteTechnique(saved,selected.id).run,saved);
  assert.deepEqual(resolveHerbRouteTechnique(before,selected.id).outcome,result.outcome);

  const ordinary = resolveRouteNode(saved,{mode:'soil',actorId:joninId},'6:0');
  assert.ok(ordinary.ok,ordinary.reason);
  const harvest = enterStage(leaveSurvey(ordinary.run),12);
  assert.equal(herb(harvest).stage,'harvest');
  assert.equal(herb(harvest).identified,false);
  const finished = perform(perform(harvest,'chart'),'pluck');
  const report = herbReport(finished);
  assert.equal(report.routeMap.visited.length,12);
  assert.equal(report.leaves,4);
  assert.equal(report.rootsIntact,true);
  assert.deepEqual(report.reward,{gross:100,squad:70,dawn:30});
  const filed = unwrap(fileHerb(finished));
  assert.deepEqual(reload(filed).lastMissionReport.fieldTechniques.survey,result.outcome);
  assert.ok(filed.lastMissionReport.log.includes(result.outcome.text));
  assert.equal(filed.ryo,495);
});

test('the Squad Veil formation and an optional Looping Corridor both affect real Nao combat', () => {
  let selected;
  for (let count=0;count<200;count++) {
    const original = fixture(`v180-silverleaf-${count}`);
    if (herb(original).rank!=='C') continue;
    const survey = enterStage(original,6);
    const screened = cast(survey,veil);
    if (!screened.outcome.cover) continue;
    const commitment = reachCommit(reload(screened.run));
    const illusion = cast(commitment,corridor);
    if (!illusion.outcome.delay) continue;
    selected = {survey,screened,commitment,illusion};
    break;
  }
  assert.ok(selected,'Expected a naturally posted C-rank encounter with both preparations');
  const {survey,screened,commitment,illusion} = selected;
  assert.equal(actor(screened.run).chakra,actor(survey).chakra-8);
  assert.equal(herb(screened.run).threatRevealed,undefined);
  assert.ok(herb(commitment).threatRevealed);
  assert.equal(mission(illusion.run).encounterState,undefined);
  assert.equal(actor(illusion.run).chakra,actor(commitment).chakra-12);
  assert.equal(illusion.run.jonin.techniqueUsage[corridor],1);

  const prepared = reload(illusion.run);
  const engaged = perform(prepared,'engage');
  const spec = mission(engaged).encounterState.spec;
  assert.equal(spec.preparation,'defensive-formation');
  assert.deepEqual(spec.openingDelays.map(({actorId,points})=>[actorId,points]),[['herb-claimant',illusion.outcome.delay]]);
  const battle = createMissionCombat(reload(engaged),spec);
  const baseline = createMissionCombat(engaged,{...spec,openingDelays:[]});
  const enemy = battle.combatants.find(entry=>entry.id==='herb-claimant');
  assert.ok(Math.abs(battle.gauge.readyAt[enemy.id]-baseline.gauge.readyAt[enemy.id]-illusion.outcome.delay/meterSpeed(enemy))<1e-9);
  assert.equal(battle.combatants.find(entry=>entry.id===joninId).chakra,actor(prepared).chakra);
  assert.ok(battle.combatants.filter(entry=>entry.side==='ally').every(entry=>entry.guarding));

  const reconsidered = perform(prepared,'reconsider');
  assert.equal(herb(reconsidered).fieldTechniques.commit.armed,false);
  assert.equal(choice(perform(reconsidered,'fight'),corridor),undefined);
  const unprepared = perform(perform(reconsidered,'fight'),'engage');
  assert.equal(mission(unprepared).encounterState.spec.openingDelays,undefined);
  const shared = perform(reconsidered,'share');
  assert.equal(herbReport(shared).leaves,2);
  assert.equal(herbReport(shared).naoLeaves,2);
  assert.deepEqual(herbReport(shared).reward,{gross:50,squad:35,dawn:15});
  const withdrew = herbReport(perform(prepared,'withdraw'));
  assert.equal(withdrew.outcome,'Justified Withdrawal');
  assert.deepEqual(withdrew.reward,{gross:50,squad:35,dawn:15});
});

test('weak scans spend once without claiming cover, and stale, unlearned or exhausted casts leave state untouched', () => {
  const {before,result} = seekSurvey('D',pulse,outcome=>!outcome.cover);
  assert.equal(actor(result.run).chakra,actor(before).chakra-7);
  assert.equal(herb(result.run).cover,false);
  assert.equal(choice(result.run,veil),undefined);
  assert.match(result.outcome.text,/cannot verify|no reliable/);

  const row = choice(before,pulse);
  const advanced = leaveSurvey(before);
  assert.equal(resolveHerbRouteTechnique(advanced,row.id).run,advanced);
  const exhausted = reload(before);
  actor(exhausted).chakra=6;
  assert.equal(choice(exhausted,pulse).available,false);
  const denied = resolveHerbRouteTechnique(exhausted,choice(exhausted,pulse).id);
  assert.equal(denied.run,exhausted);
  assert.match(denied.reason,/7 Chakra/);

  const student = exhausted.squad[0];
  student.visible.techniques = [pulse];
  const backup = choice(exhausted,pulse);
  assert.equal(backup.actorName,student.name);
  assert.equal(backup.available,true);
  const studentRun = unwrap(cast(exhausted,pulse));
  assert.equal(actor(studentRun,student.id).chakra,actor(exhausted,student.id).chakra-7);
  assert.equal(studentRun.squad[0].development.techniqueUsage[pulse],1);

  const finding = reload(before);
  herb(finding).pendingFinds = [{id:'pending-herb-kit'}];
  assert.deepEqual(herbRouteTechniqueChoices(finding),[]);
  assert.equal(resolveHerbRouteTechnique(finding,row.id).run,finding);
  const unknown = enterStage(fixture('unknown-silverleaf',{labels:['Chakra Pulse']}),6);
  assert.equal(choice(unknown,pulse),undefined);
  assert.equal(resolveHerbRouteTechnique(unknown,row.id).run,unknown);
});

test('a legacy linear Silverleaf save opens the techniques only when its survey actually starts', () => {
  const original = fixture('legacy-silverleaf',{branching:false});
  assert.equal(herb(original).fieldTechniques,undefined);
  assert.deepEqual(herbRouteTechniqueChoices(original),[]);
  const survey = reload(perform(original,'path'));
  const technique = choice(survey,pulse);
  const tried = resolveHerbRouteTechnique(survey,technique.id);
  assert.ok(tried.ok,tried.reason);
  assert.equal(herb(tried.run).stage,'survey');
  assert.equal(herb(tried.run).minutes,40);
  assert.equal(herb(tried.run).routeMap,undefined);
});

test('filing Silverleaf preserves earned Jōnin field practice and advances the skill tier', () => {
  const {before} = seekSurvey('D',pulse,outcome=>outcome.cover);
  const priorSkill = {tier:'Familiar',progress:95};
  const experienced = {...before,jonin:{...before.jonin,fieldSkills:{'Field Medicine':priorSkill}}};
  const surveyed = unwrap(resolveRouteNode(experienced,{mode:'leaves',actorId:joninId},'6:0'));
  assert.equal(herb(surveyed).gains[joninId]['Field Medicine'],10);
  assert.deepEqual(surveyed.jonin.fieldSkills['Field Medicine'],priorSkill);

  let harvest = enterStage(leaveSurvey(reload(surveyed)),12);
  if (!herb(harvest).identified) harvest = perform(harvest,'chart');
  const filed = reload(unwrap(fileHerb(perform(harvest,'pluck'))));
  assert.equal(filed.lastMissionReport.gains[joninId]['Field Medicine'],10);
  assert.deepEqual(filed.jonin.fieldSkills['Field Medicine'],{tier:'Trained',progress:5});
  assert.equal(fileHerb(filed).ok,false);
});
