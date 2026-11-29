import assert from 'node:assert/strict';import fs from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';import{fileURLToPath}from'node:url';import{spawn}from'node:child_process';import{chromium}from'playwright-core';
import{generateSquad}from'../../src/generator.js';import{ensureIntegratedRun}from'../../src/trainingIntegration.js';import{ensurePrototypeVisuals}from'../../src/geninAssets.js';import{ensureMissionState}from'../../src/missionGeneration.js';import{acceptCat,deployCat}from'../../src/catMission.js';import{acceptHerb,deployHerb}from'../../src/herbMission.js';import{beginPacking,changePacking}from'../../src/missionPacking.js';import{carrierLimit,carriedCount}from'../../src/carriedSupplies.js';import{enterRouteNode}from'../../src/missionRoute.js';import{createTreasure,keyCount}from'../../src/fieldTreasure.js';import{routeFieldState}from'../../src/routeFieldState.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=process.env.VISUAL_REVIEW_DIR || fs.mkdtempSync(path.join(tmpdir(),'wayside-review-'));fs.mkdirSync(dir,{recursive:true});
// Find a real generated adjacent key/chest pair. No event, tier, or reward overrides.
function fixture(herb,full,missing,tier='Bronze'){for(let i=0;i<3000;i++){const seed='treasure-review'+i;let run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad(seed)})));run.fieldInventory={items:{'smoke-bomb':40},keys:missing?{Gold:1}:{}};run=beginPacking((herb?acceptHerb:acceptCat)(run).run);if(full)for(const id of ['player-jonin',...run.squad.map(s=>s.id)])for(let n=0;n<carrierLimit(id);n++){const x=changePacking(run,id,'smoke-bomb',1);assert.ok(x.ok);run=x.run;}run=(herb?deployHerb:deployCat)(run,{branching:true}).run;const m=run.missions.activeMission,r=routeFieldState(run).routeMap,key=r.nodes.find(n=>n.stage===1&&n.event==='key'),chest=r.nodes.find(n=>n.stage===(missing?1:2)&&n.event==='chest'&&(missing||key?.next.includes(n.id)));if(!chest||!missing&&!key)continue;const ct=createTreasure(m.id,chest,r.version);if(ct.tier!==tier||!missing&&createTreasure(m.id,key,r.version).tier!==ct.tier)continue;return{run:enterRouteNode(run,missing?chest.id:key.id).run,chest};}throw Error('No natural key/chest fixture');}
const url = process.env.VISUAL_REVIEW_URL || 'http://127.0.0.1:5200';
const server = process.env.VISUAL_REVIEW_URL ? null : spawn(process.execPath,
  ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5200', '--strictPort'], {cwd:root, stdio:'ignore'});
const errors = [], failed = [];
let browser;

async function openCampaign(run) {
  const ctx = await browser.newContext({viewport:{width:1560,height:900}});
  await ctx.addInitScript(({origin, run}) => {
    if (location.origin === origin && !localStorage.getItem('dawn-village-m1-save')) {
      localStorage.setItem('dawn-village-m1-save', JSON.stringify({screen:'squad',run}));
    }
  }, {origin:new URL(url).origin,run});
  const p = await ctx.newPage();
  p.on('pageerror', error => errors.push(error.message));
  p.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
  const button = name => p.getByRole('button',{name,exact:true});
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('dawn-village-m1-save')).run);
  const game = async () => {
    await p.goto(url);
    await button('Continue').click();
    await p.getByRole('button',{name:/Mission Board/}).first().click();
    await p.locator('.wayside-shell').waitFor();
  };
  const shot = async name => {
    await p.locator('.wayside-shell img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
    await p.evaluate(() => document.fonts.ready);
    await p.mouse.move(0,0);
    await p.screenshot({path:path.join(dir,name+'.png')});
  };
  const responsive = async (action, prefix) => {
    for (const width of [768,390]) {
      await p.setViewportSize({width,height:844});
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await button(action).scrollIntoViewIfNeeded();
      const box = await button(action).boundingBox();
      assert.ok(box && box.y >= 0 && box.y+box.height <= 845, 'Action is reachable on narrow screens');
      await p.evaluate(() => window.scrollTo(0,0));
      if(width === 390) await shot(prefix+'-mobile');
    }
    await p.setViewportSize({width:1560,height:900});
  };
  await game();
  return {ctx,p,button,saved,game,shot,responsive};
}

async function selectPortrait(p) {
  const rows = p.locator('.tc-person');
  assert.equal(await rows.count(),4);
  assert.equal(await rows.locator('img').count(),4);
  assert.equal(await p.locator('.tc-person[aria-pressed=true]').count(),1);
  const row = p.locator('.tc-person:enabled[aria-pressed=false]').first();
  await row.click();
  return p.locator('.tc-person[aria-pressed=true]').getAttribute('data-actor');
}

try {
  for(let i=0;i<40;i++) {
    try { if ((await fetch(url)).ok) break; } catch {}
    await new Promise(resolve => setTimeout(resolve,250));
  }
  if (process.env.BROWSER_EXECUTABLE_PATH) {
    browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE_PATH,headless:true,args:['--no-sandbox']});
  } else {
    const {default:packed} = await import('@sparticuz/chromium');
    browser = await chromium.launch({args:packed.args.filter(arg => arg !== '--single-process'),executablePath:await packed.executablePath(),headless:true});
  }

  for(const [name,herb,full,leave,missing] of [
    ['cat-collect',false,false,false,false], ['cat-swap',false,true,false,false],
    ['herb-leave',true,true,true,false], ['cat-missing',false,false,false,true]
  ]) {
    const {run,chest} = fixture(herb,full,missing);
    const {ctx,p,button,saved,game,shot,responsive} = await openCampaign(run);
    const shell = phase => p.locator(`.wayside-shell[data-phase="${phase}"]`);
    const receipt = title => shell('result').getByText(title,{exact:true}).waitFor();
    if (!missing) {
      await p.getByRole('heading',{name:'Bronze Key',exact:true}).waitFor();
      const finder = await selectPortrait(p);
      if(name === 'cat-collect') await shot('key-find');
      await button('Collect key').dblclick();
      await receipt('Bronze Key collected');
      assert.equal(keyCount(await saved(),'Bronze'),1);
      assert.equal(routeFieldState(await saved()).routeMap.outcome.finder.id,finder);
      assert.equal(await p.locator('.wayside-object').count(),0);
      if (name === 'cat-collect') {
        await shot('key-outcome');
        await responsive('Continue mission','key-outcome');
      }
      await game();
      assert.equal(keyCount(await saved(),'Bronze'),1);
      await receipt('Bronze Key collected');
      await button('Continue mission').click();
      await p.getByRole('button',{name:/chest.*reachable/i}).click();
      await button('View activity').click();
    }
    await p.getByRole('heading',{name:'Bronze Chest',exact:true}).waitFor();
    const locked = routeFieldState(await saved()).treasures[chest.id];
    await game();
    assert.deepEqual(routeFieldState(await saved()).treasures[chest.id],locked);
    assert.equal(await p.locator('.wayside-object').getAttribute('src'),'/images/treasure/bronze-chest.webp');
    assert.equal(await button('Use Bronze Key').isEnabled(),!missing);
    assert.equal(await p.locator('.tc-loot').count(),0);
    assert.equal(await p.locator('.tc-key').count(),3);
    if (missing) {
      assert.equal(keyCount(await saved(),'Gold'),1);
      await shot('chest-missing');
      await responsive('Leave chest','chest-missing');
      await button('Leave chest').click();
      await receipt('Chest left unopened');
      assert.deepEqual((await saved()).fieldInventory.keys,{Gold:1});
    } else {
      const opener = await selectPortrait(p);
      await shot(name+'-locked');
      await responsive('Use Bronze Key',name+'-locked');
      await button('Use Bronze Key').dblclick();
      await shell('packing').waitFor();
      let current = await saved();
      const offer = routeFieldState(current).pendingFinds[0];
      assert.equal(keyCount(current,'Bronze'),0);
      assert.equal(routeFieldState(current).routeMap.outcome.finder.id,opener);
      assert.deepEqual(offer.items,locked.contents.items);
      assert.deepEqual(routeFieldState(current).inventory,routeFieldState(run).inventory);
      await game();
      await shell('packing').waitFor();
      assert.equal(keyCount(await saved(),'Bronze'),0);
      assert.deepEqual(routeFieldState(await saved()).pendingFinds[0],offer);
      assert.match(await p.locator('.wayside-object').getAttribute('src'),/bronze-open\.webp$/);
      const carrier = await selectPortrait(p);
      if (full) {
        assert.equal(await button('Collect supplies').isEnabled(),false);
        if (!leave) await p.getByRole('spinbutton',{name:'Number of Smoke Bomb to leave',exact:true}).fill(String(carriedCount(offer.items)));
      }
      await shot(name+'-opened');
      await button(leave ? 'Leave contents' : full ? 'Swap and collect' : 'Collect supplies').click();
      await receipt(leave ? 'Contents left behind' : 'Supplies packed');
      current = await saved();
      const state = routeFieldState(current);
      assert.equal(keyCount(current,'Bronze'),0);
      assert.equal(state.treasures[chest.id].status,leave?'left':'collected');
      if (leave) assert.deepEqual(state.inventory,routeFieldState(run).inventory);
      else {
        assert.equal(state.lastFindDecision.carrier.id,carrier);
        for(const [id,n] of Object.entries(offer.items)) {
          assert.equal(state.inventory[id],(routeFieldState(run).inventory[id]||0)+n-(state.lastFindDecision.discarded?.[id]||0));
        }
      }
      await shot(name+'-outcome');
      await game();
      assert.equal(keyCount(await saved(),'Bronze'),0);
      assert.deepEqual(routeFieldState(await saved()).routeMap.outcome,state.routeMap.outcome);
      assert.deepEqual(routeFieldState(await saved()).inventory,state.inventory);
    }
    await button('Continue mission').click();
    const state = routeFieldState(await saved()),keys = (await saved()).fieldInventory.keys;
    await p.locator('.mission-menu summary').click();
    p.once('dialog',dialog => dialog.accept());
    await button('Withdraw').click();
    await button('File Mission Report').click();
    await button('Return to Village').waitFor();
    const filed = await saved(), expected = {...state.villageReserve};
    for (const [id,n] of Object.entries(state.inventory)) expected[id]=(expected[id]||0)+n;
    assert.deepEqual(filed.fieldInventory.items,expected);
    assert.deepEqual(filed.fieldInventory.keys,keys);
    await ctx.close();
  }
  for(const tier of ['Silver','Gold']) {
    const {run} = fixture(false,false,true,tier);
    const {ctx,p,shot,responsive} = await openCampaign(run);
    assert.equal(await p.locator('.wayside-object').getAttribute('src'),'/images/treasure/'+tier.toLowerCase()+'-chest.webp');
    await shot(tier.toLowerCase()+'-chest-1560');
    await responsive('Leave chest',tier.toLowerCase()+'-chest');
    await ctx.close();
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(failed,[]);
  fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks:[
    'natural generated key-to-chest route','key discovery and normal reload','real finder/opener/carrier portraits',
    'locked/opened contents fixed through reload','matching key consumed once','higher-tier mismatch and unopened leave',
    'full-pack explicit swap','opened contents leave without refund','withdrawal and report totals','desktop/tablet/phone actions'
  ],errors,failed},null,2));
  console.log('Live treasure browser checks passed. Screenshots saved to',dir);
} finally {
  await browser?.close();
  server?.kill();
}
