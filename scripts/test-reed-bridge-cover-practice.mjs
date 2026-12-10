import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  chartedBlocksAt, chartedCoverObject, chartedDistance, chartedMovePlan, chartedPosition,
  chartedTile, chartedTileLabel, REED_BRIDGE_MANTLET_TILES
} from '../src/chartedBattlefield.js';
import { getCurrentActor, playerAct, playerMoveOnChart, restartCombat } from '../src/combat.js';
import { rngFromSeed } from '../src/generator.js';
import { makeReedBridgeCoverPractice, makeReedIsletPractice, reedBridgeCoverSetup } from './reed-practice-test-utils.mjs';

const point = name => ({ row: Number(name.slice(1)) - 1, col: name.charCodeAt(0) - 65 });
const at = (b, actor) => chartedTileLabel(chartedPosition(b, actor.id));

test('the bridge practice A/B shares opening state and only adds two off-deck mantlets', () => {
  const vanilla = restartCombat(makeReedIsletPractice());
  assert.equal(vanilla.chartedBattlefield.reedBridgeMantlets, undefined);
  for (const setup of ['approach','contact']) {
    const { battle: exposed } = makeReedBridgeCoverPractice({ setup, cover: 'stock' });
    const { battle: screened } = makeReedBridgeCoverPractice({ setup });
    assert.deepEqual(exposed.combatants, screened.combatants);
    assert.deepEqual(exposed.gauge, screened.gauge);
    assert.deepEqual(exposed.chartedBattlefield.positions, screened.chartedBattlefield.positions);
    assert.equal(exposed.chartedBattlefield.shallowsControlPrototype, true);
    assert.equal(screened.chartedBattlefield.shallowsControlPrototype, true);
    const changed = Object.keys(screened.chartedBattlefield.tiles)
      .filter(k => screened.chartedBattlefield.tiles[k] !== exposed.chartedBattlefield.tiles[k]);
    assert.deepEqual(changed.sort(), REED_BRIDGE_MANTLET_TILES.map(p => `${p.row},${p.col}`).sort());
    for (const tile of ['B5','D6']) {
      const p = point(tile);
      assert.equal(chartedTile(exposed,p),'deep-water');
      assert.equal(chartedCoverObject(screened,p).hp,50);
      assert.ok(chartedBlocksAt(exposed,p) && chartedBlocksAt(screened,p));
    }
    for (const tile of ['C4','C5','C6','C7','H5','H6','H7','H4']) {
      const p = point(tile);
      assert.equal(chartedTile(exposed,p),chartedTile(screened,p));
      assert.equal(chartedBlocksAt(screened,p),false);
    }
  }
});

test('from the staged approach both first moves are real and only immediate separation differs', () => {
  assert.equal(reedBridgeCoverSetup('invalid'),'approach');
  const { battle, pilot } = makeReedBridgeCoverPractice();
  assert.equal(getCurrentActor(battle).id,pilot.id);
  assert.equal(at(battle,pilot),'F8');
  const closest = (state) => Math.min(...state.combatants.filter(a=>a.side==='ally'&&a.id!==pilot.id)
    .map(a=>chartedDistance(chartedPosition(state,pilot.id),chartedPosition(state,a.id))));
  const bridge = chartedMovePlan(battle,pilot.id,point('C8'));
  const water = chartedMovePlan(battle,pilot.id,point('H7'));
  assert.deepEqual(bridge.path.map(chartedTileLabel),['E8','D8','C8']);
  assert.deepEqual(water.path.map(chartedTileLabel),['G8','H8','H7']);
  assert.equal(bridge.shallowsCheck,undefined);
  assert.equal(water.shallowsCheck.delay,10);
  assert.equal(chartedMovePlan(battle,pilot.id,point('G7')).legal,false);
  const onBridge = playerMoveOnChart(battle,point('C8'));
  const seeded = {...battle,chartedBattlefield:{...battle.chartedBattlefield,shallowsControlSeed:'reed-shallows-3'}};
  const onFlank = playerMoveOnChart(seeded,point('H7'));
  assert.equal(onFlank.shallowsCheck.passed,true);
  assert.equal(closest(onBridge.state),1);
  assert.equal(closest(onFlank.state),4);
});

test('a matched grouped advance absorbs early enemy shots, then loses the side cover', () => {
  function advance(cover) {
    let { battle } = makeReedBridgeCoverPractice({ cover });
    const initial = { F8: 'C8', E8: 'C7', D8: 'C6', E9: 'D8' };
    const squad = battle.combatants.filter(actor => actor.side === 'ally');
    const destinations = Object.fromEntries(squad.map(actor => [actor.id, initial[at(battle, actor)]]));
    const front = squad.find(actor => destinations[actor.id] === 'C6');
    const random = Math.random;
    try {
      Math.random = rngFromSeed('reed-cover-checkpoint-1');
      for (let i = 0; i < 7; i++) {
        const actor = getCurrentActor(battle);
        assert.equal(actor.side,'ally');
        const target = destinations[actor.id];
        if (target) {
          const moved = playerMoveOnChart(battle,point(target));
          assert.equal(moved.ok,true);
          assert.equal(moved.shallowsCheck,undefined);
          battle = moved.state;
          delete destinations[actor.id];
        }
        battle = playerAct(battle,'guard',actor.id);
      }
    } finally {
      Math.random = random;
    }
    return { battle, front: battle.combatants.find(actor => actor.id === front.id),
      formation: squad.map(actor => at(battle,actor)).sort() };
  }
  const stock = advance('stock');
  const screened = advance('mantlets');
  assert.deepEqual(stock.formation,['C6','C7','C8','D8']);
  assert.deepEqual(screened.formation,stock.formation);
  assert.ok(screened.front.hp > stock.front.hp);
  assert.ok(screened.battle.log.some(line => line.includes('Timber mantlet at D6') && line.includes('Cover destroyed.')));
  assert.equal(chartedTile(screened.battle,point('D6')),'deep-water');
  assert.ok(chartedBlocksAt(screened.battle,point('D6')));
});
