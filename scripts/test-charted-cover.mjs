import test from 'node:test';
import assert from 'node:assert/strict';
import { chartedAttackCover, chartedCoverObject, chartedCoverPoint, chartedMovePlan, chartedSightBlocker,
  chartedTargetPlan, chartedTile, damageChartedCover, restoreChartedCover } from '../src/chartedBattlefield.js';
import { chartedAreaPlan } from '../src/chartedCombat.js';
import {loadCombatCheckpoint, saveCombatCheckpoint} from '../src/combatCheckpoint.js';
import {getDraftTechniqueReach} from '../src/draftTechniqueReach.js';

const at = (row,col) => ({row,col});
const actor = {id:'player', side:'ally', hp:150, conditionTurn:0};
const enemy = {id:'opponent', side:'enemy', hp:100, detectedBy:['ally']};
const shot = {targetType:'enemy', basePower:30, chartedRange:6, formula:'weapon',tags:['Ranged']};
function fixture(tiles={}) {
  return {combatants:[actor,enemy], chartedBattlefield:{
    version:1, id:'hoshino-crossing', rows:7, cols:4, chartedNorthRow:0, positions:{player:at(6,1),opponent:at(1,1)},
    tiles, spentMoves:{}, surveyed:{ally:Array.from({length:7},(_,i)=>i+',1'),enemy:[]}
  }};
}

test('the first physical blocker absorbs the shot until destroyed, then the next object intercepts', () => {
  const battle=fixture({'5,1':'cover', '4,1':'tree', '3,1':'wall'});
  const before=structuredClone(battle);
  const rock=chartedAttackCover(battle,actor,shot,enemy.id);
  assert.deepEqual(rock, {id:'cover:5,1',point:at(5,1),kind:'rock',name:'Rock',maxHp:80,hp:80});
  assert.deepEqual(chartedTargetPlan(battle,actor,shot,enemy).cover, rock);
  assert.deepEqual(chartedAttackCover(battle,actor,shot,'cover:3,1'), rock);
  assert.deepEqual(chartedSightBlocker(battle,at(6,1),at(1,1)),at(4,1));
  assert.equal(chartedMovePlan(battle,actor.id,rock.point).legal,false);
  const chipped=damageChartedCover(battle,rock.point,25);
  assert.equal(chartedCoverObject(chipped,rock.point).hp,55);
  const clear=damageChartedCover(chipped,rock.point,150);
  assert.equal(chartedTile(clear,rock.point),'open');
  assert.equal(chartedMovePlan(clear,actor.id,rock.point).legal,true);
  assert.equal(chartedAttackCover(clear,actor,shot,enemy.id).kind,'tree');
  assert.equal(chartedCoverObject(clear,at(4,1)).hp,60);
  assert.equal(clear.combatants[1].hp,battle.combatants[1].hp);
  assert.deepEqual(battle,before);
});

test('piercing and intangible attacks bypass physical interception while visual illusions require a clear view', () => {
  const battle=fixture({'5,1':'tree'});
  for(const action of [{...shot,tags:['Piercing']},{...shot,id:'piercing-chakra-slash'},
    {...shot,category:'Genjutsu',tags:['Sound']},{...shot,tags:['Intangible']}]) {
    const plan=chartedTargetPlan(battle,actor,action,enemy);
    assert.equal(plan.legal,true);
    assert.equal(plan.cover,undefined);
    assert.equal(chartedAttackCover(battle,actor,action,enemy.id),null);
  }
  const visual={...shot,category:'Genjutsu',tags:['Visual']};
  assert.equal(chartedTargetPlan(battle,actor,visual,enemy).legal,false);
  assert.deepEqual(chartedTargetPlan(battle,actor,visual,enemy).blocker,at(5,1));
  const rocky=fixture({'5,1':'rock'});
  assert.equal(chartedTargetPlan(rocky,actor,visual,enemy).legal,true);
  assert.equal(chartedAttackCover(battle,actor,visual,'cover:5,1'),null);
  const area={...shot,area:true,chartedArea:true,chartedRadius:1};
  assert.equal(chartedAttackCover(battle,actor,area,enemy.id),null);
  assert.deepEqual(chartedAreaPlan(battle,actor,area,at(2,1)).blocker,at(5,1));
  assert.equal(chartedAttackCover(battle,actor,{...shot,chartedRange:1},enemy.id),null);
});

test('known cover results never expose unscouted objects or unconfirmed units', () => {
  const b=fixture({'4,1':'rock','2,1':'tree'});
  const known=['5,1','6,1','2,1','1,1'];
  const battle={...b, chartedMovePreview:{sight:new Set(known), contacts:new Set([enemy.id])},
    chartedBattlefield:{...b.chartedBattlefield,surveyed:{ally:known,enemy:[]}}};
  assert.equal(chartedAttackCover(battle,actor,shot,'cover:4,1'),null);
  assert.equal(chartedAttackCover(battle,actor,shot,enemy.id).kind,'tree');
  assert.equal(chartedAttackCover(battle,actor,shot,enemy.id,{knownOnly:false}).kind,'rock');
  const publicRead=getDraftTechniqueReach(battle,actor,shot,()=>true);
  assert.ok(!publicRead.tiles.has('4,1'));
  const hidden={...battle,chartedMovePreview:{...battle.chartedMovePreview,contacts:new Set()}};
  assert.equal(chartedAttackCover(hidden,actor,shot,enemy.id),null);
  assert.equal(chartedCoverPoint('chart:4,1'),null);
});

test('checkpoints restore chipped cover and repair old occupied rocks without moving fighters', () => {
  const old=fixture({'6,1':'rock','5,1':'tree','3,1':'cover'});
  const repaired=restoreChartedCover(old);
  assert.deepEqual(repaired.chartedBattlefield.positions,old.chartedBattlefield.positions);
  assert.equal(chartedTile(repaired,at(6,1)),'open');
  assert.equal(chartedCoverObject(repaired,at(3,1)).hp,80);
  assert.equal(restoreChartedCover(repaired),repaired);
  const previous=globalThis.localStorage;
  const data=new Map();
  globalThis.localStorage={getItem:key=>data.get(key) || null,setItem:(key,value)=>data.set(key,value)};
  try {
    const run={seed:'cover-save',day:2};
    assert.equal(saveCombatCheckpoint(run,{battle:old},'case'),true);
    assert.deepEqual(loadCombatCheckpoint(run,'case').battle,repaired);
    const chipped=damageChartedCover(repaired,at(5,1),17);
    assert.equal(saveCombatCheckpoint(run,{battle:chipped},'case'),true);
    assert.equal(chartedCoverObject(loadCombatCheckpoint(run,'case').battle,at(5,1)).hp,43);
  } finally {
    if(previous===undefined) delete globalThis.localStorage;
    else globalThis.localStorage=previous;
  }
});
