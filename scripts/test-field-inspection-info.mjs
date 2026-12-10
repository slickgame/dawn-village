import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldInspectionSubjects } from '../src/fieldInspectionInfo.js';
import { makeCombatMenuPractice } from '../src/combatMenuPractice.js';
import { resolveTacticAction } from '../src/tacticsCombat.js';
import { damageChartedCover } from '../src/chartedBattlefield.js';
import { interactChartedObject } from '../src/chartedObjects.js';
import { markAdvanced } from '../src/advancedSensory.js';

const practice = () => makeCombatMenuPractice({field:true});
const at = (battle, tile) => fieldInspectionSubjects(battle, {row:Number(tile.slice(1)) - 1, col:tile.charCodeAt(0) - 65});
const byKind = (battle, tile, kind) => at(battle, tile).find(subject => subject.kind === kind);
const details = dossier => Object.fromEntries(dossier.rows.map(({label,value}) => [label, value]));
const trickster = battle => battle.combatants.find(unit => unit.id === 'practice-trickster');

test('all public subjects on one tile can be read independently and inspection has no side effects', () => {
  const {battle} = practice();
  const before = structuredClone(battle);
  assert.deepEqual(at(battle,'B9').map(subject => subject.title), ['Ren', 'Gold purse', 'Clear ground']);
  assert.match(details(byKind(battle,'B9','unit')).Chakra, /^\d+\/\d+$/);
  assert.match(byKind(battle,'B9','object').notes.join(' '), /25 ryō/);
  assert.deepEqual(battle, before);
  const collected = interactChartedObject(battle, 'player-jonin', {row:8,col:1}, 'lost-purse');
  assert.equal(collected.ok, true);
  assert.deepEqual(at(collected.state,'B9').map(subject => subject.title), ['Ren','Clear ground']);
});

test('public map knowledge gates the contact, its identity and any co-located terrain and object', () => {
  const {battle} = practice();
  const bruiser = battle.combatants.find(unit => unit.id === 'practice-bruiser');
  battle.chartedBattlefield.objects['4,2'] = {...battle.chartedBattlefield.objects['6,2'], label:'Hidden dispatch'};
  bruiser.bingoEntry = {name:'Hidden Bruiser', role:'Secret role', techniques:['Secret technique']};
  bruiser.analyzedBy = ['player-jonin'];
  bruiser.analysisIntel = {ally:{chakraBand:'High'}};
  const contacts = at(battle,'C5');
  assert.deepEqual(contacts.map(subject => subject.title), ['Detected contact','Unsurveyed tile']);
  assert.doesNotMatch(JSON.stringify(contacts), /Bruiser|practice-bruiser|Secret|Hidden dispatch|152|Health|High/);
  const concealed = structuredClone(battle);
  concealed.chartedMovePreview = {sight:new Set(['8,1']), contacts:new Set()};
  assert.deepEqual(at(concealed,'C5').map(subject => subject.title), ['Unsurveyed tile']);
  assert.deepEqual(fieldInspectionSubjects(battle, null), []);
  assert.deepEqual(at(battle,'A99'), []);
});

test('field notes cover open and destroyed terrain, known hazards, items and civilians', () => {
  const {battle} = practice();
  const cover = byKind(battle,'C6','terrain');
  assert.equal(details(cover).Integrity, '100/100 HP');
  assert.equal(details(cover)['Line of sight'], 'Blocked');
  assert.equal(details(byKind(battle,'D9','terrain'))['Line of sight'], 'Clear across this tile');
  const damaged = damageChartedCover(battle, {row:5,col:2}, 60);
  assert.equal(details(byKind(damaged,'C6','terrain')).Integrity, '40/100 HP');
  const cleared = damageChartedCover(damaged, {row:5,col:2}, 40);
  assert.equal(byKind(cleared,'C6','terrain').title, 'Clear ground');
  assert.equal(details(byKind(battle,'D8','terrain'))['Entry damage'], '10 HP');
  assert.equal(details(byKind(battle,'D6','terrain'))['Entry damage'], '12 HP');
  assert.equal(details(byKind(battle,'A9','object')).Lock, 'Requires one Bronze key');
  for (const [tile, message] of [['A8','Bronze'],['C7','mission report'],['D7','evacuat'],['C8','kunai'],['B10','kit']]) {
    assert.match(JSON.stringify(byKind(battle,tile,'object')), new RegExp(message, 'i'));
  }
});

test('first sight gives health only and archived profiles cannot impersonate a targeted scan', () => {
  const {battle} = practice();
  const unit = trickster(battle);
  unit.chakra = 37;
  unit.equipment = ['Secret knife'];
  unit.bingoKnown = true;
  unit.bingoEntry = {affinity:'Unknown nature XYZ', tacticalReport:{chakraBand:'High'}};
  const dossier = byKind(battle,'B6','unit');
  assert.equal(details(dossier).Health, '130/130 HP');
  assert.match(details(dossier)['Combat profile'], /Requires Analyze on this enemy/);
  assert.match(dossier.notes.join(' '), /earlier entry/);
  assert.doesNotMatch(JSON.stringify(dossier), /Secret knife|Unknown nature XYZ|practice-trickster|37|High|Wind Cutter/);
});

test('targeted trained Analyze reveals its report, labelled at the time it was captured', () => {
  const {battle,run} = practice();
  const result = resolveTacticAction(battle,run,'analyze','practice-trickster');
  const scanned = trickster(result.state);
  assert.ok(scanned.analysisIntel.ally);
  const observedBand = scanned.analysisIntel.ally.chakraBand;
  scanned.chakra = 0;
  const report = details(byKind(result.state,'B6','unit'));
  assert.match(report['Combat profile'], /Trickster · Wind/);
  assert.equal(report['Chakra at scan'], observedBand);
  assert.ok(report['Hit chances at scan']);
  assert.equal(report['Cast details'], 'Requires Cast Read and an interruptible cast');
  assert.doesNotMatch(JSON.stringify(byKind(result.state,'C5','unit')), /Trickster|Chakra at scan/);
});

test('targeted Cast Read gates the cast details, respects expiry and masks unfamiliar techniques', () => {
  const {battle} = practice();
  const unit = trickster(battle);
  unit.casting = {remainingSteps:2, rolledAction:{id:'unfamiliar-test',label:'Unfamiliar technique',rank:'C',type:'Ninjutsu',element:'Wind'}};
  assert.equal(details(byKind(battle,'B6','unit'))['Cast Read'], undefined);
  markAdvanced({side:'ally'},unit,'cast-read');
  let report = details(byKind(battle,'B6','unit'));
  assert.equal(report['Cast Read'], 'Unidentified technique · C · Ninjutsu · Wind');
  assert.equal(report.Completion, '2 timeline steps');
  unit.identifiedTechniques = {ally:['unfamiliar-test']};
  assert.match(details(byKind(battle,'B6','unit'))['Cast Read'], /Unfamiliar technique/);
  unit.conditionTurn = unit.advancedSensory['cast-read'].ally.until;
  report = details(byKind(battle,'B6','unit'));
  assert.equal(report['Cast Read'],undefined);
  assert.equal(report.Completion, undefined);
});

test('ordinary Analyze records the target profile and an inconclusive Analyze discloses nothing', () => {
  const {battle,run} = practice();
  const ren = battle.combatants.find(actor => actor.id === 'player-jonin');
  ren.jonin = {...ren.jonin, knownTechniques:ren.jonin.knownTechniques.filter(name => name !== 'Analyze')};
  const ordinary = resolveTacticAction(battle,run,'analyze','practice-trickster');
  const observed = details(byKind(ordinary.state,'B6','unit'));
  assert.match(observed['Combat profile'], /Trickster/);
  assert.equal(observed['Chakra at scan'], undefined);
  ren.conditions = {...ren.conditions, 'sensory-noise':{remaining:2,power:10}};
  const failed = resolveTacticAction(battle,run,'analyze','practice-trickster');
  assert.equal(failed.analysis, null);
  assert.equal(details(byKind(failed.state,'B6','unit'))['Combat profile'], 'Requires Analyze on this enemy');
});

test('the seal presents public portraits, bounded health, and two independent enemy intelligence gates', () => {
  const {battle} = practice();
  const seal = byKind(battle, 'B6', 'unit').seal;
  assert.equal(seal.art, '/images/ui/sensory-seal/trickster.webp');
  assert.equal(seal.artFit, 'cover');
  assert.deepEqual(seal.vital, {label:'HP',value:'130 / 130',percentage:100});
  assert.deepEqual(seal.groups.map(group => [group.title, group.locked]), [['Combat profile',true],['Cast details',true]]);
  assert.match(seal.groups[0].guidance, /Analyze/);
  assert.match(seal.groups[0].rows[0].value, /trained Analyze/);
  assert.match(seal.groups[1].guidance, /Cast Read/);
  trickster(battle).hp = 65;
  assert.equal(byKind(battle,'B6','unit').seal.vital.percentage, 50);
  assert.match(byKind(battle,'B9','unit').seal.art, /jonin_portrait_neutral/);
  assert.match(byKind(battle,'C9','unit').seal.art, /portrait/i);
  const bruiser = battle.combatants.find(unit => unit.id === 'practice-bruiser');
  battle.chartedBattlefield.positions[bruiser.id] = {row:6,col:1};
  assert.match(byKind(battle,'B7','unit').seal.art, /roadside_bruiser_idle/);
});

test('contact and unknown terrain art are distinct and do not depend on the concealed fighter or object', () => {
  const {battle} = practice();
  const subjects = at(battle,'C5');
  assert.equal(subjects[0].seal.art, '/images/ui/sensory-seal/anonymous.webp');
  assert.equal(subjects[0].seal.contact, true);
  assert.equal(subjects[0].seal.vital, null);
  assert.equal(subjects[1].seal.art, '/images/ui/sensory-seal/uncharted.webp');
  assert.equal(subjects[1].seal.contact, false);
  battle.chartedBattlefield.objects['4,2'] = {...battle.chartedBattlefield.objects['8,1']};
  const contact = battle.combatants.find(unit => unit.id === 'practice-bruiser');
  Object.assign(contact, { name:'Hired Shinobi', role:'Trickster', hp:91, affinity:'Lightning' });
  assert.deepEqual(at(battle,'C5'), subjects);
});

test('each public field object and terrain uses its own visual and cover reports its current integrity', () => {
  const {battle} = practice();
  const terrainArt = tile => byKind(battle,tile,'terrain').seal.art;
  assert.match(terrainArt('B9'), /sensory-seal\/clear-ground\.webp$/);
  assert.match(terrainArt('D6'), /terrain\/snare\.webp$/);
  assert.match(terrainArt('D8'), /map-objects\/fire\.webp$/);
  assert.match(terrainArt('D9'), /terrain\/rock\.webp$/);
  const cover = byKind(damageChartedCover(battle,{row:5,col:2},35),'C6','terrain').seal;
  assert.match(cover.art, /terrain\/barrier\.webp$/);
  assert.deepEqual(cover.vital, {label:'Integrity',value:'65 / 100',percentage:65});
  assert.equal(cover.groups[0].rows.some(detail => detail.label === 'Integrity'), false);
  for (const [tile, basename] of [['B9','gold-purse'],['A8','key'],['A9','chest-closed'],['C7','mission-scroll'],['D7','civilian'],['C8','tool-pouch'],['B10','first-aid']]) {
    assert.equal(byKind(battle,tile,'object').seal.art, '/images/map-objects/' + basename + '.webp');
  }
  const chest = battle.chartedBattlefield.objects['8,0'];
  chest.tier = null;
  assert.match(byKind(battle,'A9','object').seal.art, /chest-unlocked/);
  chest.opened = true;
  assert.match(byKind(battle,'A9','object').seal.art, /chest-open/);
});

test('identified fighters without game artwork retain a named neutral field record, distinct from anonymous contacts', () => {
  const {battle} = practice();
  const unit = trickster(battle);
  unit.name = 'Road Warden';
  const fallback = '/images/ui/sensory-seal/field-record.webp';
  for (const kind of ['enemy','puppet','summon','genin']) {
    unit.kind = kind;
    const dossier = byKind(battle,'B6','unit');
    assert.equal(dossier.title, 'Road Warden');
    assert.equal(dossier.seal.art, fallback);
    assert.equal(dossier.seal.artFit, 'contain');
    assert.equal(dossier.seal.contact, false);
  }
  unit.kind = 'summon';
  unit.summonId = 'SUM-002';
  assert.match(byKind(battle,'B6','unit').seal.art, /gamae-idle\.png$/);
  unit.kind = 'enemy';
  unit.aiType = 'chakra-mutated-cat';
  assert.match(byKind(battle,'B6','unit').seal.art, /mutant_cat/);
  const contact = battle.combatants.find(actor => actor.id === 'practice-bruiser');
  contact.aiType = 'chakra-mutated-cat';
  contact.bingoKnown = true;
  assert.equal(byKind(battle,'C5','unit').seal.art, '/images/ui/sensory-seal/anonymous.webp');
});
