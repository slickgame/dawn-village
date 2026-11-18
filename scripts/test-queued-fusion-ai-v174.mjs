import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceEnemies, createCombat, getCurrentActor } from '../src/combat.js';
import { creationTechnique, finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { chooseQueuedFusionIntent } from '../src/queuedFusionAI.js';
import { actQueuedFusion, previewQueuedFusion } from '../src/queuedFusions.js';

const aim = {
  ...creationTechnique('water-jet'), id: 'long-range', label: 'Long-range shot',
  basePower: 45, cost: 0, handSigns: 0, tags: ['Ranged'],
};

function fixture(recipeId = 'CJ-003') {
  const unit = (id, side, formationBand, actions = []) => ({
    id, name: id, side, formationBand, actions,
    hp: 200, maxHp: 200, chakra: 100, maxChakra: 100, conditionTurn: 0,
    stats: { Agility: 65, Perception: 75, Control: 75, Strength: 65, Vitality: 50, Resolve: 50, Chakra: 50 },
    disciplines: { Ninjutsu: 75 }, conditions: {}, cooldowns: {},
    equipment: ['Kunai'], supplies: { Kunai: 12 },
    weaponFamiliarities: { Kunai: 75 }, jonin: { specialty: 'Ninja Tools', priorityWeapons: ['Kunai'] }, tool: 75,
  });
  const shrapnel = recipeId === 'CJ-003';
  const actor = unit('caster', 'enemy', 'Back', [creationTechnique(shrapnel ? 'kunai-fan' : 'flame-arc')]);
  const partner = unit('partner', 'enemy', 'Back', [creationTechnique(shrapnel ? 'cutting-gale' : 'water-wall')]);
  const targets = ['first', 'second', 'third'].map(id => unit(id, 'ally', 'Mid', shrapnel ? [] : [aim]));
  if (shrapnel) for (const target of targets) target.hp = 15;
  const combatants = [actor, partner, ...targets];
  const pair = JSON.stringify([actor.id, partner.id].sort());
  const recipe = JSON.stringify([recipeId, ...[actor.id, partner.id].sort()]);
  const state = {
    combatants, order: combatants.map(member => member.id), turnIndex: 0,
    gauge: { clock: 0, readyAt: Object.fromEntries(combatants.map((member, index) => [member.id, index * .08])), turns: {} },
    comboKnowledge: { [recipe]: { learned: true, drill: 90 } },
    pairChemistry: { [pair]: 90 }, log: [], bandWalls: {},
  };
  return { state, actor, partner, targets };
}

test('Shrapnel AI picks a legal clustered attack without spending ammunition, rolling or editing state', () => {
  const { state, actor, targets } = fixture();
  const before = JSON.stringify(state);
  const random = Math.random;
  let plan;
  try {
    Math.random = () => { throw Error('AI must not roll.'); };
    plan = chooseQueuedFusionIntent(state, actor);
  } finally {
    Math.random = random;
  }
  assert.equal(plan?.command, 'prime');
  assert.equal(plan.choice.recipeId, 'CJ-003');
  assert.deepEqual(plan.choice.targetIds, targets.map(target => target.id));
  assert.equal(previewQueuedFusion(state, actor.id, plan.choice).ok, true);
  assert.equal(JSON.stringify(state), before);
});

test('Shrapnel AI preserves scarce or ineffective ammunition and declines harmful exposure', () => {
  for (const mode of ['single target', 'insufficient ammo', 'thick wall', 'friendly exposure', 'ordinary finisher']) {
    const { state, actor, partner, targets } = fixture();
    if (mode === 'single target') {
      targets[1].formationBand = 'Front';
      targets[2].formationBand = 'Back';
    }
    if (mode === 'insufficient ammo') actor.supplies.Kunai = 2;
    if (mode === 'thick wall') state.bandWalls['ally:Mid'] = {
      element: 'Earth', side: 'ally', band: 'Mid', expiresAt: 5, integrity: 200,
    };
    if (mode === 'friendly exposure') state.combatants.push({ ...partner, id: 'watch', formationBand: 'Mid' });
    if (mode === 'ordinary finisher') {
      for (const target of targets) target.hp = 120;
      actor.actions.push({ ...aim, basePower: 500, accuracyBase: 100 });
    }
    assert.equal(chooseQueuedFusionIntent(state, actor), null, mode);
  }
});

test('AI will not queue when the teammate cannot act before the caster or the intervening risk is high', () => {
  for (const mode of ['late partner', 'interruptible', 'unlearned']) {
    const { state, actor, partner, targets } = fixture();
    if (mode === 'late partner') state.gauge.readyAt[partner.id] = 5;
    if (mode === 'interruptible') {
      actor.hp = 100;
      actor.coreTrait = 'Protective';
      state.gauge.readyAt[targets[0].id] = .01;
      state.order = [actor.id, targets[0].id, partner.id, ...targets.slice(1).map(target => target.id)];
    }
    if (mode === 'unlearned') state.comboKnowledge = {};
    assert.equal(chooseQueuedFusionIntent(state, actor), null, mode);
  }
});

test('Scalding Veil AI prefers line-of-sight defense against distant ranged attackers', () => {
  const { state, actor } = fixture('CJ-005');
  const intent = chooseQueuedFusionIntent(state, actor);
  assert.equal(intent?.command, 'prime');
  assert.equal(intent.choice.recipeId, 'CJ-005');
  assert.equal(intent.choice.band, 'Mid');
  assert.equal(previewQueuedFusion(state, actor.id, intent.choice).ok, true);
});

test('Scalding Veil AI declines when steam would disrupt its own team more than the enemy', () => {
  const { state, actor, partner, targets } = fixture('CJ-005');
  actor.actions.push(aim);
  partner.actions.push(aim);
  for (const target of targets) target.actions = [];
  assert.equal(chooseQueuedFusionIntent(state, actor), null);
});

test('Scalding Veil AI uses a helpful allied field only if it lasts through completion', () => {
  const { state, actor, partner } = fixture('CJ-005');
  partner.elementalFields = [{ kind: 'slick', id: 'water-lane', band: 'Mid', ownerId: partner.id, ownerSide: partner.side, expiresAt: 1 }];
  const supported = chooseQueuedFusionIntent(state, actor);
  assert.equal(supported?.choice.fieldId, 'water-lane');
  assert.equal(previewQueuedFusion(state, actor.id, supported.choice).partnerCost, 10);

  partner.elementalFields[0].expiresAt = state.gauge.readyAt[partner.id] / 2;
  const dry = chooseQueuedFusionIntent(state, actor);
  assert.ok(dry?.choice);
  assert.equal(dry.choice.fieldId, undefined);
  assert.equal(previewQueuedFusion(state, actor.id, dry.choice).partnerCost, 16);
});

test('the completing AI cancels when a new ally has moved into the committed Shrapnel lane', () => {
  const { state, actor, partner } = fixture();
  const intent = chooseQueuedFusionIntent(state, actor);
  const primed = actQueuedFusion(state, actor.id, 'prime', intent.choice, { allowEnemy: true, random: () => .1 });
  assert.equal(primed.spentAction, true);
  const next = primed.state;
  next.turnIndex = 1;
  const current = next.combatants.find(member => member.id === partner.id);
  assert.deepEqual(chooseQueuedFusionIntent(next, current), { command: 'complete' });
  next.combatants.push({ ...current, id: 'crossing-puppet', formationBand: 'Mid', noIndependentTurn: true });
  assert.deepEqual(chooseQueuedFusionIntent(next, current), { command: 'cancel' });
  assert.equal(next.combatants.find(member => member.id === actor.id).supplies.Kunai, 12);
});

test('enemy Scalding Veil uses both paid actions through the production turn loop', () => {
  const { state, actor, partner, targets } = fixture('CJ-005');
  const jonin = finalizeCreator({ ...freshCreator(), name: 'AI steam test', primary: 'Ninjutsu', secondary: 'Taijutsu' });
  const initial = createCombat({ jonin, squad: [] });
  const battle = {
    ...initial,
    ...state,
    combatants: state.combatants.map(member => ({ ...member, kind: member.side === 'enemy' ? 'enemy' : 'genin' })),
  };
  const random = Math.random;
  let settled;
  try {
    Math.random = () => .1;
    settled = advanceEnemies(battle);
  } finally {
    Math.random = random;
  }
  const get = id => settled.combatants.find(member => member.id === id);
  assert.equal(getCurrentActor(settled)?.id, targets[0].id);
  assert.equal(settled.queuedFusions?.[0]?.status, 'succeeded');
  assert.equal(get(actor.id).chakra, 90);
  assert.equal(get(partner.id).chakra, 84);
  assert.ok(settled.steamZones?.some(zone => zone.band === 'Mid'));
});
