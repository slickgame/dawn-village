import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOSHINO_BATTLEFIELD_ID, chartedBlocksAt, createChartedBattlefield, damageChartedCover } from '../src/chartedBattlefield.js';
import { restartCombat } from '../src/combat.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';
import { makeReedIsletPractice } from './reed-practice-test-utils.mjs';

const point = label => ({ row: Number(label.slice(1)) - 1, col: label.charCodeAt(0) - 65 });
function terrain(battle, label) {
  const read = fieldInspectionSubjects(battle, point(label)).find(subject => subject.kind === 'terrain');
  assert.ok(read, `Inspect has a terrain dossier for ${label}`);
  return read;
}
const fact = (read, label) => read.rows.find(entry => entry.label === label)?.value;

test('Reed rough current is impassable in both the movement engine and Inspect', () => {
  const battle = restartCombat(makeReedIsletPractice());
  const read = terrain(battle, 'D7');
  assert.equal(chartedBlocksAt(battle, point('D7')), true);
  assert.equal(read.title, 'Rough current');
  assert.equal(fact(read, 'Movement'), 'Impassable');
  assert.equal(fact(read, 'Line of sight'), 'Clear across this tile');
  assert.equal(fact(read, 'Entry damage'), undefined);
  assert.match(read.notes.join(' '), /Neither side can enter.*not cause a fall or status roll/);
});

test('Reed shallows remain walkable, with the Fire rule disclosed without renaming ordinary shallow water', () => {
  const battle = restartCombat(makeReedIsletPractice());
  const read = terrain(battle, 'H7');
  assert.equal(chartedBlocksAt(battle, point('H7')), false);
  assert.equal(read.title, 'Walkable shallows');
  assert.equal(fact(read, 'Movement'), 'Passable');
  assert.match(read.notes.join(' '), /Fire fizzles against targets here/);
  assert.doesNotMatch(terrain(battle, 'C7').notes.join(' '), /Fire fizzles/, 'The dry bridge does not grant protection');

  const ordinary = { ...battle, chartedBattlefield: createChartedBattlefield(battle.combatants, HOSHINO_BATTLEFIELD_ID,
    { tiles: { '9,1': 'water' } }) };
  const normal = terrain(ordinary, 'B10');
  assert.equal(normal.title, 'Shallow water');
  assert.equal(fact(normal, 'Movement'), 'Passable');
  assert.equal(normal.notes[0], 'Fighters can enter or cross shallow water. It provides an open line of sight.');
});

test('Inspect describes the rough current under G5 only and reads it once the rock is destroyed', () => {
  const battle = restartCombat(makeReedIsletPractice());
  const rock = terrain(battle, 'G5');
  assert.equal(rock.title, 'Rock');
  assert.match(rock.notes.join(' '), /returns to impassable rough current/);
  assert.match(terrain(battle, 'B8').notes.join(' '), /becomes open ground/);
  const broken = damageChartedCover(battle, point('G5'), 80);
  const read = terrain(broken, 'G5');
  assert.equal(read.title, 'Rough current');
  assert.equal(fact(read, 'Movement'), 'Impassable');
  assert.equal(chartedBlocksAt(broken, point('G5')), true);
});
