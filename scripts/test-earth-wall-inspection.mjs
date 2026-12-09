import assert from 'node:assert/strict';
import test from 'node:test';
import { createChartedBattlefield, HOSHINO_BATTLEFIELD_ID } from '../src/chartedBattlefield.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';

const row = 4;
const a = { row, col: 0 };
const b = { row, col: 1 };
const c = { row, col: 2 };
const d = { row, col: 3 };

function field(prototype = true, known = ['4,0', '4,1', '4,2', '4,3']) {
  const combatants = [];
  const grid = createChartedBattlefield(combatants, HOSHINO_BATTLEFIELD_ID, {
    tiles: { '4,0': 'open', '4,1': 'rock', '4,2': 'bridge', '4,3': 'water' }
  });
  return { combatants, chartedBattlefield: {
    ...grid, earthWallPrototype: prototype, surveyed: { ...grid.surveyed, ally: known }
  } };
}

const read = (battle, point) => fieldInspectionSubjects(battle, point).find(subject => subject.kind === 'terrain');
const fact = (dossier, label) => dossier.rows.find(detail => detail.label === label)?.value;

test('prototype Inspect gives each surveyed terrain material without changing its movement or cover read', () => {
  const battle = field();
  const before = structuredClone(battle);
  const expected = [['Soil', 'Passable'], ['Stone', 'Impassable'], ['Timber', 'Passable'], ['Water', 'Passable']];
  for (const [index, point] of [a, b, c, d].entries()) {
    const dossier = read(battle, point);
    const [material, movement] = expected[index];
    assert.equal(fact(dossier, 'Material'), material);
    assert.equal(fact(dossier, 'Movement'), movement);
    assert.equal(fact(dossier.seal.groups[0], 'Material'), material);
  }
  assert.equal(fact(read(battle, b), 'Integrity'), '80/80 HP');
  assert.deepEqual(battle, before);

  const unlabeledBarrier = { ...battle, chartedBattlefield: { ...battle.chartedBattlefield,
    tiles: { ...battle.chartedBattlefield.tiles, '4,0': 'wall' }
  } };
  assert.equal(fact(read(unlabeledBarrier, a), 'Material'), undefined, 'generic barriers do not imply a material');
});

test('prototype Inspect does not disclose unsurveyed or out-of-frontier materials', () => {
  const battle = field(true, ['4,1']);
  const hidden = read(battle, c);
  assert.equal(hidden.title, 'Unsurveyed tile');
  assert.deepEqual(hidden.rows, []);
  assert.deepEqual(hidden.seal.groups, []);
  assert.equal(fact(read(battle, b), 'Material'), 'Stone');
  const unseenBeyondFrontier = { ...battle, chartedBattlefield: { ...battle.chartedBattlefield, chartedNorthRow: 5 } };
  const beyond = read(unseenBeyondFrontier, b);
  assert.equal(beyond.title, 'Unsurveyed tile');
  assert.deepEqual(beyond.rows, []);
});

test('ordinary Inspect omits the Material row, including truthy non-boolean flags', () => {
  for (const flag of [false, null, 'true']) {
    const battle = field(flag);
    for (const point of [a, b, c, d]) {
      const dossier = read(battle, point);
      assert.equal(fact(dossier, 'Material'), undefined);
      assert.equal(fact(dossier.seal.groups[0], 'Material'), undefined);
    }
  }
});
