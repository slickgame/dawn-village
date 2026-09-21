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
import {acceptCat,deployCat} from '../../src/catMission.js';
import {enterRouteNode} from '../../src/missionRoute.js';
import {resolveFieldBreakthroughs} from '../../src/fieldBreakthroughs.js';
const exercise=process.env.SPAR_EXERCISE||'technical',breakthroughReview=process.env.BREAKTHROUGH_REVIEW==='1';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,breakthroughReview?'docs/visual-review-v38':exercise==='technical'?'docs/visual-review-v36':'docs/visual-review-v37/'+exercise);
fs.mkdirSync(dir,{recursive:true});
function makeReviewRun(seed){
 const base=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad(seed)})));
 let run=deployCat(acceptCat(base).run,{branching:true}).run;
 if(breakthroughReview)for(const s of run.squad){s.visible.techniques=[];s.development.techniqueUsage={'Straight Punch':20};s.hidden.disciplineAptitudes.Taijutsu=60;run.missions.activeMission.cat.actors.find(a=>a.id===s.id).techniques=['Straight Punch'];}
 run.missions.activeMission.cat.routeMap.nodes[0].event='spar';return enterRouteNode(run,'1:0').run;
}
let run=makeReviewRun('full-game-review');
if(breakthroughReview){
 // Find a generated fixture whose real roll succeeds, without changing production RNG.
 for(let n=0;n<1000;n++){run=makeReviewRun('breakthrough-review'+n);if(resolveFieldBreakthroughs(run,run.squad.slice(0,2).map(s=>s.id)).discoveries.length)break;}
 assert.ok(resolveFieldBreakthroughs(run,run.squad.slice(0,2).map(s=>s.id)).discoveries.length,'An ordinary successful discovery seed is required');
}
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5196'],{cwd:root,stdio:'ignore'});let browser,page;const errors=[],failedResponses=[];
try{
 for(let i=0;i<40;i++){try{const r=await fetch('http://127.0.0.1:5196');if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args,executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.addInitScript(save=>{if(!localStorage.getItem('dawn-village-m1-save'))localStorage.setItem('dawn-village-m1-save',JSON.stringify(save));},{screen:'squad',run});
 page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failedResponses.push({url:r.url(),status:r.status()});});
 const capture=async name=>page.screenshot({path:path.join(dir,name+'.png'),fullPage:await page.locator('dialog[open]').count()===0});
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m1-save')).run);
 const enter=async()=>{await page.goto('http://127.0.0.1:5196/');await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:/Mission Board/}).first().click();await page.waitForSelector('.paired-screen');};
 await enter();await capture('full-game-sparring');await page.getByRole('button',{name:exercise==='hard'?'Choose harder sparring pair':exercise==='coached'?'Choose coach and learner':'Choose sparring pair',exact:true}).click();
 for(let i=0;i<2;i++){await page.locator('.hand-slot').nth(i).press('Space');await page.locator('.hand-picker[open]').waitFor();await page.locator('.hand-roster button').first().click();}
 const portraits=page.locator('.hand-slot .field-portrait img');assert.equal(await portraits.count(),2);
 await portraits.evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));assert.ok(await portraits.evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),'Both selected roster portraits must decode');if(breakthroughReview)await page.getByText(/5% chance to begin learning Driving Strike/).first().waitFor();await capture('full-game-sparring-preview');
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:width===1440?1000:844});
  const confirm=await page.getByRole('button',{name:'Confirm practice'}).boundingBox();
  assert.ok(confirm.y>=0&&confirm.y+confirm.height<=(width===1440?1000:844),'Confirm stays visible');
  assert.ok(!await page.locator('.hand-setup').evaluate(e=>e.scrollWidth>e.clientWidth),'Preview does not overflow horizontally');
  if(width===390)await capture('full-game-mobile-preview');
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.getByRole('button',{name:'Confirm practice'}).press('Enter');await page.waitForSelector('.paired-result');const after=await saved(),outcome=after.missions.activeMission.cat.routeMap.outcome;assert.equal(outcome.kind,'paired');assert.equal(outcome.exercise,exercise);
 if(breakthroughReview){assert.ok(outcome.discoveries.length);for(const d of outcome.discoveries){const s=after.squad.find(s=>s.id===d.id);assert.equal(s.development.techniqueProgress[d.technique],d.after);assert.ok(!s.visible.techniques.includes(d.technique));assert.equal(s.development.techniqueSources[d.technique].length,1);}await page.locator('.paired-breakthrough').first().waitFor();}
for(const cost of outcome.costs)if(cost.hpRisk)assert.equal(after.missions.activeMission.cat.actors.find(a=>a.id===cost.id).hp,cost.hpBefore-cost.hpLoss);
 for(const cost of outcome.costs){assert.equal((cost.id==='player-jonin'?after.jonin:after.squad.find(s=>s.id===cost.id).development).fatigue,cost.fatigueBefore+cost.fatigue);const row=page.locator('.dv33-member').filter({hasText:cost.name});assert.equal(Number(await row.getByRole('meter',{name:cost.name+' Fatigue'}).getAttribute('value')),cost.fatigueBefore+cost.fatigue);}
 assert.ok(await page.locator('.hand-result-panel h2').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=40),'Result heading retains the approved size');
 assert.equal(await page.locator('.paired-gain').first().evaluate(e=>getComputedStyle(e).color),'rgb(185, 223, 156)','Progress remains green in the mission shell');
 for(const width of [1440,768,390]){await page.setViewportSize({width,height:width===1440?1000:844});const hud=await page.locator('.dv33-squad').boundingBox();assert.ok(hud.y>=0&&hud.y+hud.height<=(width===1440?1000:844),'Squad HUD stays in the viewport');if(width===390){await capture('full-game-mobile-outcome');if(breakthroughReview){await page.locator('.paired-breakthrough').first().scrollIntoViewIfNeeded();await capture('full-game-mobile-breakthrough');}}}
 await page.setViewportSize({width:1440,height:1000});await page.locator('.paired-result').evaluate(e=>{e.scrollTop=0});await capture('full-game-sparring-outcome');if(breakthroughReview){await page.locator('.paired-breakthrough').first().scrollIntoViewIfNeeded();await capture('full-game-breakthrough');}await enter();await page.waitForSelector('.paired-result');const restored=await saved();assert.deepEqual(restored.missions.activeMission.cat.routeMap.outcome,outcome);assert.deepEqual(restored.squad.map(s=>s.development),after.squad.map(s=>s.development));
 await page.getByRole('button',{name:'Continue mission',exact:true}).click();await page.waitForSelector('.dv33-map');const routeHud=await page.locator('.dv33-squad').boundingBox();assert.ok(routeHud.y+routeHud.height<=1000,'Route HUD stays visible');await capture('full-game-route-return');await page.getByRole('button',{name:'Pause',exact:true}).click();await page.getByText('COMMAND MENU',{exact:true}).waitFor();await capture('full-game-hub-return');
 assert.deepEqual(errors,[]);assert.deepEqual(failedResponses,[],'Rendered screens must load their real resources');
 fs.writeFileSync(path.join(dir,'full-game-check.json'),JSON.stringify({passed:true,fixtureSeed:run.seed,checks:[...(breakthroughReview?['real seeded breakthrough','learning remains unavailable in combat','single discovery source']:[]),exercise+' exercise','real app entry','roster portraits decode','saved result and costs','live fatigue HUD','visible HUD and preview actions at 1440/768/390','result typography and progress colour','normal localStorage reload','route return','hub return'],errors,failedResponses},null,2)+'\n');console.log('Full-game navigation, portraits, HUD and localStorage persistence passed.');
}catch(e){if(page)await page.screenshot({path:path.join(dir,'failure.png'),fullPage:false}).catch(()=>{});fs.writeFileSync(path.join(dir,'full-game-check.json'),JSON.stringify({passed:false,error:String(e),errors,failedResponses},null,2)+'\n');throw e;}finally{await browser?.close();server.kill();}
