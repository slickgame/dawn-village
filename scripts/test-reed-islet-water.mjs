import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activeMissionCombatSpec, getActionPreview, getCurrentActor, playerAct } from '../src/combat.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { lightningConductive } from '../src/canonicalLightning.js';
import { refreshChartedSurvey } from '../src/chartedBattlefield.js';
import { makeReedIsletPractice } from './reed-practice-test-utils.mjs';
import { fireIntensity, reedIsletShallows } from '../src/fireEnvironment.js';

const leader = 'player-jonin';
const lookout = battle => battle.combatants.find(unit => unit.name === 'Reed Lookout');
const point = (row, col) => ({ row, col });

function fixture(from, to) {
  const run = makeReedIsletPractice();
  const battle = createMissionCombat(run, activeMissionCombatSpec(run));
  assert.equal(getCurrentActor(battle).id, leader);
  return refreshChartedSurvey({
    ...battle,
    chartedBattlefield: { ...battle.chartedBattlefield, positions: {
      ...battle.chartedBattlefield.positions, [leader]:from, [lookout(battle).id]:to
    } }
  });
}

function ember(battle) {
  const random = Math.random;
  Math.random = () => 0; // Land the Ember Shot and its eligible Burn rider.
  try { return playerAct(battle, 'ember-shot', lookout(battle).id); }
  finally { Math.random = random; }
}

test('Reed standing water extinguishes Ember Shot in the forecast and in actual combat', () => {
  for (const [from, to] of [[point(2,7),point(3,7)],[point(7,7),point(6,7)]]) {
    const battle = fixture(from,to);
    const target = lookout(battle);
    const preview = getActionPreview(battle,leader,'ember-shot',target.id,{forecast:true});
    assert.equal(preview.minDamage,0);
    assert.equal(preview.maxDamage,0);
    assert.match(preview.supportLabel,/Standing water extinguishes Fire/);
    const after = ember(battle);
    assert.equal(lookout(after).hp,target.hp);
    assert.equal(lookout(after).conditions?.burn,undefined);
    assert.match(after.log.join(' '),/Standing water extinguishes Rin's Ember Shot/);
    assert.ok(after.combatants.find(unit=>unit.id===leader).chakra < battle.combatants.find(unit=>unit.id===leader).chakra);
  }
});

test('the Reed bridge and gravel are dry even across the former flooded band', () => {
  for (const [from,to] of [[point(5,2),point(4,2)],[point(3,7),point(4,7)]]) {
    const battle = fixture(from,to);
    const target = lookout(battle);
    const preview = getActionPreview(battle,leader,'ember-shot',target.id);
    assert.ok(preview.minDamage>0);
    assert.ok(lookout(ember(battle)).hp < target.hp);
  }
});

test('only the shallows carry the old conductivity without adding Wet or altering legacy maps', () => {
  const wet = fixture(point(2,7),point(3,7));
  const dry = fixture(point(3,7),point(4,7));
  assert.equal(lookout(wet).conditions?.wet,undefined);
  assert.equal(lightningConductive(wet,lookout(wet)),true);
  assert.equal(lightningConductive(dry,lookout(dry)),false);
  assert.equal(reedIsletShallows({...wet,chartedBattlefield:{...wet.chartedBattlefield,id:'hoshino-crossing'}},lookout(wet)),false);
  assert.equal(fireIntensity({environment:{waterBands:['Mid']}},'Mid'),0);
  assert.equal(lightningConductive({environment:{waterBands:['Mid']}},{formationBand:'Mid'}),true);
});
