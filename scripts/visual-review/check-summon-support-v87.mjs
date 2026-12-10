import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
import packed from '@sparticuz/chromium';
import {fixture,unit} from '../summon-presentation-fixture.mjs';
import {combatCheckpointIdentity} from '../../src/combatCheckpoint.js';
const dir='docs/visual-review-v87';fs.mkdirSync(dir,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5234'],{stdio:'ignore'});
let browser;const checks=[],errors=[];
try {
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:5234')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:await packed.executablePath(),headless:true});
 for(const [sum,id,label] of [['SUM-013','yura-regenerative-coat','Regenerative Coat'],['SUM-013','yura-protective-mucus','Protective Mucus'],['SUM-023','rinbo-loyal-rush','Loyal Rush'],['SUM-018','roku-staff-thrust','Staff Thrust']]){
  if(process.env.SUPPORT_REVIEW_ID&&process.env.SUPPORT_REVIEW_ID!==id)continue;
  console.log('SUPPORT_REVIEW_START '+id);
  const f=fixture(sum),actor=unit(f.state,f.actorId);f.targetId=sum==='SUM-018'?f.targetId:'player-jonin';unit(f.state,'player-jonin').formationBand=actor.formationBand;unit(f.state,'player-jonin').hp-=12;
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await context.addInitScript(({run,battle,identity})=>{Math.random=()=>0;if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run:f.run,battle:f.state,identity:combatCheckpointIdentity(f.run)});
  let page=await context.newPage();page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
  const open=async()=>{await page.goto('http://127.0.0.1:5234',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Continue',exact:true}).click();await page.locator('.m4-resume-battle').click();await page.locator('.m31-command-center').waitFor();};
  let cdp=await context.newCDPSession(page);
  const snapshot=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
  await open();
  if(sum==='SUM-018'){await page.getByRole('checkbox',{name:/Guardstaff Intercept/}).check();await page.getByRole('checkbox',{name:/Staff Riposte/}).check();assert.deepEqual(unit(await snapshot(),f.actorId).summonReactions,{intercept:true,riposte:true});}
  await page.getByRole('button',{name:'Summon',exact:true}).click();await page.locator('.m31-action-list button').filter({hasText:label}).click();
  const card=page.locator(`.m3-fighter[data-actor-id="${f.targetId}"]`);if(!(await card.getAttribute('class')).includes('selected-target'))await card.click();
  const confirm=page.getByRole('button',{name:'Confirm Action',exact:true});assert.ok(await confirm.isEnabled());assert.match(await page.locator('.dv10-command-inspector').innerText(),/0 hand signs/);
  for(const width of [1440,390]){await page.setViewportSize({width,height:width===1440?1000:844});await page.locator('.m31-command-center').evaluate(el=>el.scrollIntoView({block:'start'}));assert.ok(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:65,captureBeyondViewport:false});fs.writeFileSync(`${dir}/${id}-${width}.jpg`,Buffer.from(shot.data,'base64'));checks.push({id,width,noOverflow:true});}
  await page.setViewportSize({width:1440,height:1000});await confirm.click();await page.waitForFunction(({id,turn})=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(a=>a.id===id).conditionTurn>turn,{id:f.actorId,turn:actor.conditionTurn});await page.waitForFunction(()=>document.querySelector('.m3-battlefield')?.getAttribute('aria-busy')==='false');
  const after=await snapshot();assert.equal(unit(after,f.actorId).chakra,actor.chakra-actor.actions.find(a=>a.id===id).cost);assert.equal(unit(after,f.actorId).conditionTurn,actor.conditionTurn+1);
  if(id==='yura-regenerative-coat')assert.ok(unit(after,f.targetId).conditions.regeneration);
  if(id==='yura-protective-mucus')assert.equal(unit(after,f.targetId).conditions.barrier.integrity,18);
  // Protect may expire immediately if the ally is next on the timeline.
  console.log('SUPPORT_REVIEW_CONFIRMED '+id);await page.close();page=await context.newPage();page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));cdp=await context.newCDPSession(page);
  await open();assert.deepEqual((await snapshot()).combatants,after.combatants);checks.push({id,confirmed:true,onePayment:true,oneTurn:true,reload:true});await context.close();
 }
 assert.deepEqual(errors,[]);console.log('SUPPORT_REVIEW_RESULT '+JSON.stringify({passed:true,source:process.env.GITHUB_SHA,checks,errors}));
 for(const file of fs.readdirSync(dir).filter(x=>x.endsWith('.jpg'))){console.log('SUPPORT_IMAGE_BEGIN '+file);const b=fs.readFileSync(`${dir}/${file}`).toString('base64');for(let i=0;i<b.length;i+=10000)console.log('SUPPORT_IMAGE_DATA '+b.slice(i,i+10000));console.log('SUPPORT_IMAGE_END');}
}finally{await browser?.close();server.kill();}
