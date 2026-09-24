import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';import {chromium} from 'playwright-core';import packed from '@sparticuz/chromium';
import {generateSquad} from '../../src/generator.js';import {ensureIntegratedRun} from '../../src/trainingIntegration.js';import {ensurePrototypeVisuals} from '../../src/geninAssets.js';import {ensureMissionState} from '../../src/missionGeneration.js';import {createCombat} from '../../src/combat.js';import {applyCondition} from '../../src/combatConditions.js';import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v53');fs.mkdirSync(dir,{recursive:true});
const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,ryo:0,jonin:{name:'Sensei',affinity:'Fire',primary:'Taijutsu',secondary:'Medical',knownTechniques:['Straight Punch','Driving Strike','Guard Break','Sweeping Kick','Ember Shot','Poison Purge','Strength Recovery','Poison Purge','Muscle Support','Static Pulse','Water Splash','Shuriken Fan','Transformation','False Sound','Distracting Image','Minor Veil','Shoulder Check','Hilt Check','Gravel Rise','Rinsing Stream','Genjutsu Release','Drowsy Whisper','Poisoned Senbon']},squad:generateSquad('status-review-48')})));
let battle=createCombat(run);battle.inventory['poison-dose']=0;const medic=battle.combatants.find(a=>a.kind==='jonin'),patient=battle.combatants.find(a=>a.kind==='genin'),enemy=battle.combatants.find(a=>a.side==='enemy');
medic.equipment=[...medic.equipment,'Shuriken'];medic.supplies={...medic.supplies,Shuriken:9};medic.cooldowns={'driving-strike':1};battle.combatants=battle.combatants.map(a=>a.id===patient.id?applyCondition(a,'off-balance','illusion',{strength:60}):a.id===enemy.id?{...applyCondition(a,'veiled-target','illusion',{casterId:medic.id,casterName:medic.name,strength:60}),illusionExposure:{'false-sound':2}}:a);battle.order=[medic.id,...battle.order.filter(id=>id!==medic.id)];battle.turnIndex=0;battle.gauge.readyAt[medic.id]=0;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5213'],{cwd:root,stdio:'ignore'});let browser;const errors=[];
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5213')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await ctx.addInitScript(({run,battle,identity})=>{if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run,battle,identity:combatCheckpointIdentity(run)});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 const open=async()=>{await p.goto('http://127.0.0.1:5213');await p.getByRole('button',{name:'Continue',exact:true}).click();await p.locator('.m4-resume-battle').click();await p.locator('.m31-command-center').waitFor();};await open();
 const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
 for(const width of [1440,768,390]){
  if(width!==1440)await open();
  await p.setViewportSize({width,height:width===1440?1000:844});
  await p.getByRole('button',{name:'Weapon Arts',exact:true}).click();
  await p.locator('.m31-action-list button').filter({hasText:'Shuriken Fan'}).click();
  const enemies=battle.combatants.filter(a=>a.side==='enemy');
  await p.getByLabel('Fan second target',{exact:true}).selectOption(enemies[2].id);
  assert.match(await p.locator('.dv53-fan').innerText(),/Three shuriken total/);
  assert.match(await p.locator('.dv53-fan').innerText(),/damage ·/);
  assert.equal(await p.locator('.m3-fighter.selected-target').count(),2);
  assert.ok((await p.locator('.dv10-command-confirm').innerText()).includes(enemies[2].name));
  await p.locator('.dv53-fan').screenshot({path:path.join(dir,`fan-settings-${width}.png`)});
  await p.screenshot({path:path.join(dir,`fan-battle-${width}.png`),fullPage:width<800});
  await p.getByLabel('Fan second target',{exact:true}).selectOption('');
  assert.equal(await p.getByLabel('Fan second target',{exact:true}).inputValue(),'');
  await p.getByLabel('Fan second target',{exact:true}).selectOption(enemies[2].id);
  assert.ok(await p.getByRole('button',{name:'Confirm Action',exact:true}).isEnabled());
  assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  await p.getByRole('button',{name:'Confirm Action',exact:true}).scrollIntoViewIfNeeded();
  const box=await p.getByRole('button',{name:'Confirm Action',exact:true}).boundingBox();assert.ok(box.y>=0&&box.y+box.height<=p.viewportSize().height+1);
 }
 const saved=await snapshot();assert.equal(saved.combatants.find(a=>a.id===medic.id).fanTargetIds.length,2);assert.equal(saved.combatants.find(a=>a.id===medic.id).chakra,medic.chakra);assert.equal(saved.combatants.find(a=>a.id===medic.id).supplies.Shuriken,9);assert.equal(saved.combatants.find(a=>a.id===patient.id).conditions['off-balance'].remaining,1);assert.equal(saved.combatants.find(a=>a.id===enemy.id).illusionExposure['false-sound'],2);assert.equal(saved.combatants.find(a=>a.id===medic.id).cooldowns['driving-strike'],1);await open();const reloaded=await snapshot();assert.deepEqual(reloaded.combatants,saved.combatants);assert.deepEqual(reloaded.gauge,saved.gauge);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks:['two explicit targets and individual damage/hit previews','single-target option','selection and reload preserve ammo, chakra, conditions and gauge','1440/768/390 original-art controls','confirmation reachable with no horizontal overflow'],errors},null,2));await ctx.close();
}finally{await browser?.close();server.kill();}
