import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
import packed from '@sparticuz/chromium';
import {fixture,scenarios,unit,withRoll} from '../summon-presentation-fixture.mjs';
import {playerAct,getActionPreview} from '../../src/combat.js';
import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
import {animationBeats} from '../../src/combatAnimation.js';
const group=process.env.SUMMON_REVIEW_GROUP||'all';
const reducedMotion=process.env.SUMMON_REVIEW_MOTION==='reduce';
const reviewVersion='v86';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-'+reviewVersion,group);fs.mkdirSync(dir,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5234'],{cwd:root,stdio:'ignore'});
let browser;const errors=[],checks=[];
const watchdog=setTimeout(()=>{console.error('Summon presentation review exceeded eight minutes');process.exit(1);},480000);
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:5234')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 for(const scenario of scenarios.filter(s=>group==='all'||(group==='seki'?s.sum==='SUM-008':s.sum==='SUM-002'&&(group==='gamae-utility'?['rescue','lash','pull-shift','pull-delay'].includes(s.key):!['rescue','lash','pull-shift','pull-delay'].includes(s.key))))){
  console.log('Review',scenario.key);const f=fixture(scenario.sum);scenario.setup?.(f);
  const actor=unit(f.state,f.actorId),action=actor.actions.find(a=>a.id===scenario.id);
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:reducedMotion?'reduce':'no-preference'});
  await context.addInitScript(({run,battle,identity,roll})=>{Math.random=()=>roll;if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run:f.run,battle:f.state,identity:combatCheckpointIdentity(f.run),roll:scenario.roll??0});
  let page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const open=async()=>{await page.goto('http://127.0.0.1:5234',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).click();await page.locator('.m4-resume-battle').click();await page.locator('.m31-command-center').waitFor();};
  const snapshot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
  let cdp=await context.newCDPSession(page);
  const shot=async name=>{
   const keep=['rescue-1440-preview','snare-390-preview','coil-768-preview','coil-390-preview','pull-delay-outcome','snare-outcome','protect-outcome','pull-delay-impact','snare-impact','protect-impact'].includes(name);
   if(!keep)return;
   console.log('Capture',name);
   if(name.endsWith('preview'))await page.locator('.m31-command-center').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:65,captureBeyondViewport:false});
   fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(data,'base64'));
   console.log('Captured',name);
  };
  await open();await page.getByRole('button',{name:'Summon',exact:true}).click();
  const sprite=page.locator(`.m3-fighter[data-actor-id="${f.actorId}"] .dv86-summon-art`);await sprite.waitFor();assert.ok(await sprite.evaluate(im=>im.complete&&im.naturalWidth>0),'Summon sprite loaded');
  const list=page.locator('.m31-action-list');for(const a of actor.actions)assert.ok((await list.innerText()).includes(a.label),`${a.label} is visible`);
  await list.locator('button').filter({hasText:action.label}).click();
  // Clicking a target that is already selected confirms in this game's UI.
  const card=page.locator(`.m3-fighter[data-actor-id="${f.targetId}"]`);
  if(!(await card.getAttribute('class')).includes('selected-target')&&action.targetType!=='self')await card.click();
  const confirm=page.getByRole('button',{name:'Confirm Action',exact:true});
  if(scenario.invalid){assert.ok(!await confirm.isEnabled());assert.match(await page.locator('.dv10-command-inspector').innerText(),/Screened/i);await shot(scenario.key+'-blocked');checks.push({scenario:scenario.key,invalidBlocked:true});await context.close();continue;}
  assert.ok(await confirm.isEnabled());
  const before=await snapshot(),preview=getActionPreview(before,f.actorId,scenario.id,f.targetId);
  assert.ok(preview);const panel=page.locator('.dv10-command-inspector');
  assert.match(await panel.innerText(),/0 hand signs/);
  if(preview.followUpTargetId)assert.match(await panel.innerText(),/Strike damage/);
  if(preview.applicationChance!=null){assert.match(await panel.innerText(),/Application after delivery/);assert.match(await panel.innerText(),/Overall application/);assert.ok(!/Hit Chance/i.test(await panel.innerText()));}
  if(scenario.key==='protect')assert.match(await panel.innerText(),new RegExp(`Actual recipient: ${preview.target.name}`));
  for(const width of (['pull-shift','snare','coil'].includes(scenario.key)?[1440,768,390]:[1440])){
   await page.setViewportSize({width,height:width===1440?1000:width===768?1024:844});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.ok(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'No page horizontal overflow');
   if(width>500){const summon=await page.locator(`.m3-fighter[data-actor-id="${f.actorId}"]`).boundingBox(),rail=await page.locator('.m31-turn-order').boundingBox();assert.ok(summon.x>=rail.x+rail.width,'Summon clears timeline rail');assert.ok(summon.x+summon.width<=width,'Summon fits battlefield');}
   const detailsBox=await page.getByRole('button',{name:'View Details',exact:true}).boundingBox(),inspectorBox=await panel.boundingBox();assert.ok(detailsBox.y>=inspectorBox.y&&detailsBox.y+detailsBox.height<=inspectorBox.y+inspectorBox.height,'Details button is visible in inspector');
   await shot(`${scenario.key}-${width}-preview`);
   await page.getByRole('button',{name:'View Details',exact:true}).click();const dialog=page.getByRole('dialog');await dialog.waitFor();assert.match(await dialog.innerText(),/0 hand signs/);
   if(preview.applicationChance!=null){assert.match(await dialog.innerText(),/Overall application/);assert.ok(!/Hit chance/i.test(await dialog.innerText()));}
   await shot(`${scenario.key}-${width}-details`);await page.getByRole('button',{name:'Back to Action',exact:true}).click();
   checks.push({scenario:scenario.key,width,preview:true,details:true,noHorizontalOverflow:true});
  }
  await page.setViewportSize({width:1440,height:1000});
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),reducedMotion);
  const expected=withRoll(scenario.roll??0,()=>playerAct(before,scenario.id,f.targetId));
  const expectedBeat=animationBeats(before,expected).find(b=>b.type==='control');
  await page.evaluate(captureImpact=>{
   window.summonMotionFrames=[];window.summonImpactSnapshot=null;
   const sample=()=>{
    const stage=document.querySelector('[data-battle-stage]')?.dataset.battleStage;
    const busy=document.querySelector('.m3-battlefield')?.getAttribute('aria-busy')==='true';
    const actors=[...document.querySelectorAll('.m3-fighter')].map(el=>({id:el.dataset.actorId,band:el.querySelector('.dv84-formation')?.textContent,chakra:Number(el.querySelector('[role="meter"][aria-label="Chakra"]')?.getAttribute('aria-valuenow')),hp:Number(el.querySelector('[role="meter"][aria-label="HP"]')?.getAttribute('aria-valuenow')),cue:el.querySelector('.m4-reaction-cue')?.textContent||'',damage:!!el.querySelector('.m4-combat-popup.damage')}));
    const phases=[...document.querySelectorAll('[data-effect-phase]')].map(el=>({phase:el.dataset.effectPhase,targetId:el.dataset.effectTarget}));
    const summonEffects=[...document.querySelectorAll('[data-summon-effect]')].map(el=>({kind:el.dataset.summonEffect,targetId:el.dataset.summonRecipient,wrap:el.dataset.summonWrap==='true'}));
    const frame={stage,busy,phases,summonEffects,commandsVisible:!!document.querySelector('.m31-command-panel'),actors};
    if(captureImpact&&!window.summonImpactSnapshot&&phases.some(p=>p.phase==='impact')&&summonEffects.length){
     const live=document.querySelector('.m3-backdrop'),copy=live.cloneNode(true);
     const liveNodes=[live,...live.querySelectorAll('*')],copyNodes=[copy,...copy.querySelectorAll('*')];
     liveNodes.forEach((el,i)=>{const cs=getComputedStyle(el);copyNodes[i].style.animation='none';copyNodes[i].style.transition='none';if(cs.transform!=='none')copyNodes[i].style.transform=cs.transform;});
     window.summonImpactSnapshot=copy;
    }
    const key=JSON.stringify(frame);
    if(key!==window.summonLastMotionFrame){window.summonLastMotionFrame=key;window.summonMotionFrames.push({...frame,time:performance.now()});}
   };
   window.summonMotionObserver=new MutationObserver(sample);
   window.summonMotionObserver.observe(document.querySelector('.m3-shell'),{attributes:true,childList:true,subtree:true,characterData:true});sample();
  },['pull-delay','snare','protect'].includes(scenario.key));
  await confirm.click();
  await page.waitForFunction(({id,prior})=>Number(JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(a=>a.id===id).conditionTurn||0)>prior,{id:f.actorId,prior:Number(actor.conditionTurn||0)});
  // Wait until the presentation settles before navigating, without advancing gameplay.
  await page.waitForFunction(()=>document.querySelector('.m3-battlefield')?.getAttribute('aria-busy')==='false');
  const motionFrames=await page.evaluate(()=>{window.summonMotionObserver.disconnect();return window.summonMotionFrames;});
  const busyFrames=motionFrames.filter(f=>f.busy);
  assert.ok(busyFrames.length>0,'Action enters a resolving frame');
  assert.ok(busyFrames.every(f=>!f.commandsVisible),'Commands remain hidden throughout resolution');
  if(expectedBeat){
   const impact=motionFrames.find(f=>f.actors.some(a=>a.id===expectedBeat.targetId&&a.cue.includes(expectedBeat.controlOutcome)));
   assert.ok(impact,'Observed actual-recipient outcome during playback');
   if(!reducedMotion)for(const phase of ['windup','release','impact','recover'])assert.ok(motionFrames.some(f=>f.phases.some(p=>p.phase===phase&&p.targetId===expectedBeat.targetId)),`Observed ${phase} on actual recipient`);
   for(const update of expectedBeat.updates||[]){const shown=impact.actors.find(a=>a.id===update.id);assert.equal(shown.chakra,update.chakra,'Impact shows paid Chakra');assert.equal(shown.band,update.formationBand+' band','Impact shows resolved band');}
   assert.ok(!impact.actors.find(a=>a.id===expectedBeat.targetId).damage,'Control impact has no damage popup');
  }
  if(!reducedMotion){
   const fx=motionFrames.flatMap(f=>f.summonEffects);
   if(scenario.sum==='SUM-002')assert.ok(fx.some(e=>e.kind==='tongue'),'Frog tongue is rendered');
   if(scenario.id==='seki-constricting-coil'&&expectedBeat&&!/RESISTED|BLOCKED|CLONE/.test(expectedBeat.controlOutcome))assert.ok(fx.some(e=>e.kind==='coil'&&e.wrap&&e.targetId===expectedBeat.targetId),'Coil wraps actual recipient');
   if(['resisted','clone'].includes(scenario.key))assert.ok(!fx.some(e=>e.wrap),'Failed control never shows a successful wrap');
  }
  fs.writeFileSync(path.join(dir,scenario.key+'-motion.json'),JSON.stringify({scenario:scenario.key,reducedMotion,frames:motionFrames},null,2));
  if(expectedBeat)await shot(`${scenario.key}-outcome`);
  const after=await snapshot();assert.equal(unit(after,f.actorId).chakra,unit(before,f.actorId).chakra-action.cost);
  assert.equal(unit(after,f.actorId).conditionTurn,Number(unit(before,f.actorId).conditionTurn||0)+1);
  assert.deepEqual(after.lastSummonControl,expected.lastSummonControl);
  for(const a of expected.combatants){const actual=unit(after,a.id);assert.equal(actual.hp,a.hp);assert.equal(actual.formationBand,a.formationBand);assert.deepEqual(actual.conditions,a.conditions);}
  if(await page.evaluate(()=>!!window.summonImpactSnapshot)){
   await page.evaluate(()=>document.querySelector('.m3-backdrop').replaceWith(window.summonImpactSnapshot));
   await shot(`${scenario.key}-impact`);
  }
  await page.close();page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});cdp=await context.newCDPSession(page);
  await open();const restored=await snapshot();assert.deepEqual(restored.combatants,after.combatants);assert.deepEqual(restored.summonPresentationEvents,after.summonPresentationEvents);
  assert.equal(await page.locator('.m4-reaction-cue').count(),0,'Reload does not replay old outcomes');
  checks.push({scenario:scenario.key,confirmed:true,onePayment:true,oneTurn:true,actualRecipient:true,reload:true,reducedMotion,commandLock:true,observedFrames:motionFrames.length});console.log('Verified',scenario.key);fs.writeFileSync(path.join(dir,'progress.json'),JSON.stringify({group,checks,errors},null,2));await context.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,group,source:process.env.GITHUB_SHA||'local',checks,errors},null,2)+'\n');
} catch(error){console.error(JSON.stringify({checks,errors}));fs.writeFileSync(path.join(dir,'failure.json'),JSON.stringify({error:error.stack,checks,errors},null,2));throw error;}
finally{clearTimeout(watchdog);await browser?.close();server.kill();}
