import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceEnemies, getActionPreview, getCurrentActor, playerAct } from '../src/combat.js';
import { chartedCoverObject, damageChartedCover, refreshChartedSurvey } from '../src/chartedBattlefield.js';
import { resolveSingleAction } from '../src/combatBaseCore.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';

const rock = { row: 7, col: 1 };
const flanker = { row: 5, col: 2 };
const leader = 'player-jonin', foe = 'practice-trickster';
const unit = (battle, id) => battle.combatants.find(member => member.id === id);
function fixture(actionPatch = {}) {
  const { battle } = makeCombatMenuPractice();
  const chart = battle.chartedBattlefield;
  const partner = battle.combatants.find(member => member.kind === 'genin');
  return refreshChartedSurvey({
    ...battle, combatants: battle.combatants.map(member => member.id !== leader ? member : {...member,
      actions: member.actions.map(move => move.id === 'wind-blade' ? {...move, cooldown:3, ...actionPatch} : move)
    }),
    chartedBattlefield: {...chart, positions:{...chart.positions,[partner.id]:flanker},tiles:{...chart.tiles,'7,1':'rock'}}
  });
}
function fixedRoll(f) {
  const previous = Math.random;
  Math.random = () => .5;
  try { return f(); } finally { Math.random = previous; }
}

test('unit aim and explicit obstacle aim resolve against the same cover and pay normal costs', () => {
  for (const aim of [foe, 'cover:7,1']) {
    const battle = fixture();
    const before = structuredClone(battle);
    const cover = chartedCoverObject(battle, rock);
    const preview = getActionPreview(battle, leader, 'wind-blade', aim, {forecast:true});
    assert.equal(preview.cover.id, cover.id);
    assert.equal(preview.hitChance, 100);
    assert.deepEqual(battle, before);
    const after = fixedRoll(() => playerAct(battle, 'wind-blade', aim));
    assert.deepEqual(battle, before);
    const hp = chartedCoverObject(after, rock)?.hp ?? 0;
    const damage = cover.hp - hp;
    assert.ok(damage >= preview.minDamage && damage <= preview.maxDamage);
    assert.equal(unit(after, foe).hp, unit(before, foe).hp);
    assert.equal(unit(after, leader).chakra, unit(before, leader).chakra - preview.action.cost);
    assert.ok(unit(after, leader).cooldowns['wind-blade'] > 0);
    assert.equal(after.gauge.turns[leader], (battle.gauge.turns?.[leader] || 0) + 1);
    assert.ok(after.log.some(line => line.includes(cover.name) && line.includes('B8')));
  }
});

test('a breaking hit stops at the obstacle, and the next direct attack has an open line', () => {
  const pristine = fixture();
  const cover = chartedCoverObject(pristine, rock);
  const battle = damageChartedCover(pristine, rock, cover.hp-1);
  const preview = getActionPreview(battle, leader, 'wind-blade', foe);
  assert.equal(preview.maxDamage, 1);
  const after = fixedRoll(() => playerAct(battle, 'wind-blade', foe));
  assert.equal(chartedCoverObject(after, rock), null);
  assert.equal(unit(after, foe).hp, unit(battle, foe).hp);
  const ready = {...after,combatants:after.combatants.map(u => u.id === leader ? {...u,cooldowns:{}} : u)};
  assert.equal(getActionPreview(ready, leader, 'wind-blade', foe)?.target.id, foe);
  assert.equal(getActionPreview(ready, leader, 'wind-blade', foe)?.cover, undefined);
  assert.equal(getActionPreview(ready, leader, 'wind-blade', cover.id), null);
});

test('a pending terrain cast remembers the explicit target, charges once and impacts only at release', () => {
  const battle = fixture({handSigns:5});
  const cover = chartedCoverObject(battle, rock);
  const preview = getActionPreview(battle, leader, 'wind-blade', cover.id);
  assert.ok(preview.castProjection.delaySteps > 0);
  let after = fixedRoll(() => playerAct(battle, 'wind-blade', cover.id));
  const paid = unit(after, leader).chakra;
  assert.equal(unit(after, leader).casting.targetId, cover.id);
  assert.equal(chartedCoverObject(after, rock).hp, cover.hp);
  after = JSON.parse(JSON.stringify(after));
  for (let n=0; unit(after, leader).casting && n < 12; n++) {
    const active = getCurrentActor(after);
    assert.equal(active.side, 'ally');
    after = fixedRoll(() => playerAct(after, 'wait', active.id));
  }
  assert.equal(unit(after, leader).casting, null);
  assert.equal(unit(after, leader).chakra, paid);
  assert.ok((chartedCoverObject(after, rock)?.hp || 0) < cover.hp);
  assert.equal(unit(after, foe).hp, unit(battle, foe).hp);
});

test('enemy AI sends its attack into the same blocker and a multi-hit break never spills onto the defender', () => {
  const initial = fixture({hitCount:3, handSigns:0});
  const shot = unit(initial, leader).actions.find(move => move.id === 'wind-blade');
  const actor = unit(initial, foe);
  const combatants = initial.combatants.map(u => u.id === foe ? {...u, actions:[shot], chakra:100, maxChakra:100}
    : u.side === 'ally' && u.id !== leader ? {...u,hp:0} : u);
  const clock = initial.gauge.clock;
  const readyAt = Object.fromEntries(combatants.map(u => [u.id, clock + (u.id === foe ? -1 : u.id === leader ? .1 : 100)]));
  const cover = chartedCoverObject(initial, rock);
  const battle = damageChartedCover({...initial, combatants,
    order:[foe, ...initial.order.filter(id => id !== foe)], turnIndex:0, gauge:{...initial.gauge, readyAt}
  }, rock, cover.hp-1);
  assert.equal(getCurrentActor(battle).id, actor.id);
  const p = getActionPreview(battle, foe, shot.id, leader);
  assert.equal(p.cover.hp, 1);
  const after = fixedRoll(() => advanceEnemies(battle));
  assert.equal(chartedCoverObject(after, rock), null);
  assert.equal(unit(after, leader).hp, unit(battle, leader).hp);
  assert.equal(unit(after, foe).chakra, 100-p.action.cost);
  assert.equal(after.log.filter(line => line.includes('Cover destroyed.')).length, 1);
});

test('an explicit cast whose obstacle is destroyed during its hand signs cannot retarget a unit', () => {
  const battle = fixture({handSigns:5});
  const cover = chartedCoverObject(battle, rock);
  let after = fixedRoll(() => playerAct(battle, 'wind-blade', cover.id));
  const cast = unit(after, leader).casting;
  assert.ok(cast);
  const paid = unit(after, leader).chakra;
  after = damageChartedCover(after, rock, cover.hp);
  for (let n=0; unit(after, leader).casting && n < 12; n++) {
    const active = getCurrentActor(after);
    after = fixedRoll(() => playerAct(after, 'wait', active.id));
  }
  assert.equal(unit(after, leader).casting, null);
  assert.equal(unit(after, foe).hp, unit(battle, foe).hp);
  assert.equal(unit(after, leader).chakra, paid + Math.round(cast.reservedChakra * .25));
});

test('a stopped projectile consumes its carried supply once and leaves the protected ninja’s conditions intact', () => {
  const battle = fixture();
  const actor = unit(battle, leader);
  const p = getActionPreview(battle, leader, 'kunai-throw', foe);
  assert.equal(p.cover.id, 'cover:7,1');
  const after = fixedRoll(() => playerAct(battle, 'kunai-throw', foe));
  assert.equal(unit(after, leader).supplies.Kunai, actor.supplies.Kunai-1);
  assert.equal(unit(after, foe).hp, unit(battle, foe).hp);
  assert.deepEqual(unit(after, foe).conditions, unit(battle, foe).conditions);
});

test('piercing and intangible attacks reach the unit without damaging the intervening object', () => {
  for (const traits of [{piercing:true}, {category:'Genjutsu',formula:'genjutsu',handSigns:0}]) {
    const battle = fixture(traits);
    const cover = chartedCoverObject(battle, rock);
    const preview = getActionPreview(battle, leader, 'wind-blade', foe);
    assert.equal(preview.cover, undefined);
    const after = fixedRoll(() => playerAct(battle, 'wind-blade', foe));
    assert.equal(chartedCoverObject(after, rock).hp, cover.hp);
    assert.ok(unit(after, foe).hp < unit(battle, foe).hp);
  }
});

test('a frozen draft forecast cannot disclose an unseen obstruction or target', () => {
  const battle = fixture();
  const visibleKeys = new Set(['8,1', '5,1']);
  const frozen = {...battle, chartedMovePreview:{sight:visibleKeys,contacts:new Set([foe])},
    chartedBattlefield:{...battle.chartedBattlefield, surveyed:{...battle.chartedBattlefield.surveyed, ally:[...visibleKeys]}}};
  const opaque = {...frozen,chartedBattlefield:{...frozen.chartedBattlefield,tiles:{...frozen.chartedBattlefield.tiles,'7,1':'open'}}};
  assert.equal(getActionPreview(frozen, leader, 'wind-blade', 'cover:7,1'), null);
  const p = getActionPreview(frozen, leader, 'wind-blade', foe);
  assert.equal(p.cover, undefined);
  assert.equal(p.maxDamage, getActionPreview(opaque, leader, 'wind-blade', foe).maxDamage);
  assert.equal(getActionPreview({...frozen,chartedMovePreview:{sight:visibleKeys,contacts:new Set()}},leader,'wind-blade',foe),null);
});

test('authoritative blocker tracing cannot grant an enemy a direct shot at a concealed defender', () => {
  const battle = fixture();
  const shot = unit(battle, leader).actions.find(move => move.id === 'wind-blade');
  const state = {...battle, combatants:battle.combatants.map(u =>
    u.id === foe ? {...u, actions:[shot]} : u.id === leader ? {...u, hidden:true, sensoryIntel:{}, detectedBy:[]} : u)};
  assert.equal(getActionPreview(state, foe, 'wind-blade', leader), null);
  const after = fixedRoll(() => resolveSingleAction(state, foe, 'wind-blade', leader));
  assert.equal(chartedCoverObject(after, rock).hp, chartedCoverObject(state, rock).hp);
  assert.equal(unit(after, foe).chakra, unit(state, foe).chakra);
  assert.deepEqual(after.log, state.log);
});

test('a nested Predicted Counter carries its terrain damage back to the enclosing action', () => {
  const battle = fixture({piercing:true});
  const kunai = unit(battle, leader).actions.find(a => a.id === 'kunai-throw');
  const state = {...battle,combatants:battle.combatants.map(a => a.id === foe ? {...a,
    predictedCounter:{uses:1,until:9}, equipment:['Kunai'], supplies:{Kunai:3},
    actions:[kunai], preferredBasicAttackId:kunai.id
  } : a)};
  const roll = Math.random;
  Math.random = () => .99999;
  try {
    const after = resolveSingleAction(state, leader, 'wind-blade', foe);
    const cover = chartedCoverObject(after, rock);
    assert.ok(after.log.some(line => line.includes('triggers Predicted Counter')));
    assert.ok(cover.hp < cover.maxHp);
    assert.ok(after.log.some(line => line.includes(cover.hp + '/' + cover.maxHp + ' HP remains.')));
    assert.equal(unit(after, leader).hp, unit(battle, leader).hp);
  } finally { Math.random = roll; }
});
