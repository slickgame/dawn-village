import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';import packed from '@sparticuz/chromium';
import {generateSquad} from '../../src/generator.js';import {ensureIntegratedRun} from '../../src/trainingIntegration.js';import {ensurePrototypeVisuals} from '../../src/geninAssets.js';import {ensureMissionState} from '../../src/missionGeneration.js';import {acceptCat,deployCat} from '../../src/catMission.js';import {enterRouteNode} from '../../src/missionRoute.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v61');fs.mkdirSync(dir,{recursive:true});
let run;
for(let i=0;i<300;i++){
 const seed='teaching-review-v61-'+i;let r=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed,day:1,jonin:{name:'Sensei',primary:'Taijutsu',knownTechniques:['Heel Pivot'],techniqueSources:{'Heel Pivot':[{type:'Self Discovery'}]},techniqueUsage:{'Heel Pivot':0},physicalTeachingPractice:{'Heel Pivot':['previous:1','previous:2','previous:3']}},squad:generateSquad(seed)})));
 r=deployCat(acceptCat(r).run,{branching:true}).run;const n=r.missions.activeMission.cat.routeMap.nodes.find(n=>n.stage===1&&n.event==='spar');if(!n)continue;
 for(const s of r.squad){s.development.proficiencies={Taijutsu:30};s.visible.techniques=['Straight Punch'];}run=enterRouteNode(r,n.id).run;break;
}assert.ok(run);
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5218'],{cwd:root,stdio:'ignore'});let browser;const errors=[],checks=[];const watchdog=setTimeout(()=>{console.error('Teaching review timeout');process.exit(1)},180000);
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5218')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await ctx.addInitScript(run=>{if(!localStorage.getItem('dawn-village-m1-save'))localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));},run);
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const open=async()=>{await p.goto('http://127.0.0.1:5218',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'Continue',exact:true}).click();await p.getByRole('button',{name:/Mission Board/}).first().click();};
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m1-save')).run);
 await open();await p.getByRole('button',{name:'Choose coach and learner',exact:true}).click();
 for(const role of ['coach','learner']){await p.getByRole('button',{name:'Select '+role,exact:true}).click();await p.locator('.hand-picker[open] .hand-roster button').first().click();}
 assert.deepEqual((await saved()).jonin.physicalTeachingPractice,run.jonin.physicalTeachingPractice);
 const cdp=await ctx.newCDPSession(p);
 const capture=async(stage)=>{for(const width of [1440,768,390]){await p.setViewportSize({width,height:width===1440?1000:844});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));const text=await p.locator(stage==='preview'?'.paired-setup[open]':'.paired-result').innerText();assert.match(text,/Heel Pivot teaching practice 3 → 4\/4/);const note=p.locator('.paired-learning').filter({hasText:'Heel Pivot teaching practice'});await note.scrollIntoViewIfNeeded();const box=await note.boundingBox();assert.ok(box.y>=0&&box.y+box.height<=(width===1440?1000:844));const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,`teaching-${stage}-${width}.png`),Buffer.from(data,'base64'));checks.push({stage,width,progressVisible:true,noOverflow:true});}};
 await capture('preview');await p.getByRole('button',{name:'Confirm practice',exact:true}).click();await p.getByRole('heading',{name:'Practice complete',exact:true}).waitFor();
 const after=await saved();assert.equal(after.jonin.physicalTeachingPractice['Heel Pivot'].length,4);assert.equal(after.jonin.techniqueUsage['Heel Pivot'],0);assert.equal(after.jonin.fatigue,2);assert.ok(after.squad.every(s=>!s.visible.techniques.includes('Heel Pivot')));
 await capture('outcome');await open();assert.deepEqual((await saved()).jonin.physicalTeachingPractice,after.jonin.physicalTeachingPractice);assert.equal((await saved()).jonin.fatigue,2);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks,reload:true,noFreeUnlock:true,noCombatUseCredit:true,errors},null,2));await ctx.close();
}finally{clearTimeout(watchdog);await browser?.close();server.kill();}
