import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptCat, actCat, catKey, deployCat, fileCat } from '../src/catMission.js';
import { acceptHerb, actHerb, deployHerb, fileHerb, herbKey } from '../src/herbMission.js';
import { CAT_LOCATIONS, SEARCH_APPROACHES } from '../src/catSearch.js';
import { decideFieldFind } from '../src/carriedSupplies.js';
import { checkPreview } from '../src/fieldChecks.js';
import { fieldLearners } from '../src/fieldPractice.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { beginMissionDeployment, setMissionDeploymentSlot, setMissionDeploymentLeader } from '../src/missionDeployment.js';
import { beginPacking, changePacking } from '../src/missionPacking.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { dismissRouteOutcome, enterRouteNode, resolveRouteNode, routeActivityAdaptation, routeStatus, withdrawRoute } from '../src/missionRoute.js';
import { createFieldMoment, hasFieldMomentPair, relationshipChoicesFor } from '../src/fieldRelationships.js';
import { relationshipEdge } from '../src/relationships.js';
import { readRouteCallback } from '../src/sharedRouteIncident.js';

const MENTOR = 'player-jonin';
const engines = {
  cat: { accept: acceptCat, deploy: deployCat, file: fileCat },
  herb: { accept: acceptHerb, deploy: deployHerb, file: fileHerb }
};
const map = run => routeFieldState(run).routeMap;
const clone = run => JSON.parse(JSON.stringify(run));
const owner = (run, id) => id === MENTOR ? run.jonin : run.squad.find(person => person.id === id);
const sourceOf = run => map(run).sharedIncident;
const choiceIds = moment => relationshipChoicesFor(moment).map(choice => choice.id);
const rolePair = (run, roles) => {
  const [first, second] = run.squad.map(student => student.id);
  return roles === 'peers' ? [first, second] : roles === 'mentor-first' ? [MENTOR, first] : [first, MENTOR];
};

function createCampaign(seed) {
  const squad = generateSquad(seed).map((student, index) => {
    const { goal, ...hidden } = student.hidden;
    return { ...student, name: ['Aki', 'Nara', 'Kiyo'][index], age: 22, hidden: { ...hidden, coreTrait: 'Patient' } };
  });
  return ensureMissionState(ensureIntegratedRun({
    seed, day: 3, ryo: 0,
    jonin: { name: 'Sensei', affinity: 'Water', primary: 'Ninjutsu', secondary: 'Taijutsu', coreTrait: 'Patient' },
    squad
  }));
}

function checked(result) {
  assert.equal(result.ok, true, result.reason);
  return result.run;
}

function deploy(kind, campaign, team, { packed = false } = {}) {
  const engine = engines[kind];
  let run = beginMissionDeployment(checked(engine.accept(campaign)));
  for (const [slot, id] of team.entries()) run = checked(setMissionDeploymentSlot(run, slot, id));
  run = checked(setMissionDeploymentLeader(run, team.includes(MENTOR) ? MENTOR : team[0]));
  if (packed) run = checked(changePacking(beginPacking(run), MENTOR, 'first-aid-kit', 1));
  run = checked(engine.deploy(run, { branching: true }));
  assert.deepEqual(routeFieldState(run).actors.map(actor => actor.id), team);
  return run;
}

function reach(run, event) {
  const route = map(run);
  const reachable = route.nodes.filter(node => routeStatus(route, node) === 'Reachable');
  const node = event ? reachable.find(entry => entry.event === event) : reachable[0];
  assert.ok(node, `No reachable ${event ?? 'route'} node`);
  return node;
}

function open(run, event) {
  const node = reach(run, event);
  return checked(enterRouteNode(run, node.id));
}

function confirm(run, mode, extra = {}) {
  return checked(resolveRouteNode(run, { mode, ...extra }, map(run).active));
}

function deployFixture(kind, roles = 'mentor-first', third = false, seed = 'witnessed-joke-13') {
  const campaign = createCampaign(seed);
  const pair = rolePair(campaign, roles);
  const team = [...pair];
  if (third) team.push(campaign.squad.find(person => !team.includes(person.id)).id);
  return deploy(kind, campaign, team);
}

function toRest(run) {
  // Find the first naturally linked pair without changing the generated route.
  const route = map(run);
  const nodes = new Map(route.nodes.map(node => [node.id, node]));
  return route.nodes.find(node => node.stage === 1 && node.event === 'rest' &&
    node.next.some(id => nodes.get(id).event === 'relationship'));
}

function finishRest(run) {
  const stop = toRest(run);
  assert.ok(stop, 'The fixture must have a real Recovery stop before a real relationship stop');
  const active = checked(enterRouteNode(run, stop.id));
  return { active, rest: confirm(active, 'rest'), stop };
}

function openCallback(rest) {
  const ready = checked(dismissRouteOutcome(rest));
  return open(ready, 'relationship');
}

function assertSource(rest, stop, original, kind) {
  const source = sourceOf(rest);
  assert.ok(source, 'A completed authored rest must record the witnessed incident');
  const ids = routeFieldState(original).actors.filter(person => person.hp > 0).map(person => person.id);
  assert.deepEqual([...source.witnessIds].sort(), ids.sort());
  assert.equal(source.kind, kind);
  assert.equal(source.missionId, original.missions.activeMission.id);
  assert.equal(source.nodeId, stop.id);
  assert.equal(source.stage, stop.stage);
  assert.equal(source.day, original.day);
  assert.equal(typeof source.id, 'string');
  assert.ok(source.id.length);
  assert.deepEqual(map(rest).outcome.sharedIncident, source);
  assert.ok(map(rest).visited.includes(stop.id));
  return source;
}

function setTrait(person, trait) {
  person.coreTrait = trait;
  if (person.hidden) person.hidden.coreTrait = trait;
  if (person.visible) person.visible.coreTrait = trait;
}

test('the two D-rank routes record the distinct incident only during an actual completed Recovery', () => {
  for (const [kind, incident] of [['cat', 'rice-pot-seal'], ['herb', 'crow-marker']]) {
    const base = deployFixture(kind);
    assert.equal(sourceOf(base), undefined);
    const { active, rest, stop } = finishRest(base);
    assert.equal(sourceOf(active), undefined);
    assert.equal(sourceOf(confirm(active, 'skip')), undefined);
    const invalid = ['not-a-recovery-mode', 'invalid'];
    for (const mode of invalid) assert.equal(resolveRouteNode(active, { mode }, stop.id).ok, false);
    const [a, b] = routeFieldState(base).actors.map(actor => actor.id);
    const practice = confirm(active, 'trail-knots', { fromId: a, towardId: b });
    assert.equal(sourceOf(practice), undefined);
    assert.ok(map(practice).outcome.trailKnotDrill);
    const source = assertSource(rest, stop, active, incident);
    assert.deepEqual(confirm(clone(active), 'rest'), rest);
    const logs = routeFieldState(rest).log.map(line => typeof line === 'string' ? line : line.text);
    assert.match(logs.at(-1), kind === 'cat' ? /rice pot/i : /\bcrow\b/i);
    assert.equal(resolveRouteNode(rest, { mode: 'rest' }, stop.id).ok, false);
    for (const key of ['inventory', 'carriedPacks', 'sealedPacks', 'gains', 'loot']) {
      assert.deepEqual(routeFieldState(rest)[key], routeFieldState(active)[key], key);
    }
    assert.deepEqual(routeFieldState(rest).actors, routeFieldState(active).actors,
      'The witnesses start at full resources and gain no reward from the incident');
    assert.deepEqual(rest.relationships, active.relationships);

    const adapted = clone(base);
    const node = map(adapted).nodes.find(entry => entry.id === stop.id);
    node.event = 'hands';
    for (const person of [adapted.jonin, ...adapted.squad]) (person.development || person).fatigue = 100;
    assert.match(routeActivityAdaptation(adapted, node), /no available hand-sign/i);
    const openedRecovery = checked(enterRouteNode(adapted, node.id));
    assert.ok(map(openedRecovery).nodes.find(entry => entry.id === node.id).adapted);
    assert.equal(sourceOf(confirm(openedRecovery, 'rest')), undefined, 'An adapted recovery is not an authored scene');

    const lone = clone(active);
    routeFieldState(lone).actors[1].hp = 0;
    assert.equal(sourceOf(confirm(lone, 'rest')), undefined);

    const walked = checked(dismissRouteOutcome(rest));
    const secondRest = reach(walked);
    secondRest.event = 'rest';
    const repeat = confirm(checked(enterRouteNode(walked, secondRest.id)), 'rest');
    assert.deepEqual(sourceOf(repeat), source);
    assert.equal(map(repeat).outcome.sharedIncident, undefined);
  }
});

test('a callback offers only two available original witnesses and rejects stale or missing source data', () => {
  for (const kind of Object.keys(engines)) {
    const base = deployFixture(kind, 'mentor-first', true);
    const [mentor, student, late] = routeFieldState(base).actors;
    late.hp = 0;
    const { rest } = finishRest(base);
    assert.deepEqual([...sourceOf(rest).witnessIds].sort(), [mentor.id, student.id].sort());
    routeFieldState(rest).actors.find(actor => actor.id === late.id).hp = late.maxHp;
    const ready = checked(dismissRouteOutcome(rest));
    const target = reach(ready, 'relationship');
    const callback = openCallback(rest), moment = map(callback).moment;
    assert.equal(moment.kind, 'banter');
    assert.deepEqual([moment.fromId, moment.towardId].sort(), [mentor.id, student.id].sort());
    assert.equal(moment.sourceIncidentId, sourceOf(rest).id);
    assert.match(moment.sourceIncident, kind === 'cat' ? /rice pot/i : /\bcrow\b/i);
    assert.equal(sourceOf(callback).offeredAt, target.id);

    const corruptions = [
      candidate => { delete map(candidate).sharedIncident; },
      candidate => { sourceOf(candidate).missionId += '-other'; },
      candidate => { sourceOf(candidate).id += '-wrong'; },
      candidate => { sourceOf(candidate).day += 20; },
      candidate => { sourceOf(candidate).nodeId = target.id; },
      candidate => { sourceOf(candidate).stage = target.stage; },
      candidate => { map(candidate).visited = []; },
      candidate => { sourceOf(candidate).witnessIds = [mentor.id]; },
      candidate => { sourceOf(candidate).witnessIds = [mentor.id, mentor.id]; },
      candidate => { routeFieldState(candidate).actors.find(actor => actor.id === student.id).hp = 0; },
      candidate => { candidate.jonin.hospitalized = true; }
    ];
    for (const invalidate of corruptions) {
      const before = clone(ready);
      invalidate(before);
      assert.notEqual(createFieldMoment(before, target.id)?.sourceIncidentId, moment.sourceIncidentId);
      const opened = clone(callback);
      invalidate(opened);
      const snapshot = clone(opened);
      const result = resolveRouteNode(opened, { mode: 'pair' }, target.id);
      assert.equal(result.ok, false);
      assert.deepEqual(result.run, snapshot);
      assert.deepEqual(opened, snapshot, 'A stale callback neither consumes the incident nor changes relationships');
    }
  }
});

test('all callback responses record one source, survive reload and both reports, and never repeat', () => {
  for (const kind of Object.keys(engines)) {
    const { rest } = finishRest(deployFixture(kind, 'mentor-first', true));
    const before = openCallback(rest);
    const { active, moment } = map(before);
    const source = sourceOf(before);
    const pair = [moment.fromId, moment.towardId];
    const forward = relationshipEdge(before, ...pair);
    for (const id of [moment.fromId, moment.towardId]) setTrait(owner(before, id), 'Patient');
    assert.deepEqual(choiceIds(moment), ['pair', 'join', 'invite']);
    for (const mode of ['pair', 'join', 'invite', 'skip']) {
      const snapshot = clone(before);
      const result = resolveRouteNode(before, { mode }, active);
      assert.ok(result.ok, result.reason);
      assert.deepEqual(before, snapshot);
      assert.deepEqual(resolveRouteNode(clone(before), { mode }, active), result);
      const saved = clone(result.run);
      assert.deepEqual(sourceOf(saved), { ...source, response: mode, fromId: pair[0], towardId: pair[1] });
      assert.deepEqual(map(saved).outcome.callback, { id: source.id, response: mode, fromId: pair[0], towardId: pair[1] });
      assert.notEqual(createFieldMoment(checked(dismissRouteOutcome(saved)), '3:0')?.sourceIncidentId, source.id);
      assert.equal(resolveRouteNode(saved, { mode }, active).ok, false);

      const memories = Object.values(saved.relationships?.edges || {}).flatMap(edge =>
        edge.memories.filter(memory => memory.sourceMemoryId === source.id)
          .map(memory => [edge.fromId, edge.towardId, memory.type]));
      if (mode === 'skip') {
        assert.deepEqual(memories, []);
        assert.deepEqual(saved.relationships, before.relationships);
      } else if (mode === 'join') {
        assert.ok(memories.some(([from, toward, type]) => from !== MENTOR && toward === MENTOR && type === 'mentor-trust'));
      } else {
        assert.ok(relationshipEdge(saved, ...pair).familiarity > forward.familiarity);
        assert.ok(memories.some(([from, toward, type]) => from === pair[0] && toward === pair[1] && type === 'routine-cohesion'));
      }

      const filed = checked(engines[kind].file(checked(withdrawRoute(checked(dismissRouteOutcome(saved))))));
      assert.deepEqual(filed.lastMissionReport.routeMap.sharedIncident, sourceOf(saved));
      const historical = filed.missions.history.find(report => report.missionId === source.missionId);
      assert.deepEqual(historical.routeMap.sharedIncident, sourceOf(saved));
    }
  }
});

test('callback choices require the actual cast, and a Reserved listener may keep it private', () => {
  for (const kind of Object.keys(engines)) {
    for (const roles of ['mentor-first', 'student-first', 'peers']) {
      const { rest } = finishRest(deployFixture(kind, roles));
      const live = openCallback(rest), { active, moment } = map(live);
      assert.ok(hasFieldMomentPair(checked(dismissRouteOutcome(rest)), active));
      assert.deepEqual(choiceIds(moment), roles === 'peers' ? ['pair'] : ['pair', 'join']);
      assert.equal(resolveRouteNode(live, { mode: 'invite' }, active).ok, false);
      if (roles === 'peers') assert.equal(resolveRouteNode(live, { mode: 'join' }, active).ok, false);
    }

    const { rest } = finishRest(deployFixture(kind, 'mentor-first', true));
    const live = openCallback(rest), moment = map(live).moment;
    setTrait(owner(live, moment.towardId), 'Reserved');
    const reply = confirm(live, 'invite');
    assert.deepEqual(reply.relationships, live.relationships);
    assert.equal(sourceOf(reply).response, 'invite');
    assert.equal(map(reply).outcome.callback.response, 'invite');

    const absent = deployFixture(kind, 'mentor-first', true);
    const actor = run => routeFieldState(run).actors.find(person => person.id === MENTOR);
    actor(absent).hp = 0;
    const pending = finishRest(absent).rest;
    actor(pending).hp = actor(pending).maxHp;
    const peerCallback = openCallback(pending), peerMap = map(peerCallback);
    assert.ok(![peerMap.moment.fromId, peerMap.moment.towardId].includes(MENTOR));
    assert.deepEqual(choiceIds(peerMap.moment), ['pair', 'invite']);
    assert.equal(resolveRouteNode(peerCallback, { mode: 'join' }, peerMap.active).ok, false);
    actor(peerCallback).hp = 0;
    assert.equal(resolveRouteNode(peerCallback, { mode: 'invite' }, peerMap.active).ok, false);
    assert.equal(resolveRouteNode(peerCallback, { mode: 'pair' }, peerMap.active).ok, true);
  }
});

test('both Jōnin role orders can actually recall an incident on each route', () => {
  for (const kind of Object.keys(engines)) {
    const seen = new Set();
    for (let i = 0; i < 45 && seen.size < 2; i += 1) {
      for (const role of ['mentor-first', 'student-first']) {
        const base = deployFixture(kind, role, false, `witnessed-joke-${i}`);
        const route = map(base), nodes = new Map(route.nodes.map(node => [node.id, node]));
        const stop = route.nodes.find(node => node.stage >= 3 && node.stage < 5 && node.event === 'rest' &&
          node.next.some(id => nodes.get(id).event === 'relationship'));
        if (!stop) continue;
        // Opening Recovery is no longer allowed in new routes. Follow a real
        // chain of connecting nodes to the authored later rest.
        const path = [];
        for (let node = stop; node.stage > 1;) {
          node = route.nodes.find(parent => parent.next.includes(node.id));
          assert.ok(node);
          path.unshift(node.id);
        }
        let ready = base;
        for (const nodeId of path) {
          ready = checked(enterRouteNode(ready, nodeId));
          if (!map(ready).outcome) ready = confirm(ready, 'skip');
          ready = checked(dismissRouteOutcome(ready));
        }
        const rest = confirm(checked(enterRouteNode(ready, stop.id)), 'rest');
        const { moment } = map(openCallback(rest));
        assert.equal(moment.kind, 'banter');
        assert.deepEqual([moment.fromId, moment.towardId].sort(), rolePair(base, role).sort());
        assert.equal(typeof moment.fromName, 'string');
        assert.equal(typeof moment.towardName, 'string');
        seen.add(moment.fromId === MENTOR ? 'mentor-initiates' : 'student-initiates');
      }
    }
    assert.deepEqual(seen, new Set(['mentor-initiates', 'student-initiates']));
  }
});

test('fresh unrelated stops do not invent banter, and old active banter remains playable', () => {
  for (const kind of Object.keys(engines)) {
    const base = deployFixture(kind, 'peers');
    const stop = toRest(base), first = checked(enterRouteNode(base, stop.id));
    const bypass = checked(dismissRouteOutcome(confirm(first, 'skip')));
    const id = reach(bypass, 'relationship').id;
    for (let i = 0; i < 12; i += 1) {
      const unrelated = deployFixture(kind, 'peers', false, `no-joke-${i}`);
      assert.notEqual(createFieldMoment(unrelated, '1:0')?.kind, 'banter');
    }
    const oldSave = checked(enterRouteNode(bypass, id));
    const [a,b] = routeFieldState(oldSave).actors;
    map(oldSave).moment = {
      id: `${oldSave.missions.activeMission.id}:${id}`, kind: 'banter', fromId: a.id, towardId: b.id,
      fromName: a.name, towardName: b.name, text: 'The squadmates imitate yesterday’s overly formal briefing.'
    };
    delete map(oldSave).sharedIncident;
    assert.deepEqual(choiceIds(map(oldSave).moment), ['guide', 'natural', 'space']);
    const resumed = confirm(clone(oldSave), 'natural');
    assert.equal(sourceOf(resumed), undefined);
    assert.equal(map(resumed).outcome.callback, undefined);
    assert.equal(relationshipEdge(resumed, a.id, b.id).memories.at(-1).type, 'routine-cohesion');
  }
});

// These seeds produce the complete authored paths in the packed (v45) route.
// No route event or edge is replaced in the priority fixtures.
const priorityPaths = {
  cat: {
    last: [591, '1:2', '2:1', '3:2'],
    disconnected: [3014, '1:1', '2:1', '3:0'],
    indirect: [78, '1:2', '2:1', '3:0'],
    pass: [522, '1:1', '2:2', '3:1', '4:0', '5:1']
  },
  herb: {
    last: [160, '1:1', '2:1', '3:1'],
    disconnected: [1291, '1:1', '2:2', '3:2'],
    indirect: [47, '1:1', '2:1', '3:0'],
    pass: [740, '1:0', '2:1', '3:0', '4:1', '5:0']
  }
};
const drillsOf = run => run.relationships.trailKnotDrills;
const nodeOf = (run, id) => map(run).nodes.find(node => node.id === id);
const openId = (run, id) => checked(enterRouteNode(run, id));

function priorityReady(kind, path, { drillFirst = false, twoWitnesses = false } = {}) {
  const [seed, firstId, secondId, stopId] = path;
  const campaign = createCampaign(`priority-natural-${seed}`);
  const team = [MENTOR, ...campaign.squad.map(student => student.id)];
  let run = deploy(kind, campaign, team, { packed: true });
  assert.equal(map(run).version, 45);
  const drill = { fromId: team[2], towardId: team[3] };
  for (const [index, id] of [firstId, secondId].entries()) {
    const node = nodeOf(run, id);
    assert.equal(node.event, 'rest');
    assert.equal(node.adapted, undefined);
    const isDrill = index === (drillFirst ? 0 : 1);
    run = openId(run, id);
    if (!isDrill && twoWitnesses) {
      for (const person of routeFieldState(run).actors.slice(2)) person.hp = 0;
    }
    run = confirm(run, isDrill ? 'trail-knots' : 'rest', isDrill ? drill : {});
    if (!isDrill && twoWitnesses) {
      assert.deepEqual(sourceOf(run).witnessIds, team.slice(0, 2).toSorted());
      for (const person of routeFieldState(run).actors.slice(2)) person.hp = person.maxHp;
    }
    run = checked(dismissRouteOutcome(run));
  }
  assert.equal(nodeOf(run, stopId).event, 'relationship');
  assert.equal(routeStatus(map(run), nodeOf(run, stopId)), 'Reachable');
  assert.equal(sourceOf(run).nodeId, drillFirst ? secondId : firstId);
  assert.equal(drillsOf(run).length, 1);
  assert.equal(drillsOf(run)[0].nodeId, drillFirst ? firstId : secondId);
  assert.equal(readRouteCallback(run, stopId)?.source.id, sourceOf(run).id);
  return run;
}

function linkedRelationshipIds(run, id) {
  const reached = new Set();
  const pending = [...nodeOf(run, id).next];
  while (pending.length) {
    const next = pending.shift();
    if (reached.has(next)) continue;
    reached.add(next);
    pending.push(...nodeOf(run, next).next);
  }
  return map(run).nodes.filter(node => node.event === 'relationship' && reached.has(node.id)).map(node => node.id);
}

function assertPriorityCandidates(run, id) {
  const noDrill = clone(run);
  noDrill.relationships.trailKnotDrills = [];
  assert.equal(createFieldMoment(noDrill, id)?.sourceIncidentId, sourceOf(run).id);
  const noJoke = clone(run);
  delete map(noJoke).sharedIncident;
  assert.equal(createFieldMoment(noJoke, id)?.sourceDrillId, drillsOf(run)[0].id);
}

function leavePendingFinds(run) {
  for (const find of routeFieldState(run).pendingFinds || []) {
    run = checked(decideFieldFind(run, { findId: find.id, mode: 'leave' }));
  }
  return run;
}

function finishPriorityPatrol(run, kind) {
  while (routeFieldState(run).stage === 'route') {
    const next = reach(run);
    assert.notEqual(next.event, 'relationship', 'No subsequent squadmate stop lies on the filing path');
    run = leavePendingFinds(openId(run, next.id));
    if (next.stage === 12) break;
    if (next.event === 'midpoint' || next.event === 'herbSurvey') {
      const checks = kind === 'cat'
        ? SEARCH_APPROACHES.map(approach => [approach.id, approach.skill])
        : [['leaves', 'Field Medicine'], ['soil', 'Survival'], ['tracks', 'Reconnaissance']];
      for (const [mode, skill] of checks) {
        const best = fieldLearners(run).sort((a, b) => checkPreview(b, skill).capability - checkPreview(a, skill).capability)[0];
        run = leavePendingFinds(confirm(run, mode, { actorId: best.id }));
      }
      run = confirm(run, 'leave');
    } else {
      run = leavePendingFinds(confirm(run, 'skip'));
    }
    if (map(run).outcome) run = checked(dismissRouteOutcome(run));
  }
  if (kind === 'cat') {
    const field = routeFieldState(run);
    const found = CAT_LOCATIONS.find(location => field.searchPlan.clues.length &&
      field.searchPlan.clues.every(clue => location.facts.some(fact => clue.text.includes(fact))));
    assert.ok(found, 'Evidence names the actual recovery location');
    const actor = fieldLearners(run).find(person => person.id !== MENTOR);
    run = checked(actCat(run, 'location:' + found.id, actor.id, catKey(field)));
    run = checked(actCat(run, 'lure', actor.id, catKey(routeFieldState(run))));
  } else {
    const act = mode => { run = checked(actHerb(run, mode, null, herbKey(routeFieldState(run)))); };
    if (routeFieldState(run).stage === 'claimant') {
      act('listen');
      act('share');
    }
    if (routeFieldState(run).stage === 'harvest') {
      if (!routeFieldState(run).identified) act('chart');
      act('pluck');
    }
  }
  run = leavePendingFinds(run);
  assert.equal(routeFieldState(run).stage, 'return');
  return checked(engines[kind].file(run));
}

for (const [kind, paths] of Object.entries(priorityPaths)) {
  test(`${kind}: a last connected squad moment offers the older witnessed joke without spending the drill`, () => {
    const ready = priorityReady(kind, paths.last);
    const id = paths.last[3];
    assert.ok(sourceOf(ready).stage < drillsOf(ready)[0].stage);
    assert.deepEqual(linkedRelationshipIds(ready, id), []);
    assertPriorityCandidates(ready, id);

    const opened = openId(ready, id);
    assert.equal(map(opened).moment.kind, 'banter');
    assert.equal(map(opened).moment.sourceIncidentId, sourceOf(ready).id);
    assert.deepEqual(sourceOf(opened), { ...sourceOf(ready), offeredAt: id });
    assert.deepEqual(drillsOf(opened), drillsOf(ready));
    assert.deepEqual(openId(clone(ready), id), opened);
    assert.equal(sourceOf(ready).offeredAt, undefined);
    for (const response of ['pair', 'skip']) {
      const saved = confirm(clone(opened), response);
      const source = sourceOf(saved);
      assert.equal(source.response, response);
      assert.deepEqual(map(saved).outcome.callback, {
        id: source.id, response, fromId: source.fromId, towardId: source.towardId
      });
      assert.deepEqual(drillsOf(saved), drillsOf(ready), 'The unselected contest is not consumed');
      if (response === 'skip') assert.deepEqual(saved.relationships, ready.relationships);
      const filed = finishPriorityPatrol(checked(dismissRouteOutcome(clone(saved))), kind);
      const report = filed.lastMissionReport;
      assert.equal(report.finalized, true);
      assert.equal(report.outcome, 'Success');
      assert.equal(report.routeMap.visited.length, 12);
      assert.deepEqual(report.routeMap.sharedIncident, source);
      assert.deepEqual(filed.missions.history.find(entry => entry.missionId === source.missionId).routeMap.sharedIncident, source);
      assert.deepEqual(drillsOf(filed), drillsOf(ready));
    }
  });

  test(`${kind}: priority follows all connected branches, not proximity or the lane eventually chosen`, () => {
    const disconnected = priorityReady(kind, paths.disconnected);
    const disconnectedId = paths.disconnected[3];
    assert.deepEqual(linkedRelationshipIds(disconnected, disconnectedId), []);
    assert.equal(map(disconnected).nodes.filter(node => node.event === 'relationship' &&
      node.stage > nodeOf(disconnected, disconnectedId).stage).length, 1);
    assertPriorityCandidates(disconnected, disconnectedId);
    assert.equal(map(openId(disconnected, disconnectedId)).moment.sourceIncidentId, sourceOf(disconnected).id);

    const indirect = priorityReady(kind, paths.indirect);
    const indirectId = paths.indirect[3];
    const [laterId] = linkedRelationshipIds(indirect, indirectId);
    assert.ok(laterId);
    assert.ok(!nodeOf(indirect, indirectId).next.includes(laterId), 'The later moment needs more than one edge');
    assertPriorityCandidates(indirect, indirectId);
    const later = map(openId(indirect, indirectId)).moment;
    assert.equal(later.sourceDrillId, drillsOf(indirect)[0].id);

    const ready = priorityReady(kind, paths.pass);
    const [, , , firstId, followId, finalId] = paths.pass;
    const opened = openId(ready, firstId);
    const firstDrill = drillsOf(ready)[0];
    assert.ok(nodeOf(ready, firstId).next.includes(followId));
    assert.ok(nodeOf(ready, firstId).next.some(id => nodeOf(ready, id).event !== 'relationship'));
    assert.equal(map(opened).moment.sourceDrillId, firstDrill.id);
    const passed = confirm(opened, 'skip');
    assert.deepEqual(drillsOf(passed), [firstDrill]);
    assert.deepEqual(sourceOf(passed), sourceOf(ready));

    const next = checked(dismissRouteOutcome(passed));
    const alternate = openId(next, nodeOf(next, firstId).next.find(id => id !== followId));
    assert.deepEqual(sourceOf(alternate), sourceOf(ready), 'Taking the alternate lane does not retroactively offer the joke');
    const follow = openId(next, followId);
    assert.equal(map(follow).moment.sourceDrillId, firstDrill.id);
    const teamed = confirm(follow, 'team');
    assert.deepEqual(drillsOf(teamed), [{ ...firstDrill, response: 'team' }]);
    const callback = openId(checked(dismissRouteOutcome(teamed)), finalId);
    assert.equal(map(callback).moment.sourceIncidentId, sourceOf(ready).id);
    assert.equal(sourceOf(callback).offeredAt, finalId);
  });

  test(`${kind}: older drills, missing witnesses, fatigue, and saved open contests keep their normal behavior`, () => {
    const lastId = paths.last[3];
    const reversed = priorityReady(kind, paths.last, { drillFirst: true });
    assert.ok(drillsOf(reversed)[0].stage < sourceOf(reversed).stage);
    assertPriorityCandidates(reversed, lastId);
    assert.equal(map(openId(reversed, lastId)).moment.sourceDrillId, drillsOf(reversed)[0].id);

    const ready = priorityReady(kind, paths.last, { twoWitnesses: true });
    const absentWitness = clone(ready);
    routeFieldState(absentWitness).actors.find(actor => actor.id === MENTOR).hp = 0;
    const corruptSource = clone(ready);
    sourceOf(corruptSource).id += '-stale';
    for (const candidate of [absentWitness, corruptSource]) {
      assert.equal(readRouteCallback(candidate, lastId), null);
      const opened = openId(candidate, lastId);
      assert.equal(map(opened).moment.sourceDrillId, drillsOf(ready)[0].id);
      assert.deepEqual(sourceOf(opened), sourceOf(candidate));
    }
    const activeCallback = openId(ready, lastId);
    routeFieldState(activeCallback).actors.find(actor => actor.id === MENTOR).hp = 0;
    const snapshot = clone(activeCallback);
    const stale = resolveRouteNode(activeCallback, { mode: 'pair' }, lastId);
    assert.equal(stale.ok, false);
    assert.deepEqual(stale.run, snapshot);
    assert.deepEqual(activeCallback, snapshot);

    const fatigued = priorityReady(kind, paths.indirect);
    const earlierId = paths.indirect[3];
    const drill = drillsOf(fatigued)[0];
    owner(fatigued, drill.fromId).development.fatigue = 100;
    assert.equal(map(openId(fatigued, earlierId)).moment.sourceIncidentId, sourceOf(fatigued).id,
      'An ineligible drill does not compete, even when another relationship stop is connected');

    // Reconstruct the exact persisted pre-policy moment using the natural contest cast.
    const withoutIncident = clone(ready);
    delete map(withoutIncident).sharedIncident;
    const legacyOpen = openId(withoutIncident, lastId);
    map(legacyOpen).sharedIncident = clone(sourceOf(ready));
    const resumed = confirm(clone(legacyOpen), 'team');
    assert.deepEqual(drillsOf(resumed), [{ ...drillsOf(ready)[0], response: 'team' }]);
    assert.deepEqual(sourceOf(resumed), sourceOf(ready), 'An already-open contest is not redrawn on reload');
  });
}
