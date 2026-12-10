import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptCat, deployCat } from '../src/catMission.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { decideFieldFind } from '../src/carriedSupplies.js';
import { DEFAULT_ARMORY_STOCK, ensureEquipmentState, equipmentById, equipItem } from '../src/equipment.js';
import { checkPreview, resolveCheck } from '../src/fieldChecks.js';
import { previewFieldGearCheck, resolveFieldGearCheck } from '../src/fieldGearPassives.js';
import { generateSquad } from '../src/generator.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { beginPacking } from '../src/missionPacking.js';
import { dismissRouteOutcome, enterRouteNode, resolveRouteNode, routeStatus } from '../src/missionRoute.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { previewRouteRecovery } from '../src/routeRecovery.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';

const leader = 'player-jonin';
const cloak = 'weatherproof-cloak';
const canteen = 'trail-canteen';
const hood = 'calico-scout-hood';
const wraps = 'silverleaf-hand-wraps';
const recoverPieces = [cloak, canteen];
const reloaded = value => JSON.parse(JSON.stringify(value));
const must = result => {
  assert.ok(result.ok, result.reason);
  return result.run;
};
const field = routeFieldState;
const actor = (run, id) => field(run).actors.find(member => member.id === id);

function deployed(kind, pieces = []) {
  const seed = 'field-gear-passive-' + kind;
  let run = ensureEquipmentState(ensureMissionState(ensureIntegratedRun({
    seed, day:3, squad:generateSquad(seed),
    jonin:{name:'Ren', specialty:'Medical Arts', primary:'Ninjutsu', affinity:'Water', knownTechniques:['Healing Palm','Water Bullet']},
  })));
  const student = run.squad[0].id;
  for (const id of pieces) {
    run.armoryStock[id] = 2;
    for (const wearer of [leader, student]) run = must(equipItem(run, wearer, equipmentById(id).slot, id));
  }
  run = beginPacking(must((kind === 'cat' ? acceptCat : acceptHerb)(run)));
  return must((kind === 'cat' ? deployCat : deployHerb)(run, {branching:true}));
}

function enterRest(run) {
  const route = field(run).routeMap;
  const node = route.nodes.find(candidate => routeStatus(route,candidate) === 'Reachable');
  assert.ok(node);
  node.event = 'rest'; // Make this test independent of the route's weighted stop draws.
  return must(enterRouteNode(run, node.id));
}

function resolve(run, choice) {
  return must(resolveRouteNode(run, choice, field(run).routeMap.active));
}

function survey(run) {
  while (field(run).routeMap.visited.length < 5) {
    const route = field(run).routeMap;
    const node = route.nodes.find(candidate => routeStatus(route,candidate) === 'Reachable');
    assert.ok(node);
    run = must(dismissRouteOutcome(resolve(must(enterRouteNode(run,node.id)), {mode:'skip'})));
  }
  return must(enterRouteNode(run,'6:0'));
}

function leavePending(run) {
  const pending = field(run).pendingFinds?.[0];
  return pending ? must(decideFieldFind(run,{findId:pending.id,mode:'leave'})) : run;
}

test('new field wearables are real armory gear, not starter copies or combat action unlocks', () => {
  for (const [id,slot,stats] of [
    [cloak,'body',{Agility:1, Perception:1}],
    [canteen,'accessory',{Vitality:1}],
    [hood,'head',{Perception:1, Agility:1}],
    [wraps,'hands',{Control:1, Strength:1}],
  ]) {
    const item = equipmentById(id);
    assert.equal(item.slot,slot);
    assert.equal(item.art,'tile-'+id+'.webp');
    assert.deepEqual(item.statProfile.attributeModifiers,stats);
    assert.ok(item.fieldPassive.description.length > 0);
    assert.equal(item.basicTechnique,undefined);
    assert.equal(DEFAULT_ARMORY_STOCK[id],undefined);
    assert.deepEqual(item.capabilities,[]);
  }
});

for (const kind of ['cat','herb']) test(`${kind} Recovery forecasts, saves and caps the once-only worn effects`, () => {
  let run = enterRest(deployed(kind,recoverPieces));
  const student = run.squad[0].id;
  const cap = member => Math.ceil(member.maxHp*.05);
  actor(run,leader).hp = actor(run,leader).maxHp - cap(actor(run,leader)) - 2;
  actor(run,student).hp = actor(run,student).maxHp - cap(actor(run,student)) - 9;
  run.jonin.fatigue = 6;
  run.squad[0].development.fatigue = 18;
  // The deployed loadout, not a later change to a campaign owner, supplies the passive.
  run.jonin = {...run.jonin,equipmentLoadout:{}};
  const identity = structuredClone(run);
  const forecast = previewRouteRecovery(run);
  assert.deepEqual(run,identity);
  assert.deepEqual(forecast[0].gearPassives.map(({itemId,amount}) => [itemId,amount]),[[canteen,2],[cloak,1]]);
  assert.equal(forecast[0].metrics[0].after,actor(run,leader).maxHp);
  assert.equal(forecast[0].metrics[2].after,0);
  assert.equal(forecast[1].gearPassives,undefined);
  assert.equal(field(resolve(run,{mode:'skip'})).fieldGearPassivesUsed,undefined);
  const actual = reloaded(resolve(run,{mode:'rest'}));
  assert.deepEqual(field(actual).routeMap.outcome.recovery,reloaded(forecast));
  assert.equal(field(actual).fieldGearPassivesUsed[cloak].actorId,leader);
  assert.equal(field(actual).fieldGearPassivesUsed[canteen].amount,2);
  assert.equal(resolveRouteNode(actual,{mode:'rest'},'1:0').ok,false);
  run = enterRest(must(dismissRouteOutcome(actual)));
  assert.ok(previewRouteRecovery(run).every(member => !member.gearPassives));
  assert.deepEqual(field(resolve(run,{mode:'rest'})).fieldGearPassivesUsed,field(actual).fieldGearPassivesUsed);
});

test('KO or full recovery does not waste a passive, and the eligible Genin copy can benefit', () => {
  const run = enterRest(deployed('herb',recoverPieces));
  const student = run.squad[0].id;
  actor(run,leader).hp = 0;
  run.jonin.fatigue = 25;
  actor(run,student).hp = actor(run,student).maxHp;
  run.squad[0].development.fatigue = 18;
  const first = resolve(run,{mode:'rest'});
  assert.equal(actor(first,leader).hp,0);
  assert.equal(first.jonin.fatigue,25);
  assert.equal(field(first).fieldGearPassivesUsed[cloak].actorId,student);
  assert.equal(field(first).fieldGearPassivesUsed[canteen],undefined);
  const second = enterRest(must(dismissRouteOutcome(reloaded(first))));
  actor(second,student).hp -= 30;
  const after = resolve(second,{mode:'rest'});
  assert.equal(field(after).fieldGearPassivesUsed[canteen].amount,3);
  assert.equal(field(after).fieldGearPassivesUsed[canteen].actorId,student);
});

test('cat Tracking consumes the first actual check only; reload and a second wearer do not repeat it', () => {
  let run = survey(deployed('cat',[hood]));
  const student = run.squad[0].id;
  assert.equal(field(run).fieldGearPassivesUsed,undefined);
  run = leavePending(resolve(run,{mode:'witness',actorId:leader}));
  assert.equal(field(run).fieldGearPassivesUsed,undefined);
  const investigator = actor(run,student);
  investigator.stats = {...investigator.stats,Perception:24,Resolve:24,Control:24};
  investigator.fieldSkills = {};
  const options = {difficulty:24,partial:false};
  const expected = previewFieldGearCheck(field(run),investigator,'Tracking',options);
  assert.equal(expected.chance,79);
  const before = structuredClone(run);
  const invalid = resolveRouteNode(run,{mode:'prints',actorId:'not-deployed'},'6:0');
  assert.equal(invalid.ok,false);
  assert.deepEqual(run,before);
  const plain = resolveCheck(run.missions.activeMission.id,'search23:prints',investigator,'Tracking',options);
  const checked = reloaded(leavePending(resolve(run,{mode:'prints',actorId:student})));
  const receipt = field(checked).log.find(entry => entry.action === 'prints').check;
  assert.equal(receipt.roll,plain.roll);
  assert.equal(receipt.chance,expected.chance);
  assert.deepEqual(receipt.gearPassive,expected.gearPassive);
  assert.equal(receipt.gearPassive.actorId,student);
  const second = resolve(checked,{mode:'survey',actorId:leader});
  assert.equal(field(second).log.find(entry => entry.action === 'survey').check.gearPassive,undefined);
  assert.deepEqual(field(second).fieldGearPassivesUsed[hood],expected.gearPassive);
});

test('herb Field Medicine uses the worn wrap on the actual survey and preserves its receipt', () => {
  let run = survey(deployed('herb',[wraps]));
  run = leavePending(resolve(run,{mode:'tracks',actorId:leader}));
  assert.equal(field(run).fieldGearPassivesUsed,undefined);
  const investigator = actor(run,leader);
  investigator.stats = {...investigator.stats,Control:24,Perception:24};
  investigator.fieldSkills = {};
  const expected = previewFieldGearCheck(field(run),investigator,'Field Medicine',{difficulty:24,partial:false});
  assert.equal(expected.chance,79);
  const checked = reloaded(leavePending(resolve(run,{mode:'leaves',actorId:leader})));
  assert.deepEqual(field(checked).fieldGearPassivesUsed[wraps],expected.gearPassive);
  assert.match(field(checked).routeMap.surveyChecks.leaves.text,/Silverleaf Hand Wraps added 4 percentage points/);
  assert.deepEqual(previewFieldGearCheck(field(checked),actor(checked,leader),'Field Medicine',{difficulty:24,partial:false}),
    checkPreview(actor(checked,leader),'Field Medicine',{difficulty:24,partial:false}));
});

test('percentage points respect the normal cap without changing the roll or spending unequipped gear', () => {
  const state = {};
  const wearer = {id:leader,hp:10,stats:{Perception:42,Control:42},jonin:{equipmentLoadout:{head:hood}}};
  const options = {difficulty:33,partial:false};
  const normal = checkPreview(wearer,'Investigation',options);
  assert.equal(normal.chance,93);
  const preview = previewFieldGearCheck(state,wearer,'Investigation',options);
  assert.equal(preview.chance,95);
  assert.equal(preview.gearPassive.amount,2);
  assert.equal(state.fieldGearPassivesUsed,undefined);
  const nonwearer = {...wearer,jonin:{equipmentLoadout:{}},carriedCacheGear:{[hood]:1}};
  assert.deepEqual(resolveFieldGearCheck(state,'seed','1',nonwearer,'Investigation',options),resolveCheck('seed','1',nonwearer,'Investigation',options));
  assert.equal(state.fieldGearPassivesUsed,undefined);
  const roll = resolveFieldGearCheck(state,'seed','1',wearer,'Investigation',options);
  assert.equal(roll.roll,resolveCheck('seed','1',wearer,'Investigation',options).roll);
  assert.deepEqual(roll.gearPassive,preview.gearPassive);
  assert.equal(previewFieldGearCheck(state,wearer,'Tracking',options).gearPassive,undefined);
});
