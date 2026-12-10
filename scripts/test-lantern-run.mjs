import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceEnemies, getCurrentActor, playerAct, playerMoveOnChart } from '../src/combat.js';
import { combatCheckpointIdentity, loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { orderGauge } from '../src/combatConditions.js';
import { chartedMovePlan, chartedPosition, LANTERN_RUN_BATTLEFIELD_ID, refreshChartedSurvey } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft, resolveChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { chartedFieldLoot, chartedObjectAt, chartedObjectInteraction, interactChartedObject } from '../src/chartedObjects.js';
import { generateSquad } from '../src/generator.js';
import { finalizeCreator, freshCreator } from '../src/joninCreation.js';
import { getLanternEscort, initializeLanternEscort, lanternEscortObjectives, LANTERN_COURIER_ID, LANTERN_EXIT_ID } from '../src/lanternEscort.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { lanternRoadPatrol, lanternRunContract } from '../src/missionGeneration.js';
import { buildRoutineEncounterSpec } from '../src/routineEncounter.js';

const D7 = { row:6,col:3 };
const D8 = { row:7,col:3 };
const D9 = { row:8,col:3 };
const C9 = { row:8,col:2 };
const C12 = { row:11,col:2 };
const C14 = { row:13,col:2 };
const B15 = { row:14,col:1 };
const leader = 'player-jonin';
const enemyCount = battle => battle.combatants.filter(actor => actor.side === 'enemy' && actor.hp > 0).length;

function fixture() {
  const seed = 'lantern-campaign-0';
  const jonin = finalizeCreator({ ...freshCreator(), name:'Rin', affinity:'Fire', primary:'Ninjutsu', secondary:'Taijutsu' });
  const base = { seed, day:1, jonin, squad:generateSquad(seed) };
  const mission = lanternRunContract(base, { preview:true });
  const active = mission.routineEncounters.plan[0];
  const spec = buildRoutineEncounterSpec(mission, active);
  const run = { ...base, missions:{activeMission:{ ...mission, routineEncounters:{
    ...mission.routineEncounters, active:{ ...active,status:'combat',spec }
  } }} };
  return { run, spec, battle: turn(createMissionCombat(run,spec),leader) };
}

function turn(battle, actorId, position) {
  const readyAt = Object.fromEntries(battle.combatants.map((unit,index) => [
    unit.id, battle.gauge.clock + (unit.id === actorId ? 0 : unit.side === 'ally' ? .05 + index*.01 : 7 + index)
  ]));
  return refreshChartedSurvey(orderGauge({ ...battle, gauge:{ ...battle.gauge, readyAt },
    ...(position ? { chartedBattlefield:{ ...battle.chartedBattlefield,
      positions:{ ...battle.chartedBattlefield.positions, [actorId]:position } } } : {}) }));
}

function secure(battle, actor = leader, point = D7) {
  const result = interactChartedObject(battle,actor,point,LANTERN_COURIER_ID);
  assert.equal(result.ok,true,result.reason);
  assert.equal(result.turnSpent,true);
  return result.state;
}

test('new Lantern Run alone enables D7 pickup and B15 extraction on the extended map', () => {
  const { run,battle } = fixture();
  assert.equal(battle.chartedBattlefield.id,LANTERN_RUN_BATTLEFIELD_ID);
  assert.deepEqual(chartedPosition(battle,leader),{row:9,col:2});
  assert.equal(battle.chartedBattlefield.rows,16);
  assert.deepEqual(getLanternEscort(battle),{ courierAt:D7,exitAt:B15,status:'waiting',carrierId:null,extractedBy:null });
  assert.deepEqual(lanternEscortObjectives(battle).map(x=>x.done),[false,false]);
  assert.equal(chartedObjectAt(battle,D7,'ally',new Set()),null);
  assert.equal(chartedObjectAt(battle,B15,'ally',new Set(['14,1'])).actionLabel,'Extract courier');
  const normal = lanternRoadPatrol(run);
  const normalSpec = buildRoutineEncounterSpec(normal,normal.routineEncounters.plan.find(x=>x.id.endsWith(':roadblock')));
  const hoshino = createMissionCombat(run,normalSpec);
  assert.equal(getLanternEscort(hoshino),null);
  assert.equal(initializeLanternEscort(hoshino,{courierAt:D7,exitAt:B15}),hoshino);
});

test('a secure move draft is inert and only an adjacent committed main action takes the courier', () => {
  const { run,battle } = fixture();
  assert.equal(interactChartedObject(battle,leader,D7,LANTERN_COURIER_ID).ok,false);
  const draft = createChartedMoveDraft(battle,D8);
  assert.equal(resolveChartedMoveDraft(battle,draft).ok,false);
  const preview = previewChartedMoveDraft(battle,{...draft,confirmed:true});
  assert.equal(chartedObjectInteraction(preview,leader,D7).ok,true);
  assert.equal(interactChartedObject(preview,leader,D7,LANTERN_COURIER_ID).state,preview);
  assert.equal(playerMoveOnChart(preview,{row:7,col:2}).ok,false);
  const saved = globalThis.localStorage;
  const rows = new Map();
  globalThis.localStorage = {getItem:key=>rows.get(key),setItem:(key,value)=>rows.set(key,value)};
  try {
    assert.equal(saveCombatCheckpoint(run,{battle:preview},'escort'),false);
  } finally { globalThis.localStorage = saved; }
  assert.deepEqual(getLanternEscort(battle).courierAt,D7);
  const moved = resolveChartedMoveDraft(battle,{...draft,confirmed:true});
  assert.equal(moved.ready,true);
  assert.equal(chartedMovePlan(turn(battle,leader,D8),leader,D7).legal,false);
  assert.equal(interactChartedObject(moved.state,leader,D7,'unrelated').ok,false);
  const carried = secure(moved.state);
  assert.equal(carried.gauge.turns[leader],1);
  assert.equal(getLanternEscort(carried).status,'carried');
  assert.deepEqual(getLanternEscort(carried).courierAt,D8);
  assert.equal(chartedObjectAt(carried,D7),null);
  assert.deepEqual(lanternEscortObjectives(carried).map(x=>x.done),[true,false]);
  assert.deepEqual(chartedFieldLoot(carried).receipts,[]);
  assert.equal(carried.winner,null);
});

test('the courier follows confirmed movement, reloads, and extraction settles once with enemies standing', () => {
  const { run,battle } = fixture();
  const carried = secure(turn(battle,leader,D8));
  const nearRoute = playerMoveOnChart(turn(carried,leader),C9);
  assert.equal(nearRoute.ok,true,nearRoute.reason);
  assert.deepEqual(getLanternEscort(nearRoute.state).courierAt,C9);
  const south = playerMoveOnChart(turn(playerAct(nearRoute.state,'guard'),leader),C12);
  assert.equal(south.ok,true,south.reason);
  const approach = playerMoveOnChart(turn(playerAct(south.state,'guard'),leader),C14);
  assert.equal(approach.ok,true,approach.reason);
  const next = turn(playerAct(approach.state,'guard'),leader);
  const other = next.combatants.find(actor=>actor.side==='ally'&&actor.id!==leader);
  const wrongActor = turn(next,other.id,B15);
  assert.match(chartedObjectInteraction(wrongActor,other.id,B15).reason,/carrier/);

  const saved = globalThis.localStorage;
  const rows = new Map();
  globalThis.localStorage = {getItem:key=>rows.get(key),setItem:(key,value)=>rows.set(key,value)};
  try {
    assert.ok(combatCheckpointIdentity(run)?.includes(':escort'));
    assert.equal(saveCombatCheckpoint(run,{battle:next},'escort'),true);
    const restored = loadCombatCheckpoint(run,'escort').battle;
    assert.deepEqual(restored.chartedBattlefield.lanternEscort,next.chartedBattlefield.lanternEscort);
    const draft = createChartedMoveDraft(restored,B15);
    assert.ok(draft);
    const preview = previewChartedMoveDraft(restored,draft);
    assert.deepEqual(getLanternEscort(preview).courierAt,B15);
    assert.deepEqual(getLanternEscort(restored).courierAt,C14);
    assert.equal(interactChartedObject(preview,leader,B15,LANTERN_EXIT_ID).ok,false);
    const committed = resolveChartedMoveDraft(restored,{...draft,confirmed:true});
    assert.ok(committed.ready);
    const result = interactChartedObject(committed.state,leader,B15,LANTERN_EXIT_ID);
    assert.equal(result.ok,true,result.reason);
    assert.equal(result.turnSpent,false);
    assert.equal(result.state.winner,'ally');
    assert.equal(result.state.outcomeReason,'courier-extracted');
    assert.ok(enemyCount(result.state) > 0);
    assert.deepEqual(result.state.gauge,committed.state.gauge);
    assert.deepEqual(lanternEscortObjectives(result.state).map(x=>x.done),[true,true]);
    assert.deepEqual(chartedFieldLoot(result.state).receipts.map(x=>[x.kind,x.actorId,x.tile]),[
      ['courier-extraction',leader,'14,1']
    ]);
    assert.equal(getCurrentActor(result.state),null);
    assert.equal(advanceEnemies(result.state).winner,'ally');
    assert.equal(interactChartedObject(result.state,leader,B15,LANTERN_EXIT_ID).ok,false);
    assert.equal(saveCombatCheckpoint(run,{battle:result.state},'escort'),false);
  } finally { globalThis.localStorage = saved; }
});

test('KO on a committed trap drops the courier once at the real landing and a squadmate can recover', () => {
  const { battle } = fixture();
  const carried = secure(turn(battle,leader,D8));
  const injured = turn({ ...carried,
    combatants:carried.combatants.map(a=>a.id===leader?{...a,hp:1}:a),
    chartedBattlefield:{ ...carried.chartedBattlefield,tiles:{ ...carried.chartedBattlefield.tiles,'8,3':'snare' } }
  },leader);
  const intoSnare = playerMoveOnChart(injured,D9);
  assert.equal(intoSnare.stopped,'snare');
  assert.equal(getLanternEscort(intoSnare.state).status,'dropped');
  assert.deepEqual(getLanternEscort(intoSnare.state).courierAt,D9);
  assert.equal(chartedObjectAt(intoSnare.state,D9).actionLabel,'Recover courier');
  assert.equal(advanceEnemies(intoSnare.state).log.filter(x=>x.includes('drops the courier')).length,1);
  const helper = intoSnare.state.combatants.find(a=>a.side==='ally'&&a.id!==leader);
  const recovered = secure(turn(intoSnare.state,helper.id,C9),helper.id,D9);
  assert.equal(getLanternEscort(recovered).carrierId,helper.id);
  assert.equal(chartedFieldLoot(recovered).receipts.length,0);
});

test('defeating the last guard never wins an escort, but losing all eligible shinobi does fail it', () => {
  const { battle } = fixture();
  const foes = battle.combatants.filter(a=>a.side==='enemy');
  const last = foes[0];
  const poised = turn({ ...battle,
    combatants:battle.combatants.map(a=>a.side!=='enemy'?a:{ ...a,hp:a.id===last.id?1:0,
      hidden:false, conditions:{}, guarding:false }),
    chartedBattlefield:{ ...battle.chartedBattlefield, positions:{...battle.chartedBattlefield.positions,[last.id]:C9} }
  },leader);
  const originalRandom = Math.random;
  let clear;
  Math.random = () => 0;
  try { clear = playerAct(poised,'straight-punch',last.id); }
  finally { Math.random = originalRandom; }
  assert.equal(enemyCount(clear),0);
  assert.equal(clear.winner,null);
  assert.equal(getCurrentActor(clear).side,'ally');
  const carried = secure(turn(clear,leader,D8));
  assert.equal(playerAct(turn(carried,leader),'guard').winner,null);
  const loss = advanceEnemies({ ...carried, combatants:carried.combatants.map(a=>({ ...a,hp:0 })) });
  assert.equal(loss.winner,'enemy');
  assert.equal(loss.outcomeReason,undefined);
  assert.equal(chartedFieldLoot(loss).receipts.length,0);
});
