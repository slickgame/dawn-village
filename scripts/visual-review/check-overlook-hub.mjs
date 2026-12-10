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

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dir=path.join(root,'docs/visual-review-overlook-hub');fs.mkdirSync(dir,{recursive:true});
const saveKey='dawn-village-m1-save',checkpointKey='dawn-village-m3-combat-checkpoint';
const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'overlook-hub-review',day:12,trainingBlock:2,squadNumber:17,teamwork:42,ryo:150,jonin:{name:'Sensei',affinity:'Wind',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad('overlook-hub-review')})));
let saved=JSON.stringify({screen:'squad',run});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5197'],{cwd:root,stdio:'ignore'});
let browser,page;const errors=[],failedResources=[],checks=[];
try {
 for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:5197')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args,executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 page=await browser.newPage({viewport:{width:1672,height:941}});page.setDefaultTimeout(30000);
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failedResources.push({url:r.url(),status:r.status()});});
 await page.goto('http://127.0.0.1:5197/');
 const raw=()=>page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),[saveKey,checkpointKey]);
 const enter=async()=>{await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();await page.locator('.dv-overlook').waitFor();};
 const images=()=>page.locator('.dv-overlook img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 const capture=async(name)=>{await images();await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});await page.waitForTimeout(150);await page.screenshot({path:path.join(dir,name+'.png'),fullPage:true});};
 await page.evaluate(({saveKey,saved})=>localStorage.setItem(saveKey,saved),{saveKey,saved});
 await enter();await images();
 assert.equal(await page.locator('.dv-overlook-member').count(),4);
 assert.equal(await page.locator('.dv-overlook-characters img').count(),4);
 const expectUntouched=async(checkpoint=null)=>assert.deepEqual(await raw(),[saved,checkpoint]);
 await expectUntouched();
 for(const [name,width,height] of [['desktop',1672,941],['tablet',768,1024],['phone',390,844],['small-phone',320,568],['landscape',844,390]]) {
  await page.setViewportSize({width,height});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow: '+name);
  for(const b of await page.locator('.dv-overlook-navigation button').all()){const box=await b.boundingBox();assert.ok(box.width>=44&&box.height>=44,'Touch targets: '+name);assert.ok(await b.evaluate(e=>e.scrollWidth<=e.clientWidth),'Navigation label fits: '+name);}
  await capture(name);
 }
 checks.push('original portraits and rear sprites decode','four live squad members','five responsive layouts and touch targets');
 await page.setViewportSize({width:1672,height:941});
 await page.getByRole('button',{name:'More detail',exact:true}).click();
 await capture('expanded-details');await expectUntouched();
 await page.getByRole('button',{name:'Panel size',exact:true}).click();
 const width=page.getByRole('slider',{name:'Squad panel width'});
 await width.focus();await width.press('End');
 await page.getByRole('slider',{name:'Squad panel height'}).focus();await page.keyboard.press('End');
 assert.ok((await page.locator('.dv-overlook-squad').boundingBox()).width>=510);
 await capture('resized-panel');
 await page.getByRole('button',{name:'Panel size',exact:true}).click();
 const handle=page.getByRole('button',{name:'Resize squad panel; arrow keys adjust width and height',exact:true});
 await handle.focus();await handle.press('ArrowLeft');
 assert.equal(await page.locator('.dv-overlook').evaluate(e=>e.style.getPropertyValue('--squad-width')),'510px');
 // Pointer drag uses the same bounded settings as keyboard and range controls.
 const box=await handle.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2-60,box.y+box.height/2-40);await page.mouse.up();
 assert.equal(await page.locator('.dv-overlook').evaluate(e=>e.style.getPropertyValue('--squad-width')),'450px');
 await enter();assert.equal(await page.getByRole('button',{name:'Less detail',exact:true}).count(),1);
 assert.equal(await page.locator('.dv-overlook').evaluate(e=>e.style.getPropertyValue('--squad-width')),'450px');await expectUntouched();
 await page.getByRole('button',{name:'Hide',exact:true}).click();assert.equal(await page.locator('#dv-overlook-roster').isVisible(),false);
 await page.getByRole('button',{name:'Show',exact:true}).click();
 checks.push('expanded details','range, arrow-key and pointer resize','bounded persisted preferences','collapse and restore','campaign unchanged by panel controls');
 await page.getByRole('button',{name:`Open ${run.squad[1].name}'s Genin record`,exact:true}).click();
 await page.locator('.m33e-identity-copy h2').waitFor();assert.equal(await page.locator('.m33e-identity-copy h2').textContent(),run.squad[1].name);
 await page.locator('.m33e-close').click();await expectUntouched();checks.push('member opens their own record');
 // Exercise every production destination and reload without accepting edits.
 for(const [label,selector] of [['Mission Board','.m4-mission-backdrop, .m41-mission-shell, .m41-board, .dv33-map'],['Training','.m6-training-overlay'],['Squad Records','.m33e-backdrop'],['Equipment','.m32d-equipment-shell'],['Relationships','.m33f-backdrop, .m33d-backdrop'],['Bingo Book','.m32f-backdrop, .m32f-shell'],['Travel','.dv30-travel']]) {
  await enter();await page.getByRole('navigation',{name:'Village navigation'}).getByRole('button',{name:label,exact:true}).click();
  // These destinations predate the hub; assert their existing rendered screen.
  if(label==='Mission Board') await page.getByRole('heading',{name:/Mission Board|Available Missions/}).first().waitFor();
  else if(label==='Relationships') await page.getByRole('heading',{name:/Squad Bonds|Relationships/}).first().waitFor();
  else if(label==='Bingo Book') await page.getByRole('heading',{name:/Bingo Book/}).first().waitFor();
  else await page.locator(selector).first().waitFor();
  await expectUntouched();checks.push('navigation: '+label);
 }
 await enter();
 const battle=createCombat(run);const checkpoint=JSON.stringify({version:1,identity:combatCheckpointIdentity(run),savedAt:'2026-09-25T17:00:00.000Z',battle,telemetry:null});
 await page.evaluate(({checkpointKey,checkpoint})=>localStorage.setItem(checkpointKey,checkpoint),{checkpointKey,checkpoint});
 await enter();await page.getByRole('button',{name:/Resume Combat in Progress/}).waitFor();
 await capture('pending-battle');await expectUntouched(checkpoint);
 await page.getByRole('button',{name:/Resume Combat in Progress/}).click();await page.locator('.m3-shell').waitFor();
 checks.push('pending battle resume remains reachable');
 // A larger fixture validates layout capacity only; it does not change recruitment rules.
 const largeRun=structuredClone(run);largeRun.squad=Array.from({length:12},(_,i)=>({...structuredClone(run.squad[i%3]),id:`overlook-extra-${i}`,name:i===11?'A deliberately long ninja name for wrapping':`Extra Ninja ${i+1}`}));
 saved=JSON.stringify({screen:'squad',run:largeRun});
 await page.evaluate(({saveKey,checkpointKey,saved})=>{localStorage.setItem(saveKey,saved);localStorage.removeItem(checkpointKey);},{saveKey,checkpointKey,saved});await enter();await images();
 assert.equal(await page.locator('.dv-overlook-member').count(),13);
 assert.ok(await page.locator('.dv-overlook-roster').evaluate(e=>e.scrollHeight>e.clientHeight));
 await page.locator('.dv-overlook-member').last().scrollIntoViewIfNeeded();
 await capture('large-roster');
 await page.getByRole('button',{name:'Next terrace group'}).click();await images();assert.equal(await page.getByText('Group 2 of 4',{exact:true}).count(),1);
 await expectUntouched();checks.push('13-member fixture, scroll and long names','terrace group paging','future roster capacity without gameplay changes');
 await page.setViewportSize({width:390,height:844});await capture('large-roster-phone');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);assert.deepEqual(failedResources,[]);
 fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks,errors,failedResources},null,2)+'\n');console.log('Overlook hub checks passed.');
} catch(error){await page?.screenshot({path:path.join(dir,'failure.png'),fullPage:true}).catch(()=>{});fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:false,error:String(error),checks,errors,failedResources},null,2)+'\n');throw error;}
finally {await browser?.close();server.kill();}
