import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, devices } from 'playwright-core';
import { getAvailableActions, getCurrentActor, getItemPreview } from '../../src/combat.js';
import { buildMissionReport } from '../../src/missionPersistence.js';
import { formationBandOf } from '../../src/formation.js';
import { trainedSuppressionRun, joninId, recipeId } from './bandit-cancellation-fixtures.mjs';
import { attackChoices, missionChoices, wait } from './patrol-mobile-fixture.mjs';
import { serveHostedBuild } from './hosted-build-transport.mjs';

const target = process.env.DAWN_PLAYTEST_URL || 'https://dawn-village-playtest.vercel.app/';
const width = Number(process.env.DAWN_MOBILE_WIDTH || 390);
const height = Number(process.env.DAWN_MOBILE_HEIGHT || 844);
const baseline = process.env.DAWN_FUSION_BASELINE === '1';
const scenario = process.env.DAWN_FUSION_SCENARIO || 'late';
const scenarios = {
  late: { ordinal: 2, roll: .55, waitingTurns: 4, reason: 'primer-next-turn', status: 'cancelled' },
  hostile: { ordinal: 0, roll: .4, waitingTurns: 0, reason: 'hostile-impact', status: 'interrupted' },
};
const selected = scenarios[scenario];
assert.ok(selected, 'Expected a late or hostile scenario');
const evidenceDir = path.resolve(process.env.DAWN_MOBILE_EVIDENCE || path.join(import.meta.dirname, `evidence-${scenario}`));
const { run, offer, studentId, pairKey, knowledgeKey } = trainedSuppressionRun({ seed: 'suppression-audit-2', ordinal: selected.ordinal });
const student = run.squad.find(member => member.id === studentId);
const beforeDrill = run.comboKnowledge[knowledgeKey].drill;
const saveKey = 'dawn-village-m1-save';
const checkpointKey = 'dawn-village-m3-combat-checkpoint';
const fusionLabel = 'Shrapnel Cyclone';

assert.ok(offer);
await mkdir(evidenceDir, { recursive: true });
const packed = process.env.DAWN_SPARTICUZ_CHROMIUM ? (await import('@sparticuz/chromium')).default : null;
const browser = await chromium.launch({ executablePath: process.env.DAWN_CHROMIUM_BIN || await packed?.executablePath(), args: packed?.args });
const evidence = { target, viewport: { width, height }, baseline, scenario, mission: { id: offer.id, title: offer.title, rank: offer.rank },
  pair: { names: [run.jonin.name, student.name], chemistry: run.pairChemistry[pairKey], drillBefore: beforeDrill },
  route: [], turns: [], screenshots: [], errors: [] };

try {
  const context = await browser.newContext({ ...devices['Pixel 7'], viewport: { width, height }, reducedMotion: 'reduce' });
  if (process.env.DAWN_HOSTED_BUILD_TRANSPORT) await serveHostedBuild(context, target);
  await context.addInitScript(({ run, saveKey, roll }) => {
    Math.random = () => roll;
    if (!localStorage.getItem(saveKey)) localStorage.setItem(saveKey, JSON.stringify({ screen: 'squad', run }));
  }, { run, saveKey, roll: selected.roll });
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

  async function takeTurn(saved, withNotice = false) {
    const battle = saved.battle;
    const actor = getCurrentActor(battle);
    if (actor.id === studentId && Object.values(battle.queuedFusionReceipts || {}).some(row => row.reason === selected.reason)) {
      const available = getAvailableActions(actor, battle);
      if (available.some(action => action.id === 'kunai-fan' && !action.disabled)) evidence.partnerKunaiFanAvailable = true;
    }
    const injured = battle.combatants.filter(member => member.side === 'ally' && member.hp > 0 &&
      member.hp <= 58 && member.maxHp - member.hp >= 38).sort((a, b) => a.hp - b.hp)[0];
    const heal = injured && battle.inventory['first-aid-kit'] > 0 && getItemPreview(battle, actor.id, 'first-aid-kit', injured.id);
    const attack = attackChoices(battle).find(choice => !['cutting-gale', 'kunai-fan'].includes(choice.action.id));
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
    const confirm = exact('Confirm Action');
    if (withNotice) {
      const notice = page.getByRole('region', { name: 'Paired fusion outcome' });
      const box = await confirm.boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= height && box.height >= 44);
      assert.equal(await notice.isVisible(), true);
      await confirm.tap({ trial: true });
      await capture('04a-ordinary-action-with-notice');
    }
    await confirm.tap();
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
    const initialBattle = opening.battle;
    assert.equal(initialBattle.missionEncounter.trueThreatRank, 'C');
    const enemies = initialBattle.combatants.filter(actor => actor.side === 'enemy');
    assert.equal(enemies.length, 3);
    assert.equal(enemies.filter(actor => actor.role === 'Leader' && actor.elite).length, 1);
    assert.ok(enemies.every(actor => formationBandOf(actor) === 'Front'));
    for (let turn = 0; turn < selected.waitingTurns; turn++) await takeTurn(await checkpoint());
    const battle = (await checkpoint()).battle;
    assert.equal(getCurrentActor(battle).id, joninId);
    const encounterKey = JSON.stringify([offer.id, battle.missionEncounter.id]);
    evidence.encounterId = battle.missionEncounter.id;

    const queue = page.getByRole('region', { name: 'Paired fusion queue' });
    await queue.getByLabel('Partner').selectOption(studentId);
    await queue.getByLabel('Shared attack lane').selectOption('Front');
    const targets = queue.getByRole('group', { name: `${fusionLabel} targets` });
    for (const enemy of enemies.filter(enemy => fightActor(battle, enemy.id).hp > 0)) {
      await targets.getByRole('checkbox', { name: enemy.name, exact: true }).tap();
    }
    const prime = exact(`Prime ${fusionLabel}`);
    assert.equal(await prime.isEnabled(), true);
    const projected = queue.locator('p').filter({ hasText: 'Projected order' });
    evidence.projectedOrder = (await projected.allTextContents()).join(' ').trim();
    assert.ok(evidence.projectedOrder.includes(scenario === 'late'
      ? `Mika acts again before ${student.name} can complete`
      : `${student.name} can complete the fusion before Mika acts again`));
    await prime.scrollIntoViewIfNeeded();
    await capture('01-prime-queue');
    await prime.tap();

    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.battle.queuedFusions?.length, checkpointKey);
    await combatNav.waitFor();
    let current = await checkpoint();
    const reservation = current.battle.queuedFusions[0];
    assert.equal(reservation.recipeId, recipeId);
    assert.equal(reservation.partnerId, studentId);
    if (scenario === 'late') {
      assert.equal(reservation.status, 'primed');
      const order = page.getByRole('dialog', { name: 'Full turn order' });
      await exact('Full Order').tap();
      const rows = await order.locator('li').allTextContents();
      assert.equal(rows.filter(row => row.includes('Complete Shrapnel Cyclone')).length, 0);
      assert.equal(rows.filter(row => row.includes('Shrapnel Cyclone primed · expires here')).length, 1);
      await capture('02-deadline-in-full-order');
      await order.getByRole('button', { name: 'Close', exact: true }).tap();
      await page.reload({ waitUntil: 'domcontentloaded' });
      await exact('Continue').tap();
      await page.locator('button.m4-resume-battle').tap();
      await combatNav.waitFor();
      const restored = await checkpoint();
      assert.equal(restored.identity, current.identity);
      assert.deepEqual(restored.battle.queuedFusions, current.battle.queuedFusions);
      evidence.reloadedWhilePrimed = true;
      current = restored;
    }
    for (let turn = 0; turn < 10 && !current.battle.queuedFusionReceipts?.[reservation.id]; turn++) {
      assert.notEqual(getCurrentActor(current.battle).id, studentId, 'The partner must not receive a completion turn');
      await takeTurn(current);
      current = await checkpoint();
    }
    const resolution = current.battle.queuedFusionReceipts[reservation.id];
    assert.equal(resolution.status, selected.status);
    assert.equal(resolution.reason, selected.reason);
    assert.deepEqual(resolution.releasedRoles, []);
    assert.deepEqual(resolution.effects, {});
    assert.equal(Object.keys(current.battle.queuedFusionReceipts).length, 1);
    assert.ok(current.battle.queuedFusions.every(row => row.status !== 'primed'));
    assert.equal(fightActor(current.battle, joninId).chakra, fightActor(battle, joninId).chakra - reservation.primerCost);
    assert.equal(fightActor(current.battle, studentId).chakra, fightActor(battle, studentId).chakra);
    assert.equal(fightActor(current.battle, studentId).supplies.Kunai, fightActor(battle, studentId).supplies.Kunai);
    assert.equal((await readRun()).comboKnowledge[knowledgeKey].drill, beforeDrill);
    evidence.fusion = {
      outcome: resolution, primerChakraPaid: reservation.primerCost, partnerChakraPaid: 0,
      partnerKunaiBefore: fightActor(battle, studentId).supplies.Kunai,
      partnerKunaiAfter: fightActor(current.battle, studentId).supplies.Kunai
    };

    async function inspectOutcomeNotice(filename) {
      if (baseline) {
        const logButton = exact('Battle Log');
        if ((await logButton.getAttribute('aria-expanded')) !== 'true') await logButton.tap();
        const entry = page.locator('.m3-log p').filter({ hasText: 'Shrapnel Cyclone ends before release.' });
        await entry.scrollIntoViewIfNeeded();
        await capture(filename);
        const copy = await entry.innerText();
        await exact('Collapse').tap();
        return copy;
      }
      const notice = page.getByRole('region', { name: 'Paired fusion outcome' });
      await notice.scrollIntoViewIfNeeded();
      const copy = await notice.innerText();
      assert.equal(await exact('Confirm Action').count(), 0, 'The inactive confirmation row does not take up space under the notice');
      assert.match(copy, scenario === 'late' ? /Shrapnel Cyclone expired/i : /Shrapnel Cyclone interrupted/i);
      assert.match(copy, scenario === 'late' ? /next turn began before the partner could release/ : /impact interrupted the handoff/);
      assert.ok(copy.includes(`${reservation.primerCost} Chakra spent`));
      assert.ok(copy.includes(`${reservation.kunaiCost} Kunai unspent`));
      await capture(filename);
      return copy;
    }

    evidence.notice = await inspectOutcomeNotice('03-cancellation-notice');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await exact('Continue').tap();
    await page.locator('button.m4-resume-battle').tap();
    await combatNav.waitFor();
    const restored = await checkpoint();
    assert.equal(restored.identity, current.identity);
    assert.deepEqual(restored.battle.queuedFusionReceipts, current.battle.queuedFusionReceipts);
    assert.deepEqual(restored.battle.queuedFusions, current.battle.queuedFusions);
    assert.equal(await exact(`Complete ${fusionLabel}`).count(), 0);
    assert.equal((await readRun()).comboKnowledge[knowledgeKey].drill, beforeDrill);
    assert.equal(await inspectOutcomeNotice('04-cancellation-notice-after-reload'), evidence.notice);
    evidence.fusion.reloaded = true;
    if (!baseline) {
      const logButton = exact('Battle Log');
      await logButton.tap();
      const logCopy = scenario === 'late' ? 'Shrapnel Cyclone expired.' : 'Shrapnel Cyclone interrupted.';
      assert.equal(await page.locator('.m3-log p').filter({ hasText: logCopy }).count(), 1);
      await exact('Collapse').tap();
      await takeTurn(restored, true);
      evidence.ordinaryActionWithNotice = evidence.turns.at(-1).action;
      await exact('Dismiss combo outcome').tap();
      await page.getByRole('region', { name: 'Paired fusion outcome' }).waitFor({ state: 'hidden' });
      await page.reload({ waitUntil: 'domcontentloaded' });
      await exact('Continue').tap();
      await page.locator('button.m4-resume-battle').tap();
      await combatNav.waitFor();
      assert.equal(await page.getByRole('region', { name: 'Paired fusion outcome' }).count(), 0);
      assert.deepEqual((await checkpoint()).battle.queuedFusionReceipts, restored.battle.queuedFusionReceipts);
      evidence.noticeDismissalPersisted = true;
    }

    for (let turn = 0; turn < 60 && !(await outcome.isVisible()); turn++) await takeTurn(await checkpoint());
    await outcome.getByRole('heading', { name: 'Squad Victory' }).waitFor();
    assert.equal(await outcome.getByRole('group', { name: 'Combination Drill' }).count(), 0);
    assert.equal(evidence.partnerKunaiFanAvailable, true, 'The partner may use Kunai Fan independently again');
    const settled = await readRun();
    assert.equal(settled.comboKnowledge[knowledgeKey].drill, beforeDrill);
    assert.deepEqual(settled.missionComboDrillReceipts, { [encounterKey]: {} });
    evidence.pair.drillAfterEncounter = settled.comboKnowledge[knowledgeKey].drill;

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
    await capture('05-filed-victory');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await exact('Continue').tap();
    await openBoard();
    await receiptSuccess.waitFor();
    const reopened = await readRun();
    assert.equal(reopened.ryo, filed.ryo);
    assert.equal(reopened.comboKnowledge[knowledgeKey].drill, beforeDrill);
    assert.deepEqual(reopened.missionComboDrillReceipts, settled.missionComboDrillReceipts);
    assert.deepEqual(evidence.errors, []);
    console.log(`${offer.title}: ${resolution.reason}, ${expected.reward.total} ryō, no Drill award (still ${beforeDrill}).`);
  } catch (error) {
    await capture('stopped').catch(() => {});
    throw error;
  }
} catch (error) {
  evidence.failure = error.stack || String(error);
  throw error;
} finally {
  await writeFile(path.join(evidenceDir, 'mobile-fusion-cancellation.json'), `${JSON.stringify(evidence, null, 2)}\n`);
  await browser.close();
}
