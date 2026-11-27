import assert from 'node:assert/strict';
import test from 'node:test';
import { chartedTilesInSight, chartedVisible } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { getCurrentActor, getTimelineEntries } from '../src/combat.js';
import { meterSpeed, orderGauge } from '../src/combatConditions.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getInterruptReposition } from '../src/interruptReposition.js';
import { createInterruptTurnOrderComparison } from '../src/interruptTurnOrder.js';
import { getTurnOrderCastReach } from '../src/turnOrderCastReach.js';

const ren = {id:'player-jonin', name:'Ren', side:'ally', alreadyBefore:true, addedTurns:1};
const bruiserId = 'practice-bruiser';
const tricksterId = 'practice-trickster';
const farRoute = {row:10,col:1};
const fixture = options => makeCombatMenuPractice({interrupt:true, blockedInterrupt:true, coverOrder:true, ...options}).battle;
const replace = (battle, id, update) => ({...battle, combatants:battle.combatants.map(actor =>
  actor.id === id ? update(actor) : actor)});
const position = (battle, id, point) => ({...battle, chartedBattlefield:{...battle.chartedBattlefield,
  positions:{...battle.chartedBattlefield.positions, [id]:point}}});
const beforeNextMover = battle => {
  const id = getCurrentActor(battle).id;
  const entries = getTimelineEntries(battle, null, null, 48);
  const next = entries.filter(entry => entry.type === 'actor' && entry.actor.id === id)[1];
  return entries.slice(0, entries.indexOf(next));
};
const read = battle => getTurnOrderCastReach(battle, getTimelineEntries(battle)
  .find(entry => entry.type === 'cast' && entry.actor.id === tricksterId));

test('the route compares only recovery and detects another projected slot for an already-early fighter', () => {
  const battle = fixture();
  const before = structuredClone(battle);
  const originalRail = getTimelineEntries(battle).map(entry => [entry.type, entry.actor.id]);
  const roll = Math.random;
  Math.random = () => assert.fail('Comparing turn slots must not roll or choose actions');
  try {
    const routes = getInterruptReposition(battle, read(battle), 'wind-blade').tiles;
    const short = routes.get('9,1');
    const long = routes.get('10,1');
    assert.equal(short.recoveryAdded, 10);
    assert.equal(long.recoveryAdded, 15);
    assert.deepEqual(short.turnOrder, {actorName:'Aya Oda', newlyBefore:[]});
    assert.deepEqual(long.turnOrder, {actorName:'Aya Oda', newlyBefore:[ren]});
    for (const tile of [short, long]) {
      const preview = previewChartedMoveDraft(battle, createChartedMoveDraft(battle, tile.to));
      const entries = beforeNextMover(preview);
      assert.equal(entries.filter(entry => entry.type === 'actor' && entry.actor.id === ren.id).length,
        tile === long ? 2 : 1);
    }
    assert.deepEqual(getTimelineEntries(battle).map(entry => [entry.type, entry.actor.id]), originalRail);
  } finally {
    Math.random = roll;
  }
  assert.deepEqual(battle, before);
});

test('a cast release can cross the mover in time without counting as a fighter turn', () => {
  const base = fixture();
  const baselineActorSlots = beforeNextMover(base).filter(entry => entry.type === 'actor').length;
  const battle = replace(base, tricksterId, actor => ({...actor, casting:{...actor.casting, remainingSteps:baselineActorSlots + 1}}));
  const forecast = previewChartedMoveDraft(battle, createChartedMoveDraft(battle, farRoute));
  const casterReleases = entry => entry.type === 'cast' && entry.actor.id === tricksterId;
  assert.equal(beforeNextMover(battle).some(casterReleases), false);
  assert.equal(beforeNextMover(forecast).some(casterReleases), true);
  assert.deepEqual(createInterruptTurnOrderComparison(battle)(15), {actorName:'Aya Oda', newlyBefore:[ren]});
});

test('only publicly identified fighters count, including named summons with independent slots', () => {
  const base = fixture();
  const mover = getCurrentActor(base);
  const mid = base.gauge.readyAt[mover.id] + 112.5 / meterSpeed(mover);
  const movedEnemy = position(base, bruiserId, {row:6,col:3});
  const publicBattle = orderGauge({...movedEnemy, gauge:{...base.gauge,
    readyAt:{...base.gauge.readyAt,[bruiserId]:mid}}});
  const bruise = {id:bruiserId, name:'Roadside Bruiser', side:'enemy', alreadyBefore:false, addedTurns:1};
  const compare = battle => createInterruptTurnOrderComparison(battle)(15).newlyBefore;
  assert.deepEqual(compare(publicBattle), [ren, bruise]);
  const detected = replace(publicBattle, bruiserId, actor => ({...actor, hidden:true, detectedBy:['ally']}));
  assert.equal(chartedVisible(detected, 'ally', detected.combatants.find(unit => unit.id === bruiserId)), true);
  assert.deepEqual(compare(detected), [ren]);
  const far = position(replace(publicBattle, bruiserId, actor => ({...actor, detectedBy:['ally']})), bruiserId, {row:0,col:0});
  assert.equal(chartedTilesInSight(far, 'ally').has('0,0'), false);
  assert.deepEqual(compare(far), [ren]);
  const summon = replace(publicBattle, bruiserId, actor => ({...actor, kind:'summon', name:'Summon ally of the patrol'}));
  assert.deepEqual(compare(summon), [ren, {...bruise,name:'Summon ally of the patrol'}]);
  assert.deepEqual(compare(replace(publicBattle, bruiserId, actor => ({...actor, noIndependentTurn:true}))), [ren]);
  assert.deepEqual(compare(replace(publicBattle, bruiserId, actor => ({...actor, hp:0}))), [ren]);
});

test('a tied slot follows the same ID ordering as normal initiative', () => {
  const base = fixture();
  const active = getCurrentActor(base);
  const stats = {...active.stats, Agility:100, Perception:0};
  const mover = {...active, stats, conditions:{}, casting:null};
  const before = {...mover, id:'a-ally',name:'Ahead at a tie'};
  const after = {...mover, id:'z-enemy', side:'enemy',kind:'enemy',name:'Behind at a tie'};
  const tie = 115 / meterSpeed(mover);
  const battle = orderGauge({...base, combatants:[mover, before, after], gauge:{clock:0,turns:{},
    readyAt:{[mover.id]:0,[before.id]:tie,[after.id]:tie}}, chartedBattlefield:{...base.chartedBattlefield,
    positions:{[mover.id]:{row:8,col:2},[before.id]:{row:9,col:2},[after.id]:{row:8,col:3}}}});
  assert.deepEqual(createInterruptTurnOrderComparison(battle)(15).newlyBefore,
    [{id:before.id,name:before.name,side:'ally',alreadyBefore:false,addedTurns:1}]);
});

test('a fast fighter is shown once with the exact number of additional slots', () => {
  const base = fixture();
  const active = getCurrentActor(base);
  const mover = {...active, stats:{...active.stats, Agility:10, Perception:1}, conditions:{}, casting:null};
  const fast = {...mover, id:'fast-fighter', side:'enemy',kind:'enemy',name:'Swift Ranger',
    stats:{...mover.stats, Agility:100, Perception:1}};
  const battle = orderGauge({...base, combatants:[mover, fast], gauge:{clock:0,turns:{},
    readyAt:{[mover.id]:0,[fast.id]:0.05}}, chartedBattlefield:{...base.chartedBattlefield,
    positions:{[mover.id]:{row:8,col:2},[fast.id]:{row:8,col:3}}}});
  assert.deepEqual(createInterruptTurnOrderComparison(battle)(15).newlyBefore,
    [{id:fast.id,name:fast.name,side:'enemy',alreadyBefore:true,addedTurns:2}]);
});

test('unsupported, incomplete, and terminal-hazard comparisons never imply an empty forecast', () => {
  const battle = fixture();
  const mover = getCurrentActor(battle);
  const slow = replace(battle, mover.id, actor => ({...actor, stats:{...actor.stats, Agility:0, Perception:0}}));
  assert.equal(getTimelineEntries(slow, null, null, 48).filter(entry => entry.type === 'actor' && entry.actor.id === mover.id).length, 1);
  assert.equal(createInterruptTurnOrderComparison(slow)(15), null);
  assert.equal(createInterruptTurnOrderComparison({...battle, gauge:null})(15), null);
  assert.equal(createInterruptTurnOrderComparison(battle)(-5), null);
  const hazards = fixture({hazardInterrupt:true});
  const options = getInterruptReposition(hazards, read(hazards), 'wind-blade');
  assert.equal(options.hazards.get('9,1').turnOrder, undefined);
  assert.deepEqual(options.tiles.get('10,1').turnOrder.newlyBefore, [ren]);
});
