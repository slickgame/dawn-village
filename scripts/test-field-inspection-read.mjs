import assert from 'node:assert/strict';
import test from 'node:test';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';
import { acknowledgeInspection } from '../src/fieldInspectionRead.js';
import { loadCombatCheckpoint, saveCombatCheckpoint } from '../src/combatCheckpoint.js';
import { resolveTacticAction } from '../src/tacticsCombat.js';
import { markAdvanced } from '../src/advancedSensory.js';
import { applyBingoKnowledgeToBattle } from '../src/bingoBook.js';

const point = {row:5,col:1};
const actor = battle => battle.combatants.find(unit => unit.id === 'practice-trickster');
const at = (ledger, battle, tile = point) => {
  const subject = fieldInspectionSubjects(battle, tile).find(dossier => dossier.kind === 'unit');
  return acknowledgeInspection(ledger, battle, tile, subject?.id);
};
const findings = () => makeCombatMenuPractice({field:true,findings:true});
const base = () => makeCombatMenuPractice({field:true});

test('real trained Analyze and Cast Read report specific findings once and changing ordinary vitals or countdown never refreshes them', () => {
  const {battle} = findings();
  const target = actor(battle);
  assert.ok(target.castSequence > 0);
  assert.ok(target.advancedSensory['cast-read'].ally.inspectionEnabled);
  const before = structuredClone(battle);
  const first = at({}, battle);
  assert.equal(first.findings['Chakra at scan'],'Analyze');
  assert.equal(first.findings['Recorded techniques'],'Analyze');
  assert.equal(first.findings['Cast Read'],'Cast Read');
  assert.equal(first.findings.Completion,'Cast Read');
  assert.equal(first.findings.Health, undefined);
  assert.deepEqual(before,battle);
  const reopened = at(first.ledger, battle);
  assert.deepEqual(reopened.findings,{});
  assert.equal(reopened.ledger,first.ledger);
  target.hp--;
  target.casting.remainingSteps++;
  assert.deepEqual(at(first.ledger,battle).findings,{});
  target.analysisIntel.ally.chakraBand = 'Low';
  const changed = at(first.ledger,battle);
  assert.deepEqual(changed.findings,{'Chakra at scan':'Analyze'});
  assert.deepEqual(at(changed.ledger,battle).findings,{});
});

test('record follows a fighter across tiles, never transfers by enemy type, tile or anonymous detection', () => {
  const {battle} = findings();
  const first = at({},battle);
  const enemy = actor(battle);
  const grid = battle.chartedBattlefield;
  const secondTile = {row:6,col:1};
  grid.positions[enemy.id] = secondTile;
  assert.deepEqual(at(first.ledger,battle,secondTile).findings,{});
  const other = structuredClone(enemy);
  other.id = 'another-trickster';
  battle.combatants.push(other);
  grid.positions[other.id] = point;
  assert.ok(at(first.ledger,battle).findings['Combat profile']);
  const bruise = battle.combatants.find(a => a.id === 'practice-bruiser');
  Object.assign(bruise,{bingoEntry:other.bingoEntry, analyzedBy:[...other.analyzedBy],inspectionAnalyzeBaseline:{}});
  const anonymous = at(first.ledger,battle,{row:4,col:2});
  assert.equal(anonymous.ledger,first.ledger);
  assert.deepEqual(anonymous.findings,{});
  const ally = at(first.ledger,battle,{row:8,col:1});
  assert.equal(ally.ledger,first.ledger);
  assert.deepEqual(ally.findings,{});
  const cover = acknowledgeInspection(first.ledger,battle,{row:5,col:2},'terrain:5,2');
  assert.equal(cover.ledger,first.ledger);
});

test('active cast, recast, expiry, interruption and identification use distinct public read states', () => {
  const {battle} = findings();
  const target = actor(battle);
  const cast = target.casting;
  cast.rolledAction = {...cast.rolledAction, id:'unfamiliar-cast',label:'Mist Lantern'};
  const first = at({},battle);
  target.identifiedTechniques = {ally:['unfamiliar-cast']};
  assert.deepEqual(at(first.ledger,battle).findings,{'Cast Read':'Cast Read'});
  target.identifiedTechniques = {};

  target.casting = null;
  assert.deepEqual(at(first.ledger,battle).findings,{});
  target.casting = {...cast, remainingSteps:1};
  target.castSequence++;
  assert.deepEqual(at(first.ledger,battle).findings,{'Cast Read':'Cast Read', Completion:'Cast Read'});
  target.casting.interruptible = false;
  assert.deepEqual(at(first.ledger,battle).findings,{});
  target.casting.interruptible = true;
  target.conditionTurn = target.advancedSensory['cast-read'].ally.until;
  assert.deepEqual(at(first.ledger,battle).findings,{});
});

test('loaded pre-feature reports are plain, a real refresh identifies only changed readings, and fresh checks never reveal past casts', () => {
  const scenario = base();
  const scanned = resolveTacticAction(scenario.battle, scenario.run, 'analyze','practice-trickster').state;
  const historical = actor(scanned);
  delete historical.inspectionAnalyzeBaseline;
  assert.deepEqual(at({},scanned).findings,{});
  // Replay a fresh turn from a legacy save carrying these actual earlier readings.
  const second = base();
  const subject = actor(second.battle);
  Object.assign(subject, {bingoKnown:true, bingoEntry:historical.bingoEntry,
    analyzedBy:[...historical.analyzedBy], analysisIntel:structuredClone(historical.analysisIntel)});
  subject.chakra = 0;
  const refresh = resolveTacticAction(second.battle,second.run,'analyze',subject.id);
  assert.equal(refresh.analysis.tacticalReport.chakraBand,'Empty');
  const diff = at({},refresh.state);
  assert.deepEqual(diff.findings,{'Chakra at scan':'Analyze'});
  const live = actor(refresh.state);
  live.casting = {actionId:'unknown-action',remainingSteps:2,rolledAction:{label:'Classified test',rank:'C',type:'Ninjutsu'}};
  live.advancedSensory = {'cast-read':{ally:{until:10}}};
  assert.deepEqual(at(diff.ledger,refresh.state).findings,{});
  markAdvanced({side:'ally'},live,'cast-read');
  assert.deepEqual(at(diff.ledger,refresh.state).findings,{});
  live.advancedSensory['cast-read'].ally.until=0;
  markAdvanced({side:'ally'},live,'cast-read');
  const newCastRead=at(diff.ledger,refresh.state);
  assert.deepEqual(newCastRead.findings,{'Cast Read':'Cast Read',Completion:'Cast Read'});
});

test('checkpoint writes preserve read and unread records and a different enemy-type archive cannot replace this scan', () => {
  const {battle} = findings();
  const first=at({},battle);
  const target=actor(battle);
  target.analysisIntel.ally.chakraBand='Low';
  delete battle.missionEncounter;
  const stored=new Map();
  globalThis.localStorage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)};
  try {
    const run={seed:'field-checkpoint-test',day:1};
    assert.ok(saveCombatCheckpoint(run,{battle,inspectionReads:first.ledger},'test-campaign'));
    const loaded=loadCombatCheckpoint(run,'test-campaign');
    assert.deepEqual(at(loaded.inspectionReads,loaded.battle).findings,{'Chakra at scan':'Analyze'});
    const entry={...target.bingoEntry,role:'Other role'};
    const restored=applyBingoKnowledgeToBattle(loaded.battle,{bingoBook:{entries:{[entry.key]:entry}}});
    assert.equal(actor(restored).bingoEntry.role,target.bingoEntry.role);
    assert.equal(loadCombatCheckpoint(run,'other-campaign'),null);
  } finally { delete globalThis.localStorage; }
});
