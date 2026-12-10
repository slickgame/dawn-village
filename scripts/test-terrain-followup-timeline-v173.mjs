import test from 'node:test';
import assert from 'node:assert/strict';
import { createCombat, getCastProjection, getCurrentActor, playerAct, playerCancelTerrainFollowup, playerTerrainFollowup, advanceEnemies } from '../src/combat.js';
import { applyCastInterruptions } from '../src/combatTimelineCore.js';
import { followupKnowledgeKey, followupPairKey } from '../src/terrainFollowups.js';
import { latestTerrainFollowupEnd } from '../src/terrainFollowupOutcome.js';
import { creationTechnique, finalizeCreator, freshCreator } from '../src/joninCreation.js';

const get = (state, id) => state.combatants.find(actor => actor.id === id);

function withRoll(value, run) {
  const old = Math.random;
  try {
    Math.random = () => value;
    return run();
  } finally {
    Math.random = old;
  }
}

function fixture(recipeId = 'CJ-002') {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Terrain test', primary: 'Ninjutsu', secondary: 'Taijutsu' });
  const initial = createCombat({ jonin, squad: [] });
  const caster = initial.combatants.find(actor => actor.kind === 'jonin');
  const guard = caster.actions.find(action => action.id === 'guard');
  const trainingStats = { Strength: 50, Vitality: 50, Agility: 50, Chakra: 50, Control: 50, Perception: 50, Resolve: 50 };
  const unit = (actor, id, side, band, actions) => ({
    ...actor, id, name: id, side, formationBand: band, hp: 1000, maxHp: 1000,
    chakra: 100, maxChakra: 100, actions, affinityKnown: false, conditions: {}, cooldowns: {},
    stats: trainingStats, disciplines: { Ninjutsu: 50, Taijutsu: 50, Genjutsu: 50 },
    casting: null, conditionTurn: 0,
  });
  const battle = {
    ...initial,
    combatants: [
      unit(caster, 'caster', 'ally', 'Back', [creationTechnique(recipeId === 'CJ-002' ? 'chain-arc' : 'ground-shift'), guard]),
      unit({ kind: 'genin' }, 'water', 'ally', 'Front', [creationTechnique('slick-ground'), guard]),
      unit({ kind: 'genin' }, 'watch', 'ally', 'Back', [guard]),
      unit({}, 'e1', 'enemy', 'Mid', [guard]),
      unit({}, 'e2', 'enemy', 'Mid', [guard]),
      unit({}, 'e3', 'enemy', 'Front', [guard]),
    ],
    order: ['caster', 'water', 'watch', 'e1', 'e2', 'e3'],
    turnIndex: 0,
    gauge: { clock: 0, readyAt: { caster: 0, water: 0.01, watch: 0.02, e1: 10, e2: 11, e3: 12 }, turns: {} },
    comboKnowledge: { [followupKnowledgeKey(recipeId, 'caster', 'water')]: { learned: true, drill: 50 } },
    pairChemistry: { [followupPairKey('caster', 'water')]: 70 },
  };
  get(battle, 'water').elementalFields = [{
    id: 'paid-field', kind: 'slick', band: 'Mid', ownerId: 'water', ownerSide: 'ally', expiresAt: 20,
  }];
  return {
    battle,
    cost: recipeId === 'CJ-002' ? 18 : 15,
    request: { recipeId, actorId: 'caster', fieldId: 'paid-field', targetIds: ['e1', 'e2'], direction: 'Back' },
  };
}

function finishCast(battle, id) {
  let state = battle;
  for (let i = 0; i < 6 && !state.terrainFollowupReceipts?.[id]; i++) {
    state = playerAct(state, 'guard');
  }
  return state;
}

for (const recipe of ['CJ-002', 'CJ-004']) {
  test(recipe + ' enters the production cast timeline and resolves after intervening actions', () => {
    const { battle, cost, request } = fixture(recipe);
    const initial = JSON.stringify(battle);
    const queued = withRoll(0.1, () => playerTerrainFollowup(battle, request));
    assert.equal(JSON.stringify(battle), initial);
    const caster = get(queued, 'caster');
    assert.equal(caster.chakra, 100 - cost);
    assert.equal(caster.reservedChakra, cost);
    assert.ok(caster.casting.remainingSteps > 0);
    assert.equal(getCurrentActor(queued).id, 'water');
    assert.equal(get(queued, 'e1').hp, 1000);
    const id = caster.casting.terrainFollowupId;
    const reloaded = JSON.parse(JSON.stringify(queued));
    const done = withRoll(0.1, () => finishCast(reloaded, id));
    assert.equal(done.terrainFollowupReceipts[id].status, 'succeeded');
    assert.equal(get(done, 'caster').chakra, 100 - cost);
    assert.equal(get(done, 'water').chakra, 100);
    assert.equal(get(done, 'caster').casting, null);
    assert.ok(get(done, 'e1').hp < 1000);
    assert.equal(get(done, 'e1').conditions.slow.power, recipe === 'CJ-002' ? 0.1 : 0.2);
    assert.equal(get(done, 'water').elementalFields.length, recipe === 'CJ-002' ? 1 : 0);
    assert.equal(done.terrainFollowups.length, 1);
  });
}

test('rejects missing knowledge and stale target selection without paying or moving the timeline', () => {
  const { battle, request } = fixture();
  assert.equal(playerTerrainFollowup(battle, { ...request, targetIds: ['e3'] }), battle);
  battle.comboKnowledge = {};
  assert.equal(playerTerrainFollowup(battle, request), battle);
});

test('an ally can cancel a pending cast without using their own turn or refunding the voluntary cancellation', () => {
  const { battle, request, cost } = fixture();
  const queued = withRoll(0.1, () => playerTerrainFollowup(battle, request));
  const id = get(queued, 'caster').casting.terrainFollowupId;
  const cancelled = playerCancelTerrainFollowup(queued, 'caster');
  assert.equal(cancelled.terrainFollowupReceipts[id].status, 'interrupted');
  assert.equal(get(cancelled, 'caster').chakra, 100 - cost);
  assert.equal(getCurrentActor(cancelled).id, 'water');
  assert.deepEqual(cancelled.gauge, queued.gauge);
  assert.equal(playerCancelTerrainFollowup(cancelled, 'caster'), cancelled);
  assert.equal(get(withRoll(0.1, () => playerAct(cancelled, 'guard')), 'e1').hp, 1000);
});

test('damage interruption receives the normal cast refund and settles without damage or retries', () => {
  const { battle, request, cost } = fixture();
  const queued = withRoll(0.1, () => playerTerrainFollowup(battle, request));
  const id = get(queued, 'caster').casting.terrainFollowupId;
  const damaged = structuredClone(queued);
  get(damaged, 'caster').hp = 600;
  const interrupted = withRoll(0, () => applyCastInterruptions(queued, damaged));
  assert.equal(interrupted.terrainFollowupReceipts[id].status, 'interrupted');
  assert.equal(get(interrupted, 'caster').casting, null);
  assert.ok(get(interrupted, 'caster').chakra > 100 - cost);
  assert.ok(get(interrupted, 'caster').chakra < 100);
  assert.equal(get(withRoll(0.1, () => playerAct(interrupted, 'guard')), 'e1').hp, 1000);
});

for (const [recipe, component, label, fallback, move] of [
  ['CJ-002', 'chain-arc', 'Thunder Current', 'ordinary-chain-arc', 'Chain Arc'],
  ['CJ-004', 'ground-shift', 'Mudslide Shift', 'ordinary-ground-shift', 'Ground Shift'],
]) {
  test(`${label} records its ordinary move and spending when Slick Ground expires during hand signs`, () => {
    const { battle, request, cost } = fixture(recipe);
    const projection = getCastProjection(battle, 'caster', component);
    const release = projection.entries.find(entry => entry.type === 'cast' && entry.proposed);
    assert.ok(release.clock > battle.gauge.clock);
    get(battle, 'water').elementalFields[0].expiresAt = release.clock;
    const queued = withRoll(0.1, () => playerTerrainFollowup(battle, request));
    const id = get(queued, 'caster').casting.terrainFollowupId;
    const reloaded = JSON.parse(JSON.stringify(queued));
    const done = withRoll(0.1, () => finishCast(reloaded, id));
    const receipt = done.terrainFollowupReceipts[id];
    assert.equal(receipt.status, 'failed');
    assert.equal(receipt.reason, 'source-lost');
    assert.equal(receipt.fallback, fallback);
    assert.deepEqual(receipt.risk, []);
    assert.ok(get(done, 'e1').hp < 1000);
    assert.equal(get(done, 'e1').conditions.slow, undefined);
    assert.equal(get(done, 'caster').chakra, 100 - cost);
    assert.equal(get(done, 'water').chakra, 100);
    const saved = JSON.parse(JSON.stringify(done));
    const notice = latestTerrainFollowupEnd(saved);
    assert.match(notice.title, new RegExp(`released ${move}$`));
    assert.match(notice.detail, /Slick Ground was gone/);
    assert.match(notice.resources, new RegExp(`^${cost} Chakra spent`));
    assert.ok(saved.log.some(line => line.includes(notice.title)));
    assert.equal(latestTerrainFollowupEnd({ ...saved, dismissedTerrainFollowupOutcomeId: id }), null);
  });
}

test('enemy AI uses the paid cast timeline with an earned safe recipe', () => {
  const { battle, request, cost } = fixture();
  for (const actor of battle.combatants) actor.side = actor.side === 'ally' ? 'enemy' : 'ally';
  const field = get(battle, 'water').elementalFields[0];
  field.ownerSide = 'enemy';
  battle.gauge.readyAt.e1 = 0.001;
  battle.gauge.readyAt.water = 1;
  const after = withRoll(0.1, () => advanceEnemies(battle));
  assert.equal(getCurrentActor(after).id, 'e1');
  assert.equal(get(after, 'caster').chakra, 100 - cost);
  assert.equal(get(after, 'caster').casting?.terrainFollowupId, request.recipeId + ':1');
  assert.equal(get(after, 'e1').hp, 1000);
});

test('ending the battle clears pending terrain casts on reload', () => {
  const { battle, request } = fixture();
  const queued = withRoll(0.1, () => playerTerrainFollowup(battle, request));
  const id = get(queued, 'caster').casting.terrainFollowupId;
  const reloaded = JSON.parse(JSON.stringify(queued));
  for (const actor of reloaded.combatants) if (actor.side === 'enemy') actor.hp = 0;
  const done = advanceEnemies(reloaded);
  assert.equal(done.winner, 'ally');
  assert.equal(get(done, 'caster').casting, null);
  assert.equal(done.terrainFollowupReceipts[id].status, 'interrupted');
});

test('rejects an expired setup when the caster ready timestamp is ahead of the stored clock', () => {
  const { battle, request } = fixture();
  battle.gauge.readyAt.caster = 0.005;
  get(battle, 'water').elementalFields[0].expiresAt = 0.004;
  assert.equal(playerTerrainFollowup(battle, request), battle);
});

test('ordinary Chain Arc cannot earn discovery after the field expires during casting', () => {
  const { battle } = fixture();
  get(battle, 'water').elementalFields[0].expiresAt = 0.009;
  battle.comboKnowledge = {};
  const queued = withRoll(0.5, () => playerAct(battle, 'chain-arc', 'e1'));
  assert.ok(get(queued, 'caster').casting);
  let done = queued;
  for (let i = 0; i < 6 && get(done, 'caster').casting; i++) {
    const next = withRoll(0.5, () => playerAct(done, 'guard'));
    assert.notEqual(next, done);
    done = next;
  }
  assert.equal(get(done, 'caster').casting, null);
  assert.ok(get(done, 'e1').hp < 1000);
  assert.deepEqual(get(done, 'caster').terrainFollowupEvidence || [], []);
});
