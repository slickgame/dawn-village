import assert from 'node:assert/strict';
import test from 'node:test';
import { getAvailableItems, getCurrentActor, playerMoveOnChart } from '../src/combat.js';
import { chartedMovePlan, chartedDisplacementPlan, createChartedBattlefield } from '../src/chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft } from '../src/chartedMoveDraft.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { createCombatTelemetry, finalizeCombatTelemetry } from '../src/combatGrowth.js';
import { createMissionCombat } from '../src/missionCombat.js';
import { updateMissionResourcesFromCombatReport } from '../src/missionPersistence.js';
import { chartedFieldLoot, chartedObjectAt, chartedObjectInteraction, fieldObjectiveProgress, interactChartedObject, prepareChartedObjects } from '../src/chartedObjects.js';
import { hoshinoFieldObjectives } from '../src/hoshinoField.js';

const start = {row:8, col:1}, adjacent = {row:8, col:0}, actorId = 'player-jonin';
function fixture(objects, keys = {}) {
  const {run,battle} = makeCombatMenuPractice();
  return {run,battle:{...battle,chartedBattlefield:{...battle.chartedBattlefield,
    objects:prepareChartedObjects(objects),openingKeys:keys}}};
}
const act = (battle, point) => interactChartedObject(battle, actorId, point, chartedObjectAt(battle, point)?.id);

test('the objective tracker follows exact recoveries and evacuations across moves and checkpoints', () => {
  const { battle } = makeCombatMenuPractice({field:true});
  const progress = state => fieldObjectiveProgress(state.chartedBattlefield, hoshinoFieldObjectives);
  const dispatch = {row:6, col:2}, courier = {row:6, col:3};
  const pending = [
    { id:'patrol-dispatch', done:false, label:'Recover dispatch' },
    { id:'stranded-courier', done:false, label:'Evacuate courier' }
  ];
  assert.deepEqual(progress(battle), pending);
  const withGold = act(battle, start).state;
  const draft = previewChartedMoveDraft(withGold, createChartedMoveDraft(withGold, dispatch));
  assert.deepEqual(progress(draft), pending);
  const moved = playerMoveOnChart(withGold, dispatch, {actorId});
  assert.ok(moved.ok);
  assert.deepEqual(progress(moved.state), pending);
  const recovered = act(moved.state, dispatch);
  assert.ok(recovered.ok);
  const saved = JSON.parse(JSON.stringify(recovered.state));
  assert.deepEqual(progress(saved), [
    { id:'patrol-dispatch', done:true, label:'Dispatch recovered' }, pending[1]
  ]);
  const evacuated = act(saved, courier);
  assert.ok(evacuated.ok);
  assert.deepEqual(progress(evacuated.state), [
    { id:'patrol-dispatch', done:true, label:'Dispatch recovered' },
    { id:'stranded-courier', done:true, label:'Courier evacuated' }
  ]);
  assert.deepEqual(progress(battle), pending);
});

test('only authored objectives appear, without coordinates, including on older populated maps', () => {
  const { battle } = makeCombatMenuPractice();
  assert.deepEqual(fieldObjectiveProgress(battle.chartedBattlefield, hoshinoFieldObjectives), []);
  const grid = {
    objects: { '0,0': {id:'stranded-courier',kind:'civilian',label:'Unsurveyed unique name'} },
    fieldReceipts: [{ objectId:'stranded-courier',kind:'gold' }, { objectId:'other-civilian',kind:'civilian' }]
  };
  assert.deepEqual(fieldObjectiveProgress(grid), []);
  assert.deepEqual(fieldObjectiveProgress(grid, hoshinoFieldObjectives), [
    { id:'stranded-courier', done:false, label:'Evacuate courier' }
  ]);
});

test('free gold pickup requires standing on the tile and survives save/load without double payment', () => {
  const {battle} = fixture({'8,1':{id:'old-purse',kind:'gold',amount:17}});
  const snapshot = structuredClone(battle);
  assert.equal(chartedObjectAt(battle,start).description, '17 ryō. Stand here to collect it.');
  assert.equal(interactChartedObject(battle,actorId,start,'wrong-purse').state,battle);
  assert.equal(act(battle,adjacent).ok,false);
  const result = act(battle,start);
  assert.equal(result.ok,true);
  assert.deepEqual(battle,snapshot);
  assert.deepEqual(result.state.gauge,battle.gauge);
  assert.equal(getCurrentActor(result.state).id,actorId);
  assert.deepEqual(chartedFieldLoot(result.state).ryo,17);
  const restored = JSON.parse(JSON.stringify(result.state));
  assert.equal(chartedObjectAt(restored,start),null);
  assert.equal(interactChartedObject(restored,actorId,start,'old-purse').state,restored);
});

test('one key opens one matching chest and an opened chest no longer blocks the tile', () => {
  const {battle} = fixture({'8,1':{kind:'key',tier:'Silver'},'8,0':{kind:'chest',tier:'Silver',amount:80}}, {Bronze:1});
  assert.equal(chartedMovePlan(battle,actorId,adjacent).legal,false);
  assert.match(act(battle,adjacent).reason,/Silver key/);
  const collected = act(battle,start).state;
  const opened = act(collected,adjacent);
  assert.equal(opened.ok,true);
  assert.deepEqual(chartedFieldLoot(opened.state).keys,{Bronze:1,Silver:0});
  assert.equal(chartedFieldLoot(opened.state).ryo,80);
  assert.equal(chartedObjectAt(opened.state,adjacent).opened,true);
  assert.equal(chartedMovePlan(opened.state,actorId,adjacent).legal,true);
  assert.equal(act(opened.state,adjacent).state,opened.state);
  const free = fixture({'8,0':{kind:'chest'}});
  assert.equal(act(free.battle,adjacent).ok,true);
});

test('a civilian blocks movement and forced displacement until evacuated, and evidence is recorded', () => {
  const {battle}=fixture({'8,0':{kind:'civilian',label:'Mina'},'8,1':{kind:'mission-item',label:'Sealed dispatch'}});
  const withDispatch=act(battle,start).state;
  assert.equal(chartedMovePlan(withDispatch,actorId,adjacent).legal,false);
  const shooter='practice-trickster';
  withDispatch.chartedBattlefield.positions[shooter]={row:8,col:2};
  const push=chartedDisplacementPlan(withDispatch,shooter,actorId,{knownOnly:false});
  assert.equal(push.stopped,'obstruction');
  const saved=act(withDispatch,adjacent);
  assert.equal(saved.ok,true);
  assert.equal(chartedMovePlan(saved.state,actorId,adjacent).legal,true);
  assert.deepEqual(chartedFieldLoot(saved.state).receipts.map(r=>r.kind),['mission-item','civilian']);
});

test('supplies enter real battle inventory and cannot exceed an existing personal pack', () => {
  const pack = fixture({'8,1':{kind:'tool-pouch',amount:4}});
  const before = getCurrentActor(pack.battle).supplies.Kunai || 0;
  const tools=act(pack.battle,start).state;
  assert.equal(getCurrentActor(tools).supplies.Kunai,before+4);
  const {battle}=fixture({'8,1':{kind:'first-aid'}});
  const picked=act(battle,start).state;
  assert.equal(picked.inventory['first-aid-kit'],(battle.inventory['first-aid-kit']||0)+1);
  assert.ok(getAvailableItems(picked,actorId).some(i=>i.id==='first-aid-kit'));
  const full={...battle,inventory:{'first-aid-kit':8},carriedPacks:{[actorId]:{'first-aid-kit':8}}};
  assert.match(act(full,start).reason,/free supply slots/);
  assert.equal(chartedObjectAt(full,start).kind,'first-aid');
});

test('inspection and movement preview never reveal, move, or collect hidden objects', () => {
  const {battle}=fixture({'0,0':{kind:'civilian'},'8,0':{kind:'gold'}});
  assert.equal(chartedObjectAt(battle,{row:0,col:0}),null);
  const before=structuredClone(battle);
  const move=createChartedMoveDraft(battle,adjacent);
  const speculative=previewChartedMoveDraft(battle,move);
  assert.equal(chartedObjectInteraction(speculative,actorId,adjacent).ok,true);
  assert.equal(act(speculative,adjacent).ok,false);
  assert.deepEqual(battle,before);
  assert.equal(interactChartedObject(battle,'wrong-ninja',adjacent,'gold@8,0').state,battle);
});

test('fire and wire snares stop a committed move and apply their authored damage only upon entry', () => {
  for (const [kind, damage] of [['fire',10],['snare',12]]) {
    const {battle}=fixture({});
    battle.chartedBattlefield.tiles['8,0']=kind;
    const draft=createChartedMoveDraft(battle,adjacent);
    assert.equal(draft.stopped,kind);
    assert.equal(getCurrentActor(previewChartedMoveDraft(battle,draft)).hp,getCurrentActor(battle).hp);
    const moved=playerMoveOnChart(battle,adjacent,{actorId});
    assert.equal(moved.stopped,kind);
    assert.equal(getCurrentActor(moved.state).hp,getCurrentActor(battle).hp-damage);
    assert.ok(moved.state.log.some(s=>s.includes(damage+' damage')));
  }
});

test('authored blockers avoid spawns and authored pickups can share spawn tiles', () => {
  const {run,battle}=fixture({});
  const mission=createMissionCombat(run,{id:'road',missionId:'m',chartedMapId:'hoshino-crossing',
    enemyCount:1,chartedObjects:{'8,1':{kind:'civilian'},'8,2':{kind:'gold'}}});
  assert.equal(mission.chartedBattlefield.objects['8,1'].blocks,true);
  assert.ok(!Object.values(mission.chartedBattlefield.positions).some(p=>p.row===8&&p.col===1));
  assert.ok(Object.values(mission.chartedBattlefield.positions).some(p=>p.row===8&&p.col===2));
  const normal=createChartedBattlefield(battle.combatants,'hoshino-crossing');
  assert.equal(normal.objects,undefined);
});

test('completed campaign encounter settles field ryō and unspent keys once, including replayed reports', () => {
  const {run,battle}=fixture({'8,1':{kind:'key',tier:'Bronze'},'8,0':{kind:'chest',amount:37}});
  const telemetry=createCombatTelemetry(run,battle);
  const collected=act(act(battle,start).state,adjacent).state;
  const report=finalizeCombatTelemetry(telemetry,{...collected,winner:'ally'});
  assert.equal(report.endingState.fieldReceipts.length,2);
  const campaign={...run,ryo:100,fieldInventory:{keys:{Silver:1}},
    missions:{activeMission:{id:report.missionId,resources:{allies:{},inventory:{}},
      routineEncounters:{active:{status:'combat',spec:{id:report.missionEncounterId}}}}}};
  const settled=updateMissionResourcesFromCombatReport(campaign,report);
  assert.equal(settled.ryo,137);
  assert.deepEqual(settled.fieldInventory.keys,{Silver:1,Bronze:1});
  assert.equal(settled.missions.activeMission.resources.fieldRecoveries[report.missionEncounterId].length,2);
  assert.equal(updateMissionResourcesFromCombatReport(settled,report),settled);
  assert.equal(updateMissionResourcesFromCombatReport(settled,{...report,id:report.id+'-retry'}).ryo,137);
  const evidence = fixture({'8,1':{kind:'mission-item',label:'Survey map',discovery:'route'}});
  const taken = act(evidence.battle,start).state;
  const dispatchReport = finalizeCombatTelemetry(createCombatTelemetry(evidence.run,evidence.battle),{...taken,winner:'ally'});
  const hasField = {...campaign,missions:{activeMission:{...campaign.missions.activeMission,
    fieldState:{discoveries:{witness:true}}}}};
  assert.deepEqual(updateMissionResourcesFromCombatReport(hasField,dispatchReport).missions.activeMission.fieldState.discoveries,
    {witness:true,route:true});
});
