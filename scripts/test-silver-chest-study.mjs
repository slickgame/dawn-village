import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {cacheLootPlan, CHEST_PILOT_ROUTE_VERSION, rollCacheLootVariant} from '../src/cachePilotLoot.js';
import {fieldPackItem, findPackItems} from '../src/cacheEquipment.js';
import {chestItemArt} from '../src/chestItemArt.js';
import {chestLootOdds} from '../src/chestLootPreview.js';
import {createTreasure} from '../src/fieldTreasure.js';
import {silverStudyMode, silverStudyPlan, silverStudyOdds, silverStudySeed, silverStudyDiscoveries} from '../src/silverChestStudy.js';

const version = CHEST_PILOT_ROUTE_VERSION;
const contexts = [
  {rank:'D', kind:'cat', signature:'calico-scout-hood'},
  {rank:'D', kind:'herb', signature:'silverleaf-hand-wraps'},
];
const key = {id:'3:1', event:'key'};
const chest = {id:'4:1', event:'chest'};
const gear = ['trail-boots', 'field-staff', 'scout-cloak'];
const byId = rows => Object.fromEntries(rows.map(row => [row.itemId, row.percent]));

test('each D-rank reward illustration resolves to a WebP with its own alpha channel', () => {
  const tokens = new Set(contexts.flatMap(context => ['Bronze','Silver','Gold']
    .flatMap(tier => chestLootOdds(tier,version,context).map(row=>row.itemId))));
  assert.equal(tokens.size, 17);
  for (const token of tokens) {
    const path = chestItemArt(token, fieldPackItem(token)?.art);
    assert.ok(path, token);
    const bytes = readFileSync(new URL('../public' + path, import.meta.url));
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X', token);
    assert.ok(bytes[20] & 0x10, token + ' image is missing alpha');
  }
});

test('Silver study is explicit, limited to the two D-rank routes, and has a current mode', () => {
  for (const tier of ['Bronze', 'Gold']) assert.equal(silverStudyMode('chest', tier, 'proposed'), null);
  assert.equal(silverStudyMode('key', 'Silver', 'proposed'), null);
  assert.equal(silverStudyMode('chest', 'Silver', 'unknown'), null);
  assert.equal(silverStudyMode('chest', 'Silver', 'proposed'), 'proposed');
  assert.equal(silverStudyMode('chest', 'Silver', 'current'), 'current');
  assert.equal(silverStudyPlan(version - 1, contexts[0], 'proposed'), null);
  assert.equal(silverStudyPlan(version, {rank:'C', kind:'cat'}, 'proposed'), null);
  assert.equal(silverStudyPlan(version, {rank:'D', kind:'another-route'}, 'proposed'), null);
  assert.equal(silverStudyPlan(version, contexts[1], 'current'), null);
});

for (const context of contexts) {
  const {kind, signature} = context;
  test(`${kind}: only the three basic-gear chances move`, () => {
    const actual = byId(silverStudyOdds(version, context, 'current'));
    assert.deepEqual(gear.map(id => actual['gear:' + id]), [25, 7.5, 7.5]);
    const proposed = byId(silverStudyOdds(version, context, 'proposed'));
    assert.deepEqual(proposed, {...actual, 'gear:trail-boots':20, 'gear:field-staff':10, 'gear:scout-cloak':10});
    assert.equal(proposed['gear:' + signature], 1);
    assert.equal(silverStudyPlan(version, context, 'proposed').rows.find(row => !row.gearId).weight, 5600);
    const known = silverStudyDiscoveries(silverStudyOdds(version, context, 'proposed'));
    assert.ok(gear.every(id => known.includes('gear:' + id)));
    assert.ok(!known.includes('gear:' + signature));
  });

  test(`${kind}: playable examples use real matched keys, supply bundles and one gear slot`, () => {
    const plan = silverStudyPlan(version, context, 'proposed');
    for (const [example, target] of [['boots',gear[0]],['staff',gear[1]],['cloak',gear[2]],['supplies',null]]) {
      const seed = silverStudySeed(example);
      const normal = createTreasure(seed, chest, version, context);
      const sample = createTreasure(seed, chest, version, context, plan);
      assert.equal(createTreasure(seed, key, version, context, plan).tier, 'Silver');
      assert.equal(sample.tier, 'Silver');
      assert.equal(sample.status, 'unopened');
      assert.deepEqual(sample.contents.items, normal.contents.items);
      assert.deepEqual(sample.contents.equipment, target ? {[target]:1} : undefined);
      assert.equal(Object.values(findPackItems(sample.contents)).reduce((a,b)=>a+b,0), target ? 3 : 2);
      assert.deepEqual(createTreasure(seed, chest, version, context), normal);
    }
  });

  test(`${kind}: 50,000 paired Silver rolls track both tables`, () => {
    for (const mode of ['current','proposed']) {
      const plan = silverStudyPlan(version, context, mode) || cacheLootPlan('Silver', version, context);
      const counts = new Map();
      const total = 50_000;
      for (let i=0; i<total; i++) {
        const reward = rollCacheLootVariant(plan, 'Silver', `silver-odds-audit:${i}`, chest.id).gearId || 'supplies only';
        counts.set(reward, (counts.get(reward) || 0) + 1);
      }
      const rates = Object.fromEntries(plan.rows.map(row => {
        const id = row.gearId || 'supplies only';
        const rate = 100 * counts.get(id) / total;
        assert.ok(Math.abs(rate - row.weight / 100) < .8, `${kind} ${mode} ${id}: ${rate}%`);
        return [id, rate];
      }));
      console.log(`${kind} ${mode}: ` + JSON.stringify(rates));
    }
  });
}
