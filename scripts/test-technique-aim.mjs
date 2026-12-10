import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getActionPreview, getAvailableActions, getCurrentActor } from '../src/combat.js';
import { chartedVisible } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { readTechniqueAim } from '../src/techniqueAim.js';

const practice = () => {
  const { battle } = makeCombatMenuPractice();
  const actor = getCurrentActor(battle);
  const cards = Object.fromEntries(getAvailableActions(actor, battle).map(action => [action.id, action]));
  const trickster = battle.combatants.find(target => target.id === 'practice-trickster');
  const bruiser = battle.combatants.find(target => target.id === 'practice-bruiser');
  return { battle, actor, cards, trickster, bruiser };
};

test('card reports direct distance and uses the same moved position as combat', () => {
  const { battle, actor, cards, trickster } = practice();
  const punch = cards['straight-punch'];
  const aimed = { target: trickster };
  assert.equal(readTechniqueAim(battle, actor, punch, aimed).label, 'Out of range');
  assert.equal(getActionPreview(battle, actor.id, punch.id, trickster.id), null);
  assert.equal(readTechniqueAim(battle, actor, cards['wind-blade'], aimed), null);
  const draft = createChartedMoveDraft(battle, {row:6,col:1});
  const moved = previewChartedMoveDraft(battle, draft);
  assert.equal(readTechniqueAim(moved, actor, punch, aimed), null);
  assert.ok(getActionPreview(moved, actor.id, punch.id, trickster.id));
});

test('a physical attack names the intervening barrier and forecasts damage to it', () => {
  const { battle, actor, cards, bruiser } = practice();
  assert.equal(chartedVisible(battle,'ally',bruiser), true);
  const wind = cards['wind-blade'];
  const aim = readTechniqueAim(battle,actor,wind,{target:bruiser});
  assert.equal(aim.kind, 'cover');
  assert.match(aim.detail, /Barrier at C6 intercepts/);
  const preview = getActionPreview(battle,actor.id,wind.id,bruiser.id);
  assert.equal(preview.cover.id, 'cover:5,2');
  assert.ok(preview.minDamage > 0);
});

test('a sight-dependent area names its surveyed blocker without disclosing unsurveyed terrain', () => {
  const { battle, actor, cards } = practice();
  const fromB8 = previewChartedMoveDraft(battle, createChartedMoveDraft(battle, {row:7,col:1}));
  const aim = readTechniqueAim(fromB8, actor, cards['gale-front'], {point:{row:4,col:2}});
  assert.equal(aim.label, 'Sight blocked');
  assert.equal(aim.blocker.id, 'cover:5,2');
  assert.match(aim.detail, /Barrier at C6/);
  const grid = fromB8.chartedBattlefield;
  const omitBlocker = tiles => [...tiles].filter(tile => tile !== '5,2');
  const unsurveyed = {
    ...fromB8,
    chartedMovePreview: { ...fromB8.chartedMovePreview, sight: omitBlocker(fromB8.chartedMovePreview.sight) },
    chartedBattlefield: { ...grid, surveyed: { ...grid.surveyed, ally: omitBlocker(grid.surveyed.ally) } }
  };
  const unknown = readTechniqueAim(unsurveyed, actor, cards['gale-front'], {point:{row:4,col:2}});
  assert.equal(unknown.label, 'Sight blocked');
  assert.equal(unknown.blocker, undefined);
  assert.doesNotMatch(unknown.detail, /C6/);
});

test('support actions and area aim are distinct from geometric failure', () => {
  const { battle, actor, cards, trickster } = practice();
  assert.equal(readTechniqueAim(battle,actor,cards['healing-palm'],{target:trickster}).label, 'Choose an ally');
  assert.equal(readTechniqueAim(battle,actor,cards.substitution,{target:trickster}).label, 'Self only');
  assert.equal(readTechniqueAim(battle,actor,cards['vacuum-pull'],{target:trickster}).label,'Aim at a tile');
  const aimedTile = {point:{row:5,col:1}};
  assert.equal(readTechniqueAim(battle,actor,cards['vacuum-pull'],aimedTile), null);
  assert.equal(readTechniqueAim(battle,actor,cards['wind-blade'],aimedTile).label,'Choose a unit');
  assert.equal(readTechniqueAim(battle,actor,cards['wind-blade'],{target:trickster},()=>false).label,'Invalid target');
});

test('unavailable techniques retain their normal reason and concealed units are not revealed', () => {
  const { battle, actor, cards, trickster } = practice();
  assert.equal(readTechniqueAim(battle,actor,cards['gust-step'],{target:trickster}),null);
  const hidden = {...trickster,hidden:true};
  const concealed = {...battle,combatants:battle.combatants.map(unit=>unit.id===hidden.id?hidden:unit)};
  assert.equal(chartedVisible(concealed,'ally',hidden),false);
  assert.equal(readTechniqueAim(concealed,actor,cards['wind-blade'],{target:hidden}),null);
});
