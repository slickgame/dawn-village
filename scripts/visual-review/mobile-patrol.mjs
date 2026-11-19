import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { attackChoices, currentActor, guard, guardForesight, missionChoices, wait } from './patrol-mobile-fixture.mjs';

const require = createRequire(import.meta.url);
const dependencyRoot = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES;
const playwright = () => {
  if (dependencyRoot) return require(path.join(dependencyRoot, 'playwright'));
  try { return require('playwright'); }
  catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; return require('playwright-core'); }
};
const { chromium, devices } = playwright();
const target = process.env.DAWN_PLAYTEST_URL || 'https://dawn-village-playtest.vercel.app/';
const packagedChromium = process.env.DAWN_SPARTICUZ_CHROMIUM ? (await import('@sparticuz/chromium')).default : null;
const executablePath = process.env.DAWN_CHROMIUM_BIN || (packagedChromium ? await packagedChromium.executablePath() : dependencyRoot ? '/usr/bin/chromium' : undefined);
const evidence = process.env.DAWN_MOBILE_EVIDENCE || path.join(import.meta.dirname, 'evidence');
const campaignKey = 'dawn-village-m1-save';
const combatKey = 'dawn-village-m3-combat-checkpoint';
const logs = [];
const screenshots = [];
const exceptions = [];
const metrics = {};
await fs.mkdir(evidence, { recursive: true });
const browser = await chromium.launch({ executablePath, args: packagedChromium?.args });
const context = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
if (process.env.DAWN_HOSTED_BUILD_TRANSPORT) {
  const { serveHostedBuild } = await import('./hosted-build-transport.mjs');
  await serveHostedBuild(context, target);
}
const page = await context.newPage();
page.setDefaultTimeout(20000);
page.on('pageerror', error => exceptions.push(error.message));
await page.addInitScript(key => {
  Math.random = () => localStorage.getItem(key) ? .4 : .94;
}, campaignKey);

const exactButton = name => page.getByRole('button', { name, exact: true });
const namedButton = name => page.getByRole('button', { name });
const textCommand = caption => page.locator('.m31-action-list button').filter({ has: page.getByText(caption, { exact: true }) });
const combatNav = page.getByRole('navigation', { name: 'Combat commands' });
const fightNav = page.getByRole('navigation', { name: 'Fight disciplines' });
const outcome = page.locator('.m3-outcome');
const targetCard = id => page.locator(`.m3-fighter[data-actor-id="${id}"]`);
const missionNav = () => page.getByRole('navigation', { name: 'Village navigation' }).getByRole('button', { name: 'Mission Board', exact: true });
const read = key => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const readRun = async () => (await read(campaignKey)).run;
const checkpoint = () => read(combatKey);
const aliveTurn = b => b.combatants.map(a => [a.id, a.hp, a.chakra, a.conditionTurn, a.casting?.actionId, a.casting?.remainingSteps, a.missionAttributeEvidence]);

async function capture(name) {
  const filename = `${name}.jpg`;
  await page.screenshot({ path: path.join(evidence, filename), type: 'jpeg', quality: 86, scale: 'css' });
  screenshots.push(filename);
}

async function describeLayout() {
  return page.evaluate(() => {
    const selectors = ['.m31-turn-order', '.m31-turn-order > div', '.m31-turn-token', '.m3-battlefield',
      '.m3-fighter-row.enemies>.m3-fighter', '.m31-main-nav button', '.m31-action-list button',
      '.dv10-command-confirm button', '.dv14-report', '[aria-label="Attribute gains"]'];
    const dimensions = {};
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (!element) continue;
      const { width, height, left, top } = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      dimensions[selector] = { width, height, left, top, clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth, overflowX: style.overflowX, fontSize: style.fontSize };
    }
    return { viewport: { width: innerWidth, height: innerHeight, touchPoints: navigator.maxTouchPoints,
      coarsePointer: matchMedia('(pointer: coarse)').matches }, pageWidth: document.documentElement.scrollWidth, dimensions };
  });
}

async function waitForBattleAction(before, {allowOutcome = true} = {}) {
  const previous = JSON.stringify(aliveTurn(before));
  const checkpointChanged = page.waitForFunction(({ key, before, allowOutcome }) => {
    if (allowOutcome && document.querySelector('.m3-outcome')) return true;
    const next = JSON.parse(localStorage.getItem(key))?.battle;
    return !!next && JSON.stringify(next.combatants.map(a =>
      [a.id, a.hp, a.chakra, a.conditionTurn, a.casting?.actionId, a.casting?.remainingSteps, a.missionAttributeEvidence])) !== before;
  }, { key: combatKey, before: previous, allowOutcome });
  await checkpointChanged;
  if (await outcome.isVisible()) return;
  await Promise.race([combatNav.waitFor(), outcome.waitFor()]);
}

async function tapCommand(choice, battle, {captureTarget = false} = {}) {
  await combatNav.getByRole('button', { name: choice.action.menu, exact: true }).tap();
  if (choice.action.menu === 'Fight') {
    await fightNav.getByRole('button', { name: choice.action.tab, exact: true }).tap();
  }
  const action = textCommand(choice.action.label);
  if (await action.getAttribute('aria-pressed') !== 'true') await action.tap();
  let changedTarget = false;
  if (choice.action.menu === 'Fight') {
    const target = targetCard(choice.target);
    const selected = (await target.getAttribute('class')).includes('selected-target');
    if (!selected) {
      await target.tap();
      changedTarget = true;
    }
    await page.locator('.dv10-command-confirm').getByText(`Target: ${choice.targetName}`, { exact: true }).waitFor();
    if (captureTarget) {
      await target.scrollIntoViewIfNeeded();
      await capture('02-roadblock-target');
      await exactButton('Confirm Action').scrollIntoViewIfNeeded();
      await capture('03-roadblock-confirm');
      metrics.targetConfirmation = await describeLayout();
      const targetBox = await target.boundingBox();
      const confirmBox = await exactButton('Confirm Action').boundingBox();
      metrics.targetConfirmation.targetToConfirmPx = Math.round(confirmBox.y - targetBox.y);
    }
  }
  await exactButton('Confirm Action').tap();
  const warning = page.getByRole('dialog', { name: 'Interruption Risk' });
  if (await warning.isVisible()) await warning.getByRole('button', { name: 'Continue Casting', exact: true }).tap();
  await waitForBattleAction(battle);
  return changedTarget;
}

async function playEncounter(mandatory) {
  await namedButton(/^Standard Squad Formation/).tap();
  await exactButton('Enter Combat').tap();
  await combatNav.waitFor();
  await page.waitForFunction(key => !!JSON.parse(localStorage.getItem(key))?.battle, combatKey);
  const turns = [];
  let reloaded = false;
  let targetCaptured = false;
  if (mandatory) {
    await page.locator('.m31-turn-order').scrollIntoViewIfNeeded();
    metrics.turnOrder = await describeLayout();
    await capture('01-roadblock-turn-order');
  }
  for (let number = 0; number < 75 && !(await outcome.isVisible()); number++) {
    const saved = await checkpoint();
    assert.ok(saved?.battle, `Expected saved beat ${number}`);
    const battle = saved.battle;
    const active = currentActor(battle);
    assert.equal(active.side, 'ally');
    const guarded = mandatory && !reloaded ? guardForesight(battle) : null;
    const useWait = mandatory && !reloaded && active.kind === 'jonin' && number < 4;
    const choice = guarded || (useWait ? { action: wait, target: active.id, targetName: active.name } : attackChoices(battle)[0]);
    const selected = choice || { action: wait, target: active.id, targetName: active.name };
    const captureTarget = mandatory && selected.action.menu === 'Fight' && !targetCaptured;
    const changedTarget = await tapCommand(selected, battle, { captureTarget });
    if (captureTarget) targetCaptured = true;
    turns.push({ actor: active.name, command: selected.action.label, target: selected.targetName, changedTarget });
    if (selected.action.id === guard.id) {
      const afterGuard = await checkpoint();
      const defender = afterGuard.battle.combatants.find(a => a.id === active.id);
      assert.equal(defender.missionAttributeEvidence?.Vitality, true);
      metrics.guard = { actor: active.name, hpBefore: active.hp, hpAfter: defender.hp, chakra: defender.chakra };
      await page.reload({ waitUntil: 'domcontentloaded' });
      await exactButton('Continue').tap();
      await page.locator('button.m4-resume-battle').tap();
      await combatNav.waitFor();
      const resumed = await checkpoint();
      assert.equal(resumed.identity, afterGuard.identity);
      assert.deepEqual(aliveTurn(resumed.battle), aliveTurn(afterGuard.battle));
      assert.deepEqual(resumed.battle.order, afterGuard.battle.order);
      assert.equal(resumed.battle.turnIndex, afterGuard.battle.turnIndex);
      assert.deepEqual(resumed.battle.gauge, afterGuard.battle.gauge);
      assert.deepEqual(resumed.battle.log, afterGuard.battle.log);
      assert.equal(resumed.battle.combatants.find(a => a.id === active.id).missionAttributeEvidence?.Vitality, true);
      await capture('04-roadblock-resumed');
      reloaded = true;
    }
  }
  await outcome.getByRole('heading', { name: 'Squad Victory' }).waitFor();
  if (mandatory) {
    assert.ok(reloaded, 'Expected checkpoint reload after credited Guard');
    assert.ok(targetCaptured, 'Expected visible target confirmation');
    assert.ok(turns.some(turn => turn.changedTarget), 'Expected a touch to change the selected target');
  }
  logs.push({ event: mandatory ? 'roadblock' : 'lookout', turns, reloaded });
  await outcome.getByRole('button', { name: 'Return to Mission' }).tap();
  await exactButton('Continue Mission').tap();
}

try {
  await page.goto(target, { waitUntil: 'domcontentloaded' });
  const module = await page.locator('script[type="module"]').getAttribute('src');
  metrics.device = (await describeLayout()).viewport;
  assert.equal(metrics.device.width, 390);
  assert.ok(metrics.device.touchPoints > 0);
  assert.equal(metrics.device.coarsePointer, true);

  await exactButton('New Game').tap();
  await page.getByRole('textbox', { name: 'Jōnin name' }).fill('Mika');
  for (let step = 0; step < 4; step++) await exactButton('Continue →').tap();
  await exactButton('Confirm & Begin').tap();
  await exactButton('Begin Assignment').tap();
  for (let member = 0; member < 2; member++) await exactButton('Meet Next Student').tap();
  await exactButton('Accept Assignment').tap();
  const created = await readRun();
  assert.equal(created.jonin.name, 'Mika');
  assert.equal(created.seed, 'lantern-lantern-939999');
  assert.equal(created.squad.length, 3);
  await capture('00-squad-ready');
  console.log('Created a fresh squad on the touch viewport.');
  await missionNav().tap();
  await page.locator('button.dv14-contract').filter({ hasText: 'Lantern Road Patrol' }).tap();
  await exactButton('View Briefing').tap();
  await exactButton('Accept Mission').tap();
  await exactButton('Deploy Squad').tap();

  for (let stage = 0; stage < 18; stage++) {
    const run = await readRun();
    const mission = run.missions.activeMission;
    if (mission.fieldState.routeComplete) break;
    const contact = mission.routineEncounters.active;
    if (contact) { await playEncounter(contact.mandatory); continue; }
    const options = missionChoices(run);
    const candidate = options.find(o => o.label === 'Sensory sweep while moving') ||
      options.find(o => o.objectiveAction && !o.requirement) || options.find(o => !o.requirement) || options[0];
    assert.ok(candidate, 'Expected a field choice');
    await page.locator('button.m40b-choice').filter({ has: page.getByText(candidate.label, { exact: true }) }).tap();
    logs.push({ event: 'field', choice: candidate.label });
  }

  const file = exactButton('File Mission Report');
  await file.waitFor();
  await file.tap();
  const growth = page.getByRole('group', { name: 'Attribute gains' });
  await growth.getByText(/Vitality \+/).waitFor();
  const filed = await readRun();
  assert.equal(filed.lastMissionReport.finalized, true);
  assert.equal(filed.lastMissionReport.outcome, 'Success');
  assert.equal(filed.missions.activeMission, null);
  assert.equal(filed.missions.history.filter(entry => entry.id === filed.lastMissionReport.id).length, 1);
  const vitality = filed.lastMissionReport.attributeGains.find(gain => gain.attribute === 'Vitality');
  assert.equal(vitality?.name, 'Lena Mizori');
  assert.equal(vitality.gain, 0.5);
  assert.equal(metrics.guard.hpBefore - metrics.guard.hpAfter, 15);
  await growth.scrollIntoViewIfNeeded();
  metrics.debrief = await describeLayout();
  await capture('05-filed-vitality');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await exactButton('Continue').tap();
  await missionNav().tap();
  await page.getByRole('group', { name: 'Attribute gains' }).getByText(/Vitality \+/).waitFor();
  assert.equal(await file.count(), 0);
  assert.equal((await readRun()).missions.history.filter(entry => entry.id === filed.lastMissionReport.id).length, 1);
  assert.deepEqual(exceptions, []);
  assert.ok(Object.values(metrics).every(row => !row.pageWidth || row.pageWidth <= row.viewport.width));
  const result = { target, module, seed: created.seed, metrics, logs, screenshots, vitality,
    outcome: filed.lastMissionReport.outcome, economy: filed.lastMissionReport.reward, exceptions };
  await fs.writeFile(path.join(evidence, 'mobile-patrol.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  await capture('playthrough-stopped').catch(() => {});
  await fs.writeFile(path.join(evidence, 'mobile-patrol-partial.json'), JSON.stringify({ target, metrics, logs, screenshots, exceptions, error: String(error) }, null, 2));
  throw error;
} finally {
  await browser.close();
}
