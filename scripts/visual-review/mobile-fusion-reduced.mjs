import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, devices } from 'playwright-core';
import { getCurrentActor, getItemPreview } from '../../src/combat.js';
import { buildMissionReport } from '../../src/missionPersistence.js';
import { formationBandOf } from '../../src/formation.js';
import { trainedSuppressionRun, joninId, recipeId } from './bandit-cancellation-fixtures.mjs';
import { attackChoices, missionChoices, wait } from './patrol-mobile-fixture.mjs';
import { serveHostedBuild } from './hosted-build-transport.mjs';

const target = process.env.DAWN_PLAYTEST_URL || 'https://dawn-village-playtest.vercel.app/';
const width = Number(process.env.DAWN_MOBILE_WIDTH || 390);
const height = Number(process.env.DAWN_MOBILE_HEIGHT || 844);
const baseline = process.env.DAWN_FUSION_BASELINE === '1';
const evidenceDir = path.resolve(process.env.DAWN_MOBILE_EVIDENCE || path.join(import.meta.dirname, 'evidence-reduced'));
const { run, offer, studentId, pairKey, knowledgeKey } = trainedSuppressionRun({ seed: 'suppression-audit-6' });
const student = run.squad.find(member => member.id === studentId);
const beforeDrill = run.comboKnowledge[knowledgeKey].drill;
const saveKey = 'dawn-village-m1-save';
const checkpointKey = 'dawn-village-m3-combat-checkpoint';
const fusionLabel = 'Shrapnel Cyclone';

assert.ok(offer);
await mkdir(evidenceDir, { recursive: true });
const packed = process.env.DAWN_SPARTICUZ_CHROMIUM ? (await import('@sparticuz/chromium')).default : null;
const browser = await chromium.launch({ executablePath: process.env.DAWN_CHROMIUM_BIN || await packed?.executablePath(), args: packed?.args });
const evidence = { target, viewport: { width, height }, baseline, mission: { id: offer.id, title: offer.title, rank: offer.rank },
  pair: { names: [run.jonin.name, student.name], chemistry: run.pairChemistry[pairKey], drillBefore: beforeDrill },
  route: [], turns: [], screenshots: [], errors: [] };

try {
  const context = await browser.newContext({ ...devices['Pixel 7'], viewport: { width, height }, reducedMotion: 'reduce' });
  if (process.env.DAWN_HOSTED_BUILD_TRANSPORT) await serveHostedBuild(context, target);
  await context.addInitScript(({ run, saveKey }) => {
    // Select a reproducible synchronization miss through the original random draw.
    // All subsequent tape samples and ordinary actions use the usual fixture roll.
    let missNextSynchronization = false;
    addEventListener('click', event => {
      if (event.target.closest('button')?.textContent.trim() === 'Prime Shrapnel Cyclone') missNextSynchronization = true;
    }, { capture: true });
    Math.random = () => {
      const roll = missNextSynchronization ? .98 : .55;
      missNextSynchronization = false;
      return roll;
    };
    if (!localStorage.getItem(saveKey)) localStorage.setItem(saveKey, JSON.stringify({ screen: 'squad', run }));
  }, { run, saveKey });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => evidence.errors.push(String(error)));
  const exact = name => page.getByRole('button', { name, exact: true });
  const combatNav = page.getByRole('navigation', { name: 'Combat commands' });
  const fightNav = page.getByRole('navigation', { name: 'Fight disciplines' });
  const outcome = page.locator('.m3-outcome');
  const receipt = page.locator('.debrief-c[data-report-finalized="true"]');
  const receiptSuccess = receipt.locator('.dc-outcome').filter({ hasText: /^Success$/i });
  const moveButton = name => page.locator('.m31-action-list button').filter({ has: page.getByText(name, { exact: true }) });
  const read = key => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  const readRun = async () => (await read(saveKey)).run;
  const checkpoint = () => read(checkpointKey);
  const fightActor = (battle, id) => battle.combatants.find(actor => actor.id === id);

  async function capture(name) {
    const file = `${name}.jpg`;
    await page.screenshot({ path: path.join(evidenceDir, file), type: 'jpeg', quality: 85, scale: 'css' });
    evidence.screenshots.push(file);
  }

  async function openBoard() {
    await page.getByRole('navigation', { name: 'Village navigation' }).getByRole('button', { name: 'Mission Board', exact: true }).tap();
  }

  async function advanceRoute() {
    const saved = await readRun();
    const choices = missionChoices(saved);
    const choice = choices.find(option => !option.requirement && !option.fieldChakraCost) || choices[0];
    assert.ok(choice, 'Expected a valid field choice');
    const button = page.locator('button.m40b-choice').filter({ has: page.getByText(choice.label, { exact: true }) });
    if (!(await button.count())) await page.getByRole('button', { name: /^Other approaches/ }).tap();
    await button.tap();
    evidence.route.push(choice.label);
  }

  async function takeTurn(saved) {
    const battle = saved.battle;
    const actor = getCurrentActor(battle);
    const injured = battle.combatants.filter(member => member.side === 'ally' && member.hp > 0 &&
      member.hp <= 58 && member.maxHp - member.hp >= 38).sort((a, b) => a.hp - b.hp)[0];
    const heal = injured && battle.inventory['first-aid-kit'] > 0 && getItemPreview(battle, actor.id, 'first-aid-kit', injured.id);
    const attack = attackChoices(battle).find(candidate => !['cutting-gale', 'kunai-fan'].includes(candidate.action.id));
    const choice = heal ? { action: { menu: 'Items', label: 'First Aid Kit' }, target: injured.id }
      : attack || { action: wait, target: actor.id };
    const { action, target: targetId } = choice;
    evidence.turns.push({ actor: actor.name, action: action.label, target: fightActor(battle, targetId).name });
    console.log(`${actor.name} uses ${action.label}.`);
    await combatNav.getByRole('button', { name: action.menu, exact: true }).tap();
    if (action.menu === 'Fight') await fightNav.getByRole('button', { name: action.tab, exact: true }).tap();
    const card = moveButton(action.label);
    if (await card.getAttribute('aria-pressed') !== 'true') await card.tap();
    if (action.menu !== 'Tactics') {
      const targetCard = page.locator(`.m3-fighter[data-actor-id="${targetId}"]`);
      if (!(await targetCard.getAttribute('class')).includes('selected-target')) await targetCard.tap();
    }
    await exact('Confirm Action').tap();
    const warning = page.getByRole('dialog', { name: 'Interruption Risk' });
    if (await warning.isVisible()) await warning.getByRole('button', { name: 'Continue Casting', exact: true }).tap();
    await page.waitForFunction(({ key, previous }) => {
      const current = JSON.parse(localStorage.getItem(key))?.battle;
      return !!document.querySelector('.m3-outcome') || !!current && JSON.stringify(current.gauge) !== previous;
    }, { key: checkpointKey, previous: JSON.stringify(battle.gauge) });
    await Promise.race([combatNav.waitFor(), outcome.waitFor()]);
  }

  try {
    await page.goto(target, { waitUntil: 'domcontentloaded' });
    evidence.bundle = await page.locator('script[type="module"]').getAttribute('src');
    assert.equal(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), true);
    await exact('Continue').tap();
    await openBoard();
    await exact('C Rank').tap();
    await page.locator('button.dv14-contract').filter({ hasText: offer.title }).tap();
    await exact('View Briefing').tap();
    await exact('Accept Mission').tap();
    await exact('Deploy Squad').tap();

    for (let step = 0; step < 12 && !(await readRun()).missions.activeMission.routineEncounters.active; step++) await advanceRoute();
    const contact = page.locator('.m41a-contact.reveal');
    await contact.waitFor();
    assert.match(await contact.innerText(), /C-Rank[\s\S]*Bandit Suppression[\s\S]*Required/);
    await capture('00-c-rank-contact');
    const prepared = page.getByRole('button', { name: /^Prepared Opening/ });
    if (await prepared.isEnabled()) await prepared.tap();
    else await page.getByRole('button', { name: /^Jonin Overwatch/ }).tap();
    await page.getByRole('heading', { name: 'Bandit Leader Confrontation', exact: true }).waitFor();
    await exact('Enter Combat').tap();
    await combatNav.waitFor();
    const opening = await checkpoint();
    const battle = opening.battle;
    const enemies = battle.combatants.filter(actor => actor.side === 'enemy');
    assert.equal(battle.missionEncounter.trueThreatRank, 'C');
    assert.equal(enemies.length, 3);
    assert.equal(enemies.filter(actor => actor.role === 'Leader' && actor.elite).length, 1);
    assert.equal(getCurrentActor(battle).id, joninId);
    assert.ok(enemies.every(actor => formationBandOf(actor) === 'Front'));
    const encounterKey = JSON.stringify([offer.id, battle.missionEncounter.id]);
    evidence.encounterId = battle.missionEncounter.id;

    const queue = page.getByRole('region', { name: 'Paired fusion queue' });
    await queue.getByLabel('Partner').selectOption(studentId);
    await queue.getByLabel('Shared attack lane').selectOption('Front');
    const targets = queue.getByRole('group', { name: `${fusionLabel} targets` });
    for (const enemy of enemies) await targets.getByRole('checkbox', { name: enemy.name, exact: true }).tap();
    const prime = exact(`Prime ${fusionLabel}`);
    assert.equal(await prime.isEnabled(), true);
    const projected = queue.locator('p').filter({ hasText: 'Projected order' });
    evidence.projectedOrder = (await projected.allTextContents()).join(' ').trim();
    assert.ok(evidence.projectedOrder.includes(`${student.name} can complete the fusion before Mika acts again`));
    await prime.scrollIntoViewIfNeeded();
    await capture('01-prime-queue');
    await prime.tap();

    const complete = exact(`Complete ${fusionLabel}`);
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.battle.queuedFusions?.length, checkpointKey);
    await combatNav.waitFor();
    for (let turn = 0; turn < 10 && getCurrentActor((await checkpoint()).battle).id !== studentId; turn++) {
      const pending = await checkpoint();
      assert.equal(pending.battle.queuedFusions[0]?.status, 'primed');
      await takeTurn(pending);
    }
    await complete.waitFor();
    const primed = await checkpoint();
    const reservation = primed.battle.queuedFusions.find(row => row.status === 'primed');
    assert.ok(reservation);
    assert.equal(reservation.recipeId, recipeId);
    assert.equal(reservation.partnerId, studentId);
    assert.equal(reservation.randomTape[0], .98);
    assert.ok(reservation.math.successChance < reservation.randomTape[0] * 100);
    assert.equal(getCurrentActor(primed.battle).id, studentId);
    assert.equal(fightActor(primed.battle, joninId).chakra, fightActor(battle, joninId).chakra - reservation.primerCost);
    assert.equal(fightActor(primed.battle, studentId).chakra, fightActor(battle, studentId).chakra);
    assert.equal(fightActor(primed.battle, studentId).supplies.Kunai, fightActor(battle, studentId).supplies.Kunai);
    evidence.summary = await page.getByRole('region', { name: 'Current and next turn' }).innerText();
    const now = page.locator('.m193-turn-summary [aria-current="step"]');
    assert.match(await now.innerText(), new RegExp(`NOW[\\s\\S]*${student.name}[\\s\\S]*Complete Shrapnel Cyclone`));
    const order = page.getByRole('dialog', { name: 'Full turn order' });
    await exact('Full Order').tap();
    const rows = await order.locator('li').allTextContents();
    evidence.fullOrder = {
      completion: rows.filter(row => row.includes('Complete Shrapnel Cyclone')),
      expiration: rows.filter(row => row.includes('Shrapnel Cyclone primed · expires here')),
    };
    assert.equal(evidence.fullOrder.completion.length, 1);
    assert.equal(evidence.fullOrder.expiration.length, 1);
    assert.match(evidence.fullOrder.completion[0], new RegExp(student.name));
    assert.match(evidence.fullOrder.expiration[0], /Mika/);
    await capture('02-full-order');
    await order.getByRole('button', { name: 'Close', exact: true }).tap();

    await page.reload({ waitUntil: 'domcontentloaded' });
    await exact('Continue').tap();
    await page.locator('button.m4-resume-battle').tap();
    await complete.waitFor();
    const restored = await checkpoint();
    assert.equal(restored.identity, primed.identity);
    assert.deepEqual(restored.battle.queuedFusions, primed.battle.queuedFusions);
    assert.equal((await readRun()).comboKnowledge[knowledgeKey].drill, beforeDrill);
    await complete.scrollIntoViewIfNeeded();
    await capture('03-complete-after-reload');
    await complete.tap();
    await page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key))?.battle.queuedFusionReceipts?.[id],
      { key: checkpointKey, id: reservation.id });
    await combatNav.waitFor();
    const afterRelease = await checkpoint();
    const resolved = afterRelease.battle;
    const resolution = resolved.queuedFusionReceipts[reservation.id];
    assert.equal(resolution.status, 'failed');
    assert.equal(resolution.reason, 'synchronization');
    assert.deepEqual(resolution.releasedRoles, ['primer', 'partner']);
    assert.equal(fightActor(resolved, joninId).chakra, fightActor(primed.battle, joninId).chakra);
    assert.equal(fightActor(resolved, studentId).chakra, fightActor(primed.battle, studentId).chakra - reservation.partnerCost);
    assert.equal(fightActor(resolved, studentId).supplies.Kunai, fightActor(primed.battle, studentId).supplies.Kunai - reservation.kunaiCost);
    assert.deepEqual(resolution.effects.fallback.map(component => component.componentId), ['cutting-gale', 'kunai-fan']);
    for (const component of resolution.effects.fallback) {
      assert.deepEqual(component.targets.map(hit => hit.id), enemies.map(enemy => enemy.id));
      assert.ok(component.targets.every(hit => hit.damage > 0));
    }
    assert.equal(Object.keys(resolved.queuedFusionReceipts).length, 1);
    assert.equal((await readRun()).comboKnowledge[knowledgeKey].drill, beforeDrill);
    evidence.fusion = { costs: { primerChakra: reservation.primerCost, partnerChakra: reservation.partnerCost, kunai: reservation.kunaiCost },
      outcome: resolution, reloaded: true };

    const notice = page.getByRole('region', { name: 'Paired fusion outcome' });
    if (baseline) assert.equal(await notice.count(), 0);
    else {
      const copy = await notice.innerText();
      assert.match(copy, /Shrapnel Cyclone released reduced effects/i);
      assert.match(copy, /The pair fell out of sync/i);
      assert.match(copy, /Cutting Gale[\s\S]*Kunai Fan[\s\S]*released at reduced strength/i);
      assert.ok(copy.includes(`${reservation.primerCost} Chakra spent`));
      assert.ok(copy.includes(`${reservation.kunaiCost} Kunai spent`));
      evidence.notice = copy;
      await capture('04-reduced-release-notice');
    }
    await exact('Battle Log').tap();
    const logText = baseline ? 'Shrapnel Cyclone releases reduced effects' : 'Shrapnel Cyclone released reduced effects';
    const line = page.locator('.m3-log p').filter({ hasText: logText });
    await line.scrollIntoViewIfNeeded();
    evidence.log = await line.innerText();
    if (!baseline) assert.match(evidence.log, /The pair fell out of sync\.[\s\S]*Cutting Gale and Kunai Fan released at reduced strength\./);
    if (baseline) await capture('04-baseline-battle-log');
    await exact('Collapse').tap();

    await page.reload({ waitUntil: 'domcontentloaded' });
    await exact('Continue').tap();
    await page.locator('button.m4-resume-battle').tap();
    await combatNav.waitFor();
    const recoveredRelease = await checkpoint();
    assert.equal(recoveredRelease.identity, afterRelease.identity);
    assert.deepEqual(recoveredRelease.battle.queuedFusionReceipts, afterRelease.battle.queuedFusionReceipts);
    assert.equal(fightActor(recoveredRelease.battle, joninId).chakra, fightActor(resolved, joninId).chakra);
    assert.equal(fightActor(recoveredRelease.battle, studentId).chakra, fightActor(resolved, studentId).chakra);
    assert.equal(fightActor(recoveredRelease.battle, studentId).supplies.Kunai, fightActor(resolved, studentId).supplies.Kunai);
    for (const enemy of enemies) assert.equal(fightActor(recoveredRelease.battle, enemy.id).hp, fightActor(resolved, enemy.id).hp);
    assert.equal(await complete.count(), 0);
    evidence.fusion.releaseSurvivedReload = true;
    if (!baseline) {
      assert.equal(await notice.innerText(), evidence.notice);
      await capture('05-reduced-release-after-reload');
      await exact('Dismiss combo outcome').tap();
      await notice.waitFor({ state: 'hidden' });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await exact('Continue').tap();
      await page.locator('button.m4-resume-battle').tap();
      await combatNav.waitFor();
      assert.equal(await notice.count(), 0);
      evidence.noticeDismissalPersisted = true;
    }

    for (let turn = 0; turn < 60 && !(await outcome.isVisible()); turn++) await takeTurn(await checkpoint());
    await outcome.getByRole('heading', { name: 'Squad Victory' }).waitFor();
    assert.equal(await outcome.getByRole('group', { name: 'Combination Drill' }).count(), 0);
    const settled = await readRun();
    assert.equal(settled.comboKnowledge[knowledgeKey].drill, beforeDrill);
    assert.deepEqual(settled.missionComboDrillReceipts, { [encounterKey]: {} });
    evidence.pair.drillAfterEncounter = settled.comboKnowledge[knowledgeKey].drill;
    await outcome.scrollIntoViewIfNeeded();
    await capture('06-victory-summary');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await exact('Continue').tap();
    await openBoard();
    const recovered = await readRun();
    assert.equal(recovered.comboKnowledge[knowledgeKey].drill, beforeDrill);
    assert.deepEqual(recovered.missionComboDrillReceipts, settled.missionComboDrillReceipts);
    await exact('Continue Mission').tap();
    for (let step = 0; step < 12 && !(await readRun()).missions.activeMission.fieldState.routeComplete; step++) await advanceRoute();
    const beforeFile = await readRun();
    const expected = buildMissionReport(beforeFile);
    assert.equal(expected.outcome, 'Success');
    assert.equal(expected.routineContacts.victories, 1);
    await exact('File Mission Report').tap();
    await receiptSuccess.waitFor();
    const filed = await readRun();
    assert.equal(filed.ryo - beforeFile.ryo, expected.reward.total);
    assert.equal(filed.comboKnowledge[knowledgeKey].drill, beforeDrill);
    assert.deepEqual(filed.missionComboDrillReceipts, settled.missionComboDrillReceipts);
    assert.equal(filed.rewardJournal.settled[offer.id], true);
    assert.equal(filed.missions.history.filter(report => report.missionId === offer.id).length, 1);
    evidence.filed = { reportId: filed.lastMissionReport.id, payout: expected.reward.total, drill: filed.comboKnowledge[knowledgeKey].drill };
    await receipt.scrollIntoViewIfNeeded();
    await capture('07-filed-victory');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await exact('Continue').tap();
    await openBoard();
    await receiptSuccess.waitFor();
    const reopened = await readRun();
    assert.equal(reopened.ryo, filed.ryo);
    assert.equal(reopened.comboKnowledge[knowledgeKey].drill, beforeDrill);
    assert.deepEqual(reopened.missionComboDrillReceipts, settled.missionComboDrillReceipts);
    assert.deepEqual(evidence.errors, []);
    console.log(`${offer.title}: ${expected.reward.total} ryō, both reduced components released, Drill stayed ${beforeDrill}.`);
  } catch (error) {
    await capture('stopped').catch(() => {});
    throw error;
  }
} catch (error) {
  evidence.failure = error.stack || String(error);
  throw error;
} finally {
  await writeFile(path.join(evidenceDir, 'mobile-fusion-reduced.json'), `${JSON.stringify(evidence, null, 2)}\n`);
  await browser.close();
}
