import assert from 'node:assert/strict';
import test from 'node:test';
import { getActionPreview, getAvailableActions, getCurrentActor } from '../src/combat.js';
import { chartedAreaPlan } from '../src/chartedCombat.js';
import { chartedTileKey } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getDraftTechniqueReach } from '../src/draftTechniqueReach.js';

function select(battle, id) {
  const actor = getCurrentActor(battle);
  const action = getAvailableActions(actor, battle).find(row => row.id === id);
  return getDraftTechniqueReach(battle, actor, action, unit => !!getActionPreview(battle, actor.id, id, unit.id));
}

test('projected melee and ranged reach follow the selected tile and stop when the draft is undone', () => {
  const { battle } = makeCombatMenuPractice();
  const before = structuredClone(battle);
  const draft = createChartedMoveDraft(battle, {row:6, col:1});
  const view = previewChartedMoveDraft(battle, draft);
  const random = Math.random;
  Math.random = () => { throw Error('Target previews must not roll dice'); };
  try {
    const melee = select(view, 'straight-punch');
    assert.equal(melee.kind, 'direct');
    assert.deepEqual(melee.origin, draft.to);
    assert.equal(melee.range, 1);
    assert.deepEqual([...melee.targetIds], ['practice-trickster']);
    assert.ok(melee.tiles.has('5,1'));
    assert.ok(melee.tiles.has('6,0')); // the adjacent tree can itself take this punch
    assert.ok(!melee.tiles.has('6,1')); // Ren
    const otherDraft = createChartedMoveDraft(battle, {row:7, col:1});
    const further = previewChartedMoveDraft(battle, otherDraft);
    assert.equal(select(further, 'straight-punch').targetIds.size, 0);
    assert.ok(select(further, 'wind-blade').targetIds.has('practice-trickster'));
    const confirmed = previewChartedMoveDraft(battle, {...draft, confirmed:true});
    assert.deepEqual(select(confirmed, 'straight-punch'), melee);
    assert.equal(select(previewChartedMoveDraft(battle, null), 'straight-punch'), null);
    assert.deepEqual(battle, before);
  } finally { Math.random = random; }
});

function testMap() {
  const actor = {id:'ren', side:'ally', hp:20};
  const ally = {id:'medic', side:'ally', hp:5};
  const enemy = {id:'foe', side:'enemy', hp:10};
  const hidden = {id:'scout', side:'enemy', hp:10, hidden:true};
  const known = [];
  for (let row=0; row<5; row++) for (let col=0; col<5; col++) known.push(chartedTileKey({row,col}));
  const battle = {
    combatants:[actor, ally, enemy, hidden],
    chartedMovePreview:{sight:new Set(known), contacts:new Set(['foe'])},
    chartedBattlefield:{
      version:1, rows:5, cols:5, chartedNorthRow:1, surveyed:{ally:known},
      tiles:{'2,2':'tree', '3,3':'wall'},
      positions:{ren:{row:3,col:2},medic:{row:1,col:0},foe:{row:3,col:4},scout:{row:3,col:1}}
    }
  };
  return {battle, actor};
}

test('direct and area overlays respect barriers, diagonal corners, and survey limits', () => {
  const {battle, actor} = testMap();
  const direct = {targetType:'enemy', chartedRange:4};
  const area = {...direct, chartedArea:true, chartedRadius:1};
  const shot = getDraftTechniqueReach(battle, actor, direct, () => true);
  assert.ok(!shot.tiles.has('3,4')); // behind a wall
  assert.ok(!shot.tiles.has('2,3')); // diagonal between tree and wall
  assert.ok(!shot.tiles.has('0,2')); // beyond the camera's survey limit
  assert.ok(!shot.targetIds.has('foe'));
  assert.ok(shot.tiles.has('3,1'));
  assert.ok(!shot.targetIds.has('scout'));
  const spectral = getDraftTechniqueReach(battle, actor, {...direct,chartedIgnoreSight:true}, () => true);
  assert.ok(spectral.tiles.has('3,4'));
  assert.deepEqual([...spectral.targetIds], ['foe']);
  const centers = getDraftTechniqueReach(battle, actor, area, () => {throw Error('Area centers need no unit scan');});
  assert.equal(centers.kind, 'area');
  for (let row=1; row<5; row++) for (let col=0; col<5; col++) {
    const point = {row,col};
    assert.equal(centers.tiles.has(chartedTileKey(point)), chartedAreaPlan(battle, actor, area, point).legal);
  }
  assert.equal(centers.targetIds.size, 0);
});

test('unknown intermediate terrain and hidden units cannot disclose a new line of sight or recipient', () => {
  const {battle, actor} = testMap();
  const known = battle.chartedBattlefield.surveyed.ally.filter(key => key !== '3,3');
  battle.chartedBattlefield.surveyed.ally = known;
  battle.chartedMovePreview.sight = new Set(known);
  const action = {targetType:'enemy', chartedRange:4};
  const inspect = selected => getDraftTechniqueReach(battle, actor, selected, target => {
    assert.notEqual(target.id, 'scout');
    return true;
  });
  const direct = inspect(action);
  const area = inspect({...action,chartedArea:true,chartedRadius:1});
  assert.ok(!direct.tiles.has('3,3') && !direct.tiles.has('3,4'));
  assert.ok(!area.tiles.has('3,3') && !area.tiles.has('3,4'));
  delete battle.chartedBattlefield.tiles['3,3'];
  battle.chartedBattlefield.positions.scout = {row:3,col:4};
  assert.deepEqual(inspect(action), direct);
  assert.deepEqual(inspect({...action,chartedArea:true,chartedRadius:1}), area);
});

test('self, ally, and mixed-target techniques mark only eligible recipients and disabled actions have no overlay', () => {
  const {battle, actor} = testMap();
  const use = (action, acceptsTarget) => getDraftTechniqueReach(battle, actor, action, acceptsTarget);
  const self = use({targetType:'self'}, () => true);
  assert.equal(self.kind, 'self');
  assert.equal(self.range, null);
  assert.deepEqual([...self.targetIds], ['ren']);
  assert.deepEqual([...self.tiles], ['3,2']);
  const heal = use({targetType:'ally'}, unit => unit.hp < 10);
  assert.deepEqual([...heal.targetIds], ['medic']);
  assert.deepEqual([...heal.tiles], ['1,0']);
  assert.deepEqual([...use({targetType:'any'}, unit => unit.hp === 10).targetIds], ['foe']);
  assert.equal(use({targetType:'enemy', disabled:true}, () => true), null);
});
