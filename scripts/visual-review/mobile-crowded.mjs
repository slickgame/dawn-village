import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, devices } from 'playwright-core';
import packed from '@sparticuz/chromium';
import { makeCrowdedBandFixture, makeCrowdedFixture } from './crowded-fixture.mjs';
import { serveHostedBuild } from './hosted-build-transport.mjs';

const width = Number(process.env.DAWN_MOBILE_WIDTH || 390);
const height = Number(process.env.DAWN_MOBILE_HEIGHT || 844);
const landscape = width > height;
const target = process.env.DAWN_PLAYTEST_URL || 'https://dawn-village-playtest.vercel.app/';
const sourceDir = path.resolve(process.env.DAWN_SOURCE_DIR || path.join(import.meta.dirname, '../../src'));
const evidenceDir = path.resolve(process.env.DAWN_CROWDED_EVIDENCE || path.join(import.meta.dirname, 'evidence-crowded'));
const measureOnly = process.env.DAWN_MEASURE_ONLY === '1';
const captureOnly = process.env.DAWN_CAPTURE_ONLY || '';
const syntheticInsets = process.env.DAWN_SAFE_AREA === '1'
  ? landscape ? { top: 0, right: 42, bottom: 18, left: 42 } : { top: 24, right: 0, bottom: 20, left: 0 }
  : null;
const fixture = await (captureOnly === 'band' ? makeCrowdedBandFixture : makeCrowdedFixture)(sourceDir);
const { run, battle, identity, leaderId, partnerId, nextId, enemyIds, fusionChoice } = fixture;
const saveKey = 'dawn-village-m1-save';
const checkpointKey = 'dawn-village-m3-combat-checkpoint';

await mkdir(evidenceDir, { recursive: true });
const browser = await chromium.launch({ executablePath: await packed.executablePath(), args: packed.args });
const context = await browser.newContext({
  ...devices['Pixel 7'], viewport: { width, height }, reducedMotion: 'reduce'
});
const errors = [];
const evidence = { target, viewport: { width, height, landscape }, syntheticInsets, errors };
try {
  if (process.env.DAWN_HOSTED_BUILD_TRANSPORT) await serveHostedBuild(context, target);
  await context.addInitScript(({ run, battle, identity, saveKey, checkpointKey }) => {
    Math.random = () => .1;
    if (!localStorage.getItem(saveKey)) {
      localStorage.setItem(saveKey, JSON.stringify({ screen:'squad', run }));
      localStorage.setItem(checkpointKey, JSON.stringify({ version: 1, identity, battle }));
    }
  }, { run, battle, identity, saveKey, checkpointKey });
  const page = await context.newPage();
  if (syntheticInsets) {
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setSafeAreaInsetsOverride', { insets: syntheticInsets });
  }
  page.on('pageerror', error => errors.push(String(error)));
  page.setDefaultTimeout(15000);
  const shot = name => page.screenshot({ path: path.join(evidenceDir, name + '.jpg'), type: 'jpeg', quality: 87, scale: 'css' });
  const snapshot = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), checkpointKey);
  const exact = (name) => page.getByRole('button', { name, exact: true });
  const combatNav = page.getByRole('navigation', { name: 'Combat commands' });
  const fullOrder = exact('Full Order');
  const confirm = exact('Confirm Action');

  async function resume(initial = false) {
    if (initial) await page.goto(target, { waitUntil: 'domcontentloaded' });
    else await page.reload({ waitUntil: 'domcontentloaded' });
    await exact('Continue').tap();
    await page.locator('.m4-resume-battle').tap();
    await combatNav.waitFor();
  }

  async function returnToField() {
    const field = exact('Battlefield');
    if (await field.isVisible()) await field.tap();
    else await page.locator('.m3-battlefield').evaluate(el => el.scrollIntoView({ block:'start', behavior:'instant' }));
  }

  async function viewMetrics(ids) {
    return page.evaluate(ids => {
      const rect = el => {
        if (!el) return null;
        const box = el.getBoundingClientRect();
        return { x: box.x, y: box.y, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
      };
      const within = box => !!box && box.width > 0 && box.height > 0 &&
        box.x >= -1 && box.right <= innerWidth + 1 && box.y >= -1 && box.bottom <= innerHeight + 1;
      const centerAvailable = el => {
        if (!el) return false;
        const { x, y, width, height } = el.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, y + height / 2);
        return !!hit && el.contains(hit);
      };
      const dockEl = document.querySelector('.dv10-command-confirm');
      const confirmEl = dockEl?.querySelector('button');
      const targetEls = ids.map(id => document.querySelector(`.m3-fighter[data-actor-id="${CSS.escape(id)}"]`));
      const targets = targetEls.map(rect);
      const labels = [...document.querySelectorAll('.m3-fighter-copy')].map(rect);
      const inset = Object.fromEntries(['top','right','bottom','left'].map(side => {
        const probe = document.createElement('span');
        Object.assign(probe.style, { position: 'fixed', [side]: `env(safe-area-inset-${side}, 0px)` });
        document.body.append(probe);
        const value = Number.parseFloat(getComputedStyle(probe)[side]);
        probe.remove();
        return [side, value];
      }));
      const insideSafeArea = box => !!box && box.x >= inset.left - 1 &&
        box.right <= innerWidth - inset.right + 1 && box.y >= inset.top - 1 &&
        box.bottom <= innerHeight - inset.bottom + 1;
      const labelOverlap = labels.some((other, index) => labels.slice(index + 1).some(box =>
        Math.max(other.x, box.x) + 1 < Math.min(other.right, box.right) &&
        Math.max(other.y, box.y) + 1 < Math.min(other.bottom, box.bottom)));
      return {
        width: innerWidth, height: innerHeight, touch: matchMedia('(pointer:coarse)').matches,
        summary: rect(document.querySelector('.m193-turn-summary')),
        dock: rect(dockEl), dockPosition: dockEl ? getComputedStyle(dockEl).position : null,
        confirm: rect(confirmEl), confirmVisible: within(rect(confirmEl)) && centerAvailable(confirmEl),
        targets, targetsVisible: targets.every(within) && targetEls.every(centerAvailable),
        targetCount: document.querySelectorAll('.m3-fighter.selected-target').length,
        confirmSafe: insideSafeArea(rect(confirmEl)), targetsSafe: targets.every(insideSafeArea),
        labelOverlap, pageWidth: document.documentElement.scrollWidth, inset
      };
    }, ids);
  }

  await resume(true);
  evidence.bundle = await page.locator('script[type="module"]').getAttribute('src');
  evidence.viewport.coarse = await page.evaluate(() => matchMedia('(pointer:coarse)').matches);
  assert.equal(evidence.viewport.coarse, true);
  const member = (checkpoint, id) => checkpoint.battle.combatants.find(actor => actor.id === id);
  const starting = await snapshot();
  assert.equal(starting.identity, identity);

  if (!captureOnly || captureOnly === 'fan') {
    await page.getByRole('button', { name: 'Weapon Arts', exact: true }).tap();
    await page.locator('.m31-action-list button').filter({ hasText: 'Shuriken Fan' }).tap();
    const selectedIds = [enemyIds[0], enemyIds[2]];
    await page.getByLabel('Fan second target', { exact: true }).selectOption(selectedIds[1]);
    await returnToField();
    assert.equal(await page.locator('.m3-fighter.selected-target').count(), 2);
    evidence.fan = await viewMetrics(selectedIds);
    evidence.fan.dockText = await page.locator('.dv10-command-confirm').innerText();
    await shot('01-fan-targets-and-confirm');
    const beforePreview = await snapshot();
    await page.locator(`.m3-fighter[data-actor-id="${selectedIds[0]}"]`).tap();
    await page.waitForTimeout(80);
    const afterPreview = await snapshot();
    evidence.fan.retap = {
      before: member(beforePreview, leaderId).fanTargetIds,
      after: member(afterPreview, leaderId).fanTargetIds,
      spent: member(beforePreview, leaderId).supplies.Shuriken - member(afterPreview, leaderId).supplies.Shuriken
    };
    if (!measureOnly) assert.deepEqual(evidence.fan.retap, { before: selectedIds, after: selectedIds, spent: 0 });
    if (await page.locator('.m3-fighter.selected-target').count() !== 2) {
      await page.getByLabel('Fan second target', { exact: true }).selectOption(selectedIds[1]);
    }
    if (!measureOnly) {
      await page.locator('.m31-action-list button').filter({ hasText: 'Shuriken Fan' }).tap();
      await returnToField();
      const repeatedCommand = await snapshot();
      assert.deepEqual(member(repeatedCommand, leaderId).fanTargetIds, selectedIds);
      assert.equal(member(repeatedCommand, leaderId).supplies.Shuriken, member(starting, leaderId).supplies.Shuriken);
      assert.equal(repeatedCommand.battle.order[repeatedCommand.battle.turnIndex], leaderId);
      evidence.fan.repeatedCommandPreservedTurn = true;
    }
    const before = await snapshot();
    assert.equal(member(before, leaderId).supplies.Shuriken, member(starting, leaderId).supplies.Shuriken);
    assert.equal(await confirm.isEnabled(), true);
    await confirm.tap();
    await page.waitForFunction(({ key, id, start }) =>
      JSON.parse(localStorage.getItem(key))?.battle.combatants.find(a => a.id === id)?.supplies.Shuriken === start - 3,
    { key: checkpointKey, id: leaderId, start: member(starting, leaderId).supplies.Shuriken });
    const result = await snapshot();
    const hits = enemyIds.map(id => ({ id, damage: member(starting, id).hp - member(result, id).hp }));
    for (const hit of hits) assert.equal(hit.damage > 0, selectedIds.includes(hit.id), JSON.stringify(hits));
    evidence.fan.hits = hits;
    evidence.fan.shurikenSpent = member(starting, leaderId).supplies.Shuriken - member(result, leaderId).supplies.Shuriken;
    await shot('02-fan-battle-resolution');
    if (captureOnly !== 'fan') {
      // Start the fusion track with the same original roster in its own test state.
      await page.evaluate(({ key, identity, battle }) => {
        localStorage.setItem(key, JSON.stringify({ version: 1, identity, battle }));
      }, { key: checkpointKey, identity, battle });
      await resume();
    }
  }

  if (captureOnly === 'band') {
    const moveId = 'surging-current';
    const ids = [enemyIds[0], enemyIds[2]];
    await exact('Ninjutsu').tap();
    await page.locator('.m31-action-list button').filter({ hasText: 'Surging Current' }).tap();
    const options = page.locator('.dv53-fan').filter({ hasText: 'Choose 1–2 enemies' });
    await options.getByRole('checkbox', { name: member(starting, ids[1]).name + ' · Mid', exact: true }).tap();
    await returnToField();
    const picked = await snapshot();
    await page.locator(`.m3-fighter[data-actor-id="${ids[0]}"]`).tap();
    await page.waitForTimeout(80);
    const retapped = await snapshot();
    evidence.band = {
      before: member(picked, leaderId).bandTargetSelections?.[moveId],
      after: member(retapped, leaderId).bandTargetSelections?.[moveId],
      chakraSpent: member(picked, leaderId).chakra - member(retapped, leaderId).chakra,
      turnUnchanged: picked.battle.order[picked.battle.turnIndex] === retapped.battle.order[retapped.battle.turnIndex],
      layout: await viewMetrics(ids)
    };
    await shot('06-band-selection-after-retap');
    assert.deepEqual(evidence.band.before, ids);
    if (!measureOnly) {
      assert.deepEqual(evidence.band.after, ids);
      assert.equal(evidence.band.chakraSpent, 0);
      assert.equal(evidence.band.turnUnchanged, true);
    }
  }

  if (!captureOnly || captureOnly === 'fusion') {
    const fresh = await snapshot();
    assert.equal(member(fresh, leaderId).supplies.Kunai, member(starting, leaderId).supplies.Kunai);
    const queue = page.getByRole('region', { name: 'Paired fusion queue' });
    const prime = exact('Prime Shrapnel Cyclone');
    const partner = queue.getByLabel('Partner');
    await partner.selectOption(partnerId);
    await queue.getByLabel('Shared attack lane').selectOption(fusionChoice.band);
    const targets = queue.getByRole('group', { name: 'Shrapnel Cyclone targets' });
    for (const id of fusionChoice.targetIds) {
      await targets.getByRole('checkbox', { name: member(starting, id).name, exact: true }).tap();
    }
    assert.equal(await prime.isEnabled(), true);
    await prime.scrollIntoViewIfNeeded();
    evidence.fusion = await page.evaluate(() => {
      const el = [...document.querySelectorAll('button')].find(button => button.textContent === 'Prime Shrapnel Cyclone');
      const box = el.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      const dock = document.querySelector('.dv10-command-confirm')?.getBoundingClientRect();
      return { height: box.height, y: box.y, bottom: box.bottom, unobscured: !!hit && el.contains(hit),
        dockTop: dock?.y ?? null };
    });
    await shot('03-shrapnel-three-targets');
    const beforePrime = await snapshot();
    await prime.tap();
    const complete = exact('Complete Shrapnel Cyclone');
    await complete.waitFor();
    const primed = await snapshot();
    const queueRecord = primed.battle.queuedFusions?.find(row => row.partnerId === partnerId);
    assert.ok(queueRecord, 'Expected a primed Shrapnel record');
    assert.equal(member(primed, leaderId).supplies.Kunai, member(beforePrime, leaderId).supplies.Kunai);
    assert.equal(member(beforePrime, leaderId).chakra - member(primed, leaderId).chakra, queueRecord.primerCost);
    assert.equal(member(primed, partnerId).chakra, member(beforePrime, partnerId).chakra);
    evidence.fusion.initiallyPrimed = true;
    if (await fullOrder.isVisible()) {
      await fullOrder.tap();
      const modal = page.getByRole('dialog', { name: 'Full turn order' });
      const queueHints = await modal.locator('li').allTextContents();
      assert.ok(queueHints.some(text => text.includes('Complete Shrapnel Cyclone')));
      assert.ok(queueHints.some(text => text.includes('Shrapnel Cyclone primed · expires here')));
      evidence.fusion.queueHints = queueHints.filter(text => text.includes('Shrapnel Cyclone'));
      await shot('04-shrapnel-full-order');
      await modal.getByRole('button', { name: 'Close', exact: true }).tap();
    } else evidence.fusion.queueHints = [];

    await resume();
    await complete.waitFor();
    const restored = await snapshot();
    assert.equal(restored.identity, primed.identity);
    assert.deepEqual(restored.battle.queuedFusions, primed.battle.queuedFusions);
    const completeBefore = member(restored, partnerId).chakra;
    await complete.tap();
    await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key))?.battle.queuedFusionReceipts?.[id],
      { key: checkpointKey, id: queueRecord.id });
    const completed = await snapshot();
    const receipt = completed.battle.queuedFusionReceipts[queueRecord.id];
    const hits = fusionChoice.targetIds.map(id => ({ id, damage: member(beforePrime, id).hp - member(completed, id).hp }));
    for (const hit of hits) assert.ok(hit.damage > 0, JSON.stringify(hits));
    assert.equal(receipt.status, 'succeeded');
    assert.equal(completeBefore - member(completed, partnerId).chakra, queueRecord.partnerCost);
    assert.equal(member(restored, leaderId).supplies.Kunai - member(completed, leaderId).supplies.Kunai, queueRecord.kunaiCost);
    assert.equal(completed.battle.order[completed.battle.turnIndex], nextId);
    assert.equal(Object.keys(completed.battle.queuedFusionReceipts).filter(id => id === queueRecord.id).length, 1);
    evidence.fusion = { ...evidence.fusion, restored: true, hits, receipt: receipt.status, kunaiSpent: queueRecord.kunaiCost };
    await shot('05-shrapnel-released');
  }

  assert.deepEqual(errors, []);
  if (!measureOnly && evidence.fan) {
    assert.equal(evidence.fan.labelOverlap, false, 'Fighter labels overlap');
    assert.equal(evidence.fan.dockPosition, 'fixed', 'Confirm dock is not fixed');
    assert.ok(evidence.fan.targetsVisible, 'Chosen fighter cards are clipped or covered on the field');
    assert.ok(evidence.fan.confirmVisible, 'Confirm is clipped or covered on the field');
    assert.ok(evidence.fan.confirm.height >= 44, 'Confirm is smaller than 44px');
    if (syntheticInsets) {
      assert.deepEqual(evidence.fan.inset, syntheticInsets, 'Test browser did not apply the synthetic insets');
      assert.ok(evidence.fan.confirmSafe && evidence.fan.targetsSafe, 'A fighter or control intrudes into the synthetic safe area');
    }
  }
  if (!measureOnly && evidence.fusion) {
    assert.ok(evidence.fusion.unobscured, 'Prime button is occluded by the dock or timeline');
    assert.ok(evidence.fusion.queueHints.length >= 2, 'Full Order lost the fusion phase hints');
  }
  console.log(JSON.stringify(evidence, null, 2));
} catch (error) {
  evidence.failure = String(error.stack || error);
  console.error(evidence.failure);
  process.exitCode = 1;
} finally {
  await writeFile(path.join(evidenceDir, 'crowded-battle.json'), JSON.stringify(evidence, null, 2) + '\n');
  await browser.close();
}
