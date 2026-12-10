import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
import packed from '@sparticuz/chromium';
import {generateSquad} from '../../src/generator.js';
import {ensureIntegratedRun} from '../../src/trainingIntegration.js';
import {ensurePrototypeVisuals} from '../../src/geninAssets.js';
import {ensureMissionState} from '../../src/missionGeneration.js';
import {createCombat} from '../../src/combatTimeline.js';
import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
import {CAMPAIGN_SAVE_PREFIX, LEGACY_CAMPAIGN_KEY} from '../../src/campaignSaves.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dir=path.join(root,'docs/visual-review-title-screen');
fs.mkdirSync(dir,{recursive:true});
const saveKey=LEGACY_CAMPAIGN_KEY, checkpointKey='dawn-village-m3-combat-checkpoint';
const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'title-screen-review',day:12,squadNumber:17,ryo:150,jonin:{name:'Sensei',affinity:'Wind',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad('title-screen-review')})));
const saved=JSON.stringify({screen:'squad',run});
const battle=createCombat(run);
const checkpoint=JSON.stringify({version:1,identity:combatCheckpointIdentity(run),savedAt:'2026-09-25T13:00:00.000Z',battle,telemetry:null});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5198'],{cwd:root,stdio:'ignore'});
let browser,page;const errors=[],failedResources=[];
try {
  for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:5198')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  browser=await chromium.launch({args:packed.args,executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
  page=await browser.newPage({viewport:{width:1672,height:941}});page.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)failedResources.push({url:r.url(),status:r.status()});});
  const capture=async name=>{
    // Opening a native top-layer dialog can precede Chromium's glyph paint even
    // when its DOM is visible. Wait for fonts and a completed paint before capture.
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
    await page.waitForTimeout(250);
    return page.screenshot({path:path.join(dir,name+'.png'),fullPage:true,animations:'disabled'});
  };
  const raw=()=>page.evaluate(({saveKey,checkpointKey})=>[localStorage.getItem(saveKey),localStorage.getItem(checkpointKey)],{saveKey,checkpointKey});
  const checkPreserved=async()=>{
    const [legacy, currentCheckpoint]=await raw();
    const {campaignSave, ...payload}=JSON.parse(legacy);
    assert.deepEqual(payload,JSON.parse(saved),'Opening a campaign can update recency metadata only');
    assert.equal(currentCheckpoint,checkpoint,'Legacy combat checkpoint remains byte-for-byte intact');
  };
  const campaignSlots=()=>page.evaluate(prefix=>Object.keys(localStorage)
    .filter(key=>key.startsWith(prefix)).map(key=>JSON.parse(localStorage.getItem(key))),CAMPAIGN_SAVE_PREFIX);

  await page.goto('http://127.0.0.1:5198/');
  assert.equal(await page.getByRole('button',{name:'Continue',exact:true}).isDisabled(),true);
  assert.equal(await page.getByRole('button',{name:'Load Game',exact:true}).isDisabled(),true);
  await page.getByRole('button',{name:'New Game',exact:true}).click();
  await page.getByRole('heading',{name:'Identity & Attributes',exact:true}).waitFor();
  await page.getByRole('button',{name:'Back to title',exact:true}).click();
  assert.deepEqual(await raw(),[null,null]);
  await page.evaluate(({saveKey,checkpointKey,saved,checkpoint})=>{localStorage.setItem(saveKey,saved);localStorage.setItem(checkpointKey,checkpoint);},{saveKey,checkpointKey,saved,checkpoint});
  await page.reload();
  await page.locator('.dv-title img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
  for(const [name,width,height] of [['desktop',1672,941],['tablet',768,1024],['phone',390,844],['small-phone',320,568],['landscape',844,390]]){
    await page.setViewportSize({width,height});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow at '+name);
    for(const button of await page.locator('.dv-title-option').all()){
      const box=await button.boundingBox();assert.ok(box.width>=44&&box.height>=44,'Touch target '+name);
    }
    await capture(name);
  }
  await page.setViewportSize({width:1672,height:941});
  await page.getByRole('button',{name:'New Game',exact:true}).hover();
  await page.waitForTimeout(220);await capture('hover-new-game');
  assert.equal(await page.locator('.dv-title-option.is-selected').textContent(),'New Game');
  await page.getByRole('button',{name:'Continue',exact:true}).focus();
  await page.keyboard.press('ArrowDown');assert.equal(await page.locator(':focus').textContent(),'New Game');
  await page.keyboard.press('End');assert.equal(await page.locator(':focus').textContent(),'Settings');
  await page.keyboard.press('Enter');await page.getByRole('dialog').waitFor();
  await page.getByLabel('Larger menu text').check();await page.getByLabel('Reduce menu motion').check();
  await capture('settings');await page.keyboard.press('Escape');
  assert.equal(await page.locator(':focus').textContent(),'Settings');
  assert.deepEqual(await raw(),[saved,checkpoint]);await page.reload();
  await page.locator('.dv-title-large.dv-title-still').waitFor();
  await page.getByRole('button',{name:'Load Game',exact:true}).click();
  await page.getByRole('heading',{name:'Squad 17',exact:true}).waitFor();
  await capture('load-game');assert.deepEqual(await raw(),[saved,checkpoint]);
  await page.getByRole('button',{name:'Resume campaign',exact:true}).click();
  await page.getByText('COMMAND MENU',{exact:true}).waitFor();
  await page.getByRole('button',{name:/Resume Combat in Progress/}).waitFor();await checkPreserved();
  await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.getByText('COMMAND MENU',{exact:true}).waitFor();await checkPreserved();
  await page.reload();await page.getByRole('button',{name:'New Game',exact:true}).click();
  const beforeNew=await raw();
  const register = page.getByRole('dialog', {name: 'Begin a new game?'});
  const creatorButton = register.getByRole('button', {name: 'Open character creator', exact: true});
  const creatorPlatePaint = () => creatorButton.evaluate(button => {
    const {backgroundImage, backgroundColor, backgroundSize, backgroundPosition, backgroundRepeat} = getComputedStyle(button);
    return {backgroundImage, backgroundColor, backgroundSize, backgroundPosition, backgroundRepeat};
  });
  await capture('new-game-confirmation');
  const restingPlate = await creatorPlatePaint();
  assert.match(restingPlate.backgroundImage, /\/images\/title\/dossier\/plate\.webp/);
  assert.equal(restingPlate.backgroundSize, '100% 100%');
  await creatorButton.hover();
  assert.deepEqual(await creatorPlatePaint(), restingPlate, 'Hover retains the fitted brass artwork');
  await capture('new-game-creator-hover');
  await register.getByRole('button',{name:'Back',exact:true}).click();
  assert.deepEqual(await raw(),beforeNew);
  await page.getByRole('button',{name:'New Game',exact:true}).click();await page.getByRole('button',{name:'Open character creator'}).click();
  await page.getByRole('heading',{name:'Identity & Attributes',exact:true}).waitFor();assert.deepEqual(await raw(),beforeNew);
  await page.getByRole('button',{name:'Back to title',exact:true}).click();assert.deepEqual(await raw(),beforeNew);
  assert.deepEqual(await campaignSlots(),[],'Leaving the creator adds no campaign');
  assert.equal(await page.getByRole('button',{name:'Continue',exact:true}).isEnabled(),true);
  await page.getByRole('button',{name:'New Game',exact:true}).click();await page.getByRole('button',{name:'Open character creator'}).click();
  await page.getByLabel('Jōnin name').fill('New Sensei');
  await page.getByRole('button',{name:'05 Final Review'}).click();
  await page.getByRole('button',{name:'Begin Assignment',exact:true}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Begin Assignment',exact:true}).click();
  await page.getByRole('heading',{name:'Squad Assignment Approved',exact:true}).waitFor();
  const slots=await campaignSlots();
  assert.equal(slots.length,1);
  const [created]=slots;
  assert.notEqual(created.run.seed,run.seed);assert.equal(created.screen,'reveal');
  assert.deepEqual(await raw(),beforeNew,'New Game creates a separate save without rewriting the legacy campaign or combat checkpoint');
  await page.getByRole('button',{name:'Meet Next Student',exact:true}).click();
  await page.getByRole('button',{name:'Meet Next Student',exact:true}).click();
  await page.getByRole('button',{name:'Accept Assignment',exact:true}).click();
  await page.getByText('COMMAND MENU',{exact:true}).waitFor();
  assert.equal(await page.locator('.m4-resume-battle').count(),0,'New campaign never offers a stale previous-campaign battle');
  await page.reload();await page.getByRole('button',{name:'Load Game',exact:true}).click();
  const picker=page.getByRole('group',{name:'Saved campaigns'});
  assert.equal(await picker.getByRole('button').count(),2);
  await picker.getByRole('button',{name:/Squad 17\b.*Day 12\b/}).click();
  await page.getByRole('button',{name:'Resume campaign',exact:true}).click();
  await page.getByRole('button',{name:/Resume Combat in Progress/}).waitFor();
  await checkPreserved();
  assert.deepEqual(errors,[]);assert.deepEqual(failedResources,[]);
  fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks:['five responsive layouts','original art loads','disabled no-save actions','hover and arrow/Home/End navigation','native modal focus and Escape','persistent appearance controls','current campaign preview','Continue and Load Game reach real hub','pending combat resume remains available','legacy payload and checkpoint preserved','Campaign Register hover retains fitted brass artwork','cancel and return from creation preserve save','completed assignment writes a separate campaign','legacy combat resumes after selecting its campaign'],errors,failedResources},null,2)+'\n');
  console.log('Title screen, real campaign navigation, responsive layouts and save preservation passed.');
} catch(error) {
  await page?.screenshot({path:path.join(dir,'failure.png'),fullPage:true}).catch(()=>{});
  fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:false,error:String(error),errors,failedResources},null,2)+'\n');throw error;
} finally {await browser?.close();server.kill();}
