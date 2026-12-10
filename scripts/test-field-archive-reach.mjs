import assert from 'node:assert/strict';
import test from 'node:test';
import { chartedActionRange, chartedDistance, chartedPosition, chartedSurveyedTiles } from '../src/chartedBattlefield.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { getCurrentActor } from '../src/combat.js';
import { chartedKnownTechniqueTiles } from '../src/draftTechniqueReach.js';
import { getFieldArchiveReach } from '../src/fieldArchiveReach.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';

const road = {row:5, col:1};
const start = {row:8, col:1};
const contact = {row:4, col:2};
const fixture = options => makeCombatMenuPractice(options).battle;
const subjectAt = (battle, point) => fieldInspectionSubjects(battle, point).find(subject => subject.kind === 'unit');
const reading = (battle, point, key) => getFieldArchiveReach(battle, point, subjectAt(battle, point)?.id, key);

test('a recorded caster is read from their new position, while a stale tile selection is rejected', () => {
  const battle = fixture({findings:true});
  const original = subjectAt(battle,road);
  const next = {row:6,col:1};
  battle.chartedBattlefield.positions['practice-trickster'] = next;
  assert.equal(getFieldArchiveReach(battle,road,original.id,'Analyze:Wind Cutter'),null);
  assert.deepEqual(reading(battle,next,'Analyze:Wind Cutter').origin,next);
});

test('Analyze and Cast Read give separate public range views from the actual enemy, obey cover and leave combat intact', () => {
  const battle = fixture({findings:true});
  const before = structuredClone(battle);
  const subject = subjectAt(battle, road);
  const actor = battle.combatants.find(unit => unit.name === subject.title);
  assert.notEqual(getCurrentActor(battle).id, actor.id);
  assert.deepEqual(subject.seal.rangeTechniques.map(choice => choice.key), [
    'Analyze:Straight Punch', 'Analyze:False Sound', 'Analyze:Projected Strike', 'Analyze:Wind Cutter', 'Cast Read:Wind Cutter'
  ]);
  const hand = reading(battle, road, 'Analyze:Straight Punch');
  const analyzed = reading(battle, road, 'Analyze:Wind Cutter');
  const cast = reading(battle, road, 'Cast Read:Wind Cutter');
  assert.equal(hand.range, 1);
  assert.equal(cast.kind, 'direct');
  assert.equal(cast.range, 5);
  assert.equal(cast.range, chartedActionRange(actor.casting.rolledAction));
  assert.equal(cast.ownerId, actor.id);
  assert.equal(cast.casterName, subject.title);
  assert.equal(cast.techniqueName, 'Wind Cutter');
  assert.equal(cast.source, 'Cast Read');
  assert.deepEqual(cast.origin, road);
  assert.deepEqual(cast.tiles, analyzed.tiles);
  assert.ok(cast.coverTiles.has('5,2'));
  assert.ok(cast.blockedTiles.has('5,3'));
  assert.ok(!cast.tiles.has('5,3'));
  assert.ok(!cast.tiles.has('4,2'));
  const surveyed = chartedSurveyedTiles(battle, 'ally');
  for (const key of cast.tiles) {
    const [row,col] = key.split(',').map(Number);
    assert.ok(chartedDistance(road,{row,col}) <= cast.range && surveyed.has(key));
  }
  assert.deepEqual(battle, before);
});

test('blind, hidden, unidentified or expired intel gives no range even with a forged or stale key', () => {
  const unscanned = fixture({field:true});
  assert.deepEqual(subjectAt(unscanned,road).seal.rangeTechniques, []);
  assert.equal(reading(unscanned,road,'Analyze:Wind Cutter'),null);
  assert.equal(reading(unscanned,contact,'Analyze:Straight Punch'),null);

  const battle = fixture({findings:true});
  const enemy = battle.combatants.find(unit => unit.id === 'practice-trickster');
  const originalProfile = enemy.bingoEntry;
  enemy.analyzedBy = [];
  enemy.bingoEntry = null;
  assert.match(subjectAt(battle,road).rows.find(row => row.label === 'Cast Read').value,/Unidentified technique/);
  assert.equal(reading(battle,road,'Cast Read:Wind Cutter'),null);
  assert.equal(reading(battle,road,'Analyze:Wind Cutter'),null);

  enemy.identifiedTechniques = {ally:[enemy.casting.actionId]};
  assert.equal(reading(battle,road,'Cast Read:Wind Cutter')?.range,5);
  assert.equal(reading(battle,road,'Analyze:Wind Cutter'),null);
  enemy.casting.remainingSteps = 0;
  assert.equal(reading(battle,road,'Cast Read:Wind Cutter'),null);
  enemy.bingoEntry = originalProfile;
  enemy.analyzedBy = [getCurrentActor(battle).id];
  assert.equal(reading(battle,road,'Analyze:Wind Cutter')?.range,5);
  enemy.hidden = true;
  assert.equal(reading(battle,road,'Analyze:Wind Cutter'),null);
});

test('allied range uses the profile owner, protects private techniques and supports known aim tiles', () => {
  const battle = fixture({findings:true});
  const ren = battle.combatants.find(actor => actor.kind === 'jonin');
  const aya = getCurrentActor(battle);
  const ayaPoint = chartedPosition(battle,aya.id);
  assert.notEqual(ren.id,aya.id);
  const startPunch = reading(battle,start,'Ally:Straight Punch');
  const area = reading(battle,start,'Ally:Gale Front');
  assert.deepEqual(startPunch.origin,start);
  assert.equal(startPunch.ownerId,ren.id);
  assert.deepEqual(startPunch.tiles,new Set(['7,1','8,0','8,2','9,1']));
  assert.equal(area.range,4);
  assert.equal(area.kind,'area');
  assert.ok(!area.tiles.has('5,2'));
  assert.ok(area.blockedTiles.has('5,2'));
  assert.equal(area.targetIds.size,0);
  assert.equal(reading(battle,start,'Ally:Gust Step'),null);
  assert.equal(reading(battle,ayaPoint,'Ally:Wind Blade'),null);
  assert.ok(reading(battle,ayaPoint,'Ally:Guard Break'));
  const privateLabel = 'Unrevealed technique';
  aya.actions.push({id:'private-move', label:privateLabel, targetType:'enemy', chartedRange:2});
  assert.equal(reading(battle,ayaPoint,'Ally:' + privateLabel),null);
});

test('a sight ray through unsurveyed cells does not disclose the terrain or concealed targets', () => {
  const battle = fixture({findings:true});
  const caster = battle.combatants.find(unit => unit.id === 'practice-trickster');
  const action = caster.casting.rolledAction;
  const middle = '6,1', endpoint = '7,1';
  const surveyed = new Set(['5,1',endpoint]);
  const probe = () => chartedKnownTechniqueTiles(battle,caster,action,surveyed);
  const unknownOpen = probe();
  assert.ok(!unknownOpen.tiles.has(endpoint));
  assert.ok(!unknownOpen.blockedTiles.has(endpoint));
  battle.chartedBattlefield.tiles[middle] = 'wall';
  assert.deepEqual(probe(),unknownOpen);
  surveyed.add(middle);
  const revealed = probe();
  assert.ok(revealed.coverTiles.has(middle));
  assert.ok(revealed.blockedTiles.has(endpoint));
  const ren = battle.combatants.find(actor => actor.kind === 'jonin');
  const allyReach = getFieldArchiveReach(battle,start,subjectAt(battle,start).id,'Ally:Wind Blade');
  assert.ok(!allyReach.targetIds.has('practice-bruiser'));
  assert.ok(!allyReach.targetIds.has(ren.id));
});
