import test from 'node:test';
import assert from 'node:assert/strict';
import { getActionPreview, getChartedActionPreview } from '../src/combat.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';

const actorId = 'player-jonin';
const bruiserId = 'practice-bruiser';
const tricksterId = 'practice-trickster';
const preview = (battle, targetId = bruiserId, actionId = 'wind-blade') =>
  getActionPreview(battle, actorId, actionId, targetId, { forecast: true });
const range = packet => [packet.minDamage, packet.maxDamage];
const setup = () => makeCombatMenuPractice({ area: true }).battle;
const updateUnit = (battle, id, changes) => ({
  ...battle, combatants: battle.combatants.map(unit => unit.id === id ? { ...unit, ...changes } : unit)
});

test('defense practice opens on the guarding target with a second reachable barrier target', () => {
  const { battle, openingAim } = makeCombatMenuPractice({ defenses: true });
  assert.equal(openingAim.actorId, actorId);
  assert.equal(openingAim.actionId, 'wind-blade');
  assert.equal(openingAim.targetId, bruiserId);
  assert.deepEqual(range(preview(battle, openingAim.targetId, openingAim.actionId)), [28, 35]);
  assert.deepEqual(range(preview(battle, tricksterId)), [36, 51]);
  assert.deepEqual(preview(battle, tricksterId).factors.map(factor => factor.id), ['barrier']);
  assert.equal(makeCombatMenuPractice().openingAim, null);
  assert.deepEqual(preview(setup(), tricksterId).factors, []);
});

test('direct Guard estimate matches the normal attack with Guard removed and only runs on request', () => {
  const battle = setup();
  const old = structuredClone(battle);
  const random = Math.random;
  Math.random = () => { throw Error('Direct forecasts must not roll dice'); };
  try {
    const guarded = preview(battle);
    const plain = getActionPreview(battle, actorId, 'wind-blade', bruiserId);
    const unguarded = getActionPreview(updateUnit(battle, bruiserId, {guarding:false}), actorId, 'wind-blade', bruiserId);
    assert.deepEqual(range(guarded), [28, 35]);
    assert.deepEqual(range(plain), range(guarded));
    assert.equal(plain.factors, undefined);
    assert.deepEqual(guarded.factors, [
      {id:'guard', label:'Guard', metric:'damage', direction:'lower', without:range(unguarded)}
    ]);
    assert.deepEqual(range(unguarded), [56, 71]);
    assert.equal(guarded.hitChance, unguarded.hitChance);
    assert.deepEqual(preview(battle, tricksterId).factors, []);
    assert.deepEqual(battle, old);
  } finally {
    Math.random = random;
  }
});

test('direct damage factors isolate personal barriers and suppress effects masked by full absorption', () => {
  const battle = setup();
  const withBarrier = integrity => updateUnit(battle, bruiserId, { conditions: {barrier:{integrity, remaining:2}} });
  const partial = preview(withBarrier(10));
  assert.deepEqual(range(partial), [18, 25]);
  assert.deepEqual(partial.factors.map(factor => [factor.id, factor.without]), [
    ['guard', [46,61]], ['barrier', [28,35]]
  ]);
  const full = preview(withBarrier(100));
  assert.deepEqual(range(full), [0, 0]);
  assert.deepEqual(full.factors.map(factor => factor.id), ['barrier']);
  const chakra = preview(updateUnit(battle, bruiserId, {conditions:{'chakra-guard':{integrity:100, remaining:2}}}));
  assert.deepEqual(chakra.factors.map(factor => factor.id), ['chakra-guard']);
});

test('a shield bypass and a stronger shared ward do not credit the target’s personal Barrier', () => {
  const shielded = updateUnit(setup(), bruiserId, {guarding:false, conditions:{barrier:{remaining:2, integrity:20}}});
  const actor = shielded.combatants.find(unit => unit.id === actorId);
  const bypass = updateUnit(shielded, actorId, { actions:actor.actions.map(action =>
    action.id === 'wind-blade' ? {...action, bypassBarrier:true} : action) });
  assert.deepEqual(range(preview(bypass)), [56,71]);
  assert.deepEqual(preview(bypass).factors, []);
  const ward = updateUnit(shielded, tricksterId, {
    summonId:'SUM-015', sanctuaryWard:{side:'enemy',band:'Front',integrity:100,until:2}
  });
  const before = structuredClone(ward);
  assert.deepEqual(range(preview(ward)), [0,0]);
  assert.deepEqual(preview(ward).factors, []);
  assert.deepEqual(ward, before);
});

test('direct factors only describe the visible, selected recipient of a legal attack', () => {
  const battle = setup();
  assert.equal(preview(battle, bruiserId, 'straight-punch'), null);
  assert.equal(preview(battle, actorId, 'chakra-padding').factors, undefined);
  const hidden = updateUnit(battle, bruiserId, {hidden:true, sensoryIntel:{}});
  assert.equal(preview(hidden), null);
  const detected = preview(updateUnit(hidden, bruiserId, {detectedBy:['ally']}));
  assert.ok(detected);
  assert.equal(detected.factors, undefined);
  const shielded = updateUnit(battle, bruiserId, {
    conditions: {protect:{remaining:2, source:'loyal-rush', protectorId:tricksterId}}
  });
  const redirected = preview(shielded);
  assert.equal(redirected.target.id, tricksterId);
  assert.equal(redirected.factors, undefined);
});


test('hidden conditions affect the estimate but only detected conditions are named in direct and area forecasts', () => {
  const battle = setup();
  const readings = (state) => [
    preview(state),
    getChartedActionPreview(state, actorId, 'gale-front', {row:5, col:1}, {forecast:true}).targets.find(row => row.id === bruiserId)
  ];
  for (const detected of [false, true]) {
    const barrier = updateUnit(battle, bruiserId, {
      conditions: {barrier: {remaining:2, integrity:100, hidden:true, detected}}
    });
    for (const packet of readings(barrier)) {
      assert.deepEqual(range(packet), [0,0]);
      assert.equal(packet.factors.some(factor => factor.id === 'barrier'), detected);
    }
    const elemental = updateUnit(battle, bruiserId, {
      elementBarrier: {element:'Fire', hidden:true, detected}
    });
    for (const packet of readings(elemental)) {
      assert.equal(packet.factors.some(factor => factor.id === 'element-barrier'), detected);
    }
  }
});
