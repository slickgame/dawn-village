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
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v65');fs.mkdirSync(dir,{recursive:true});
const watchdog=setTimeout(()=>{console.error('Elemental batch review exceeded four minutes');process.exit(1);},240000);
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5221'],{cwd:root,stdio:'ignore'});let browser;const errors=[],checks=[];
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5221')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 for(const move of [{label:'Kindling Touch',id:'kindling-touch',affinity:'Fire',read:'resisted Burn chance'},{label:'Ankle Wash',id:'ankle-wash',affinity:'Water',read:'Grounded target only'},{label:'Crosswind Nudge',id:'crosswind-nudge',affinity:'Wind',read:'Shares Steady Aim'}]){
  const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:move.affinity,equipmentLoadout:{weapon:'field-staff',tool:'standard-kunai-pouch'},knownTechniques:['Straight Punch',move.label]},squad:generateSquad('status-review-48')})));
  const battle=createCombat(run),actor=battle.combatants.find(a=>a.kind==='jonin'),target=battle.combatants.find(a=>move.id==='crosswind-nudge'?a.side===actor.side&&a.id!==actor.id:a.side==='enemy');
  if(move.id==='ankle-wash')Object.assign(target,applyCondition(target,'burn'));
  battle.order=[actor.id,...battle.order.filter(id=>id!==actor.id)];battle.turnIndex=0;battle.gauge.readyAt[actor.id]=0;
  const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await ctx.addInitScript(({run,battle,identity})=>{Math.random=()=>.1;if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run,battle,identity:combatCheckpointIdentity(run)});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const open=async()=>{await p.goto('http://127.0.0.1:5221',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'Continue',exact:true}).click();await p.locator('.m4-resume-battle').click();await p.locator('.m31-command-center').waitFor();};
  const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
  await open();await p.getByRole('button',{name:'Ninjutsu',exact:true}).click();await p.locator('.m31-action-list button').filter({hasText:move.label}).click();
  const confirm=p.getByRole('button',{name:'Confirm Action',exact:true});if(!await confirm.isEnabled())await p.locator(`.m3-fighter[data-actor-id="${target.id}"]`).click();
  const cdp=await ctx.newCDPSession(p);
  for(const width of [1440,768,390]){
   console.log(move.label,width);await p.setViewportSize({width,height:width===1440?1000:844});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.ok((await p.locator('.m31-command-center').innerText()).includes(move.read));assert.ok(await confirm.isEnabled());assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
   await p.locator('.m31-command-center').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await p.evaluate(()=>document.fonts.ready);
   if(move.id==='ankle-wash'){const note=await p.locator('.dv10-target-conditions').filter({hasText:'Grounded target only'}).boundingBox(),panel=await p.locator('.dv10-command-inspector').boundingBox();assert.ok(note.y+note.height<=panel.y+panel.height,'Water/Lightning warning fits the initial inspector view');}
   const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,`${move.id}-${width}.png`),Buffer.from(data,'base64'));
   checks.push({move:move.id,width,preview:true,noHorizontalOverflow:true});
  }
  const before=await snapshot();assert.equal(before.combatants.find(a=>a.id===actor.id).conditionTurn||0,0);
  await confirm.click();await p.waitForFunction(id=>Number(JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(a=>a.id===id).conditionTurn||0)>0,actor.id);
  const after=await snapshot();assert.ok(after.log.some(l=>l.includes(`uses ${move.label}`)));
  assert.deepEqual(after.inventory,before.inventory);assert.ok(after.combatants.find(a=>a.id===actor.id).chakra<before.combatants.find(a=>a.id===actor.id).chakra);
  if(move.id==='crosswind-nudge')assert.ok(after.combatants.find(a=>a.id===target.id).conditions['accuracy-up']);
  await open();const restored=await snapshot();assert.deepEqual(restored.combatants,after.combatants);checks.push({move:move.id,confirmed:true,reload:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks,errors},null,2));
}finally{clearTimeout(watchdog);await browser?.close();server.kill();}
