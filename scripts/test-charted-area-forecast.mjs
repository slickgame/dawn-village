import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getChartedActionPreview } from '../src/combat.js';

const actorId = 'player-jonin';
const B6 = {row:5,col:1};
const preview = (battle, action = 'gale-front', point = B6) =>
  getChartedActionPreview(battle, actorId, action, point, {forecast:true});

test('area forecasts show independent hit and on-hit damage estimates without RNG or mutation', () => {
  const {battle} = makeCombatMenuPractice({area:true});
  const before = structuredClone(battle);
  const random = Math.random;
  Math.random = () => { throw Error('A forecast must not roll combat RNG'); };
  try {
    const result = preview(battle);
    assert.equal(result.legal,true);
    assert.deepEqual(result.targets.map(t=>t.tile),['B6','B5']);
    assert.notEqual(result.targets[0].hitChance,result.targets[1].hitChance);
    assert.ok(result.targets[0].maxDamage>result.targets[1].maxDamage);
    assert.deepEqual(battle,before);
  } finally { Math.random=random; }
});

test('concealed and detected-only enemies are not disclosed by the folio', () => {
  const {battle} = makeCombatMenuPractice({area:true});
  const hidden = {...battle, combatants:battle.combatants.map(unit=>unit.id==='practice-bruiser'?{...unit,hidden:true}:unit)};
  assert.deepEqual(preview(hidden).targets.map(t=>t.tile),['B6']);
  const standard = makeCombatMenuPractice().battle;
  standard.chartedBattlefield.surveyed.ally.push("4,2");
  const result = preview(standard,'gale-front',{row:4,col:1});
  assert.equal(result.legal,true);
  assert.ok(result.tiles.some(t=>t.row===4&&t.col===2));
  assert.deepEqual(result.targets.map(t=>t.tile),['B6']);
});

test('aiming at another tile updates the rows and illegal areas expose no forecasts', () => {
  const {battle} = makeCombatMenuPractice({area:true});
  assert.deepEqual(preview(battle,'vacuum-pull',{row:6,col:1}).targets.map(t=>t.tile),['B6']);
  const illegal=preview(battle,'gale-front',{row:5,col:2});
  assert.equal(illegal.legal,false);
  assert.deepEqual(illegal.targets,[]);
  assert.equal(getChartedActionPreview(battle,actorId,'gale-front',B6).targets,undefined);
});
