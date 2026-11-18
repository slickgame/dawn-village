import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, getActionPreview, getCurrentActor, playerAct } from '../src/combat.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { BODY_FLICKER_ACTIONS, bodyFlickerDestinations, bodyFlickerPlan } from '../src/bodyFlicker.js';
import { techniqueByLabel } from '../src/techniques.js';

const [flicker, feint, rescue] = Object.values(BODY_FLICKER_ACTIONS);
const jab = { ...techniqueByLabel('Straight Punch'), accuracyBase: 80 };
const guard = techniqueByLabel('Guard');
const get = (state, id) => state.combatants.find(actor => actor.id === id);
const withRoll = (roll, run) => {
  const prior = Math.random;
  Math.random = () => roll;
  try { return run(); }
  finally { Math.random = prior; }
};

function unit(id, side, band, actions, extra = {}) {
  return {
    id, name: id, side, formationBand: band, hp: 100, maxHp: 100, chakra: 100, maxChakra: 100,
    kind: side === 'ally' ? 'genin' : 'enemy', conditionTurn: 0,
    stats: { Strength: 80, Agility: 80, Control: 80, Perception: 70, Resolve: 70, Vitality: 60, Chakra: 70 },
    disciplines: { Taijutsu: 50, Ninjutsu: 50, Genjutsu: 50 },
    actions, conditions: {}, cooldowns: {}, equipment: [], supplies: {}, tool: 50, ...extra,
  };
}

function fixture(patch = {}) {
  return {
    combatants: [
      unit('caster', 'ally', 'Front', [flicker, feint, rescue, jab, guard], {bodyFlickerBandChoice: 'Back', ...patch}),
      unit('ally', 'ally', 'Front', [guard]),
      unit('enemy', 'enemy', 'Front', [jab, guard]),
    ],
    order: ['caster', 'ally', 'enemy'], turnIndex: 0, winner: null, round: 1, log: [],
    gauge: {clock: 0, readyAt: {caster: 0, ally: .1, enemy: 3}, turns: {}},
    inventory: {},
  };
}

test('Body Flicker is immediate, spends eight Chakra and the main action, and adds brief evasion and initiative', () => {
  const battle = fixture();
  const preview = getActionPreview(battle, 'caster', flicker.id);
  assert.equal(preview.bodyFlicker.to, 'Back');
  assert.equal(preview.action.cost, 8);
  assert.equal(preview.minDamage, 0);
  const result = withRoll(.5, () => playerAct(battle, flicker.id));
  assert.equal(get(result, 'caster').formationBand, 'Back');
  assert.equal(get(result, 'caster').chakra, 92);
  assert.equal(get(result, 'caster').conditionTurn, 1);
  assert.ok(get(result, 'caster').conditions['flicker-evasion'].power > 0);
  assert.equal(get(result, 'enemy').hp, 100);
  assert.equal(getCurrentActor(result).id, 'ally');
  assert.ok(result.gauge.readyAt.caster < 100 / (80 + 70 * .35));
  assert.equal(get(battle, 'caster').chakra, 100);
});

test('low Mobility, Bind, movement limits and blocked boundaries reject before Chakra or turn spending', () => {
  const low = fixture({stats: {Strength: 60, Agility: 50, Control: 55, Perception: 60}});
  assert.deepEqual(bodyFlickerDestinations(low, get(low, 'caster'), flicker), ['Mid']);
  assert.equal(bodyFlickerPlan(low, get(low, 'caster'), flicker), null);
  for (const battle of [
    low,
    fixture({conditions: {bind: {remaining: 1}}}),
    fixture({formationShiftBandsThisTurn: 1}),
    {...fixture(),formationBlockedBoundaries:[{side:'ally',from:'Front',to:'Mid'}]},
  ]) {
    const result = withRoll(.5, () => playerAct(battle, flicker.id));
    assert.equal(get(result, 'caster').chakra, 100);
    assert.equal(get(result, 'caster').formationBand, 'Front');
    assert.equal(get(result, 'caster').conditionTurn, 0);
    assert.equal(result.turnIndex, 0);
  }
});

test('Flicker traverses real boundary hazards and does not finish a route after being knocked out', () => {
  const battle = fixture({hp: 10});
  battle.formationBoundaryHazards = [{side:'ally',from:'Front',to:'Mid',damage: 18}];
  const result = withRoll(.5, () => playerAct(battle, flicker.id));
  assert.equal(get(result, 'caster').formationBand, 'Mid');
  assert.equal(get(result, 'caster').hp, 0);
  assert.equal(get(result, 'caster').conditions['flicker-evasion'], undefined);
  assert.equal(get(result, 'caster').chakra, 92);
});

test('Feint Step improves the next eligible direct attack and its evasion is spent by one hostile attempt', () => {
  const battle = fixture({bodyFlickerBandChoice: 'Mid'});
  const plain = structuredClone(battle);
  get(plain,'caster').formationBand='Mid';
  const prepared = withRoll(.5, () => playerAct(battle, feint.id));
  const caster = get(prepared, 'caster');
  assert.equal(caster.formationBand, 'Mid');
  assert.ok(caster.conditions['flicker-opening']);
  assert.equal(caster.conditions['flicker-evasion'].feint, true);
  const shot = {...jab, id:'ranged-fixture', formula:'weapon', tags:['Ranged'], basePower:12, weaponSkill:'Kunai'};
  get(prepared, 'enemy').actions=[shot];
  get(plain, 'enemy').actions=[shot];
  const predicted = getActionPreview(prepared, 'enemy', shot.id, 'caster');
  const unprepared = getActionPreview(plain, 'enemy', shot.id, 'caster');
  assert.ok(predicted.hitChance < unprepared.hitChance);
  assert.ok(getActionPreview(prepared,'caster',jab.id,'enemy').hitChance > getActionPreview(plain,'caster',jab.id,'enemy').hitChance);
  const hit = withRoll(.95, () => resolveSingleAction(prepared, 'enemy', shot.id, 'caster'));
  assert.equal(get(hit, 'caster').conditions['flicker-evasion'], undefined);
  const counter = withRoll(.95, () => resolveSingleAction(hit, 'caster', jab.id, 'enemy'));
  assert.equal(get(counter, 'caster').conditions['flicker-opening'], undefined);
});

test('a hand-sign cast retains committed Feint aim across a checkpoint', () => {
  const battle = fixture({bodyFlickerBandChoice:'Mid'});
  const shot = {...jab,id:'cast-test',label:'Delayed Shot',cost:6,handSigns:6,formula:'ninjutsu',tags:['Ranged']};
  get(battle,'caster').actions.push(shot);
  const prepared = withRoll(.5, () => playerAct(battle,feint.id));
  const waiting = withRoll(.5, () => playerAct(prepared,guard.id));
  assert.equal(getCurrentActor(waiting).id,'caster');
  assert.equal(get(waiting,'caster').conditions['flicker-evasion'],undefined);
  const casting = withRoll(.5, () => playerAct(waiting,shot.id,'enemy'));
  const reload = JSON.parse(JSON.stringify(casting));
  assert.equal(get(reload,'caster').conditions['flicker-opening'],undefined);
  assert.ok(get(reload,'caster').casting.rolledAction.bodyFlickerCommittedAim > 0);
});

test('Rescue Dash carries a KO ally, quotes the full load surcharge, and keeps the ally downed', () => {
  const battle = fixture({bodyFlickerBandChoice:'Mid'});
  const ally = get(battle,'ally');
  ally.hp = 0;
  ally.conditions = {poison:{remaining:2,source:'chemical'}};
  const preview = getActionPreview(battle, 'caster', rescue.id, 'ally');
  assert.equal(preview.bodyFlicker.extraCost, 4);
  assert.equal(preview.action.cost, 14);
  const result = withRoll(.5, () => playerAct(battle, rescue.id, 'ally'));
  assert.equal(get(result,'caster').formationBand,'Mid');
  assert.equal(get(result,'caster').chakra,86);
  assert.equal(get(result,'ally').formationBand,'Mid');
  assert.equal(get(result,'ally').hp,0);
  assert.deepEqual(get(result,'ally').conditions,ally.conditions);
  assert.equal(get(result,'ally').conditionTurn,0);
});

test('Rescue Dash rejects too little Chakra, a hostile target, or a load the caster cannot carry', () => {
  const cheap = fixture({chakra:13,bodyFlickerBandChoice:'Mid'});
  get(cheap,'ally').hp=0;
  const tooHeavy = fixture({stats:{Agility:80,Control:80,Strength:55},bodyFlickerBandChoice:'Mid'});
  get(tooHeavy,'ally').summonSize='Large';
  for (const [state,target] of [[cheap,'ally'],[tooHeavy,'ally'],[fixture({bodyFlickerBandChoice:'Mid'}),'enemy']]) {
    assert.equal(getActionPreview(state,'caster',rescue.id,target),null);
    const result = withRoll(.5, () => playerAct(state,rescue.id,target));
    assert.equal(get(result,'caster').chakra,get(state,'caster').chakra);
    assert.equal(get(result,'caster').conditionTurn,0);
    assert.equal(get(result,'caster').formationBand,'Front');
    assert.equal(result.turnIndex,0);
  }
});

test('AI uses Rescue Dash to extract its own endangered ally through the same production resolver', () => {
  const battle = fixture();
  battle.combatants = [
    unit('caster','enemy','Front',[rescue,guard]),
    unit('ally','enemy','Front',[guard],{hp:25}),
    unit('enemy','ally','Front',[guard]),
  ];
  battle.gauge.readyAt = {caster:0,ally:3,enemy:.1};
  const result = withRoll(.5, () => advanceEnemies(battle));
  assert.equal(get(result,'caster').formationBand,'Back');
  assert.equal(get(result,'ally').formationBand,'Back');
  assert.equal(get(result,'ally').hp,25);
  assert.equal(get(result,'caster').chakra,90);
  assert.equal(getCurrentActor(result).id,'enemy');
});
