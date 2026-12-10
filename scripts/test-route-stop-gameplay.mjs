import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptCat, deployCat } from '../src/catMission.js';
import { fundamentalChoices, previewFundamental } from '../src/fundamentalPractice.js';
import { generateSquad } from '../src/generator.js';
import { acceptHerb, deployHerb } from '../src/herbMission.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { enterRouteNode, resolveRouteNode, ROUTE_EVENTS, routeActivityAdaptation } from '../src/missionRoute.js';
import { pairedChoices, PAIRED_INSTRUCTION_XP, previewPairedPractice } from '../src/pairedFieldPractice.js';
import { ensureRelationshipState } from '../src/relationships.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { previewRouteRecovery } from '../src/routeRecovery.js';
import { getRouteStopGameplay } from '../src/routeStopGameplay.js';
import { trailKnotDrillId, trailKnotPartners } from '../src/trailKnotDrills.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';

const leaderId = 'player-jonin';
const nodeId = '1:0';

function fieldRun(contract = 'herb', { routePools = true } = {}) {
  const seed = 'inspection-folio-fixture';
  const run = ensureMissionState(ensureIntegratedRun({
    seed, day: 3, squad: generateSquad(seed),
    jonin: {
      name: 'Ren', specialty: 'Medical Arts', primary: 'Ninjutsu', affinity: 'Water',
      knownTechniques: ['Healing Palm', 'Water Bullet'],
    },
  }));
  const accepted = (contract === 'herb' ? acceptHerb : acceptCat)(run);
  assert.ok(accepted.ok, accepted.reason);
  const deployed = (contract === 'herb' ? deployHerb : deployCat)(accepted.run, { branching: true, routePools });
  assert.ok(deployed.ok, deployed.reason);
  return deployed.run;
}

function stop(run, event) {
  const node = routeFieldState(run).routeMap.nodes.find(n => n.id === nodeId);
  node.event = event;
  return node;
}
const actor = (run, id) => routeFieldState(run).actors.find(a => a.id === id);
const textOf = rows => rows.map(({label,value}) => label + ' ' + value).join('\n');
const inspect = (run, event) => textOf(getRouteStopGameplay(run, stop(run,event)));

test('all authored events provide compact, read-only mechanical forecasts', () => {
  const run = fieldRun();
  const state = routeFieldState(run);
  state.carriedPacks = {};
  const identity = structuredClone(run);
  for (const event of Object.keys(ROUTE_EVENTS)) {
    const rows = getRouteStopGameplay(run, {event});
    assert.ok(rows.length >= 1 && rows.length <= 3, event);
    assert.ok(rows.every(({label,value}) => label?.trim() && value?.trim()), event);
    assert.deepEqual(run, identity, event);
  }
  assert.equal(state.routeMap.active, null);
  assert.deepEqual(state.routeMap.visited, []);
  assert.deepEqual(getRouteStopGameplay(null, null), []);
  assert.deepEqual(getRouteStopGameplay(run, {event:'toString'}), []);
});

test('recovery shows actual capped squad gains and excludes unconscious shinobi', () => {
  const run = fieldRun();
  assert.match(inspect(run, 'rest'), /5% of each maximum, rounded up/);
  assert.match(inspect(run, 'rest'), /No recovery needed right now/);
  actor(run, leaderId).hp -= 7;
  actor(run, leaderId).chakra -= 8;
  run.jonin.fatigue = 8;
  actor(run, run.squad[0].id).hp = 0;
  run.squad[0].development.fatigue = 60;
  const before = structuredClone(run);
  const [leader, downed] = previewRouteRecovery(run);
  assert.equal(leader.id, leaderId);
  assert.ok(downed.metrics.every(metric => metric.delta === 0));
  const [hp, chakra, fatigue] = leader.metrics;
  assert.match(inspect(run, 'rest'),
    new RegExp('\\+' + hp.delta + ' HP · \\+' + chakra.delta + ' chakra · −' + Math.abs(fatigue.delta) + ' fatigue total'));
  assert.deepEqual(run, before);
});

test('both routes record the actual trail-knot partners only after they complete a Recovery drill', () => {
  for (const contract of ['cat', 'herb']) {
    const before = fieldRun(contract);
    const node = stop(before, 'rest');
    assert.match(inspect(before, 'rest'), /Two deployed shinobi can also practice trail knots/);
    const opened = enterRouteNode(before, node.id);
    assert.ok(opened.ok, opened.reason);
    const run = opened.run;
    const [first, second] = trailKnotPartners(run).filter(person => person.id !== leaderId);
    actor(run, first.id).hp -= 4;
    const snapshot = structuredClone(run);
    const complete = (state, choice) => resolveRouteNode(state, choice, node.id);
    const drill = { mode: 'trail-knots', fromId: first.id, towardId: second.id };
    for (const invalid of [{...drill, towardId: first.id}, { ...drill, fromId: leaderId, towardId: leaderId }, {...drill, towardId: 'absent'}]) {
      assert.equal(complete(run, invalid).ok, false);
    }
    const skipped = complete(run, {mode: 'skip'});
    const rested = complete(run, {mode: 'rest'});
    assert.ok(skipped.ok && rested.ok);
    assert.equal(skipped.run.relationships?.trailKnotDrills?.length || 0, 0);
    assert.equal(rested.run.relationships?.trailKnotDrills?.length || 0, 0);

    const result = complete(run, drill);
    assert.ok(result.ok, result.reason);
    assert.deepEqual(run, snapshot);
    const field = routeFieldState(result.run);
    const receipt = field.routeMap.outcome.trailKnotDrill;
    assert.equal(receipt.id, trailKnotDrillId(run.missions.activeMission.id, node.id));
    assert.deepEqual([receipt.fromId, receipt.towardId, receipt.fromName, receipt.towardName],
      [first.id, second.id, first.name, second.name]);
    assert.deepEqual(result.run.relationships.trailKnotDrills, [receipt]);
    assert.deepEqual(result.run.relationships.edges, ensureRelationshipState(rested.run).relationships.edges);
    assert.deepEqual(field.routeMap.outcome.recovery, routeFieldState(rested.run).routeMap.outcome.recovery);
    assert.deepEqual(result.run.squad, rested.run.squad);
    const entry = field.log.at(-1);
    const line = typeof entry === 'string' ? entry : entry.text;
    assert.ok(line.includes(first.name) && line.includes(second.name) && line.includes('three marked knots'));
    assert.equal(complete(result.run, drill).ok, false);
  }
});

test('trail-knot practice checks each Genin’s deployment, availability and rank at confirmation', () => {
  const before = fieldRun();
  const node = stop(before, 'rest');
  const opened = enterRouteNode(before, node.id);
  const [first, second] = trailKnotPartners(opened.run).filter(person => person.id !== leaderId);
  for (const exclude of [
    (run, member) => { actor(run, member.id).hp = 0; },
    (run, member) => { member.development.injury = true; },
    (run, member) => { member.hospitalized = true; },
    (run, member) => { member.dead = true; },
    (run, member) => { member.rank = 'Chūnin'; },
    (run, member) => { routeFieldState(run).actors = routeFieldState(run).actors.filter(a => a.id !== member.id); },
  ]) {
    const run = structuredClone(opened.run);
    exclude(run, run.squad.find(person => person.id === second.id));
    const snapshot = structuredClone(run);
    assert.ok(!trailKnotPartners(run).some(person => person.id === second.id));
    const result = resolveRouteNode(run, {mode:'trail-knots', fromId:first.id, towardId:second.id}, node.id);
    assert.equal(result.ok, false);
    assert.deepEqual(run, snapshot);
  }
  for (const actor of routeFieldState(before).actors) {
    if (actor.id !== first.id) actor.hp = 0;
  }
  assert.doesNotMatch(inspect(before, 'rest'), /trail knots/);
});

test('Chakra Control shows capped permanent gain, actual costs and only eligible crossing risk', () => {
  const run = fieldRun();
  let previews = ['edge', 'crossing', 'coached'].flatMap(exercise =>
    fundamentalChoices(run, 'control', exercise).map(c => previewFundamental(run, c)));
  assert.ok(previews.some(p => p.exercise === 'crossing'));
  const gain = Math.max(...previews.map(p => p.changes[0].after - p.changes[0].before));
  let rows = getRouteStopGameplay(run, stop(run, 'control'));
  assert.ok(rows[0].value.startsWith('Up to +' + Math.round(gain * 1000) / 1000 + ' permanent Control'));
  assert.match(textOf(rows), /3–5 chakra · \+2–4 fatigue/);
  assert.match(textOf(rows), /35% slip chance.*no HP loss/);

  routeFieldState(run).actors.forEach(member => { member.chakra = 3; });
  previews = fundamentalChoices(run,'control','crossing');
  assert.equal(previews.length, 0);
  rows = getRouteStopGameplay(run, stop(run, 'control'));
  assert.ok(!rows.some(r => r.label === 'Crossing'));
  assert.match(textOf(rows), /3 chakra · \+2 fatigue/);
});

test('First Aid differentiates kit, Healing Palm and learning without spending resources', () => {
  const run = fieldRun();
  const state = routeFieldState(run);
  const patient = run.squad[0];
  actor(run, patient.id).hp -= 24;
  actor(run, patient.id).stats.Control = 50;
  patient.hidden.specialtyAptitudes['Medical Arts'] = 80;
  patient.visible.techniques = [];
  actor(run, leaderId).stats.Control = 70;
  run.jonin.techniquePracticeXp = {'Healing Palm': 1000};
  state.inventory['first-aid-kit'] = 1;
  stop(run, 'aid');
  const before = structuredClone(run);
  const description = inspect(run, 'aid');
  assert.match(description, /First Aid Kit Up to \+24 HP.*\+2 Field Medicine.*Uses 1 kit/);
  assert.match(description, /Healing Palm Up to \+20 HP · \+3 technique XP.*10 chakra/);
  assert.match(description, /Medical lesson Up to \+25 Healing Palm learning points.*no healing/);
  assert.deepEqual(run, before);
});

test('Squad Instruction differentiates new learning points from known-jutsu XP', () => {
  const run = fieldRun();
  const [newLearner, trainedLearner] = run.squad;
  for (const learner of [newLearner, trainedLearner]) {
    learner.hidden.affinity = 'Water';
    learner.visible.techniques = [];
    actor(run, learner.id).stats.Control = 55;
  }
  trainedLearner.visible.techniques = ['Water Bullet'];
  run.jonin.techniquePracticeXp = {'Water Bullet': 1000};
  const lessons = pairedChoices(run,'teach').map(c => previewPairedPractice(run,c));
  assert.ok(lessons.some(p => p.changes[0].learning));
  assert.ok(lessons.some(p => !p.changes[0].learning));
  const description = inspect(run, 'teach');
  assert.match(description, /\+25 learning points/);
  assert.ok(description.includes('+' + PAIRED_INSTRUCTION_XP + ' XP for practicing a known technique'));
  assert.match(description, /4 chakra · \+3 fatigue each/);
  assert.doesNotMatch(description, /Relationships/);
});

test('the same actual eligibility gates produce Recovery in legacy inspection and on entry', () => {
  for (const event of ['control','element','spar','teach','aid','hands','throwing','relationship','key','chest']) {
    const run = fieldRun('herb', { routePools: false });
    const state = routeFieldState(run);
    state.actors.filter(a => a.id !== leaderId).forEach(a => { a.hp = 0; });
    run.jonin.fatigue = 100;
    state.inventory = {};
    const node = stop(run,event);
    const identity = structuredClone(run);
    const reason = routeActivityAdaptation(run,node);
    assert.ok(reason, event);
    assert.equal(getRouteStopGameplay(run,node)[0].label, 'Recovery instead', event);
    assert.match(inspect(run,event), /−5 fatigue/, event);
    assert.deepEqual(run, identity, event);
    const entered = enterRouteNode(run,nodeId);
    assert.ok(entered.ok, entered.reason);
    const actual = routeFieldState(entered.run).routeMap.nodes.find(n => n.id === nodeId);
    assert.equal(actual.event, 'rest', event);
    assert.equal(actual.adapted, true, event);
  }
});

test('relationship and discipline opportunities identify the actual conditional benefits', () => {
  const run = fieldRun('cat');
  assert.match(inspect(run, 'relationship'), /can change trust, respect, familiarity, rivalry or friction/);
  assert.match(inspect(run, 'hands'), /\+3 speed.*\+2–6 fatigue.*Paired practice may build rapport/s);
  assert.match(inspect(run, 'spar'), /Taijutsu proficiency.*20% chance per student to lose .*HP.*may develop/s);
  assert.match(inspect(run, 'element'), /\+2 for one matching affinity.*6 chakra · \+4 fatigue/s);
});

test('inspection never reveals unverified mission answers, encounter rank or seeded loot', () => {
  const herb = fieldRun();
  const field = routeFieldState(herb);
  field.carriedPacks = {};
  field.rank = 'S';
  field.treasures = { [nodeId]: {tier:'Gold', contents:{label:'UNREVEALED REWARD'}} };
  const names = Object.keys(ROUTE_EVENTS).map(event => textOf(getRouteStopGameplay(herb, {event,id:nodeId}))).join('\n');
  assert.doesNotMatch(names, /UNREVEALED REWARD|Gold|Nao|S-rank/);
  assert.match(inspect(herb,'herbFinale'), /4 verified silverleaf leaves/);
  assert.match(inspect(herb,'herbFinale'), /clinic chart/);
  field.identified = true;
  assert.match(inspect(herb,'herbFinale'), /already verified/);
  const cat = fieldRun('cat');
  routeFieldState(cat).searchPlan.location = 'SECRET FINAL LOCATION';
  assert.match(inspect(cat,'midpoint'), /up to 3 verified clues/i);
  assert.match(inspect(cat,'finale'), /one location/);
  assert.doesNotMatch(inspect(cat,'finale'), /SECRET FINAL LOCATION/);
});
