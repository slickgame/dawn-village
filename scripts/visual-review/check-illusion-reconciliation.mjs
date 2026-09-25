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
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v73');fs.mkdirSync(dir,{recursive:true});
const watchdog=setTimeout(()=>{console.error('Illusion reconciliation review exceeded four minutes');process.exit(1);},240000);
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5229'],{cwd:root,stdio:'ignore'});let browser;const errors=[],checks=[];
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5229')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 for(const move of [{label:'False Sound',id:'false-sound',tab:'Genjutsu',read:'Hearing; aim −15',condition:'accuracy-down'}, {label:'Distracting Image',id:'distracting-image',tab:'Genjutsu',read:'Sight; next physical hit',condition:'off-balance'}, {label:'Minor Veil',id:'minor-veil',tab:'Genjutsu',read:'Sight; caster only',condition:'veiled-target'}]){
  const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',specialty:'Medical',affinity:'Lightning',equipmentLoadout:{weapon:'field-sword',tool:'standard-kunai-pouch'},knownTechniques:['Straight Punch',move.label]},squad:generateSquad('status-review-48')})));
  const battle=createCombat(run),actor=battle.combatants.find(a=>a.kind==='jonin'),target=battle.combatants.find(a=>a.side==='enemy');
  target.illusionExposure={[move.id]:2};
  battle.order=[actor.id,...battle.order.filter(id=>id!==actor.id)];battle.turnIndex=0;battle.gauge.readyAt[actor.id]=0;
  const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await ctx.addInitScript(({run,battle,identity})=>{Math.random=()=>.1;if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run,battle,identity:combatCheckpointIdentity(run)});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const open=async()=>{await p.goto('http://127.0.0.1:5229',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'Continue',exact:true}).click();await p.locator('.m4-resume-battle').click();await p.locator('.m31-command-center').waitFor();};
  const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
  await open();await p.getByRole('button',{name:move.tab,exact:true}).click();await p.locator('.m31-action-list button').filter({hasText:move.label}).click();
  const confirm=p.getByRole('button',{name:'Confirm Action',exact:true});if(!await confirm.isEnabled())await p.locator(`.m3-fighter[data-actor-id="${target.id}"]`).click();
  const cdp=await ctx.newCDPSession(p);
  for(const width of [1440,768,390]){
   console.log(move.label,width);await p.setViewportSize({width,height:width===1440?1000:844});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.ok((await p.locator('.m31-command-center').innerText()).includes(move.read));assert.match(await p.locator('.dv10-command-inspector').innerText(),/Exposure −20/);assert.ok(await confirm.isEnabled());assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
   await p.locator('.m31-command-center').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await p.evaluate(()=>document.fonts.ready);
   const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,`${move.id}-${width}.png`),Buffer.from(data,'base64'));
   const note=await p.locator('.dv10-target-conditions').filter({hasText:move.read}).boundingBox(),panel=await p.locator('.dv10-command-inspector').boundingBox();assert.ok(note.y+note.height<=panel.y+panel.height,'Counter guidance fits the initial inspector view');
   const details=await p.getByRole('button',{name:'View Details',exact:true}).boundingBox();assert.ok(details.y+details.height<=panel.y+panel.height,'The full View Details button fits the inspector');

   const clipped=await p.locator('.dv10-facts strong').evaluateAll(nodes=>nodes.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.textContent));assert.deepEqual(clipped,[],'Command fact text must not be clipped');
   await p.getByRole('button',{name:'View Details',exact:true}).click();const prose=await p.getByRole('dialog').innerText();assert.match(prose,/Resolve\/Perception/);assert.match(prose,/30 points of resistance/);await p.getByRole('button',{name:'Back to Action',exact:true}).click();
   checks.push({move:move.id,width,preview:true,noHorizontalOverflow:true,noClippedFacts:true});
  }
  const before=await snapshot();assert.equal(before.combatants.find(a=>a.id===actor.id).conditionTurn||0,0);assert.equal(before.combatants.find(a=>a.id===target.id).illusionExposure[move.id],2);
  await confirm.click();await p.waitForFunction(id=>Number(JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(a=>a.id===id).conditionTurn||0)>0,actor.id);
  const after=await snapshot();assert.ok(after.log.some(l=>l.includes(`uses ${move.label}`)));
  assert.deepEqual(after.inventory,before.inventory);const oldActor=before.combatants.find(a=>a.id===actor.id),newActor=after.combatants.find(a=>a.id===actor.id);assert.equal(newActor.chakra,oldActor.chakra-oldActor.actions.find(a=>a.id===move.id).cost);const enemy=after.combatants.find(a=>a.id===target.id);assert.equal(enemy.hp,target.hp);assert.equal(enemy.conditions[move.condition]?.source,'illusion');assert.equal(enemy.illusionExposure[move.id],3);if(move.id==='minor-veil')assert.equal(enemy.conditions[move.condition].casterId,actor.id);
  await open();const restored=await snapshot();assert.deepEqual(restored.combatants,after.combatants);checks.push({move:move.id,confirmed:true,reload:true});await ctx.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks,errors},null,2));
}finally{clearTimeout(watchdog);await browser?.close();server.kill();}

