import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, devices } from 'playwright-core';
import { acceptMission, ensureMissionState, refreshMissionBoard } from '../../src/missionGeneration.js';
import { ensureRoutineEncounterState } from '../../src/routineEncounter.js';
import { finalizeCreator, freshCreator } from '../../src/joninCreation.js';
import { generateSquad } from '../../src/generator.js';
import { getAvailableItems, getCurrentActor, getItemPreview } from '../../src/combat.js';
import { createMissionCombat, restartMissionCombat } from '../../src/missionCombat.js'
import { createCombatItemInventory } from '../../src/fieldInventory.js';
import { ensureIntegratedRun } from '../../src/trainingIntegration.js';
import { ensurePrototypeVisuals } from '../../src/geninAssets.js';
import { buildMissionReport } from '../../src/missionPersistence.js';
import { attackChoices, missionChoices, wait } from './patrol-mobile-fixture.mjs';
import { serveHostedBuild } from './hosted-build-transport.mjs';

const pageUrl = process.env.DAWN_PLAYTEST_URL || 'https://dawn-village-playtest.vercel.app/';
const width = Number(process.env.DAWN_MOBILE_WIDTH || 390);
const height = Number(process.env.DAWN_MOBILE_HEIGHT || 844);
const viewport = { width, height };
const evidencePath = process.env.DAWN_MOBILE_EVIDENCE || path.join(import.meta.dirname, 'evidence-c-rank');
const acceptedBaseline = process.env.DAWN_C_RANK_ACCEPTED_BASELINE === '1';
const CASE_TITLE = 'Tsukino Market: Rescue';
const BOARD_CYCLE = 11;
const campaignKey = 'dawn-village-m1-save';
const checkpointKey = 'dawn-village-m3-combat-checkpoint';
const combatRoll = .4;

function makeCampaign() {
  const seed = 'lantern-lantern-939999';
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Mika', affinity: 'Fire',
    selectedTechniqueIds: ['ember-shot'] });
  let run = ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({
    seed, day: 1, ryo: 0, jonin, squad: generateSquad(seed)
  })));
  for (let cycle = 0; cycle < BOARD_CYCLE; cycle++) run = refreshMissionBoard(run);
  const contract = run.missions.board.find(mission => mission.rank === 'C' && mission.title === CASE_TITLE);
  assert.ok(contract, 'Expected the generated C-rank rescue contract on the seeded board');
  const accepted = acceptMission(run, contract.id);
  assert.equal(accepted.ok, true);
  const plan = ensureRoutineEncounterState(accepted.run).missions.activeMission.routineEncounters.plan;
  assert.deepEqual(plan.map(encounter => encounter.nodeIndex), [2, 4]);
  return { initialRun: acceptedBaseline ? accepted.run : run, contract, plan };
}

function fighterResources(actor) {
  return { hp: actor.hp, maxHp: actor.maxHp, chakra: actor.chakra,
    maxChakra: actor.maxChakra, supplies: actor.supplies };
}

function battleResources(battle) {
  return {
    allies: Object.fromEntries(battle.combatants.filter(actor => actor.side === 'ally').map(actor => [actor.id, fighterResources(actor)])),
    inventory: battle.inventory
  };
}

function missionResources(resources) {
  return {
    allies: Object.fromEntries(Object.entries(resources.allies).map(([id, actor]) => [id, fighterResources(actor)])),
    inventory: resources.inventory
  };
}

function resourceSpent(before, after) {
  const names = new Set([...Object.keys(before), ...Object.keys(after)]);
  return Object.fromEntries([...names].filter(name => (before[name] || 0) > (after[name] || 0))
    .map(name => [name, before[name] - (after[name] || 0)]));
}

function resourceDeltas(start, end) {
  return {
    hpLost: Object.entries(start.allies).reduce((lost, [id, actor]) => lost + Math.max(0, actor.hp - end.allies[id].hp), 0),
    chakraSpent: Object.entries(start.allies).reduce((spent, [id, actor]) => spent + Math.max(0, actor.chakra - end.allies[id].chakra), 0),
    projectileStockSpent: Object.fromEntries(Object.entries(start.allies).map(([id, actor]) => [id, resourceSpent(actor.supplies || {}, end.allies[id].supplies || {})])
      .filter(([, spent]) => Object.keys(spent).length)),
    sharedItemsSpent: resourceSpent(start.inventory, end.inventory)
  };
}

const { initialRun, contract, plan } = makeCampaign();
const packed = process.env.DAWN_SPARTICUZ_CHROMIUM ? (await import('@sparticuz/chromium')).default : null;
const executablePath = process.env.DAWN_CHROMIUM_BIN || (packed ? await packed.executablePath() : undefined);
await mkdir(evidencePath, { recursive: true });
const browser = await chromium.launch({ executablePath, args: packed?.args });
const context = await browser.newContext({ ...devices['Pixel 7'], viewport, reducedMotion: 'reduce' });
if (process.env.DAWN_HOSTED_BUILD_TRANSPORT) await serveHostedBuild(context, pageUrl);
await context.addInitScript(({ campaignKey, initialRun, combatRoll }) => {
  Math.random = () => combatRoll;
  if (!localStorage.getItem(campaignKey)) {
    localStorage.setItem(campaignKey, JSON.stringify({ screen: 'squad', run: initialRun }));
  }
}, { campaignKey, initialRun, combatRoll });

const page = await context.newPage();
page.setDefaultTimeout(15000);
const evidence = { pageUrl, viewport, acceptedBaseline, contract, encounterIds: plan.map(entry => entry.id), encounters: [], route: [], screenshots: [], errors: [] };
page.on('pageerror', error => evidence.errors.push(error.message));

const exactButton = name => page.getByRole('button', { name, exact: true });
const combatNav = page.getByRole('navigation', { name: 'Combat commands' });
const fightNav = page.getByRole('navigation', { name: 'Fight disciplines' });
const outcome = page.locator('.m3-outcome');
const confirm = exactButton('Confirm Action');
const read = key => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const readRun = async () => (await read(campaignKey)).run;
const checkpoint = () => read(checkpointKey);
const activeMission = async () => (await readRun()).missions.activeMission;
const command = label => page.locator('.m31-action-list button').filter({ has: page.getByText(label, { exact: true }) });
const receipt = page.locator('.debrief-c[data-report-finalized="true"]');
const receiptSuccess = receipt.locator('.dc-outcome').filter({ hasText: /^Success$/i });

async function capture(label) {
  const filename = label + '.jpg';
  await page.screenshot({ path: path.join(evidencePath, filename), type: 'jpeg', quality: 85, scale: 'css' });
  evidence.screenshots.push(filename);
}

async function openMissionBoard() {
  await page.getByRole('navigation', { name: 'Village navigation' })
    .getByRole('button', { name: 'Mission Board', exact: true }).tap();
}

function chooseCommand(battle, encounter) {
  const actor = getCurrentActor(battle);
  const attacks = attackChoices(battle);
  if (encounter.index === 1 && !encounter.itemUsed && encounter.turns.length > 2) {
    const target = battle.combatants.find(unit => unit.side === 'ally' && unit.hp > 0 && unit.hp < unit.maxHp) || actor;
    const item = getAvailableItems(battle, actor.id).find(item => item.id === 'smoke-bomb' && !item.disabled);
    if (item && getItemPreview(battle, actor.id, item.id, target.id)) {
      return { action: { id: item.id, label: item.label, menu: 'Items' }, target: target.id, targetName: target.name };
    }
  }
  if (encounter.index === 1 && !encounter.projectileUsed) {
    const projectile = attacks.find(choice => choice.action.id === 'kunai-throw');
    if (projectile) return projectile;
  }
  if (!encounter.chakraUsed) {
    const jutsu = attacks.find(choice => choice.action.cost > 0 && (choice.action.handSigns || 0) < 2);
    if (jutsu) return jutsu;
  }
  return attacks[0] || { action: wait, target: actor.id, targetName: actor.name };
}

async function takeTurn(choice, saved) {
  const { action, target } = choice;
  await combatNav.getByRole('button', { name: action.menu, exact: true }).tap();
  if (action.menu === 'Fight') await fightNav.getByRole('button', { name: action.tab, exact: true }).tap();
  const card = command(action.label);
  if (await card.getAttribute('aria-pressed') !== 'true') await card.tap();
  if (action.menu !== 'Tactics') {
    const targetCard = page.locator(`.m3-fighter[data-actor-id="${target}"]`);
    if (!(await targetCard.getAttribute('class')).includes('selected-target')) await targetCard.tap();
    assert.match(await targetCard.getAttribute('class'), /selected-target/);
  }
  await confirm.tap();
  const warning = page.getByRole('dialog', { name: 'Interruption Risk' });
  if (await warning.isVisible()) await warning.getByRole('button', { name: 'Continue Casting', exact: true }).tap();
  const prior = JSON.stringify(saved.battle.gauge);
  await page.waitForFunction(({ key, prior }) => {
    if (document.querySelector('.m3-outcome')) return true;
    const next = JSON.parse(localStorage.getItem(key))?.battle;
    return !!next && JSON.stringify(next.gauge) !== prior;
  }, { key: checkpointKey, prior });
  await Promise.race([combatNav.waitFor(), outcome.waitFor()]);
}

async function resumeCombat(ownCheckpoint) {
  await page.reload({ waitUntil: 'domcontentloaded' });
  await exactButton('Continue').tap();
  await page.locator('button.m4-resume-battle').tap();
  await combatNav.waitFor();
  const resumed = await checkpoint();
  assert.equal(resumed.identity, ownCheckpoint.identity);
  assert.equal(resumed.battle.missionEncounter.id, ownCheckpoint.battle.missionEncounter.id);
  assert.deepEqual(battleResources(resumed.battle), battleResources(ownCheckpoint.battle));
  assert.deepEqual(resumed.battle.gauge, ownCheckpoint.battle.gauge);
}

async function playEncounter(index) {
  const prepared = page.getByRole('button', { name: /^Prepared Opening/ });
  if (await prepared.isEnabled()) await prepared.tap();
  else await page.getByRole('button', { name: /^Jonin Overwatch/ }).tap();
  const beforeRun = await readRun();
  const mission = beforeRun.missions.activeMission;
  const { spec } = mission.routineEncounters.active;
  const engineOpening = createMissionCombat(beforeRun, spec);
  const carried = missionResources(mission.resources);
  if (index > 1) {
    for (const [id, start] of Object.entries(carried.allies)) {
      const actor = engineOpening.combatants.find(member => member.id === id);
      assert.equal(actor.hp, Math.min(start.hp, actor.maxHp), `${actor.name} carried HP`);
      assert.equal(actor.chakra, Math.min(start.chakra, actor.maxChakra), `${actor.name} carried Chakra`);
      assert.deepEqual(actor.supplies, start.supplies, `${actor.name} carried projectiles`);
    }
    assert.deepEqual(engineOpening.inventory, carried.inventory, 'Battle two carried shared items');
    const previous = evidence.encounters.at(-1).settled;
    assert.deepEqual(carried, previous, 'Travel used only no-cost route choices for the combat carryover check');
  }

  const originalRandom = Math.random;
  let expectedOpening;
  try {
    Math.random = () => combatRoll;
    expectedOpening = battleResources(restartMissionCombat(beforeRun, spec));
  } finally {
    Math.random = originalRandom;
  }

  await exactButton('Enter Combat').tap();
  await combatNav.waitFor();
  await page.waitForFunction(key => !!JSON.parse(localStorage.getItem(key))?.battle, checkpointKey);
  const opening = await checkpoint();
  assert.equal(opening.battle.missionEncounter.id, spec.id);
  assert.equal(opening.battle.missionEncounter.trueThreatRank, 'C');
  assert.equal(opening.battle.combatants.filter(actor => actor.side === 'enemy').length, 3);
  const encounter = { index, id: spec.id, carried, opening: battleResources(opening.battle), turns: [] };
  evidence.encounters.push(encounter);
  assert.deepEqual(encounter.opening, expectedOpening, 'Browser opening matches carried resources after any opening enemy turns');
  await capture(`0${index}-fight-opening`);
  let reloaded = false;
  for (let turn = 0; turn < 70 && !(await outcome.isVisible()); turn++) {
    const saved = await checkpoint();
    assert.ok(saved?.battle);
    const actor = getCurrentActor(saved.battle);
    const choice = chooseCommand(saved.battle, encounter);
    encounter.turns.push({ actor: actor.name, action: choice.action.label, target: choice.targetName });
    console.log(`Fight ${index}, turn ${turn + 1}. ${actor.name} uses ${choice.action.label}.`);
    await takeTurn(choice, saved);
    if (choice.action.menu === 'Items') encounter.itemUsed = true;
    if (choice.action.id === 'kunai-throw') encounter.projectileUsed = true;
    if (choice.action.cost > 0) encounter.chakraUsed = true;
    if (!reloaded && index === 2 && turn === 1 && !(await outcome.isVisible())) {
      await resumeCombat(await checkpoint());
      await capture('03-fight-two-checkpoint-restored');
      encounter.reloaded = true;
      reloaded = true;
    }
  }

  await outcome.getByRole('heading', { name: 'Squad Victory' }).waitFor();
  await page.waitForFunction(({ key, index }) => JSON.parse(localStorage.getItem(key)).run.missions.activeMission.resources.encountersCompleted === index,
    { key: campaignKey, index });
  const settled = await activeMission();
  encounter.settled = missionResources(settled.resources);
  encounter.deltas = resourceDeltas(encounter.opening, encounter.settled);
  encounter.combatReportIds = settled.resources.combatReportIds;
  assert.equal(new Set(encounter.combatReportIds).size, index);
  assert.equal(settled.routineEncounters.active.status, 'victory');
  await outcome.getByRole('button', { name: 'Return to Mission' }).tap();
  await exactButton('Continue Mission').tap();
}

try {
  await page.goto(pageUrl, { waitUntil: 'domcontentloaded' });
  evidence.bundle = await page.locator('script[type="module"]').getAttribute('src');
  assert.equal(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), true);
  await exactButton('Continue').tap();
  await openMissionBoard();
  if (!acceptedBaseline) {
    await exactButton('C Rank').tap();
    const card = page.locator('button.dv14-contract').filter({ hasText: contract.title });
    await card.tap();
    await exactButton('View Briefing').tap();
    await page.locator('.dv14-briefing header').scrollIntoViewIfNeeded();
    await page.locator('.dv14-briefing img').evaluate(image => image.decode().catch(() => {}));
    await capture('00-c-rank-rescue-briefing');
    await exactButton('Accept Mission').tap();
  }
  assert.equal((await activeMission()).id, contract.id);
  await exactButton('Deploy Squad').tap();

  for (let stage = 0; stage < 18; stage++) {
    const run = await readRun();
    const mission = run.missions.activeMission;
    if (mission.fieldState.routeComplete) break;
    if (mission.routineEncounters.active) {
      await playEncounter(evidence.encounters.length + 1);
      continue;
    }
    const noCost = missionChoices(run).filter(choice => !choice.fieldChakraCost && choice.id !== 'v16-cache-collect');
    const choice = noCost.find(choice => choice.objectiveAction && !choice.requirement)
      || noCost.find(choice => !choice.requirement) || noCost[0];
    assert.ok(choice, 'Expected an available no-cost field choice');
    const control = page.locator('button.m40b-choice').filter({ has: page.getByText(choice.label, { exact: true }) });
    if (!(await control.count())) await page.getByRole('button', { name: /^Other approaches/ }).tap();
    await control.tap();
    evidence.route.push(choice.label);
    console.log(`Route. ${choice.label}.`);
  }

  assert.equal(evidence.encounters.length, 2);
  assert.equal(evidence.encounters[1].reloaded, true);
  assert.ok(evidence.encounters[0].deltas.hpLost > 0, 'Expected lasting damage during fight one');
  assert.ok(evidence.encounters[0].deltas.chakraSpent > 0, 'Expected depleted Chakra during fight one');
  assert.ok(Object.keys(evidence.encounters[0].deltas.projectileStockSpent).length, 'Expected spent projectiles during fight one');
  assert.equal(evidence.encounters[0].deltas.sharedItemsSpent['smoke-bomb'], 1);
  const beforeFiling = await readRun();
  const expected = buildMissionReport(beforeFiling);
  assert.equal(expected.routineContacts.victories, 2);
  assert.equal(expected.encountersCompleted, 2);
  assert.equal(expected.outcome, 'Success');
  assert.equal(expected.reward.base, contract.reward);
  assert.ok(expected.reward.total > 0);
  const file = exactButton('File Mission Report');
  await file.tap();
  await receiptSuccess.waitFor();
  await capture('04-c-rank-filed-receipt');
  const after = await readRun();
  const report = after.lastMissionReport;
  assert.equal(report.id, expected.id);
  assert.equal(report.finalized, true);
  assert.equal(after.ryo - beforeFiling.ryo, expected.reward.total);
  assert.equal(after.reputation - Number(beforeFiling.reputation || 0), expected.reputationChange);
  assert.deepEqual(report.reward, expected.reward);
  assert.equal(report.encountersCompleted, 2);
  assert.equal(after.missions.history.filter(entry => entry.id === report.id).length, 1);
  assert.equal(after.rewardJournal.settled[contract.id], true);
  evidence.filed = { reportId: report.id, ryo: after.ryo, reward: report.reward, reputationChange: report.reputationChange,
    encountersCompleted: report.encountersCompleted, attributeGains: report.attributeGains, outcome: report.outcome };

  const finalInventory = beforeFiling.missions.activeMission.resources.inventory;
  const initialInventory = evidence.encounters[0].opening.inventory;
  const usedItems = resourceSpent(initialInventory, finalInventory);
  for (const [item, count] of Object.entries(usedItems)) {
    const before = createCombatItemInventory(beforeFiling)[item];
    const actual = createCombatItemInventory(after)[item];
    const completionLoot = (report.loot || []).filter(drop => drop.id === `${contract.id}:completion`)
      .reduce((quantity, drop) => quantity + (drop.items[item] || 0), 0);
    (evidence.filed.stockAudit ||= []).push({ item, count, before, actual, completionLoot });
    if (!acceptedBaseline) assert.equal(actual, before - count + completionLoot, `${item} stock decremented at filing`);
  }

  await page.reload({ waitUntil: 'domcontentloaded' });
  await exactButton('Continue').tap();
  await openMissionBoard();
  await receiptSuccess.waitFor();
  assert.equal(await file.count(), 0);
  const reopened = await readRun();
  assert.equal(reopened.ryo, after.ryo);
  assert.equal(reopened.reputation, after.reputation);
  assert.equal(reopened.missions.activeMission, null);
  assert.equal(reopened.missions.history.filter(entry => entry.id === report.id).length, 1);
  assert.equal(reopened.rewardJournal.settled[contract.id], true);
  assert.deepEqual(reopened.lastMissionReport.attributeGains, report.attributeGains);
  assert.deepEqual(createCombatItemInventory(reopened), createCombatItemInventory(after));
  assert.deepEqual(evidence.errors, []);
  console.log(`Verified ${report.id}. ${report.reward.total} ryō, ${report.encountersCompleted} encounters.`);
} catch (error) {
  evidence.failure = error.stack || String(error);
  await capture('stopped').catch(() => {});
  throw error;
} finally {
  await writeFile(path.join(evidencePath, 'mobile-c-rank.json'), JSON.stringify(evidence, null, 2) + '\n');
  await browser.close();
}
