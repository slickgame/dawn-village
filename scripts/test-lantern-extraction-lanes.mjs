import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  chartedBlocksAt, chartedCoverObject, chartedPosition, chartedTileLabel,
} from '../src/chartedBattlefield.js';
import { interactChartedObject } from '../src/chartedObjects.js';
import { advanceEnemies, getActionPreview, getCurrentActor, playerAct, playerMoveOnChart } from '../src/combat.js';
import { extractionLane, makeExtractionLanePractice } from '../src/extractionLanePractice.js';
import { rngFromSeed } from '../src/generator.js';
import { getLanternEscort, lanternEscortWinner, LANTERN_EXIT_ID, LANTERN_EXTRACTED } from '../src/lanternEscort.js';
import { makeLanternRunPractice } from '../src/lanternRunPractice.js';

const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
const foes = battle => battle.combatants.filter(unit => unit.side === 'enemy').map(({ id, hp }) => [id, hp]);

test('the extraction fork is isolated from the standard Lantern Run opening', () => {
  const stock = makeLanternRunPractice().battle;
  const { battle } = makeExtractionLanePractice();
  const escorted = getLanternEscort(battle);
  assert.equal(getLanternEscort(stock).status, 'waiting');
  assert.equal(chartedCoverObject(stock, extractionLane.breach), null);
  assert.equal(stock.chartedBattlefield.rows, 16);
  assert.equal(battle.chartedBattlefield.rows, 16);
  assert.equal(escorted.status, 'carried');
  assert.equal(escorted.carrierId, 'player-jonin');
  assert.deepEqual(escorted.courierAt, extractionLane.carrier);
  assert.deepEqual(escorted.exitAt, getLanternEscort(stock).exitAt);
  assert.equal(chartedCoverObject(battle, extractionLane.breach).hp, extractionLane.breachHp);
  assert.equal(chartedBlocksAt(battle, point('A12')), false);
  assert.equal(chartedBlocksAt(battle, point('B12')), true);
  assert.equal(chartedBlocksAt(battle, point('D11')), true);
  assert.deepEqual(foes(battle), foes(stock));
  assert.equal(lanternEscortWinner(battle, battle.combatants.filter(unit => unit.side === 'ally')), null,
    'Defeating the opposition cannot finish the practice');
});

function replay(lane) {
  const roll = Math.random;
  Math.random = rngFromSeed('roadblock-exit-example-1');
  try {
    let { battle } = makeExtractionLanePractice();
    const openingFoes = foes(battle);
    const carrier = getLanternEscort(battle).carrierId;
    const planned = lane === 'breach' ? ['C10', 'C13', 'B15'] : ['B9', 'A11', 'A14', 'B15'];
    const approaches = [];
    let supportAttacks = 0;
    for (let turn = 0; !battle.winner && turn < 32; turn += 1) {
      battle = advanceEnemies(battle);
      const actor = getCurrentActor(battle);
      assert.equal(actor?.side, 'ally');
      if (actor.id === carrier) {
        const destination = planned[approaches.length];
        const moved = playerMoveOnChart(battle, point(destination));
        assert.ok(moved.ok, moved.reason);
        battle = moved.state;
        assert.deepEqual(chartedPosition(battle, carrier), point(destination));
        assert.deepEqual(getLanternEscort(battle).courierAt, point(destination));
        approaches.push(moved.path.map(chartedTileLabel));
        if (destination === 'B15') {
          const exit = interactChartedObject(battle, carrier, extractionLane.exit, LANTERN_EXIT_ID);
          assert.ok(exit.ok, exit.reason);
          battle = exit.state;
          break;
        }
      } else if (lane === 'breach' && actor.name.startsWith('Akira')) {
        const cover = chartedCoverObject(battle, extractionLane.breach);
        if (cover) {
          const forecast = getActionPreview(battle, actor.id, 'projected-strike', cover.id);
          assert.equal(forecast?.cover?.id, cover.id);
          battle = playerAct(battle, 'projected-strike', cover.id);
          supportAttacks += 1;
          assert.equal(chartedCoverObject(battle, extractionLane.breach), null);
          continue;
        }
      }
      battle = playerAct(battle, 'guard', actor.id);
    }
    assert.equal(battle.winner, 'ally');
    assert.equal(battle.outcomeReason, LANTERN_EXTRACTED);
    assert.deepEqual(foes(battle), openingFoes, 'The entire opposition is still at its opening HP');
    assert.equal(battle.chartedBattlefield.fieldReceipts.filter(row => row.kind === 'courier-extraction').length, 1);
    const walked = approaches.flat();
    return { moves: approaches.length, steps: walked.length, walked, supportAttacks,
      breachOpen: !chartedBlocksAt(battle, extractionLane.breach) };
  } finally { Math.random = roll; }
}

test('a teammate can break the central cover and escort can extract in three moves', () => {
  const result = replay('breach');
  assert.deepEqual([result.moves, result.steps, result.supportAttacks, result.breachOpen], [3, 9, 1, true]);
  assert.ok(result.walked.includes('C12'));
});

test('the carrier can take the west detour in four moves without breaching or defeating anyone', () => {
  const result = replay('west');
  assert.deepEqual([result.moves, result.steps, result.supportAttacks], [4, 11, 0]);
  assert.ok(!result.walked.includes('C12'), 'The route never relies on stray fire opening the rock');
  assert.ok(result.walked.includes('A12'));
});
