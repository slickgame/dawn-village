import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { generateSquad, rngFromSeed } from '../src/generator.js';
import { ensureIntegratedRun } from '../src/trainingIntegration.js';
import * as timeline from '../src/combatTimeline.js';
import { initializeGauge } from '../src/combatConditions.js';
import { formationBandOf, formationMode } from '../src/formation.js';
import { beginSummonEncounter, createSummonMissionState, summonDefinition, syncSummonStateFromBattle } from '../src/summoning.js';

const SCENARIO='SUM-SIM-001', SEED='sum-sim-001-v78', DEFAULT_TRIALS=3000, MAX_COMMANDS=240;
const VARIANTS=[
  {id:'baseline',label:'No summon',summonId:null},
  {id:'mito',label:'Mito',summonId:'SUM-001'},
  {id:'nagi',label:'Nagi',summonId:'SUM-007'},
  {id:'mitsu',label:'Mitsu',summonId:'SUM-012'},
  {id:'kobu',label:'Kobu',summonId:'SUM-017'},
  {id:'maro',label:'Maro',summonId:'SUM-022'}
];
const REFERENCE={scenario:'T-SIM-002',enemyCount:5,enemyHp:110,approxEnemyDamage:15.5,approxEnemyHitPct:72,lowCoordinationFocusPct:30,playerWinPct:100,anyPlayerIncapPct:10.6,geninIncapPct:10.6,medianTimelineUnits:1059.7,meanActionsResolved:71.2,meanPlayerSurvivors:3.88};
const round=(n,p=2)=>{const x=10**p;return Math.round(Number(n||0)*x)/x;};
const pct=(n,d)=>d?round(n*100/d,1):0;
const mean=a=>a.length?a.reduce((s,n)=>s+Number(n||0),0)/a.length:0;
const median=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;};
const living=(s,side)=>s.combatants.filter(a=>a.side===side&&a.hp>0);
const has=(a,id)=>Number(a?.conditions?.[id]?.remaining||0)>0;
const hpRatio=a=>Number(a?.hp||0)/Math.max(1,Number(a?.maxHp||1));

function squad(){
  const rows=generateSquad(SEED).map(x=>JSON.parse(JSON.stringify(x))), medic=rows[2];
  medic.visible={...medic.visible,techniques:[...new Set([...(medic.visible?.techniques||[]),'Healing Palm'])]};
  medic.hidden={...medic.hidden,specialtyAptitudes:{...(medic.hidden?.specialtyAptitudes||{}),'Medical Arts':Math.max(65,Number(medic.hidden?.specialtyAptitudes?.['Medical Arts']||0))}};
  return rows;
}
function run(summonId){
  return ensureIntegratedRun({seed:SEED,day:1,ryo:0,jonin:{name:'Representative Jōnin',primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Summoning',affinity:'Water',attributes:{Vitality:60,Strength:60,Agility:60,Chakra:60,Control:60,Perception:60,Resolve:60},knownTechniques:['Straight Punch','Guard','Water Bullet'],summoning:{knownSummonIds:summonId?[summonId]:[]}},squad:squad()});
}
const LOCKED_PLAYER_CALIBRATION=Object.freeze({
  genin:Object.freeze({raw:24,maxHp:88,maxChakra:44}),
  jonin:Object.freeze({raw:60,maxHp:160,maxChakra:80})
});
function lockedPlayerActor(actor){
  const p=actor.kind==='jonin'?LOCKED_PLAYER_CALIBRATION.jonin:LOCKED_PLAYER_CALIBRATION.genin;
  const stats={Vitality:p.raw,Strength:p.raw,Agility:p.raw,Chakra:p.raw,Control:p.raw,Perception:p.raw,Resolve:p.raw};
  const disciplines={Ninjutsu:p.raw,Taijutsu:p.raw,Genjutsu:p.raw};
  return {...actor,stats,disciplines,tool:p.raw,maxHp:p.maxHp,hp:p.maxHp,maxChakra:p.maxChakra,chakra:p.maxChakra,formationBand:'Front',coreTrait:actor.kind==='genin'?'Simulation Manual':actor.coreTrait};
}
function foe(source,i){
  const strike={id:'sum-sim-001-pressure-strike',label:'Pressure Strike',category:'Taijutsu',type:'Taijutsu',cost:0,cooldown:0,targetType:'enemy',formula:'taijutsu',pose:'attack',basePower:4,accuracyBase:75,tags:['Taijutsu','Contact','Simulation'],description:'T-SIM-002 calibration pressure strike.'};
  return {...source,id:'sum-sim-001-enemy-'+(i+1),name:'Dangerous Patrol '+(i+1),role:'Patrol',stats:{Vitality:31,Strength:35,Agility:42,Chakra:28,Control:30,Perception:40,Resolve:35},disciplines:{Ninjutsu:30,Taijutsu:35,Genjutsu:30},tool:40,actions:[strike],equipment:[],supplies:{},affinity:null,affinityKnown:false,maxHp:110,hp:110,maxChakra:46,chakra:46,guarding:false,weakened:0,weakenedLabel:null,conditions:{},cooldowns:{},formationBand:'Front',aiType:null,missionEnemy:true};
}
function build(summonId){
  const base=timeline.createCombat(run(summonId));
  const allies=base.combatants.filter(a=>a.side==='ally').map(lockedPlayerActor);
  const src=base.combatants.filter(a=>a.side==='enemy');
  assert.ok(src.length,'Production combat must expose enemy templates.');
  const enemies=Array.from({length:5},(_,i)=>foe(src[i%src.length],i));
  let battle=initializeGauge({...base,combatants:[...allies,...enemies],gauge:null,order:[],turnIndex:0,round:1,winner:null,log:[SCENARIO+': T-SIM-002 calibration shell.']});
  if(summonId)battle={...battle,summonState:beginSummonEncounter(createSummonMissionState([summonId]),[summonId])};
  return battle;
}
function signature(b){
  return b.combatants.filter(a=>a.kind!=='summon').map(a=>({id:a.id,side:a.side,kind:a.kind,hp:a.hp,maxHp:a.maxHp,chakra:a.chakra,maxChakra:a.maxChakra,stats:a.stats,disciplines:a.disciplines,actions:(a.actions||[]).map(x=>x.id)}));
}
function validateFixture(){
  const base=signature(build(null));
  for(const v of VARIANTS.filter(x=>x.summonId))assert.deepEqual(signature(build(v.summonId)),base,v.label+' fixture drifted before summon call.');
  assert.equal(base.filter(x=>x.side==='ally').length,4);
  assert.equal(base.filter(x=>x.side==='enemy').length,5);
  for(const e of build(null).combatants.filter(a=>a.side==='enemy')){assert.equal(e.maxHp,110);assert.deepEqual(e.actions.map(a=>a.id),['sum-sim-001-pressure-strike']);}
}
function preview(s,a,action,t){return timeline.getActionPreview(s,a.id,action.id,t?.id??null);}
function legal(s,a,action){
  if(action.targetType==='self'){const p=preview(s,a,action,a);return p?[{target:a,preview:p}]:[];}
  const side=action.targetType==='ally'?a.side:(a.side==='ally'?'enemy':'ally');
  return living(s,side).map(t=>({target:t,preview:preview(s,a,action,t)})).filter(x=>x.preview);
}
function available(s,a,id){return timeline.getAvailableActions(a,s).find(x=>x.id===id&&!x.disabled)||null;}
function damage(s,a,opt={}){
  let best=null;
  for(const action of timeline.getAvailableActions(a,s).filter(x=>!x.disabled&&x.targetType==='enemy')){
    if(opt.contact&&formationMode(action)!=='contact')continue;
    for(const r of legal(s,a,action)){
      if(opt.condition&&!has(r.target,opt.condition))continue;
      const lo=Number(r.preview.minDamage||0),hi=Number(r.preview.maxDamage||0),hit=Number(r.preview.hitChance??100)/100;
      let score=(lo+hi)/2*hit+(1-hpRatio(r.target))*2;
      if(action.debuff?.label==='Poison'&&!has(r.target,'poison'))score+=4;
      if(action.timelineDelayPoints)score+=Number(action.timelineDelayPoints)/5;
      if(!best||score>best.score)best={action,targetId:r.target.id,score};
    }
  }
  return best;
}
function heal(s,a,threshold){
  let best=null;
  for(const action of timeline.getAvailableActions(a,s).filter(x=>!x.disabled&&x.targetType==='ally'))for(const r of legal(s,a,action)){
    const h=Number(r.preview.healing||0); if(!h||hpRatio(r.target)>=threshold)continue;
    const score=500+(1-hpRatio(r.target))*100+h;
    if(!best||score>best.score)best={action,targetId:r.target.id,score};
  }
  return best;
}
function first(s,a,action,pred=()=>true){if(!action)return null;const r=legal(s,a,action).find(x=>pred(x.target));return r?{action,targetId:r.target.id}:null;}
function summonChoice(s,a){
  if(a.summonId==='SUM-001'){
    const hurt=living(s,'ally').filter(x=>x.kind==='genin'&&hpRatio(x)<.5&&formationBandOf(x)!=='Back').sort((x,y)=>hpRatio(x)-hpRatio(y))[0];
    const assist=hurt?first(s,a,available(s,a,'mito-spring-assist-back'),x=>x.id===hurt.id):null; return assist||damage(s,a);
  }
  if(a.summonId==='SUM-007'){
    const bite=available(s,a,'nagi-venom-bite'); if(bite){const r=legal(s,a,bite).filter(x=>!has(x.target,'poison')).sort((x,y)=>y.target.hp-x.target.hp)[0];if(r)return{action:bite,targetId:r.target.id};}
    const coil=available(s,a,'nagi-coil-check'); if(coil){const r=legal(s,a,coil).find(x=>has(x.target,'poison'));if(r)return{action:coil,targetId:r.target.id};}
    return damage(s,a);
  }
  if(a.summonId==='SUM-012'){
    for(const [cond,id] of [['poison','mitsu-cleansing-film-poison'],['burn','mitsu-cleansing-film-burn']]){const act=available(s,a,id),r=act&&legal(s,a,act).find(x=>has(x.target,cond));if(r)return{action:act,targetId:r.target.id};}
    return heal(s,a,.85)||damage(s,a);
  }
  if(a.summonId==='SUM-017'){
    const feint=available(s,a,'kobu-staff-feint'),r=feint&&legal(s,a,feint).find(x=>!has(x.target,'coordination-opening')); if(r)return{action:feint,targetId:r.target.id}; return damage(s,a);
  }
  if(a.summonId==='SUM-022'){
    const mark=available(s,a,'maro-scent-mark'),r=mark&&legal(s,a,mark).find(x=>!has(x.target,'mark-prey')); if(r)return{action:mark,targetId:r.target.id};
    return damage(s,a,{condition:'mark-prey'})||damage(s,a);
  }
  return damage(s,a);
}
function fallback(s,a){
  const guard=available(s,a,'guard');if(guard)return{action:guard,targetId:null};
  const act=timeline.getAvailableActions(a,s).find(x=>!x.disabled);if(!act)return null;
  if(act.targetType==='self')return{action:act,targetId:null};
  const r=legal(s,a,act)[0];return r?{action:act,targetId:r.target.id}:null;
}
function choose(s,a){
  if(a.kind==='summon')return summonChoice(s,a)||fallback(s,a);
  const opening=damage(s,a,{contact:true,condition:'coordination-opening'});if(opening)return opening;
  return heal(s,a,.62)||damage(s,a)||fallback(s,a);
}
function prepareMitsu(s,a){
  if(a.summonId!=='SUM-012'||formationBandOf(a)==='Front')return s;
  if(!living(s,'ally').some(x=>x.id!==a.id&&formationBandOf(x)==='Front'&&hpRatio(x)<.85))return s;
  return timeline.playerShiftFormation(s,'Front',{actorId:a.id});
}
function one(v,n){
  const prior=Math.random;Math.random=rngFromSeed(SCENARIO+':paired:'+n);
  try{
    let s=build(v.summonId);const owner=s.combatants.find(a=>a.id==='player-jonin');
    const meta={ownerStart:Number(owner?.chakra||0),callCost:v.summonId?Number(summonDefinition(v.summonId)?.callCost||0):0,called:!v.summonId,actions:0,actionCounts:{},invalid:0};
    s=timeline.advanceEnemies(s);let commands=0;
    while(!s.winner&&commands<MAX_COMMANDS){
      let a=timeline.getCurrentActor(s);if(!a)break;
      if(a.side!=='ally'){s=timeline.advanceEnemies(s);continue;}
      if(v.summonId&&a.id==='player-jonin'&&!meta.called){
        const next=timeline.playerCallSummon(s,v.summonId);meta.called=next?.summonState?.activeSummonId===v.summonId||next?.combatants?.some(x=>x.summonId===v.summonId);
        if(meta.called){s=next;commands++;continue;}
      }
      s=prepareMitsu(s,a);a=timeline.getCurrentActor(s);const d=choose(s,a);if(!d){meta.invalid++;break;}
      const next=timeline.playerAct(s,d.action.id,d.targetId);if(next===s){meta.invalid++;break;}s=next;commands++;
      if(a.kind==='summon'){meta.actions++;meta.actionCounts[d.action.id]=Number(meta.actionCounts[d.action.id]||0)+1;}
    }
    const players=s.combatants.filter(a=>a.side==='ally'&&a.kind!=='summon'),genin=players.filter(a=>a.kind==='genin'),jonin=players.find(a=>a.kind==='jonin');
    const domain=v.summonId&&s.summonState?syncSummonStateFromBattle(s):null,rec=v.summonId?domain?.records?.[v.summonId]:null;
    return {winner:s.winner||'timeout',playerWin:s.winner==='ally'&&Number(jonin?.hp||0)>0,anyIncap:players.some(a=>a.hp<=0),geninIncap:genin.some(a=>a.hp<=0),joninIncap:Number(jonin?.hp||0)<=0,geninIncapCount:genin.filter(a=>a.hp<=0).length,survivors:players.filter(a=>a.hp>0).length,timeline:Number(s.gauge?.clock||0),turns:Object.values(s.gauge?.turns||{}).reduce((x,y)=>x+Number(y||0),0),ownerSpent:Math.max(0,meta.ownerStart-Number(jonin?.chakra||0)),called:meta.called,summonActions:meta.actions,actionCounts:meta.actionCounts,invalid:meta.invalid,timeout:!s.winner,endHP:rec?Number(rec.currentHP||0):null,endChakra:rec?Number(rec.currentChakra||0):null,defeated:rec?!!rec.defeatedThisMission:null};
  }finally{Math.random=prior;}
}
function aggregate(v,rows){
  const counts={};for(const r of rows)for(const [id,n] of Object.entries(r.actionCounts||{}))counts[id]=Number(counts[id]||0)+Number(n||0);
  return {id:v.id,label:v.label,summonId:v.summonId,trials:rows.length,playerWinPct:pct(rows.filter(r=>r.playerWin).length,rows.length),engineAllyWinPct:pct(rows.filter(r=>r.winner==='ally').length,rows.length),anyPlayerIncapPct:pct(rows.filter(r=>r.anyIncap).length,rows.length),geninIncapPct:pct(rows.filter(r=>r.geninIncap).length,rows.length),joninIncapPct:pct(rows.filter(r=>r.joninIncap).length,rows.length),meanGeninIncapCount:round(mean(rows.map(r=>r.geninIncapCount))),medianTimelineUnits:round(median(rows.map(r=>r.timeline)),1),meanTimelineUnits:round(mean(rows.map(r=>r.timeline)),1),meanActionsResolved:round(mean(rows.map(r=>r.turns)),1),meanPlayerSurvivors:round(mean(rows.map(r=>r.survivors))),meanOwnerChakraSpent:round(mean(rows.map(r=>r.ownerSpent))),summonCallCost:v.summonId?Number(summonDefinition(v.summonId)?.callCost||0):0,summonCallSuccessPct:v.summonId?pct(rows.filter(r=>r.called).length,rows.length):null,meanSummonActions:v.summonId?round(mean(rows.map(r=>r.summonActions))):null,summonActionCounts:v.summonId?counts:null,meanSummonEndHP:v.summonId?round(mean(rows.map(r=>r.endHP??0))):null,meanSummonEndChakra:v.summonId?round(mean(rows.map(r=>r.endChakra??0))):null,summonDefeatPct:v.summonId?pct(rows.filter(r=>r.defeated).length,rows.length):null,invalidActionCount:rows.reduce((x,r)=>x+r.invalid,0),timeoutCount:rows.filter(r=>r.timeout).length};
}
function band(delta){const n=Math.abs(Number(delta||0));return n<5?'MINOR/NOISE':n<=10?'WATCH':n<=15?'MATERIAL':'STRONG OUTLIER';}
function reportFromResults(results,trials){
  const base=results.find(r=>r.id==='baseline');assert.ok(base,'Baseline result is required.');
  for(const r of results)r.vsBaseline=r.id==='baseline'?null:{playerWinDeltaPP:round(r.playerWinPct-base.playerWinPct,1),anyPlayerIncapDeltaPP:round(r.anyPlayerIncapPct-base.anyPlayerIncapPct,1),geninIncapDeltaPP:round(r.geninIncapPct-base.geninIncapPct,1),medianTimelineDeltaPct:base.medianTimelineUnits?round((r.medianTimelineUnits/base.medianTimelineUnits-1)*100,1):null,ownerChakraSpendDelta:round(r.meanOwnerChakraSpent-base.meanOwnerChakraSpent),geninIncapBand:band(r.geninIncapPct-base.geninIncapPct)};
  const drift=round(base.geninIncapPct-REFERENCE.geninIncapPct,1),driftBand=band(drift),hard=results.some(r=>r.invalidActionCount||r.timeoutCount||(r.summonId&&r.summonCallSuccessPct<100)),fixtureBlocked=['MATERIAL','STRONG OUTLIER'].includes(driftBand);
  return {scenarioId:SCENARIO,generatedAt:new Date().toISOString(),sourceSha:process.env.GITHUB_SHA||null,controlMode:'manual-optimal scripted policy',seedSet:SCENARIO+':paired:0..'+(trials-1),trialsPerVariant:trials,fixture:{playerSide:'Locked neutral profiles: Starting Jōnin raw 60 / 160 HP / 80 Chakra + 3 Fresh Genin raw 24 / 88 HP / 44 Chakra; one Genin has Healing Palm',enemySide:'5 calibrated stronger low-tier foes, 110 HP each',enemyResolution:'production timeline/action resolver with one calibrated Contact strike',currentEnemyFocusBehavior:'production generic AI uses 38% weakest legal target, otherwise random legal target',productionFactoryBoundary:'Five-enemy T-SIM-002 shell is expanded only inside this simulation fixture; production mission factory remains unchanged.',manualCommandBoundary:'Genin personality impulse is neutralized only in this manual-optimal fixture.',summonCall:'full resources; named D-rank summon called on owner first main action'},lockedReference:REFERENCE,shellCalibration:{baselineGeninIncapPct:base.geninIncapPct,referenceGeninIncapPct:REFERENCE.geninIncapPct,geninIncapDeltaPP:drift,band:driftBand,note:'Fix fixture/rule mismatch before summon numbers if baseline drift is material.'},hardFailure:hard,fixtureBlocked,resultLabel:hard?'HARD FAIL':fixtureBlocked?'BLOCKED — T-SIM-002 FIXTURE DRIFT':'ENGINE EVIDENCE — RUBRIC REVIEW REQUIRED',results,deferred:{namedAiReplay:'BLOCKED until production allied summon-turn AI exists; no harness-only policy is counted as production AI evidence.',balanceChanges:'None. Evidence collection only.'}};
}
function simulateVariant(v,trials){
  validateFixture();const rows=[];for(let i=0;i<trials;i++)rows.push(one(v,i));return aggregate(v,rows);
}
function simulate(trials){
  const results=[];for(const v of VARIANTS)results.push(simulateVariant(v,trials));return reportFromResults(results,trials);
}
function partialReport(v,trials){
  const result=simulateVariant(v,trials);
  const hard=!!(result.invalidActionCount||result.timeoutCount||(result.summonId&&result.summonCallSuccessPct<100));
  return {scenarioId:SCENARIO,generatedAt:new Date().toISOString(),sourceSha:process.env.GITHUB_SHA||null,controlMode:'manual-optimal scripted policy',seedSet:SCENARIO+':paired:0..'+(trials-1),trialsPerVariant:trials,variantId:v.id,variantResult:result,hardFailure:hard};
}
function mergePartials(dir){
  const partials=VARIANTS.map(v=>{
    const file=path.join(dir,v.id+'.json');assert.ok(fs.existsSync(file),'Missing partial result: '+file);
    const p=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(p.scenarioId,SCENARIO);assert.equal(p.variantId,v.id);return p;
  });
  const trials=Number(partials[0].trialsPerVariant||0);assert.ok(trials>0,'Partial trial count missing.');
  for(const p of partials){assert.equal(Number(p.trialsPerVariant),trials,'Partial trial counts must match.');assert.equal(p.seedSet,partials[0].seedSet,'Partial seed sets must match.');}
  return reportFromResults(partials.map(p=>p.variantResult),trials);
}
function markdown(r){
  const lines=['# '+SCENARIO+' manual-optimal engine result','','Source SHA: '+(r.sourceSha||'recorded by CI'),'Trials: '+r.trialsPerVariant+' per variant','','| Variant | Win % | Genin incap % | Any player incap % | Median timeline | Owner Chakra spent | Summon HP | Summon Chakra |','| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for(const x of r.results)lines.push('| '+x.label+' | '+x.playerWinPct+' | '+x.geninIncapPct+' | '+x.anyPlayerIncapPct+' | '+x.medianTimelineUnits+' | '+x.meanOwnerChakraSpent+' | '+(x.meanSummonEndHP??'—')+' | '+(x.meanSummonEndChakra??'—')+' |');
  lines.push('','Baseline T-SIM-002 Genin-incap drift: '+r.shellCalibration.geninIncapDeltaPP+' pp ('+r.shellCalibration.band+').','','No balance value is changed by this script. Named summon AI replay remains a separate gate.');
  return lines.join('\n')+'\n';
}
function partialMarkdown(p){
  const x=p.variantResult;return ['# '+SCENARIO+' partial — '+x.label,'','Source SHA: '+(p.sourceSha||'recorded by CI'),'Trials: '+p.trialsPerVariant,'Seed set: '+p.seedSet,'','Win %: '+x.playerWinPct,'Genin incap %: '+x.geninIncapPct,'Any player incap %: '+x.anyPlayerIncapPct,'Invalid actions: '+x.invalidActionCount,'Timeouts: '+x.timeoutCount,''].join('\n');
}
function write(file,content){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,content);}
const {values}=parseArgs({options:{trials:{type:'string',default:String(DEFAULT_TRIALS)},output:{type:'string',default:'docs/summon-validation-v78/sum-sim-001.json'},markdown:{type:'string',default:'docs/summon-validation-v78/sum-sim-001.md'},variant:{type:'string'},merge:{type:'string'}}});
const trials=Math.max(1,Number(values.trials||DEFAULT_TRIALS));assert.ok(Number.isInteger(trials),'--trials must be an integer');assert.ok(!(values.variant&&values.merge),'Use either --variant or --merge, not both.');
if(values.variant){
  const v=VARIANTS.find(row=>row.id===values.variant);assert.ok(v,'Unknown variant: '+values.variant);
  const partial=partialReport(v,trials);write(values.output,JSON.stringify(partial,null,2)+'\n');write(values.markdown,partialMarkdown(partial));
  console.table([partial.variantResult].map(r=>({variant:r.label,win:r.playerWinPct,geninIncap:r.geninIncapPct,anyIncap:r.anyPlayerIncapPct,timeline:r.medianTimelineUnits,ownerChakra:r.meanOwnerChakraSpent,summonHP:r.meanSummonEndHP,summonChakra:r.meanSummonEndChakra,invalid:r.invalidActionCount,timeouts:r.timeoutCount})));
  if(partial.hardFailure)process.exitCode=1;
}else{
  const report=values.merge?mergePartials(values.merge):simulate(trials);write(values.output,JSON.stringify(report,null,2)+'\n');write(values.markdown,markdown(report));
  console.table(report.results.map(r=>({variant:r.label,win:r.playerWinPct,geninIncap:r.geninIncapPct,anyIncap:r.anyPlayerIncapPct,timeline:r.medianTimelineUnits,ownerChakra:r.meanOwnerChakraSpent,summonHP:r.meanSummonEndHP,summonChakra:r.meanSummonEndChakra,invalid:r.invalidActionCount,timeouts:r.timeoutCount})));
  console.log(JSON.stringify({scenarioId:report.scenarioId,shellCalibration:report.shellCalibration,resultLabel:report.resultLabel},null,2));
  if(report.hardFailure)process.exitCode=1;
}
