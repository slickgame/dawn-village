import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { getTimelineEntries, playerAct } from '../../src/combat.js';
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
const viewport = { width: Number(process.env.DAWN_MOBILE_WIDTH || 390), height: Number(process.env.DAWN_MOBILE_HEIGHT || 844) };
await fs.mkdir(evidence, { recursive: true });
const browser = await chromium.launch({ executablePath, args: packagedChromium?.args });
const context = await browser.newContext({ ...devices['Pixel 7'], viewport, reducedMotion: 'reduce' });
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
const summary = page.getByRole('region', { name: 'Current and next turn' });
const fullOrder = page.getByRole('dialog', { name: 'Full turn order' });
const confirmAction = exactButton('Confirm Action');
const receipt = page.locator('.debrief-c');
const filedReceipt = page.locator('.debrief-c[data-report-finalized="true"]');
const squadTab = receipt.getByRole('tab', { name: 'Squad', exact: true });
const overviewTab = receipt.getByRole('tab', { name: 'Overview', exact: true });
const vitalityGain = () => filedReceipt.getByRole('region', { name: 'Squad Progress', exact: true })
  .getByRole('listitem').filter({ hasText: /Lena Mizori\s*·\s*Vitality/ })
  .getByText('+0.5', { exact: true });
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
      '.m193-turn-summary', '.m193-turn-event', '.m193-order-list', '.dv10-command-confirm button',
      '.debrief-c', '.dc-panel-scroll', '[aria-label="Squad Progress"]'];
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

function actionState(saved) {
  assert.ok(saved?.battle, 'Expected an active combat checkpoint');
  const { battle, telemetry } = saved;
  return {
    identity: saved.identity, actors: aliveTurn(battle), order: battle.order,
    turnIndex: battle.turnIndex, gauge: battle.gauge, log: battle.log, inventory: battle.inventory,
    supplies: battle.combatants.map(actor => [actor.id, actor.supplies]),
    commands: telemetry?.commands || []
  };
}

async function assertPreviewOnly(before) {
  // Give the render and checkpoint effects a chance to settle after the touch.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.deepEqual(actionState(await checkpoint()), before, 'Preview touch settled combat before Confirm Action');
  assert.equal(await confirmAction.isEnabled(), true);
}

async function checkDock(label) {
  await page.waitForFunction(expected => {
    const target = document.querySelector('.dv10-command-confirm .m193-dock-target');
    return target?.innerText.split('\n')[0].trim() === expected;
  }, label);
}

async function visibleBounds(locator, label) {
  const box = await locator.boundingBox();
  assert.ok(box && box.x >= 0 && box.y >= 0 &&
    box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1,
  `${label} should be in the same visible phone viewport, without scrolling to it: ${JSON.stringify(box)}`);
  const hit = await locator.evaluate(element => {
    const rect = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  });
  assert.ok(hit, `${label} is covered in the visible phone viewport`);
  return box;
}

function eventName(entry) {
  return entry.type === 'cast' ? entry.label : entry.actor.name;
}

function eventType(entry) {
  return entry.proposed ? 'projected' : entry.type;
}

async function checkTimeline(battle, actionId = null, { captureOrder = false } = {}) {
  const expected = getTimelineEntries(battle, actionId, currentActor(battle)?.id, 11);
  const events = summary.locator('.m193-turn-event');
  await summary.waitFor();
  assert.equal(await events.count(), 2);
  for (let index = 0; index < 2; index++) {
    const card = events.nth(index);
    const text = (await card.innerText()).replace(/\s+/g, ' ').trim();
    const entry = expected[index];
    assert.equal(await card.getAttribute('data-event-type'), eventType(entry));
    assert.match(text, index === 0 ? /\bNow\b/i : /\bNext\b/i);
    assert.ok(text.includes(eventName(entry)), `Expected ${eventName(entry)} in ${text}`);
    if (entry.type === 'cast') assert.match(text, /cast/i);
  }
  if (!captureOrder) return;
  await exactButton('Full Order').tap();
  await fullOrder.waitFor();
  const list = fullOrder.locator('.m193-order-list');
  await list.waitFor();
  const rows = list.locator('li');
  for (const [index, event] of expected.slice(0, 3).entries()) {
    const row = rows.nth(index);
    assert.equal(await row.getAttribute('data-event-type'), eventType(event));
    const text = (await row.innerText()).replace(/\s+/g, ' ').trim();
    assert.ok(text.includes(eventName(event)), `Expected ${eventName(event)} at Full Order position ${index + 1}`);
    if (event.type === 'cast') assert.match(text, /Jutsu Executes|Cast resolves/i);
  }
  metrics.fullOrder = { now: eventName(expected[0]), next: eventName(expected[1]), nextType: expected[1].type };
  await capture('03-roadblock-full-order');
  await fullOrder.getByRole('button', { name: 'Close', exact: true }).tap();
  await fullOrder.waitFor({ state: 'hidden' });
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

function expectedResolution(battle, choice) {
  // Match the browser fixture's combat roll while keeping the snapshot detached.
  const previous = Math.random;
  try {
    Math.random = () => .4;
    const target = choice.action.menu === 'Tactics' ? null : choice.target;
    return playerAct(structuredClone(battle), choice.action.id, target);
  } finally {
    Math.random = previous;
  }
}

async function tapCommand(choice, battle, { captureTarget = false, captureGuard = false } = {}) {
  await combatNav.getByRole('button', { name: choice.action.menu, exact: true }).tap();
  if (choice.action.menu === 'Fight') {
    await fightNav.getByRole('button', { name: choice.action.tab, exact: true }).tap();
  }
  if (captureTarget && await confirmAction.count()) {
    assert.equal(await confirmAction.isEnabled(), false, 'Fight selection should start without a valid confirmation');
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
    await checkDock(`Target: ${choice.targetName}`);
    if (captureTarget) {
      const before = actionState(await checkpoint());
      await target.tap();
      await assertPreviewOnly(before);
      await action.tap();
      await assertPreviewOnly(before);
      await target.tap();
      await assertPreviewOnly(before);
      assert.match(await target.getAttribute('class'), /selected-target/);
      metrics.targetConfirmation = await describeLayout();
      const targetBox = await visibleBounds(target, 'Selected enemy');
      const confirmBox = await visibleBounds(confirmAction, 'Confirm Action');
      assert.ok(confirmBox.height >= 44 && confirmBox.width >= 44, 'Confirm Action touch target must be at least 44 by 44 CSS pixels');
      metrics.targetConfirmation.target = targetBox;
      metrics.targetConfirmation.confirm = confirmBox;
      metrics.targetConfirmation.targetToConfirmPx = Math.round(confirmBox.y - targetBox.y);
      await capture('02-roadblock-target-confirm');
      await checkTimeline(battle, choice.action.id, { captureOrder: true });
    }
  }
  if (captureGuard) {
    await checkDock(`Self: ${choice.targetName}`);
    const before = actionState(await checkpoint());
    await action.tap();
    await assertPreviewOnly(before);
    await capture('04-roadblock-guard-preview');
  }
  const beforeConfirm = captureTarget || captureGuard ? (await checkpoint()).telemetry.commands.length : null;
  await confirmAction.tap();
  const warning = page.getByRole('dialog', { name: 'Interruption Risk' });
  if (await warning.isVisible()) await warning.getByRole('button', { name: 'Continue Casting', exact: true }).tap();
  await waitForBattleAction(battle);
  if (beforeConfirm !== null) {
    const recorded = await checkpoint();
    const commands = recorded.telemetry.commands;
    assert.equal(commands.length, beforeConfirm + 1, 'One confirmation should record one command');
    assert.equal(commands.at(-1).requestedId, choice.action.id);
    assert.equal(commands.at(-1).actorId, currentActor(battle).id);
    const expected = expectedResolution(battle, choice);
    assert.deepEqual(aliveTurn(recorded.battle), aliveTurn(expected), 'One confirmation should produce one normal engine resolution');
    assert.deepEqual(recorded.battle.gauge, expected.gauge, 'One confirmation should advance the combat gauge once');
    (metrics.confirmations ||= []).push({ action: choice.action.label, actor: currentActor(battle).name, recorded: 1 });
  }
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
    await checkTimeline((await checkpoint()).battle);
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
    const changedTarget = await tapCommand(selected, battle, { captureTarget, captureGuard: mandatory && selected.action.id === guard.id });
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
      await capture('05-roadblock-resumed');
      reloaded = true;
    }
  }
  await outcome.getByRole('heading', { name: 'Squad Victory' }).waitFor();
  if (mandatory) {
    assert.ok(reloaded, 'Expected checkpoint reload after credited Guard');
    assert.ok(targetCaptured, 'Expected visible target confirmation');
    assert.equal(metrics.fullOrder.nextType, 'cast', 'The roadblock sample should show a cast as the next event');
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
  assert.equal(metrics.device.width, viewport.width);
  assert.equal(metrics.device.height, viewport.height);
  assert.ok(metrics.device.touchPoints > 0);
  assert.equal(metrics.device.coarsePointer, true);

  await exactButton('New Game').tap();
  await page.getByRole('textbox', { name: 'Jōnin name' }).fill('Mika');
  await exactButton('Continue to disciplines').tap();
  await exactButton('Continue to specialty').tap();
  await exactButton('Continue to chakra nature').tap();
  await exactButton('Continue to techniques').tap();
  await exactButton('Continue to final review').tap();
  await exactButton('Begin Assignment').tap();
  await page.getByRole('dialog').getByRole('button', {name: 'Begin Assignment', exact: true}).tap();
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
  const ready = receipt.locator('.dc-file-state').getByText('Ready to file', { exact: true });
  await ready.waitFor();
  await visibleBounds(ready, 'Ready to file outcome');
  await squadTab.tap();
  await receipt.getByRole('tabpanel', { name: 'Squad', exact: true }).waitFor();
  assert.equal(await receipt.getByRole('heading', { name: 'Attribute gains', exact: true }).count(), 0);
  await overviewTab.tap();
  await capture('06-report-ready');
  await file.tap();
  const filedOutcome = filedReceipt.locator('.dc-outcome').filter({ hasText: /^Success$/i });
  await filedOutcome.waitFor();
  await filedReceipt.locator('.dc-pay-display').getByText(/350\s+ryō/).waitFor();
  await squadTab.tap();
  const growth = vitalityGain();
  await growth.waitFor();
  const filed = await readRun();
  assert.equal(filed.lastMissionReport.finalized, true);
  assert.equal(filed.lastMissionReport.outcome, 'Success');
  assert.equal(filed.missions.activeMission, null);
  assert.equal(filed.missions.history.filter(entry => entry.id === filed.lastMissionReport.id).length, 1);
  const vitality = filed.lastMissionReport.attributeGains.find(gain => gain.attribute === 'Vitality');
  assert.equal(vitality?.name, 'Lena Mizori');
  assert.equal(vitality.gain, 0.5);
  assert.equal(metrics.guard.hpBefore - metrics.guard.hpAfter, 15);
  metrics.debrief = await describeLayout();
  metrics.debrief.outcome = await visibleBounds(filedOutcome, 'Filed outcome');
  await growth.scrollIntoViewIfNeeded();
  metrics.debrief.gain = await visibleBounds(growth, 'Filed Vitality gain');
  await capture('07-filed-vitality');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await exactButton('Continue').tap();
  await missionNav().tap();
  await squadTab.tap();
  const reopenedGain = vitalityGain();
  await reopenedGain.waitFor();
  await reopenedGain.scrollIntoViewIfNeeded();
  await visibleBounds(reopenedGain, 'Reopened Vitality gain');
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
