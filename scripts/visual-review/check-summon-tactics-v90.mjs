import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
import packed from '@sparticuz/chromium';
import {fixture,unit} from '../summon-presentation-fixture.mjs';
import {tacticalFixture,tacticalCases} from '../summon-tactics-v90-fixture.mjs';
import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
const dir='docs/visual-review-v90';fs.mkdirSync(dir,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5234'],{stdio:'ignore'});
let browser;const checks=[],errors=[];
try {
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:5234')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:await packed.executablePath(),headless:true});
 for(const [id,label] of tacticalCases){
  if(process.env.SUPPORT_REVIEW_ID&&process.env.SUPPORT_REVIEW_ID!==id)continue;
  console.log('SUPPORT_REVIEW_START '+id);
  const f=tacticalFixture(id),actor=unit(f.state,f.actorId),commandId=id;
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
  await context.addInitScript(({run,battle,identity,roll})=>{Math.random=()=>roll;if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run:f.run,battle:f.state,identity:combatCheckpointIdentity(f.run),roll:0});
  let page=await context.newPage();page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
  const open=async()=>{await page.goto('http://127.0.0.1:5234',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).click();await page.locator('.m4-resume-battle').click();await page.locator('.m31-command-center').waitFor();};
  let cdp=await context.newCDPSession(page);
  const snapshot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
  await open();
  const sprite=page.locator(`.m3-fighter[data-actor-id="${f.actorId}"] .dv86-summon-art`);await page.waitForFunction(id=>{const el=document.querySelector(`.m3-fighter[data-actor-id="${id}"] .dv86-summon-art`);return el?.complete&&el.naturalWidth>0;},f.actorId);assert.ok(await sprite.evaluate(el=>el.complete&&el.naturalWidth>0),'Own creature sprite loaded');
  const beforeChoice=await snapshot();
  await page.getByRole('button',{name:'Tactical choice',exact:true}).click();
  await page.getByRole('button',{name:'Tactical choice',exact:true}).click();
  assert.deepEqual(await snapshot(),beforeChoice,'Repeated tactical selection spends nothing');
  assert.match(await page.locator('.dv10-command-heading h3').innerText(),new RegExp(label));
  assert.match(await page.locator('.dv10-command-confirm').innerText(),new RegExp(unit(f.state,f.targetId).name));
  checks.push({id,selectionOnly:true,repeatedClickSafe:true});
  const confirm=page.getByRole('button',{name:'Confirm Action',exact:true});assert.ok(await confirm.isEnabled());assert.match(await page.locator('.dv10-command-inspector').innerText(),/0 hand signs/);
  for(const width of [1440,390]){await page.setViewportSize({width,height:width===1440?1000:844});await page.locator('.m31-command-center').evaluate(el=>el.scrollIntoView({block:'start'}));assert.ok(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:65,captureBeyondViewport:false});fs.writeFileSync(`${dir}/${id}-${width}.jpg`,Buffer.from(shot.data,'base64'));checks.push({id,width,noOverflow:true});}
  await page.setViewportSize({width:1440,height:1000});
  await page.evaluate(()=>{window.v88frames=[];window.v88impact=null;const sample=()=>{const fx=[...document.querySelectorAll('[data-summon-effect]')].map(el=>({kind:el.dataset.summonEffect,recipient:el.dataset.summonRecipient}));const phase=document.querySelector('[data-effect-phase]')?.dataset.effectPhase;const cues=[...document.querySelectorAll('.m4-reaction-cue')].map(el=>el.textContent);if(fx.length||cues.length)window.v88frames.push({phase,fx,cues});if(!window.v88impact&&fx.length&&phase==='impact'){const live=document.querySelector('.m3-backdrop'),copy=live.cloneNode(true);const a=[live,...live.querySelectorAll('*')],b=[copy,...copy.querySelectorAll('*')];a.forEach((el,i)=>{const cs=getComputedStyle(el);b[i].style.animation='none';b[i].style.transition='none';if(cs.transform!=='none')b[i].style.transform=cs.transform;});window.v88impact=copy;}};window.v88observer=new MutationObserver(sample);window.v88observer.observe(document.querySelector('.m3-shell'),{attributes:true,childList:true,subtree:true,characterData:true});});
  await confirm.click();await page.waitForFunction(({id,turn})=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(a=>a.id===id).conditionTurn>turn,{id:f.actorId,turn:actor.conditionTurn});await page.waitForFunction(()=>document.querySelector('.m3-battlefield')?.getAttribute('aria-busy')==='false');
  const after=await snapshot();console.log('TACTICS_REVIEW_DIAGNOSTIC '+JSON.stringify({id,log:after.log,frames:await page.evaluate(()=>window.v88frames),errors}));assert.equal(unit(after,f.actorId).chakra,actor.chakra-actor.actions.find(a=>a.id===commandId).cost);assert.equal(unit(after,f.actorId).conditionTurn,actor.conditionTurn+1);
  if(id==='gamae-rescue-tongue')assert.equal(unit(after,f.targetId).formationBand,'Mid');
  if(id==='gamae-tongue-pull')assert.equal(unit(after,f.targetId).formationBand,'Front');
  if(['gamae-tongue-snare','seki-constricting-coil'].includes(id))assert.ok(unit(after,f.targetId).conditions.bind);
  if(id==='seki-venom-fang')assert.ok(unit(after,f.targetId).conditions.poison);
  if(id==='seki-coiling-advance')assert.equal(unit(after,f.actorId).formationBand,'Front');
  const frames=await page.evaluate(()=>{window.v88observer.disconnect();return window.v88frames;});
  const expected=id.startsWith('gamae')?'tongue':id==='seki-constricting-coil'?'coil':null;
  if(expected)assert.ok(frames.some(frame=>frame.phase==='impact'&&frame.fx.some(e=>e.kind===expected&&e.recipient===f.targetId)),`Actual recipient ${expected} effect observed`);
  if(await page.evaluate(()=>!!window.v88impact)){await page.evaluate(()=>document.querySelector('.m3-backdrop').replaceWith(window.v88impact));const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:65,captureBeyondViewport:false});fs.writeFileSync(`${dir}/${id}-impact.jpg`,Buffer.from(shot.data,'base64'));}
  checks.push({id,observedEffects:[...new Set(frames.flatMap(f=>f.fx.map(e=>e.kind)))],impactFrames:frames.filter(f=>f.phase==='impact').length});

  console.log('SUPPORT_REVIEW_CONFIRMED '+id);await page.close();page=await context.newPage();page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));cdp=await context.newCDPSession(page);
  await open();assert.deepEqual((await snapshot()).combatants,after.combatants);checks.push({id,confirmed:true,onePayment:true,oneTurn:true,reload:true});await context.close();
 }
 assert.deepEqual(errors,[]);console.log('SUPPORT_REVIEW_RESULT '+JSON.stringify({passed:true,source:process.env.GITHUB_SHA,checks,errors}));
 for(const file of fs.readdirSync(dir).filter(x=>x.endsWith('.jpg'))){console.log('SUPPORT_IMAGE_BEGIN '+file);const b=fs.readFileSync(`${dir}/${file}`).toString('base64');for(let i=0;i<b.length;i+=10000)console.log('SUPPORT_IMAGE_DATA '+b.slice(i,i+10000));console.log('SUPPORT_IMAGE_END');}
}finally{await browser?.close();server.kill();}
