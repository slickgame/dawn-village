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
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-v72');fs.mkdirSync(dir,{recursive:true});
const watchdog=setTimeout(()=>{console.error('Materials batch review exceeded four minutes');process.exit(1);},240000);
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5228'],{cwd:root,stdio:'ignore'});let browser;const errors=[],checks=[];
try{
 for(let i=0;i<40;i++){try{if((await fetch('http://127.0.0.1:5228')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args.filter(x=>x!=='--single-process'),executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});
 for(const move of [{label:'Dust Marker',id:'dust-marker',tab:'Weapon Arts',read:'Next weapon projectile +10',key:'marking-sachet'},{label:'Paper Skitter',id:'paper-skitter',tab:'Ninjutsu',read:'Next attack −15',key:'paper-prop'},{label:'Bitterleaf Flick',id:'bitterleaf-flick',tab:'Weapon Arts',read:'Poison for 4 turns',key:'bitterleaf-packet'}]){
  const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,jonin:{name:'Sensei',primary:'Ninjutsu',specialty:'Medical',affinity:'Lightning',equipmentLoadout:{weapon:'field-sword',tool:'standard-kunai-pouch'},knownTechniques:['Straight Punch',move.label]},squad:generateSquad('status-review-48')})));
  const battle=createCombat(run),actor=battle.combatants.find(a=>a.kind==='jonin'),target=battle.combatants.find(a=>a.side==='enemy');
  actor.supplies={...actor.supplies,Kunai:4};battle.inventory={...battle.inventory,[move.key]:2};
  battle.order=[actor.id,...battle.order.filter(id=>id!==actor.id)];battle.turnIndex=0;battle.gauge.readyAt[actor.id]=0;
  const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  await ctx.addInitScript(({run,battle,identity})=>{Math.random=()=>.1;if(!localStorage.getItem('dawn-village-m1-save')){localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));localStorage.setItem('dawn-village-m3-combat-checkpoint',JSON.stringify({version:1,identity,battle}));}},{run,battle,identity:combatCheckpointIdentity(run)});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  const open=async()=>{await p.goto('http://127.0.0.1:5228',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:'Continue',exact:true}).click();await p.locator('.m4-resume-battle').click();await p.locator('.m31-command-center').waitFor();};
  const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle);
  await open();await p.getByRole('button',{name:move.tab,exact:true}).click();await p.locator('.m31-action-list button').filter({hasText:move.label}).click();
  const confirm=p.getByRole('button',{name:'Confirm Action',exact:true});if(!await confirm.isEnabled())await p.locator(`.m3-fighter[data-actor-id="${target.id}"]`).click();
  const cdp=await ctx.newCDPSession(p);
  for(const width of [1440,768,390]){
   console.log(move.label,width);await p.setViewportSize({width,height:width===1440?1000:844});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.ok((await p.locator('.m31-command-center').innerText()).includes(move.read));assert.ok(await confirm.isEnabled());assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
   await p.locator('.m31-command-center').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await p.evaluate(()=>document.fonts.ready);
   const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,`${move.id}-${width}.png`),Buffer.from(data,'base64'));
   const note=await p.locator('.dv10-target-conditions').filter({hasText:move.read}).boundingBox(),panel=await p.locator('.dv10-command-inspector').boundingBox();assert.ok(note.y+note.height<=panel.y+panel.height,'Counter guidance fits the initial inspector view');
   const details=await p.getByRole('button',{name:'View Details',exact:true}).boundingBox();assert.ok(details.y+details.height<=panel.y+panel.height,'The full View Details button fits the inspector');

   const clipped=await p.locator('.dv10-facts strong').evaluateAll(nodes=>nodes.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.textContent));assert.deepEqual(clipped,[],'Command fact text must not be clipped');
   console.log(JSON.stringify(await p.locator('.dv10-facts>div').evaluateAll(nodes=>nodes.map(el=>({text:el.innerText,width:el.getBoundingClientRect().width,flex:getComputedStyle(el).flex})))));
   checks.push({move:move.id,width,preview:true,noHorizontalOverflow:true,noClippedFacts:true});
  }
  const before=await snapshot();assert.equal(before.combatants.find(a=>a.id===actor.id).conditionTurn||0,0);
  await confirm.click();await p.waitForFunction(id=>Number(JSON.parse(localStorage.getItem('dawn-village-m3-combat-checkpoint')).battle.combatants.find(a=>a.id===id).conditionTurn||0)>0,actor.id);
  const after=await snapshot();assert.ok(after.log.some(l=>l.includes(`uses ${move.label}`)));
  assert.deepEqual(after.inventory,{...before.inventory,[move.key]:1});const oldActor=before.combatants.find(a=>a.id===actor.id),newActor=after.combatants.find(a=>a.id===actor.id);assert.equal(newActor.chakra,oldActor.chakra-oldActor.actions.find(a=>a.id===move.id).cost);assert.equal(newActor.supplies.Kunai,oldActor.supplies.Kunai);
  const enemy=after.combatants.find(a=>a.id===target.id);if(move.id==='dust-marker'){assert.equal(enemy.conditions['dust-mark']?.remaining,2);assert.equal(enemy.hp,target.hp);}
  if(move.id==='paper-skitter'){assert.equal(enemy.conditions['accuracy-down']?.sourceTag,'paper');assert.equal(enemy.hp,target.hp);}
  if(move.id==='bitterleaf-flick'){assert.equal(enemy.conditions.poison?.remaining,4);assert.ok(enemy.hp<target.hp);}
  await open();const restored=await snapshot();assert.deepEqual(restored.combatants,after.combatants);assert.deepEqual(restored.inventory,after.inventory);checks.push({move:move.id,confirmed:true,reload:true});await ctx.close();
 }
 const run=ensureMissionState(ensurePrototypeVisuals(ensureIntegratedRun({seed:'status-review-48',day:1,ryo:200,jonin:{name:'Sensei',primary:'Ninjutsu',affinity:'Lightning',knownTechniques:['Dust Marker','Paper Skitter']},squad:generateSquad('status-review-48')})));
 const learner=run.squad[0];learner.name=learner.name||learner.visible?.name||'Learner';learner.hidden.attributes.Control=50;learner.development={...learner.development,fatigue:0,techniqueProgress:{...learner.development?.techniqueProgress,'Bitterleaf Flick':75}};
 run.missionContacts={...run.missionContacts,nao:{helped:true,lastOutcome:'give',encounterRetired:true,residence:'Dawn'}};run.missions.activeMission=null;run.missions.history=[{missionId:'herb-review',engine:'herb-v28',actualRank:'C',finalized:true,resolution:'give',leaves:4,actors:[{id:learner.id,hp:30}]}];
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});await ctx.addInitScript(run=>{if(!localStorage.getItem('dawn-village-m1-save'))localStorage.setItem('dawn-village-m1-save',JSON.stringify({screen:'squad',run}));},run);
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 const open=async()=>{await p.goto('http://127.0.0.1:5228');await p.getByRole('button',{name:'Continue',exact:true}).click();await p.getByRole('button',{name:/Mission Board/}).first().click();await p.getByRole('button',{name:'Quests & Rewards',exact:true}).click();await p.getByRole('button',{name:'Rewards',exact:true}).click();await p.locator('.dv72-material-workshop').waitFor();};await open();
 const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('dawn-village-m1-save')).run);
 for(const width of [1440,768,390]){await p.setViewportSize({width,height:width===1440?1000:844});assert.match(await p.locator('.dv72-material-workshop').innerText(),/75\/100/);assert.ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));if(width===390){await p.locator('.dv72-material-workshop h3').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,`materials-workshop-${width}.png`)});}else await p.locator('.dv72-material-workshop').screenshot({path:path.join(dir,`materials-workshop-${width}.png`)});checks.push({workshop:true,width,noHorizontalOverflow:true});}
 const studyButton=p.getByRole('button',{name:`Study Bitterleaf with ${learner.name}`,exact:true});
 const captureStudy=async name=>{await studyButton.scrollIntoViewIfNeeded();const visible=await studyButton.evaluate(el=>{const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)return false;for(let p=el.parentElement;p;p=p.parentElement){if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowY)){const b=p.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)return false;}}return true;});assert.ok(visible,'Entire study button is visible inside the scrolling panel');await p.screenshot({path:path.join(dir,name)});};
 await captureStudy('materials-study-390.png');checks.push({workshop:true,width:390,studyButtonFullyVisible:true});
 await p.getByRole('button',{name:'Prepare one Marking Sachet · 8 ryō',exact:true}).click();await p.getByRole('button',{name:'Prepare one Paper Prop · 5 ryō',exact:true}).click();await p.getByRole('button',{name:`Study Bitterleaf with ${learner.name}`,exact:true}).click();await p.getByRole('button',{name:'Prepare one Bitterleaf Packet · 12 ryō',exact:true}).click();
 const saved=await snapshot();assert.equal(saved.ryo,165);for(const key of ['marking-sachet','paper-prop','bitterleaf-packet'])assert.equal(saved.fieldInventory.items[key],1);assert.equal(saved.missions.history[0].leaves,4);const student=saved.squad.find(a=>a.id===learner.id);assert.ok(student.visible.techniques.includes('Bitterleaf Flick'));assert.equal(student.development.fatigue,8);
 await open();const reloaded=await snapshot();assert.equal(reloaded.ryo,165);assert.deepEqual(reloaded.fieldInventory,saved.fieldInventory);assert.ok(await p.getByRole('button',{name:`Study Bitterleaf with ${learner.name}`,exact:true}).isDisabled());await captureStudy('materials-learned-390.png');checks.push({workshop:true,paidLearning:true,threePurchases:true,reload:true,questLeavesPreserved:true});await ctx.close();
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,checks,errors},null,2));
}finally{clearTimeout(watchdog);await browser?.close();server.kill();}

