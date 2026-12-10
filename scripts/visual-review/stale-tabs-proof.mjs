import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, devices } from 'playwright-core';
import '../../src/combat.js';
import { combatCheckpointIdentity } from '../../src/combatCheckpoint.js';
import { createCombatTelemetry } from '../../src/combatGrowth.js';
import { createMissionCombat } from '../../src/missionCombat.js';
import { acceptMission, lanternRoadPatrol } from '../../src/missionGeneration.js';
import { initializeMissionResources } from '../../src/missionPersistence.js';
import { fieldChoicesForCurrentNode, resolveFieldChoice, startMissionField } from '../../src/fieldMissionM41b.js';
import { beginRoutineEncounter, checkForRoutineEncounter, continueAfterRoutineEncounter } from '../../src/routineEncounter.js';
import { generateSquad } from '../../src/generator.js';
import { finalizeCreator, freshCreator } from '../../src/joninCreation.js';
import { serveHostedBuild } from './hosted-build-transport.mjs';

const url = process.env.DAWN_STALE_URL || 'https://dawn-village-playtest.vercel.app/';
const output = process.env.DAWN_STALE_EVIDENCE || 'stale-evidence';
const baseline = process.env.DAWN_STALE_BASELINE === '1';
const saveKey = 'dawn-village-m1-save';
const checkpointKey = 'dawn-village-m3-combat-checkpoint';
const firstId = 'v198-first-tab-report';
const staleId = 'v198-stale-tab-report';
const nextId = 'v198-next-contact-report';
await mkdir(output, { recursive: true });

function openNextContact(run) {
  for (let step = 0; step < 8; step++) {
    run = checkForRoutineEncounter(run).run;
    if (run.missions.activeMission.routineEncounters?.active) {
      const result = beginRoutineEncounter(run);
      assert.ok(result.ok, result.reason);
      return result;
    }
    const choice = fieldChoicesForCurrentNode(run).find(row => row.available && !row.requirement);
    assert.ok(choice);
    const result = resolveFieldChoice(run, choice.id);
    assert.ok(result.ok, result.reason);
    run = result.run;
  }
  assert.fail('Patrol contact could not be reached');
}

function saveFor(contact, reportId, nearVictory = false) {
  const battle = createMissionCombat(contact.run, contact.spec);
  if (nearVictory) {
    let enemies = 0;
    battle.combatants = battle.combatants.map(actor => ({ ...actor, formationBand: 'Front',
      ...(actor.side === 'enemy' ? { hp: enemies++ ? 0 : 1 } : {}),
    }));
    const allies = battle.combatants.filter(actor => actor.side === 'ally');
    battle.gauge.clock = 0;
    battle.gauge.readyAt = Object.fromEntries(battle.combatants.map(actor => [actor.id, 60]));
    battle.gauge.readyAt[allies.find(actor => actor.id === 'player-jonin').id] = 0;
    battle.gauge.readyAt[allies.find(actor => actor.kind === 'genin').id] = 0.01;
    battle.order.sort((a, b) => battle.gauge.readyAt[a] - battle.gauge.readyAt[b]);
    battle.turnIndex = 0;
  }
  return { version: 1, identity: combatCheckpointIdentity(contact.run), battle,
    telemetry: { ...createCombatTelemetry(contact.run, battle), id: reportId },
  };
}

const seed = 'v198-stale-route';
const campaign = { seed, day: 1, ryo: 100, jonin: finalizeCreator({ ...freshCreator(), name: 'Mika' }), squad: generateSquad(seed) };
const accepted = acceptMission(campaign, lanternRoadPatrol(campaign).id);
assert.ok(accepted.ok, accepted.reason);
const departure = startMissionField(accepted.run);
assert.ok(departure.ok, departure.reason);
const first = openNextContact(initializeMissionResources(departure.run));
const firstCheckpoint = saveFor(first, firstId, true);
const packed = process.env.DAWN_SPARTICUZ_CHROMIUM ? (await import('@sparticuz/chromium')).default : null;
const browser = await chromium.launch({ executablePath: process.env.DAWN_CHROMIUM_BIN || await packed?.executablePath(), args: packed?.args });
const evidence = { baseline, url, errors: [] };

try {
  const context = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  if (process.env.DAWN_HOSTED_BUILD_TRANSPORT) await serveHostedBuild(context, url);
  await context.addInitScript(({ saveKey, checkpointKey, run, checkpoint }) => {
    Math.random = () => .4;
    if (!localStorage.getItem(saveKey)) {
      localStorage.setItem(saveKey, JSON.stringify({ screen: 'squad', run }));
      localStorage.setItem(checkpointKey, JSON.stringify(checkpoint));
    }
  }, { saveKey, checkpointKey, run: first.run, checkpoint: firstCheckpoint });
  const a = await context.newPage();
  const b = await context.newPage();
  for (const page of [a, b]) {
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => evidence.errors.push(String(error)));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  }
  evidence.bundle = await a.locator('script[type="module"]').getAttribute('src');
  const exact = (page, name) => page.getByRole('button', { name, exact: true });
  const read = (page, key) => page.evaluate(key => localStorage.getItem(key), key);
  const combat = page => page.getByRole('navigation', { name: 'Combat commands' });
  const victory = page => page.getByRole('region', { name: 'Combat result' }).getByRole('heading', { name: 'Squad Victory' });
  async function resume(page) {
    await page.bringToFront();
    await exact(page, 'Continue').tap();
    await page.locator('button.m4-resume-battle').tap();
    await combat(page).waitFor();
  }
  async function command(page, label, type, tab, target) {
    await combat(page).getByRole('button', { name: type, exact: true }).tap();
    if (tab) await page.getByRole('navigation', { name: 'Fight disciplines' }).getByRole('button', { name: tab, exact: true }).tap();
    await page.locator('.m31-action-list button').filter({ has: page.getByText(label, { exact: true }) }).tap();
    if (target) {
      const card = page.locator(`.m3-fighter[data-actor-id="${target}"]`);
      if (!(await card.getAttribute('class')).includes('selected-target')) await card.tap();
    }
    await exact(page, 'Confirm Action').tap();
  }

  await resume(a);
  await b.evaluate(({ checkpointKey, staleId }) => {
    const checkpoint = JSON.parse(localStorage.getItem(checkpointKey));
    checkpoint.telemetry.id = staleId;
    localStorage.setItem(checkpointKey, JSON.stringify(checkpoint));
  }, { checkpointKey, staleId });
  await resume(b);
  assert.equal(JSON.parse(await read(b, checkpointKey)).telemetry.id, staleId);
  await a.bringToFront();
  const victim = firstCheckpoint.battle.combatants.find(actor => actor.side === 'enemy' && actor.hp > 0);
  await command(a, 'Straight Punch', 'Fight', 'Taijutsu', victim.id);
  await victory(a).waitFor();
  await a.waitForFunction(({ saveKey, firstId }) => JSON.parse(localStorage.getItem(saveKey)).run.combatGrowth?.appliedReportIds?.includes(firstId), { saveKey, firstId });
  const afterFirst = JSON.parse(await read(a, saveKey));
  assert.equal(afterFirst.run.missions.activeMission.resources.encountersCompleted, 1);
  assert.equal(afterFirst.run.combatGrowth.battlesCompleted, 1);
  assert.equal(afterFirst.run.jonin.techniqueUsage['Straight Punch'], 1);
  await a.screenshot({ path: `${output}/01-original-victory.jpg`, type: 'jpeg', quality: 85, scale: 'css' });

  const continued = continueAfterRoutineEncounter(afterFirst.run);
  const next = openNextContact(continued);
  const nextCheckpoint = saveFor(next, nextId);
  assert.notEqual(nextCheckpoint.identity, firstCheckpoint.identity);
  const staged = JSON.stringify({ ...afterFirst, run: next.run });
  const checkpointNextRaw = JSON.stringify(nextCheckpoint);
  await a.evaluate(({ saveKey, checkpointKey, staged, checkpointNextRaw }) => {
    localStorage.setItem(saveKey, staged);
    localStorage.setItem(checkpointKey, checkpointNextRaw);
  }, { saveKey, checkpointKey, staged, checkpointNextRaw });
  await b.bringToFront();
  await command(b, 'Guard', 'Tactics');
  await b.waitForFunction(() => document.querySelector('.m3-combat-layout .m3-fighter.current[data-actor-id]:not([data-actor-id="player-jonin"])'));
  await combat(b).waitFor();
  const afterStaleAction = JSON.parse(await read(b, checkpointKey));
  evidence.checkpointAfterStaleAction = afterStaleAction.identity;
  assert.equal(afterStaleAction.identity, baseline ? firstCheckpoint.identity : nextCheckpoint.identity);
  await command(b, 'Straight Punch', 'Fight', 'Taijutsu', victim.id);
  await victory(b).waitFor();
  if (baseline) {
    await b.waitForFunction(({ saveKey, staleId }) => JSON.parse(localStorage.getItem(saveKey)).run.combatGrowth?.appliedReportIds?.includes(staleId), { saveKey, staleId });
  }
  await b.screenshot({ path: `${output}/02-stale-tab-victory.jpg`, type: 'jpeg', quality: 85, scale: 'css' });
  const result = JSON.parse(await read(b, saveKey)).run;
  evidence.encountersCompleted = result.missions.activeMission.resources.encountersCompleted;
  evidence.battlesWithGrowth = result.combatGrowth.battlesCompleted;
  evidence.techniqueUsesCounted = result.combatGrowth.techniqueUses;
  evidence.combatReportIds = result.combatGrowth.appliedReportIds;
  evidence.joninStraightPunchUses = result.jonin.techniqueUsage['Straight Punch'];
  evidence.nextEncounterId = next.spec.id;
  evidence.checkpointAfterStaleVictory = JSON.parse(await read(b, checkpointKey))?.identity || null;
  assert.equal(evidence.encountersCompleted, baseline ? 2 : 1);
  assert.equal(evidence.battlesWithGrowth, baseline ? 2 : 1);
  assert.equal(evidence.techniqueUsesCounted, baseline ? 2 : 1);
  assert.deepEqual(evidence.combatReportIds, baseline ? [firstId, staleId] : [firstId]);
  if (!baseline) {
    assert.equal(await read(b, saveKey), staged);
    assert.equal(await read(b, checkpointKey), checkpointNextRaw);
  }
  assert.deepEqual(evidence.errors, []);
  console.log(JSON.stringify(evidence, null, 2));
} catch (error) {
  evidence.failure = error.stack || String(error);
  throw error;
} finally {
  await writeFile(`${output}/stale-tabs.json`, JSON.stringify(evidence, null, 2));
  await browser.close();
}
