import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';import {chromium} from 'playwright-core';import packed from '@sparticuz/chromium';
import {generateSquad} from '../../src/generator.js';import {ensureIntegratedRun} from '../../src/trainingIntegration.js';import {ensurePrototypeVisuals} from '../../src/geninAssets.js';import {ensureMissionState} from '../../src/missionGeneration.js';import {createCombat} from '../../src/combat.js';import {applyCondition} from '../../src/combatConditions.js';import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v49');fs.mkdirSync(dir,{recursive:true});
const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,ryo:0,jonin:{name:'Sensei',affinity:'Fire',primary:'Taijutsu',secondary:'Medical',knownTechniques:['Straight Punch','Driving Strike','Guard Break','Sweeping Kick','Ember Shot','Poison Purge','Strength Recovery','Poison Purge','Muscle Support','Static Pulse','Water Splash','Shoulder Check','Hilt Check','Gravel Rise','Rinsing Stream','Genjutsu Release','Drowsy Whisper','Poisoned Senbon']},squad:generateSquad('status-review-48')})));
let battle=createCombat(run);battle.inventory['poison-dose']=0;const medic=battle.combatants.find(a=>a.kind==='jonin'),patient=battle.combatants.find(a=>a.kind==='genin'),enemy=battle.combatants.find(a=>a.side==='enemy');
medic.cooldowns={'driving-strike':1};battle.combatants=battle.combatants.map(a=>a.id===patient.id?applyCondition(applyCondition(applyCondition(a,'burn'),'poison'),'damage-down'):a.id===enemy.id?applyCondition(a,'wet'):a);battle.order=[medic.id,...battle.order.filter(id=>id!==medic.id)];battle.turnIndex=0;battle.gauge.readyAt[medic.id]=0;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5209'],{cwd:root,stdio:'ignore'});let browser;const errors=[];
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5209')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await ctx.addInitScript(({run,battle,identity})=>{if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run,battle,identity:combatCheckpointIdentity(run)});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 const open=async()=>{await p.goto('http://127.0.0.1:5209');await p.getByRole('button',{name:'Continue',exact:true}).click();await p.locator('.m4-resume-battle').click();await p.locator('.m31-command-center').waitFor();};await open();
 const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
 for(const width of [1440,768,390]){
  if(width!==1440)await open();
  await p.setViewportSize({width,height:width===1440?1000:844});
  await p.getByRole('button',{name:'Taijutsu',exact:true}).click();
  await p.locator('.m31-action-list button').filter({hasText:'Shoulder Check'}).click();
  await p.locator(`[data-actor-id="${enemy.id}"]`).click();
  assert.ok((await p.locator('.dv10-command-inspector').innerText()).includes('Off-Balance'));
  await p.screenshot({path:path.join(dir,`shoulder-${width}.png`),fullPage:width<800});
  await p.getByRole('button',{name:'Ninjutsu',exact:true}).click();
  await p.locator('.m31-action-list button').filter({hasText:'Rinsing Stream'}).click();
  await p.locator(`[data-actor-id="${medic.id}"]`).click();
  assert.ok(await p.getByRole('button',{name:'Confirm Action',exact:true}).isDisabled());
  await p.locator(`[data-actor-id="${patient.id}"]`).click();
  assert.ok(await p.getByRole('button',{name:'Confirm Action',exact:true}).isEnabled());
  assert.match(await p.locator('.dv10-command-inspector').innerText(),/Removes Burn; Wet/);
  assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  await p.screenshot({path:path.join(dir,`rinse-${width}.png`),fullPage:width<800});
  await p.getByRole('button',{name:'View Details',exact:true}).click();
  assert.match(await p.getByRole('dialog').innerText(),/Lightning \+20%/);
  assert.ok(!(await p.getByRole('dialog').innerText()).includes('Estimated damage'));
  await p.screenshot({path:path.join(dir,`rinse-details-${width}.png`)});
  await p.getByRole('button',{name:'Back to Action',exact:true}).click();
  await p.getByRole('button',{name:'Confirm Action',exact:true}).scrollIntoViewIfNeeded();
  const box=await p.getByRole('button',{name:'Confirm Action',exact:true}).boundingBox();assert.ok(box.y>=0&&box.y+box.height<=p.viewportSize().height+1);
 }
 const saved=await snapshot();assert.equal(saved.combatants.find(a=>a.id===patient.id).conditions.poison.remaining,4);assert.equal(saved.combatants.find(a=>a.id===medic.id).cooldowns['driving-strike'],1);await open();const reloaded=await snapshot();assert.deepEqual(reloaded.combatants,saved.combatants);assert.deepEqual(reloaded.gauge,saved.gauge);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks:['Shoulder Check setup preview','Rinsing Stream valid and invalid targets','Wet lightning tradeoff','support details, no zero-damage label','phone confirmation reachable','no horizontal overflow','browsing and reload preserve conditions/cooldowns/gauge','1440/768/390 original-art combat'],errors},null,2));await ctx.close();
}finally{await browser?.close();server.kill();}
