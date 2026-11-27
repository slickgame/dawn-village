import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAvailableActions, getCurrentActor, getTimelineEntries, playerTargetChartedArea } from '../src/combat.js';
import { chartedVisible, chartedPosition } from '../src/chartedBattlefield.js';
import { combatPracticeCast, makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { mapFirstTimeline } from '../src/mapFirstTimeline.js';

const actor = (name) => ({ id: name.toLowerCase(), name });
const turn = (actor, casting = false) => ({ type: 'actor', actor, casting, label: casting ? 'Flame Arc' : null });

test('the active actor is separate and the next entry above it can be a cast', () => {
  const ren = actor('Ren'), asha = actor('Asha');
  const entries = [
    { type: 'cast', actor: asha, label: 'Flame Arc', existing: true },
    turn(ren), turn(asha, true),
    { type: 'cast', actor: ren, label: 'Vacuum Pull', proposed: true }, turn(ren)
  ];
  const result = mapFirstTimeline(entries, { actor: ren });
  assert.equal(result.now.kind, 'now');
  assert.equal(result.now.title, 'Ren');
  assert.deepEqual(result.upcoming.map(e => e.kind), ['pending', 'preparing', 'projected', 'turn']);
  assert.deepEqual(result.upcoming.map(e => e.position), ['Next','2','3','4']);
  assert.equal(result.upcoming[1].detail, 'Casting Flame Arc');
  assert.equal(entries.length, 5, 'presentation cannot mutate engine order');
});

test('resolving does not remove the next turn and hidden actions are anonymous', () => {
  const entries = [turn(actor('Asha'))];
  const result = mapFirstTimeline(entries, { resolving: true });
  assert.equal(result.now.title, 'Resolving turn');
  assert.equal(result.now.kind, 'resolving');
  assert.equal(result.upcoming[0].title, 'Asha');
  assert.equal(mapFirstTimeline(entries, { ended:true }).upcoming.length, 0);
});

test('practice starts fresh with a visible encounter, a real delayed cast and no campaign dependency', () => {
  const { run, battle } = makeCombatMenuPractice();
  const ren = getCurrentActor(battle);
  assert.equal(ren.name, 'Ren');
  assert.equal(run.missions, undefined);
  assert.deepEqual(chartedPosition(battle, ren.id), { row: 8, col: 1 });
  const cast = combatPracticeCast(battle);
  assert.equal(cast?.id, 'vacuum-pull');
  assert.ok(getAvailableActions(ren,battle).filter(a => a.tab === 'Ninjutsu').length > 6);
  const entries = getTimelineEntries(battle,cast.id,ren.id)
    .filter(e => e.actor.side === 'ally' || chartedVisible(battle,'ally',e.actor));
  const forecast = mapFirstTimeline(entries,{actor:ren});
  assert.notEqual(forecast.upcoming[0].title, 'Ren');
  assert.equal(forecast.upcoming.find(e => e.kind === 'projected')?.title, cast.label);
  const started = playerTargetChartedArea(battle, cast.id, {row:5,col:1});
  assert.ok(started.combatants.find(a => a.id === ren.id).casting);
  assert.ok(getTimelineEntries(started).some(e => e.type === 'cast' && e.existing && e.label === cast.label));
  assert.equal(makeCombatMenuPractice().battle.combatants.find(a => a.id === ren.id).casting, null);
});
