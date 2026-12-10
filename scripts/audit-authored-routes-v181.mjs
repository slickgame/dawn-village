import assert from 'node:assert/strict';
import {decideFieldFind} from '../src/carriedSupplies.js';
import {withdrawCatEscalation} from '../src/catEscalation.js';
import {acceptCat,actCat,catKey,deployCat,fileCat} from '../src/catMission.js';
import {catRouteTechniqueChoices,catRouteTechniqueKey,resolveCatRouteTechnique} from '../src/catRouteTechniques.js';
import {CAT_LOCATIONS} from '../src/catSearch.js';
import {checkPreview} from '../src/fieldChecks.js';
import {generateSquad} from '../src/generator.js';
import {acceptHerb,actHerb,deployHerb,fileHerb,herbKey} from '../src/herbMission.js';
import {herbRouteTechniqueChoices,resolveHerbRouteTechnique} from '../src/herbRouteTechniques.js';
import {finalizeCreator,freshCreator} from '../src/joninCreation.js';
import {createMissionCombat} from '../src/missionCombat.js';
import {beginPacking} from '../src/missionPacking.js';
import {dismissRouteOutcome,enterRouteNode,resolveRouteNode,routeStatus} from '../src/missionRoute.js';

const mentor = 'player-jonin';
const pulse = 'chakra-pulse-scan';
const scan = 'Chakra Pulse: Scan';
const veil = 'Concealment Veil: Squad';
const corridor = 'Looping Corridor';
const sampleCount = Number(process.argv[2] || 512);
assert.ok(Number.isSafeInteger(sampleCount) && sampleCount>0,'Use a positive integer seed count.');

const build = { ...freshCreator(), name:'Mika', primary:'Genjutsu', secondary:'Ninjutsu' };
const ordinary = finalizeCreator(build);
const equipped = finalizeCreator({...build,selectedTechniqueIds:[pulse,'body-flicker',
  'chakra-signature-suppression','concealment-veil-squad','false-footing','looping-corridor']});

const active = run=>run.missions.activeMission;
const field = run=>active(run).cat || active(run).herb;
const rates = {};

function record(label, value) {
  const row = rates[label] ||= {samples:0,total:0};
  row.samples++;
  row.total += Number(value);
}

function unwrap(result) {
  assert.equal(result.ok,true,result.reason);
  return result.run;
}

function collectFinds(run) {
  let find = field(run).pendingFinds?.[0];
  while (find) {
    run = unwrap(decideFieldFind(run,{findId:find.id,mode:'collect',actorId:mentor}));
    find = field(run).pendingFinds?.[0];
  }
  return run;
}

function enterStage(run, stage) {
  for (;;) {
    const map = field(run).routeMap;
    if (map.active) {
      const node = map.nodes.find(row=>row.id===map.active);
      if (node.stage===stage) return run;
      const mode = node.stage===6 ? 'leave' : 'skip';
      run = unwrap(resolveRouteNode(run,{mode},node.id));
    } else if (map.outcome) {
      run = unwrap(dismissRouteOutcome(run));
    } else {
      const node = map.nodes.find(row=>routeStatus(map,row)==='Reachable');
      run = unwrap(enterRouteNode(run,node.id));
    }
  }
}

function survey(run,approach,actorId) {
  return collectFinds(unwrap(resolveRouteNode(run,{mode:approach,actorId},'6:0')));
}

function bestStudent(run,skill) {
  return field(run).actors.filter(actor=>actor.id!==mentor && actor.hp>0)
    .sort((a,b)=>checkPreview(b,skill,{difficulty:24}).capability-checkPreview(a,skill,{difficulty:24}).capability)[0].id;
}

function catCast(run,id) {
  const choice = catRouteTechniqueChoices(run).find(row=>row.id===id && row.caster.available);
  if (!choice) return null;
  return unwrap(resolveCatRouteTechnique(run,id,choice.caster.id,catRouteTechniqueKey(run)));
}

function catAct(run,id,skill='Animal Handling') {
  return unwrap(actCat(run,id,bestStudent(run,skill),catKey(field(run))));
}

function inferredLocation(clues) {
  if (!clues.length) return null;
  const candidates = CAT_LOCATIONS.filter(place=>clues.every(clue=>clue.text.split(', ').every(fact=>place.facts.includes(fact))));
  if (candidates.length===1) return candidates[0].id;
  const witness = clues.find(clue=>clue.source==='Question the shopkeeper');
  const witnessCode = {roof:'roof',drain:'footbridge',store:'shutter'};
  return candidates.find(place=>witness?.narrative.includes(witnessCode[place.id]))?.id || null;
}

function verifyPayout(before,after,gross) {
  const report = after.lastMissionReport;
  const squad = Math.round(.7*gross);
  assert.deepEqual(report.reward,{gross,squad,dawn:gross-squad});
  assert.equal(after.ryo-before.ryo,squad+(report.foundRyo || 0));
  assert.equal(after.villageTreasury-before.villageTreasury,gross-squad);
  assert.equal(after.day,before.day+1);
  assert.ok(report.finalized);
  assert.equal(report.routeMap.visited.length,12);
  assert.equal(after.missions.activeMission,null);
}

function catDay(run,policy) {
  const label = `Cat ${policy}`;
  const start = enterStage(unwrap(deployCat(beginPacking(unwrap(acceptCat(run))),{branching:true})),6);
  let mid = start;
  const approaches = [['witness','Negotiation'],['prints','Tracking'],['survey','Investigation']];
  if (policy==='paid') {
    mid = catCast(mid,pulse);
    assert.ok(mid);
    record(`${label} scan yields clue`,field(mid).searchPlan.clues.length>0);
    record(`${label} scan Chakra`,field(mid).log.at(-1).chakraSpent);
  }
  for (const [approach,skill] of approaches.slice(0,policy==='paid'?2:3)) {
    const clues = field(mid).searchPlan.clues.length;
    const actorId = policy==='mentor' ? mentor : bestStudent(mid,skill);
    mid = survey(mid,approach,actorId);
    record(`${label} ${approach} yields clue`,field(mid).searchPlan.clues.length>clues);
  }
  const plan = field(mid).searchPlan;
  const inferred = inferredLocation(plan.clues);
  record(`${label} clues per search`,plan.clues.length);
  record(`${label} unambiguous evidence`,inferred===plan.location);
  record(`${label} at least one clue`,plan.clues.length>0);
  record(`${label} field items found`,field(mid).loot.filter(drop=>drop.status==='collected').length);
  record(`${label} actually mutated`,field(mid).mutation);

  let finale = enterStage(mid,12);
  finale = catAct(finale,`location:${inferred || 'roof'}`);
  if (field(finale).stage==='warning') {
    const after = unwrap(fileCat(unwrap(withdrawCatEscalation(finale))));
    verifyPayout(run,after,55);
    record(`${label} filed gross`,55);
    return after;
  }
  if (field(finale).stage==='return') {
    const after = unwrap(fileCat(finale));
    verifyPayout(run,after,0);
    record(`${label} filed gross`,0);
    return after;
  }
  if (field(finale).searchPlan.chosen==='roof') {
    const ordinaryReach = catAct(finale,'reach');
    record(`${label} ordinary roof reach succeeds`,field(ordinaryReach).recovered);
    if (policy==='paid') {
      const shifted = catCast(finale,'body-flicker');
      assert.ok(shifted);
      const reach = catAct(shifted,'reach');
      record(`${label} Body Flicker secures position`,field(shifted).position===true);
      record(`${label} shifted roof reach succeeds`,field(reach).recovered);
      record(`${label} Body Flicker Chakra`,field(shifted).log.at(-1).chakraSpent);
    }
  }
  const after = unwrap(fileCat(catAct(finale,'lure')));
  verifyPayout(run,after,110);
  record(`${label} filed gross`,110);
  return after;
}

function herbAct(run,id) {
  return unwrap(actHerb(run,id,null,herbKey(field(run))));
}

function herbCast(run,label) {
  const choice = herbRouteTechniqueChoices(run).find(row=>row.label===label && row.available);
  if (!choice) return null;
  const cast = resolveHerbRouteTechnique(run,choice.id);
  unwrap(cast);
  return cast;
}

function herbDay(run,policy) {
  const label = `Silverleaf ${policy}`;
  let surveyRun = enterStage(unwrap(deployHerb(beginPacking(unwrap(acceptHerb(run))),{branching:true})),6);
  for (const [approach,skill] of [['leaves','Field Medicine'],['soil','Survival']]) {
    surveyRun = survey(surveyRun,approach,policy==='mentor'?mentor:bestStudent(surveyRun,skill));
  }
  const hasClaimant = field(surveyRun).rank==='C';
  const ordinaryTracks = survey(surveyRun,'tracks',policy==='mentor'?mentor:bestStudent(surveyRun,'Reconnaissance'));
  record(`${label} claimant appears`,hasClaimant);
  record(`${label} leaves verified before chart`,field(surveyRun).identified);
  record(`${label} tracks yield cover`,Boolean(field(ordinaryTracks).cover));
  if (hasClaimant) record(`${label} contested tracks yield cover`,Boolean(field(ordinaryTracks).cover));

  let selected = ordinaryTracks;
  if (policy==='paid') {
    for (const move of [scan,veil]) {
      const cast = herbCast(surveyRun,move);
      assert.ok(cast);
      record(`${label} ${move} gives cover`,cast.outcome.cover);
      if (hasClaimant) record(`${label} contested ${move} gives cover`,cast.outcome.cover);
      record(`${label} ${move} Chakra`,cast.outcome.chakraCost);
        if (move===scan) selected = cast.run;
    }
    if (hasClaimant && !field(ordinaryTracks).cover) {
      const fallback = herbCast(ordinaryTracks,scan);
      assert.ok(fallback,'Scan remains available after conventional reconnaissance fails.');
      record(`${label} contested Scan rescues failed tracks`,fallback.outcome.cover);
    }
    if (hasClaimant) record(`${label} contested tracks or fallback Scan yields cover`,
      field(ordinaryTracks).cover || field(selected).cover);
  }

  let finale = enterStage(selected,12);
  let gross = 100;
  if (hasClaimant) {
    const discussion = herbAct(finale,'listen');
    if (policy==='paid') {
      const commitment = herbAct(discussion,'fight');
      const prepared = herbCast(commitment,corridor);
      assert.ok(prepared);
      const engaged = herbAct(prepared.run,'engage');
      const spec = active(engaged).encounterState.spec;
      assert.equal(spec.openingDelays?.[0].points || 0,prepared.outcome.delay);
      const battle = createMissionCombat(engaged,spec);
      assert.equal(battle.combatants.filter(actor=>actor.side==='ally').every(actor=>actor.guarding),field(engaged).cover);
      record(`${label} Looping Corridor delays Nao`,prepared.outcome.delay>0);
      record(`${label} Looping Corridor gauge delay`,prepared.outcome.delay);
      record(`${label} Looping Corridor Chakra`,prepared.outcome.chakraCost);
    }
    finale = herbAct(discussion,'share');
    gross = 50;
  } else {
    if (!field(finale).identified) finale = herbAct(finale,'chart');
    finale = herbAct(finale,'pluck');
  }

  const after = unwrap(fileHerb(finale));
  verifyPayout(run,after,gross);
  assert.equal(after.lastMissionReport.rootsIntact,true);
  record(`${label} filed gross`,gross);
  return after;
}

for (let i=0;i<sampleCount;i++) {
  const seed = `first-week-v181-${i}`;
  const base = {seed,squadNumber:24,day:1,ryo:200,villageTreasury:0,missions:{history:[],activeMission:null},squad:generateSquad(seed)};
  for (const policy of ['students','mentor','paid']) {
    const start = {...base,jonin:policy==='paid'?equipped:ordinary};
    const after = herbDay(catDay(start,policy),policy);
    record(`${policy} two-day earnings`,after.ryo-start.ryo);
  }
}

console.table(Object.fromEntries(Object.entries(rates).map(([metric,{samples,total}])=>[metric,{samples,total,mean:Number((total/samples).toFixed(3))}])));
