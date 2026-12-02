import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptCat, deployCat, fileCat } from '../src/catMission.js';
import { acceptHerb, deployHerb, fileHerb } from '../src/herbMission.js';
import { generateSquad } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import { ensureMissionState } from '../src/missionGeneration.js';
import { beginMissionDeployment, setMissionDeploymentSlot, setMissionDeploymentLeader } from '../src/missionDeployment.js';
import { routeFieldState } from '../src/routeFieldState.js';
import { dismissRouteOutcome, enterRouteNode, resolveRouteNode, routeActivityAdaptation, routeStatus, withdrawRoute } from '../src/missionRoute.js';
import { createFieldMoment, hasFieldMomentPair, relationshipChoicesFor } from '../src/fieldRelationships.js';
import { ensureRelationshipState, relationshipEdge } from '../src/relationships.js';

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

function deploy(kind, campaign, team) {
  const engine = engines[kind];
  let run = beginMissionDeployment(checked(engine.accept(campaign)));
  for (const [slot, id] of team.entries()) run = checked(setMissionDeploymentSlot(run, slot, id));
  run = checked(setMissionDeploymentLeader(run, team.includes(MENTOR) ? MENTOR : team[0]));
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
    assert.deepEqual(reply.relationships, ensureRelationshipState(live).relationships);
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
        if (!toRest(base)) continue;
        const { rest } = finishRest(base);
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
