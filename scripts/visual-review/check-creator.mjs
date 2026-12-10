import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';import {chromium} from 'playwright-core';import packed from '@sparticuz/chromium';
import {CAMPAIGN_SAVE_PREFIX} from '../../src/campaignSaves.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=path.join(root,'docs/visual-review-creator');fs.mkdirSync(dir,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5199',...(process.env.CREATOR_LOCAL_CONFIG?['--config',process.env.CREATOR_LOCAL_CONFIG]:[])],{cwd:root,stdio:'ignore'});
let browser,page;const errors=[],failedResources=[];
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:5199')).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:packed.args,executablePath:process.env.BROWSER_EXECUTABLE_PATH||await packed.executablePath(),headless:true});page=await browser.newPage({viewport:{width:1672,height:941}});page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failedResources.push({url:r.url(),status:r.status()});});
 const campaignSlots=()=>page.evaluate(prefix=>Object.keys(localStorage).filter(key=>key.startsWith(prefix)).map(key=>JSON.parse(localStorage.getItem(key))),CAMPAIGN_SAVE_PREFIX);
 const capture=async name=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});await page.screenshot({path:path.join(dir,name+'.png'),fullPage:true});};
 await page.goto('http://127.0.0.1:5199');await page.getByRole('button',{name:'New Game',exact:true}).click();await page.getByRole('heading',{name:'Identity & Attributes',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Continue to disciplines',exact:true}).isDisabled(),true);await page.getByLabel('Jōnin name').fill('Akira');await page.getByRole('button',{name:'Decrease Strength',exact:true}).click();await page.getByRole('button',{name:'Decrease Strength',exact:true}).click();await page.getByRole('button',{name:'Increase Control',exact:true}).click();assert.equal(await page.getByRole('meter',{name:'Control',exact:true}).getAttribute('aria-valuenow'),'81');await capture('01-attributes');
 await page.getByRole('button',{name:'Vitality',exact:true}).click();await page.getByRole('tooltip').waitFor();await page.keyboard.press('Escape');assert.equal(await page.getByRole('tooltip').count(),0);
 await page.getByRole('button',{name:'Continue to disciplines',exact:true}).click();await page.getByRole('tab',{name:'Specialty',exact:true}).click();await page.getByRole('button',{name:'Ninja Tools',exact:true}).click();await page.getByRole('button',{name:'War Fan Requires Wind affinity',exact:false}).click();await capture('02-tools');
 await page.getByRole('button',{name:'Summoning',exact:true}).click();await page.getByRole('button',{name:'Dog',exact:true}).click();await capture('02-summoning');
 await page.getByRole('button',{name:'Ninja Tools',exact:true}).click();
 await page.getByRole('button',{name:'Continue to chakra nature',exact:true}).click();
 const continueToTechniques=page.getByRole('button',{name:'Continue to techniques',exact:true});
 await page.getByRole('button',{name:'Fire',exact:true}).click();
 assert.equal(await continueToTechniques.isDisabled(),true);
 await page.getByRole('button',{name:'Wind',exact:true}).click();
 await capture('03-nature');
 await continueToTechniques.click();
 for(const label of ['Wind Cutter','Gale Step','Sweeping Kick'])await page.getByRole('button',{name:'Add '+label,exact:true}).click();
 await page.getByRole('region',{name:'Starting technique catalogue',exact:true}).getByRole('button',{name:/^Wind Cutter(?:\s|$)/}).click();await page.getByRole('dialog').waitFor();assert.ok((await page.getByRole('dialog').innerText()).includes('Damage'));await capture('04-technique-details');await page.keyboard.press('Escape');await capture('04-techniques');
 await page.getByRole('button',{name:'Continue to final review',exact:true}).click();
 const list=page.getByRole('list',{name:'Selected starting techniques',exact:true});
 assert.equal(await list.getByRole('listitem').count(),3);
 assert.ok(await list.evaluate(element=>{
  const bounds=element.getBoundingClientRect();
  return element.scrollHeight<=element.clientHeight&&bounds.top>=0&&bounds.bottom<=innerHeight;
 }),'Every selected technique is visible without scrolling at desktop size');
 const finalReviewTechnique=list.getByRole('button',{name:/^Sweeping Kick(?:\s|$)/});
 await finalReviewTechnique.focus();await page.keyboard.press('Enter');
 await page.getByRole('dialog',{name:'Low Sweep',exact:true}).waitFor();
 await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'hidden'});
 const beginAssignment=page.locator('.jfr-footer').getByRole('button',{name:'Begin Assignment',exact:true});
 await capture('05-review');
 for(const [name,width,height] of [['tablet',768,1024],['phone',390,844],['small-phone',320,568],['landscape',844,390]]){await page.setViewportSize({width,height});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow: '+name);await capture('05-review-'+name);}
 await page.setViewportSize({width:390,height:844});for(const title of ['01 Identity & Attributes','02 Disciplines & Specialty','03 Chakra Nature','04 Starting Techniques']){await page.getByRole('button',{name:title}).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No phone overflow: '+title);await capture('phone-'+title.slice(0,2));}
 await page.getByRole('button',{name:'05 Final Review'}).click();await beginAssignment.click();await page.getByRole('button',{name:'Keep reviewing',exact:true}).click();assert.equal((await campaignSlots()).length,0);
 await page.getByRole('button',{name:'Back to title',exact:true}).click();await page.getByRole('button',{name:'New Game',exact:true}).click();assert.equal(await page.getByLabel('Jōnin name').inputValue(),'Akira');await page.reload();await page.getByRole('button',{name:'New Game',exact:true}).click();assert.equal(await page.getByLabel('Jōnin name').inputValue(),'Akira');
 await page.getByRole('button',{name:'05 Final Review'}).click();await beginAssignment.click();await page.getByRole('dialog',{name:'Begin your assignment?',exact:true}).getByRole('button',{name:'Begin Assignment',exact:true}).click();await page.getByRole('heading',{name:'Squad Assignment Approved',exact:true}).waitFor();
 const slots=await campaignSlots();assert.equal(slots.length,1);const [saved]=slots;assert.equal(saved.run.jonin.attributes.Control,81);assert.deepEqual(saved.run.jonin.purchasedTechniqueIds,['wind-cutter','gale-step','sweeping-kick']);assert.equal(saved.run.jonin.mentorStyle,undefined);assert.equal(saved.run.jonin.doctrine,undefined);assert.equal(saved.run.jonin.equipmentLoadout.weapon,'field-sword');assert.equal(saved.run.armoryStock['war-fan'],1);assert.equal(saved.run.squad.length,3);
 await page.getByRole('button',{name:'Meet Next Student',exact:true}).click();await page.getByRole('button',{name:'Meet Next Student',exact:true}).click();await page.getByRole('button',{name:'Accept Assignment',exact:true}).click();await page.getByText('COMMAND MENU',{exact:true}).waitFor();await capture('06-assigned-hub');
 assert.deepEqual(errors,[]);if(!process.env.CREATOR_LOCAL_CONFIG)assert.deepEqual(failedResources,[]);
 fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:true,originalArtwork:!process.env.CREATOR_LOCAL_CONFIG,checks:['all five steps','numerical allocation','specialty and contract selection','War Fan affinity gate','live technique damage and effects popup','all selected techniques visible at desktop size','keyboard technique details in final review','five responsive layouts','cancel without campaign writes','draft reload','confirmed exact repertoire and attributes','three students and real hub'],errors,failedResources},null,2)+'\n');console.log('Five-step creator and real campaign integration passed.');
}catch(e){await page?.screenshot({path:path.join(dir,'failure.png'),fullPage:true}).catch(()=>{});fs.writeFileSync(path.join(dir,'checks.json'),JSON.stringify({passed:false,error:String(e),errors,failedResources},null,2));throw e;}finally{await browser?.close();server.kill();}
