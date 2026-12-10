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

test('factor chips explain actual Guard damage and a controlled Agility comparison', () => {
  const {battle} = makeCombatMenuPractice({area:true});
  const [trickster, bruiser] = preview(battle).targets;
  assert.deepEqual(trickster.factors,[]);
  assert.deepEqual(bruiser.factors,[
    {id:'guard',label:'Guard',metric:'damage',direction:'lower',without:[63,81]},
    {id:'agility',label:'Agility',metric:'hit',delta:3,reference:'B6'}
  ]);
  const adjust = fn => ({...battle, combatants:battle.combatants.map(unit=>unit.id===bruiser.id?fn(unit):unit)});
  const unguarded = preview(adjust(unit=>({...unit,guarding:false}))).targets[1];
  assert.deepEqual([unguarded.minDamage,unguarded.maxDamage],bruiser.factors[0].without);
  assert.equal(unguarded.hitChance,bruiser.hitChance);
  assert.ok(!unguarded.factors.some(factor=>factor.id==='guard'));

  const protectedBattle=adjust(unit=>({...unit,conditions:{...unit.conditions,barrier:{integrity:999,remaining:2}}}));
  const protectedRead = preview(protectedBattle).targets[1];
  assert.deepEqual([protectedRead.minDamage,protectedRead.maxDamage],[0,0]);
  assert.ok(protectedRead.factors.some(factor=>factor.id==='barrier'&&factor.direction==='lower'));
  assert.ok(!protectedRead.factors.some(factor=>factor.id==='guard'));
});

test('one visible enemy has no comparative Agility chip', () => {
  const {battle} = makeCombatMenuPractice({area:true});
  const result=preview(battle,'gale-front',{row:6,col:1});
  assert.deepEqual(result.targets.map(row=>row.tile),['B6']);
  assert.ok(result.targets.every(row=>!row.factors.some(factor=>factor.metric==='hit')));
});
