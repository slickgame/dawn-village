import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceEnemies, createCombat, getCurrentActor, playerAct } from '../src/combat.js';
import { creationTechnique, finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { chooseTerrainFollowup } from '../src/terrainFollowupAI.js';
import { followupKnowledgeKey, followupPairKey, previewTerrainFollowup } from '../src/terrainFollowups.js';

function fixture(recipe = 'CJ-002') {
  const unit = (id, side, formationBand) => ({
    id, name:id, side, formationBand, hp:200, maxHp:200, chakra:100, maxChakra:100,
    stats:{Control:50, Perception:50, Agility:50, Strength:50, Resolve:50, Vitality:50, Chakra:50},
    disciplines:{Ninjutsu:50}, conditions:{}, cooldowns:{}, actions:[], conditionTurn:0
  });
  const caster = unit('caster', 'enemy', 'Back');
  const water = unit('water', 'enemy', 'Front');
  const threat = unit('melee', 'ally', 'Mid');
  const second = unit('second', 'ally', 'Mid');
  const third = unit('third', 'ally', 'Front');
  const fourth = unit('fourth', 'ally', 'Back');
  const component = recipe === 'CJ-002' ? 'chain-arc' : 'ground-shift';
  caster.actions = [creationTechnique(component)];
  water.actions = [creationTechnique('slick-ground')];
  threat.actions = [{id:'contact-move', targetType:'enemy', formula:'taijutsu', basePower:20}];
  water.elementalFields = [{id:'lane', kind:'slick', ownerId:water.id, ownerSide:'enemy', band:'Mid', expiresAt:5}];

  const combatants = [caster, water, threat, second, third, fourth];
  const state = {
    combatants,
    order:combatants.map(actor => actor.id),
    turnIndex:0,
    gauge:{clock:0, readyAt:Object.fromEntries(combatants.map((actor, index) => [actor.id, index / 2]))},
    pairChemistry:{[followupPairKey(caster.id, water.id)]:80},
    comboKnowledge:{[followupKnowledgeKey(recipe, caster.id, water.id)]:{learned:true, drill:70}}
  };
  return {state, caster, water, threat, second, third, fourth};
}

test('Thunder chooses a legal ordered chain with several enemies on Slick Ground, without rolling or changing input', () => {
  const {state, caster, threat, second} = fixture();
  const before = JSON.stringify(state);
  const random = Math.random;
  Math.random = () => { throw Error('AI must not roll'); };
  let choice;
  try {
    choice = chooseTerrainFollowup(state, caster);
  } finally {
    Math.random = random;
  }
  assert.equal(choice?.recipeId, 'CJ-002');
  assert.ok(choice.targetIds.includes(threat.id) && choice.targetIds.includes(second.id));
  assert.ok(previewTerrainFollowup(state, choice).ok);
  assert.equal(JSON.stringify(state), before);
});

test('Thunder declines lethal collateral and applies more caution to a protective caster', () => {
  const {state, caster, water} = fixture();
  water.formationBand = 'Mid';
  caster.coreTrait = 'Protective';
  assert.equal(chooseTerrainFollowup(state, caster), null);
  caster.coreTrait = 'Reckless';
  water.hp = 2;
  assert.equal(chooseTerrainFollowup(state, caster), null);
});

test('Thunder requires a matching learned pair, clustered visible targets, and a field that lasts through its cast', () => {
  for (const mode of ['no-pair', 'spread', 'hidden', 'expiration']) {
    const {state, caster, second, water} = fixture();
    if (mode === 'no-pair') state.comboKnowledge = {};
    if (mode === 'spread') second.formationBand = 'Back';
    if (mode === 'hidden') second.conditions.hidden = {remaining:2};
    if (mode === 'expiration') water.elementalFields[0].expiresAt = .2;
    assert.equal(chooseTerrainFollowup(state, caster), null, mode);
  }
});

test('Thunder allows ordinary combat to handle enemies with a stronger immediately available attack', () => {
  const {state, caster} = fixture();
  caster.actions.push({
    ...creationTechnique('chain-arc'), id:'ordinary-powerful', label:'Ordinary Power', basePower:500,
    chainTargets:false, bandTargets:false, handSigns:0, cost:0, accuracyBase:99
  });
  assert.equal(chooseTerrainFollowup(state, caster), null);
});

test('Mudslide prefers sending the contact threat Back, respects movement blocks, and avoids dangerous ally movement', () => {
  const {state, caster, water} = fixture('CJ-004');
  let choice = chooseTerrainFollowup(state, caster);
  assert.equal(choice?.recipeId, 'CJ-004');
  assert.equal(choice.direction, 'Back');
  assert.ok(previewTerrainFollowup(state, choice).ok);

  water.formationBand = 'Mid';
  state.formationBoundaryHazards = [{side:'enemy', from:'Mid', to:'Back', damage:300}];
  choice = chooseTerrainFollowup(state, caster);
  assert.notEqual(choice?.direction, 'Back');

  state.formationBlockedBoundaries = [{side:'ally', from:'Mid', to:'Front'}, {side:'ally', from:'Mid', to:'Back'}];
  assert.equal(chooseTerrainFollowup(state, caster), null);
});

test('enemy Mudslide settles through the paid cast timeline and moves grounded teammates on its own side', () => {
  const {state, caster, water, threat, second} = fixture('CJ-004');
  const jonin = finalizeCreator({...freshCreator(), name:'Cast test', primary:'Ninjutsu', secondary:'Taijutsu'});
  const base = createCombat({jonin, squad:[]});
  const guard = base.combatants.find(actor => actor.kind === 'jonin').actions.find(action => action.id === 'guard');
  const battle = {
    ...base,
    ...state,
    combatants: state.combatants.map(actor => ({
      ...actor,
      kind:actor === threat ? 'jonin' : actor.side === 'enemy' ? 'enemy' : 'genin',
      actions:[...actor.actions, guard],
    })),
    gauge: {
      clock:0, turns:{},
      readyAt:{caster:0, water:3, melee:.1, second:.2, third:4, fourth:5},
    },
  };
  const get = (current, id) => current.combatants.find(actor => actor.id === id);
  get(battle, water.id).formationBand = 'Mid';
  const random = Math.random;
  try {
    Math.random = () => .1;
    const queued = advanceEnemies(battle);
    assert.equal(getCurrentActor(queued).id, threat.id);
    const preparing = get(queued, caster.id);
    assert.equal(preparing.chakra, 85);
    assert.ok(preparing.casting?.remainingSteps > 0);
    assert.equal(get(queued, water.id).formationBand, 'Mid');

    const done = playerAct(queued, 'guard');
    const receipt = done.terrainFollowupReceipts[preparing.casting.terrainFollowupId];
    assert.equal(receipt.status, 'succeeded');
    assert.equal(get(done, caster.id).chakra, 85);
    assert.equal(get(done, water.id).chakra, 100);
    assert.equal(get(done, water.id).formationBand, 'Back');
    assert.deepEqual(receipt.risk, [{id:water.id, from:'Mid', to:'Back'}]);
    assert.equal(get(done, threat.id).formationBand, 'Back');
    assert.ok(get(done, second.id).hp < second.hp);
  } finally {
    Math.random = random;
  }
});
