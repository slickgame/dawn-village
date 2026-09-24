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
import {acceptCat} from '../../src/catMission.js';
import {acceptHerb} from '../../src/herbMission.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v40');fs.mkdirSync(dir,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5198'],{cwd:root,stdio:'ignore'});
let browser;const errors=[],failed=[];
try {
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5198')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 for(const herb of [false,true]){
  const seed='packing-review',base=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed,day:1,ryo:0,jonin:{name:'Sensei',affinity:'Water',primary:'Ninjutsu',secondary:'Taijutsu'},squad:generateSquad(seed)})));
  base.fieldInventory={items:{'first-aid-kit':10}};
  const run=(herb?acceptHerb:acceptCat)(base).run,ctx=await browser.newContext({viewport:{width:1440,height:1000}});
  await ctx.addInitScript(save=>{if(location.origin==='http://127.0.0.1:5198'&&!localStorage.getItem('dawn-village-m1-save'))localStorage.setItem('dawn-village-m1-save',JSON.stringify(save));},{screen:'squad',run});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
  const open=async()=>{await p.goto('http://127.0.0.1:5198');await p.getByRole('button',{name:'Continue',exact:true}).click();await p.getByRole('button',{name:/Mission Board/}).first().click();await p.waitForSelector('.mission-packing');};
  const name=herb?'herb':'cat';await open();await p.getByText('0 consumables packed',{exact:true}).waitFor();assert.equal(await p.getByRole('button',{name:'Add First Aid Kit',exact:true}).isEnabled(),false);
  for(const img of await p.locator('.packing-team img').all())await img.evaluate(i=>i.decode());assert.equal(await p.locator('.packing-team img').count(),4);
  await p.screenshot({path:path.join(dir,name+'-empty.png'),fullPage:true});
  await p.locator('.packing-team>button').nth(1).click();const add=p.getByRole('button',{name:'Add First Aid Kit',exact:true}),remove=p.getByRole('button',{name:'Remove First Aid Kit',exact:true});
  for(let i=0;i<6;i++)await add.click();assert.equal(await add.isEnabled(),false);await p.getByText('This pack is full. Remove an item or choose another ninja.').waitFor();await p.screenshot({path:path.join(dir,name+'-full.png'),fullPage:true});
  for(let i=0;i<5;i++)await remove.click();assert.equal(await add.isEnabled(),true);
  for(const width of [768,390]){await p.setViewportSize({width,height:844});assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'No page overflow');const deploy=p.getByRole('button',{name:'Deploy Squad',exact:true});await deploy.scrollIntoViewIfNeeded();const box=await deploy.boundingBox();assert.ok(box.y>=0&&box.y+box.height<=844);if(width===390)await p.screenshot({path:path.join(dir,name+'-mobile.png'),fullPage:true});}
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m1-save')).run);assert.equal(saved.fieldInventory.items['first-aid-kit'],10);assert.equal(saved.missions.activeMission.packing.packs[run.squad[0].id]['first-aid-kit'],1);
  await open();await p.getByText('1 consumable packed',{exact:true}).waitFor();await p.setViewportSize({width:1440,height:1000});await p.locator('.packing-team>button').nth(1).click();const actionBox=await p.getByRole('button',{name:'Deploy Squad',exact:true}).boundingBox();assert.ok(actionBox.y>=0&&actionBox.y+actionBox.height<=1000,'Desktop deploy stays visible');const colours=await p.locator('.packing-team>button[aria-pressed=true]').evaluate(el=>({bg:getComputedStyle(el).backgroundColor,fg:getComputedStyle(el.querySelector('small')).color}));assert.equal(colours.bg,'rgb(24, 59, 78)');assert.equal(colours.fg,'rgb(216, 229, 234)');await p.screenshot({path:path.join(dir,name+'-packed.png'),fullPage:true});
  await p.getByRole('button',{name:'Deploy Squad',exact:true}).click();await p.waitForSelector('.dv33-map');const deployed=await p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m1-save')).run),s=deployed.missions.activeMission[herb?'herb':'cat'];assert.equal(s.inventory['first-aid-kit'],1);assert.equal(s.inventory['smoke-bomb'],0);assert.equal(s.villageReserve['first-aid-kit'],9);assert.equal(await p.locator('.packing-team').count(),0);
  await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks:['cat and herb empty packs','four original portraits','six-slot limit and removal','stock unchanged before departure','normal save/reload','1440/768/390 layout and reachable deploy','selected inventory and village reserve on deployment'],errors,failed},null,2));console.log('Mission packing browser checks passed.');
}finally{await browser?.close();server.kill();}
