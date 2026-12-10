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
import {createCombat} from '../../src/combat.js';
import {applyCondition} from '../../src/combatConditions.js';
import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v60');fs.mkdirSync(dir,{recursive:true});
const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,jonin:{name:'Sensei',primary:'Taijutsu',affinity:'Fire',knownTechniques:['Straight Punch','Shoulder Check','Heel Pivot']},squad:generateSquad('status-review-48')})));
const battle=createCombat(run),actor=battle.combatants.find(a=>a.kind==='jonin');Object.assign(actor,applyCondition(applyCondition(actor,'off-balance'),'poison'));actor.cooldowns={'shoulder-check':2};battle.order=[actor.id,...battle.order.filter(id=>id!==actor.id)];battle.turnIndex=0;battle.gauge.readyAt[actor.id]=0;
const watchdog=setTimeout(()=>{console.error('Heel Pivot review exceeded three minutes');process.exit(1);},180000);
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5217'],{cwd:root,stdio:'ignore'});let browser;const errors=[],checks=[];
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5217')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 let width=1440;
 {
  let ctx=await browser.newContext({viewport:{width,height:width===1440?1000:844},reducedMotion:'no-preference'});
  await ctx.addInitScript(({run,battle,identity})=>{if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run,battle,identity:combatCheckpointIdentity(run)});
  let p=await ctx.newPage();const observe=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});};observe(p);
  const open=async()=>{await p.goto('http://127.0.0.1:5217',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'Continue',exact:true}).click();await p.locator('.m4-resume-battle').click();await p.locator('.m31-command-center').waitFor();};
  const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
  await open();const cdp=await ctx.newCDPSession(p);
  for(width of [1440,768,390]){
  console.log('Heel Pivot preview',width);await p.setViewportSize({width,height:width===1440?1000:844});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  if(width===390)await p.waitForFunction(()=>[...document.querySelectorAll('.m3-fighter-row.enemies .m3-fighter-copy')].every(el=>el.getBoundingClientRect().width>=90));
  if(width===1440)await p.getByRole('button',{name:'Taijutsu',exact:true}).click();if(width===1440)await p.locator('.m31-action-list button').filter({hasText:'Heel Pivot'}).click();
  assert.match(await p.locator('.m31-command-center').innerText(),/Recover footing; act again immediately/);assert.ok(await p.getByRole('button',{name:'Confirm Action',exact:true}).isEnabled());assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  const height=await p.evaluate(()=>document.documentElement.scrollHeight);
  const capture=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(path.join(dir,`heel-pivot-${width}.png`),Buffer.from(capture.data,'base64'));checks.push({width,preview:true,noHorizontalOverflow:true});
  }
  width=390;console.log('Heel Pivot animated recovery',width);
  const before=await snapshot(),a=before.combatants.find(x=>x.id===actor.id);
  assert.equal(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),false);await p.clock.install();await p.clock.pauseAt(new Date());await p.getByRole('button',{name:'Confirm Action',exact:true}).evaluate(el=>el.click());await p.clock.runFor(400);
  assert.match(await p.locator('.m4-action-banner').innerText(),/Heel Pivot/);assert.match(await p.locator('.m4-action-banner').innerText(),/ACT AGAIN/);assert.doesNotMatch(await p.locator(`.m3-fighter[data-actor-id="${actor.id}"] .m3-fighter-copy`).innerText(),/Off-Balance/);
  const stage=p.locator('.m3-battlefield');await stage.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));const box=await stage.boundingBox(),scroll=await p.evaluate(()=>({x:scrollX,y:scrollY}));const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:box.x+scroll.x,y:box.y+scroll.y,width:box.width,height:box.height,scale:1}});fs.writeFileSync(path.join(dir,`heel-recovery-${width}.png`),Buffer.from(data,'base64'));
  await p.clock.runFor(3000);const after=await snapshot(),b=after.combatants.find(x=>x.id===actor.id);assert.equal(b.conditions['off-balance'],undefined);assert.deepEqual(b.footingProtection,{armedAt:Number(a.conditionTurn||0)});assert.match(await p.locator(`.m3-fighter[data-actor-id="${actor.id}"] .m3-fighter-copy`).innerText(),/Footing/);assert.deepEqual(b.conditions.poison,a.conditions.poison);assert.equal(b.hp,a.hp);assert.equal(b.chakra,a.chakra);assert.equal(b.cooldowns['shoulder-check'],2);assert.equal(b.cooldowns['heel-pivot'],3);assert.deepEqual(after.gauge,before.gauge);assert.equal(after.order[after.turnIndex],actor.id);assert.deepEqual(after.inventory,before.inventory);
  // Restore in a fresh browser context: animated capture uses a virtual clock,
  // which must not be carried into the checkpoint reload verification.
  const storageState=await ctx.storageState();await ctx.close();
  ctx=await browser.newContext({storageState,viewport:{width,height:width===1440?1000:844},reducedMotion:'reduce'});p=await ctx.newPage();observe(p);
  console.log('Restore checkpoint',width);await open();const reloaded=await snapshot();assert.deepEqual(reloaded.gauge,after.gauge);assert.deepEqual(reloaded.combatants,after.combatants);
  await p.getByRole('button',{name:'Taijutsu',exact:true}).click();assert.ok(await p.locator('.m31-action-list button').filter({hasText:'Heel Pivot'}).isDisabled());const punch=p.locator('.m31-action-list button').filter({hasText:'Straight Punch'});if(await punch.getAttribute('aria-pressed')!=='true')await punch.click();
  const confirm=p.getByRole('button',{name:'Confirm Action',exact:true});if(!await confirm.isEnabled())await p.locator(`.m3-fighter[data-actor-id="${battle.combatants.find(x=>x.side==='enemy').id}"]`).click();assert.ok(await confirm.isEnabled());
  await confirm.click();await p.waitForFunction(id=>Number(JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(x=>x.id===id).conditionTurn||0)>0,actor.id);
  const followed=await snapshot(),c=followed.combatants.find(x=>x.id===actor.id);assert.equal(c.conditionTurn,Number(b.conditionTurn||0)+1);assert.equal(c.conditions.poison.remaining,3);assert.equal(c.cooldowns['heel-pivot'],2);
  checks.push({width,animatedRecovery:true,sameActor:true,noExtraTicks:true,reload:true,normalActionConfirmed:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks,errors},null,2));
}finally{clearTimeout(watchdog);await browser?.close();server.kill();}
