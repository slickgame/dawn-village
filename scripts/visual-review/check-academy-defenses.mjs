import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';import {chromium} from 'playwright-core';import packed from '@sparticuz/chromium';
import {prepareClone,prepareSubstitution} from '../../src/academyDefenses.js';
import {generateSquad} from '../../src/generator.js';import {ensureIntegratedRun} from '../../src/trainingIntegration.js';import {ensurePrototypeVisuals} from '../../src/geninAssets.js';import {ensureMissionState} from '../../src/missionGeneration.js';import {createCombat} from '../../src/combat.js';import {applyCondition} from '../../src/combatConditions.js';import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v50');fs.mkdirSync(dir,{recursive:true});
const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,ryo:0,jonin:{name:'Sensei',affinity:'Fire',primary:'Taijutsu',secondary:'Medical',knownTechniques:['Straight Punch','Driving Strike','Guard Break','Sweeping Kick','Ember Shot','Poison Purge','Strength Recovery','Poison Purge','Muscle Support','Static Pulse','Water Splash','Clone Technique','Substitution','Shoulder Check','Hilt Check','Gravel Rise','Rinsing Stream','Genjutsu Release','Drowsy Whisper','Poisoned Senbon']},squad:generateSquad('status-review-48')})));
let battle=createCombat(run);battle.inventory['poison-dose']=0;const medic=battle.combatants.find(a=>a.kind==='jonin'),patient=battle.combatants.find(a=>a.kind==='genin'),enemy=battle.combatants.find(a=>a.side==='enemy');
medic.cooldowns={'driving-strike':1};battle.combatants=battle.combatants.map(a=>a.id===patient.id?prepareClone(prepareSubstitution({...a,substitutionChoice:{mode:'fatal'}})):a.id===enemy.id?applyCondition(a,'wet'):a);battle.order=[medic.id,...battle.order.filter(id=>id!==medic.id)];battle.turnIndex=0;battle.gauge.readyAt[medic.id]=0;battle.gauge.readyAt[patient.id]=.01;for(const a of battle.combatants.filter(a=>a.side==='enemy'))battle.gauge.readyAt[a.id]=100;
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5210'],{cwd:root,stdio:'ignore'});let browser;const errors=[];
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5210')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await ctx.addInitScript(({run,battle,identity})=>{if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run,battle,identity:combatCheckpointIdentity(run)});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 const open=async()=>{await p.goto('http://127.0.0.1:5210');await p.getByRole('button',{name:'Continue',exact:true}).click();await p.locator('.m4-resume-battle').click();await p.locator('.m31-command-center').waitFor();};await open();
 const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
 for(const width of [1440,768,390]){
  if(width!==1440)await open();
  await p.setViewportSize({width,height:width===1440?1000:844});
  await p.getByRole('button',{name:'Special',exact:true}).click();
  await p.locator('.m31-action-list button').filter({hasText:'Clone Technique'}).click();
  assert.match(await p.locator('.dv10-command-inspector').innerText(),/50\/50/);
  assert.equal(await p.locator('.dv50-decoy').count(),1);
  await p.screenshot({path:path.join(dir,`clone-${width}.png`),fullPage:width<800});
  await p.locator('.m31-action-list button').filter({hasText:'Substitution'}).click();
  await p.getByLabel('Substitution activation',{exact:true}).selectOption('fatal');
  assert.match(await p.locator('.dv50-substitution').innerText(),/Fatal hit/);
  await p.getByLabel('Substitution activation',{exact:true}).selectOption('heavy');
  await p.getByLabel('Substitution damage threshold',{exact:true}).selectOption('50');
  assert.match(await p.locator('.dv50-substitution').innerText(),new RegExp(Math.ceil(medic.maxHp*.5)+' HP'));
  assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  await p.locator('.dv50-substitution').scrollIntoViewIfNeeded();
  await p.screenshot({path:path.join(dir,`substitution-${width}.png`),fullPage:width<800});
  await p.getByRole('button',{name:'View Details',exact:true}).click();
  assert.match(await p.getByRole('dialog').innerText(),/50% max HP/);
  await p.screenshot({path:path.join(dir,`substitution-details-${width}.png`)});
  await p.getByRole('button',{name:'Back to Action',exact:true}).click();
  await p.getByRole('button',{name:'Confirm Action',exact:true}).scrollIntoViewIfNeeded();
  const box=await p.getByRole('button',{name:'Confirm Action',exact:true}).boundingBox();assert.ok(box.y>=0&&box.y+box.height<=p.viewportSize().height+1);
 }
 const saved=await snapshot();assert.ok(saved.combatants.find(a=>a.id===patient.id).cloneDecoy);assert.equal(saved.combatants.find(a=>a.id===medic.id).substitutionChoice.percent,50);assert.equal(saved.combatants.find(a=>a.id===medic.id).chakra,medic.chakra);assert.equal(saved.combatants.find(a=>a.id===medic.id).cooldowns['driving-strike'],1);await open();const reloaded=await snapshot();assert.deepEqual(reloaded.combatants,saved.combatants);assert.deepEqual(reloaded.gauge,saved.gauge);
 await p.getByRole('button',{name:'Special',exact:true}).click();await p.locator('.m31-action-list button').filter({hasText:'Substitution'}).click();
 assert.equal(await p.getByLabel('Substitution activation',{exact:true}).inputValue(),'heavy');assert.equal(await p.getByLabel('Substitution damage threshold',{exact:true}).inputValue(),'50');
 await p.getByRole('button',{name:'Confirm Action',exact:true}).click();
 await p.waitForFunction(id=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(a=>a.id===id).substitutionPrepared?.percent===50,medic.id);
 const committed=await snapshot();assert.ok(committed.combatants.find(a=>a.id===medic.id).chakra<medic.chakra);assert.equal(committed.combatants.find(a=>a.id===medic.id).cooldowns.substitution,2);
 await open();const armed=await snapshot();assert.deepEqual(armed.combatants.find(a=>a.id===medic.id).substitutionPrepared,committed.combatants.find(a=>a.id===medic.id).substitutionPrepared);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks:['one original-art clone decoy, no extra combatant','self-target preparation previews','fatal and percentage choices','max-HP threshold in HP','choices persist through reload without payment','explicit cast reserves chakra, arms chosen trigger and cooldown','armed preparation survives reload before next own turn','1440/768/390 controls and confirmation reachability','no horizontal overflow or browser errors'],errors},null,2));await ctx.close();
}finally{await browser?.close();server.kill();}
