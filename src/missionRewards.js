import {offerFieldFind} from './carriedSupplies.js';
import {rngFromSeed} from './generator.js';
import {FIELD_ITEM_LIBRARY,createCombatItemInventory} from './fieldInventory.js';
import {settleCampaignMedicalReport} from './campaignInjuries.js';
import {applyMissionAttributeGrowth} from './missionAttributeGrowth.js';
import {creditReturnedEquipment} from './cacheEquipment.js';
import {CHEST_TABLES,weightedChoice} from './dRankBalance.js';
import {ROADBLOCK_ESCAPE_LAYOUT,ROADBLOCK_NO_CONSUMABLES} from './roadblockEscapePreviewRules.js';
export const CAT_JUTSU=['Mutant Cat Form: Swipe','Mutant Cat Form: Intimidate'];
// Basis points. Every row totals 10,000. Versioned seeds keep reloads stable.
export const DROP_RATES={field:{None:6500,Common:3000,Rare:450,Epic:45,Legendary:5},victory:{Common:6500,Rare:2700,Epic:700,Legendary:100},completion:{Common:7500,Rare:2000,Epic:450,Legendary:50},partial:{None:5000,Common:4500,Rare:500}};
export const DROP_POOLS={Common:[['poison-dose',1],['first-aid-kit',1],['chakra-ration',1],['smoke-bomb',1],['stabilizing-salve',1]],Rare:[['field-medicine',1],['concentrated-ration',1],['explosive-tag',2]],Epic:[['field-medicine',2],['concentrated-ration',2]],Legendary:[['phoenix-medicine',1],['sage-ration',1]]};
export function splitSpecialistPay(gross) {
  const squad = Math.round(gross * .7);
  return {gross,squad,dawn:gross-squad};
}
export function repeatContractId(run,base){const used=new Set([...(run.missions?.history||[]).map(r=>r.missionId),...Object.keys(run.rewardJournal?.settled||{})]);let id=base,n=1;while(used.has(id))id=base+':repeat:'+ ++n;return id;}
export function rollDrop(missionId,key,channel,{catBoss=false,roll,pick}={}){
 const rates=DROP_RATES[channel];if(!rates)throw new Error('Unknown reward channel');
 const value=roll??Math.floor(rngFromSeed(missionId+':loot27:'+key)()*10000);if(!Number.isInteger(value)||value<0||value>=10000)throw new Error('Invalid loot roll');
 let sum=0,rarity;for(const [tier,weight] of Object.entries(rates)){sum+=weight;if(value<sum){rarity=tier;break;}}
 const base={id:missionId+':'+key,missionId,channel,rarity};if(rarity==='None')return {...base,label:'No find',items:{}};
 // Half the 1% legendary boss tier: 0.5% per mutant-cat victory, never ordinary cats.
 const choice=pick??rngFromSeed(missionId+':loot27:pick:'+key)();
 if(catBoss&&channel==='victory'&&rarity==='Legendary'&&choice<.5)return {...base,label:'Mutant Cat Form insight',items:{},technique:true,techniques:CAT_JUTSU};
 const completionInsight=channel==='completion'&&rarity==='Legendary'&&choice<.2;
 if(completionInsight){const techniques=[missionId.startsWith('cat-')?'Clone Technique':missionId.startsWith('supply-')?'Transformation':'Chakra Focus'];return {...base,label:techniques[0]+' insight',items:{},technique:true,techniques};}
 const pool=DROP_POOLS[rarity],adjusted=channel==='completion'&&rarity==='Legendary'?(choice-.2)/.8:catBoss&&channel==='victory'&&rarity==='Legendary'?(choice-.5)*2:choice;
 const [item,n]=pool[Math.min(pool.length-1,Math.floor(Math.max(0,adjusted)*pool.length))];
 return {...base,label:`${FIELD_ITEM_LIBRARY[item].label} ×${n}`,items:{[item]:n}};
}
// Called only at committed, one-time mission transitions. Finds enter carried inventory now.
export function grantFieldDrop(state,missionId,key,channel='field',catBoss=false){
 if((state.loot||[]).some(x=>x.id===missionId+':'+key))return state;
 const drop=rollDrop(missionId,key,channel,{catBoss});
 const offered=offerFieldFind(state,drop);if(offered)return offered;
 const inventory={...state.inventory};for(const [id,n] of Object.entries(drop.items))inventory[id]=(inventory[id]||0)+n;
 return {...state,inventory,loot:[...(state.loot||[]),drop]};
}
export const QUESTS=[
 {id:'safe-coatings',label:'Safe weapon coatings',detail:'Deliver a careful herb harvest. The village prepares three ordinary weapon-coating doses; collect and pack them before use.',metric:'herbCare',goal:1,items:{'poison-dose':3}},
 {id:'herb-care',label:'A careful harvest',detail:'Deliver a full herb harvest with roots intact.',metric:'herbCare',goal:1,items:{'field-medicine':2}},
 {id:'herb-compassion',label:'Medicine across borders',detail:'Give or share silverleaf with Nao; file the report.',metric:'herbAid',goal:1,items:{'concentrated-ration':2}},
 {id:'herb-replacement',label:'Make up the shortfall',detail:'Deliver another full herb harvest after helping Nao.',metric:'herbReplacement',goal:1,items:{'phoenix-medicine':1}},
 {id:'first-contract',label:'First report of success',detail:'Complete one mission successfully.',metric:'success',goal:1,items:{'first-aid-kit':2}},
 {id:'regular-patrol',label:'Reliable squad',detail:'Complete five missions successfully.',metric:'success',goal:5,items:{'field-medicine':3}},
 {id:'veteran-patrol',label:'Dawn veterans',detail:'Complete twenty missions successfully.',metric:'success',goal:20,items:{'phoenix-medicine':2}},
 {id:'clean-team',label:'Everyone comes home',detail:'Win three missions with every deployed ninja conscious and no property damage.',metric:'clean',goal:3,items:{'concentrated-ration':3}},
 {id:'detectives',label:'Follow the evidence',detail:'Find six reliable cat-search clues; file the reports.',metric:'clues',goal:6,items:{'smoke-bomb':4}},
 {id:'gentle-hands',label:'Gentle hands',detail:'Recover three ordinary cats without property damage.',metric:'gentle',goal:3,items:{'field-medicine':2}},
 {id:'clinic-route',label:'Nothing left behind',detail:'Return all three clinic crates and the driver twice.',metric:'crates',goal:2,items:{'sage-ration':1}},
 {id:'humane-containment',label:'Safe containment',detail:'Subdue and safely relocate the mutant cat twice.',metric:'containment',goal:2,items:{'phoenix-medicine':1}},
 {id:'field-caster',label:'Practical jutsu',detail:'Successfully use a clone or disguise in three filed missions.',metric:'fieldCast',goal:3,items:{'concentrated-ration':2}},
];
function objectiveChestId(missionId, objectiveId) {
  return `${missionId}:objective-chest:${objectiveId}`;
}

function isRoadblockChestObjective(missionId, objectiveId) {
  return typeof missionId === 'string' && missionId.startsWith(`${ROADBLOCK_ESCAPE_LAYOUT}-`) &&
    objectiveId === ROADBLOCK_NO_CONSUMABLES.id;
}

function registerObjectiveChests(report, journal) {
  if (report.outcome !== 'Success' || !report.additionalObjectives?.length) return report;
  const additionalObjectives = report.additionalObjectives.map(objective => {
    if (objective.status !== 'earned' || !isRoadblockChestObjective(report.missionId, objective.id)) return objective;
    const id = objectiveChestId(report.missionId, objective.id);
    journal.objectiveChests ||= {};
    if (!journal.objectiveChests[id]) {
      // Guaranteed chest, unchanged Bronze contents table. This independent, saved
      // draw cannot advance the route-treasure or normal mission reward streams.
      const roll = rngFromSeed(`${id}:bronze-v1`)();
      const items = {...weightedChoice(CHEST_TABLES.Bronze, roll).items};
      const label = Object.entries(items).map(([itemId, count]) => `${FIELD_ITEM_LIBRARY[itemId].label} ×${count}`).join(' · ');
      journal.objectiveChests[id] = {
        id, missionId: report.missionId, missionTitle: report.title, reportId: report.id, objectiveId: objective.id,
        tier: 'Bronze', unlocked: true, opened: false, stored: false,
        contents: {
          id, missionId: report.missionId, channel: 'objective-chest', chestTier: 'Bronze',
          unlocked: true, rarity: 'Common', items, label
        }
      };
    }
    const chest = journal.objectiveChests[id];
    return { ...objective, rewardDropId: id, rewardOpened: chest.opened,
      rewardStored: chest.opened && chest.stored !== false };
  });
  return { ...report, additionalObjectives };
}

function objectiveChestContext(run, missionId, objectiveId) {
  const unavailable = reason => ({ ok: false, run, reason });
  if (!run || !isRoadblockChestObjective(missionId, objectiveId)) return unavailable('This bonus chest is not available.');
  if (run.missions?.activeMission?.status === 'deployed') return unavailable('Open bonus chests after returning to Dawn.');
  const journal = run.rewardJournal;
  const id = objectiveChestId(missionId, objectiveId);
  const chest = journal?.objectiveChests?.[id];
  if (!journal?.settled?.[missionId] || !chest?.reportId || chest.missionId !== missionId ||
      chest.objectiveId !== objectiveId || !chest.unlocked || !chest.contents) {
    return unavailable('This bonus chest has not been earned.');
  }

  const history = run.missions?.history || [];
  const latest = run.lastMissionReport;
  const report = latest?.id === chest.reportId ? latest : history.find(entry => entry.id === chest.reportId);
  // The saved chest receipt remains usable if its filed report aged out of the
  // compact history. A report still present must match the original award.
  const objective = report?.additionalObjectives?.find(row => row.id === objectiveId);
  if (report && (!report.finalized || report.outcome !== 'Success' || objective?.status !== 'earned' ||
      objective.rewardDropId !== id)) return unavailable('This bonus chest is not available.');
  return { ok: true, unavailable, journal, chest, report, latest, history, objective };
}

function updateObjectiveChestReport(run, context, rewardState, drop) {
  const { report, latest, history, chest } = context;
  if (!report) return { run, report: null };
  const updatedReport = {
    ...report,
    additionalObjectives: report.additionalObjectives.map(row =>
      row.id === chest.objectiveId ? { ...row, ...rewardState } : row),
    ...(drop ? { loot: [...(report.loot || []), drop] } : {})
  };
  return {
    run: {
      ...run,
      missions: { ...run.missions, history: history.map(entry => entry.id === chest.reportId ? updatedReport : entry) },
      ...(latest?.id === chest.reportId ? { lastMissionReport: updatedReport } : {})
    },
    report: updatedReport
  };
}

export function openObjectiveChest(run, missionId, objectiveId) {
  const context = objectiveChestContext(run, missionId, objectiveId);
  if (!context.ok) return context;
  const { unavailable, journal, chest, report, objective } = context;
  if (chest.opened || objective?.rewardOpened || report?.loot?.some(drop => drop.id === chest.id)) {
    return unavailable('This bonus chest has already been opened.');
  }
  const opened = { ...chest, opened: true, stored: false };
  const result = updateObjectiveChestReport({
    ...run,
    rewardJournal: { ...journal, objectiveChests: { ...journal.objectiveChests, [chest.id]: opened } }
  }, context, { rewardOpened: true, rewardStored: false });
  // Save before the reveal. If the scene is dismissed or reloaded, the same
  // pending find can be reviewed without replaying the reveal or rolling again.
  return { ok: true, ...result, chest: opened, find: { ...opened.contents, status: 'pending' } };
}

export function storeObjectiveChestContents(run, missionId, objectiveId) {
  const context = objectiveChestContext(run, missionId, objectiveId);
  if (!context.ok) return context;
  const { unavailable, journal, chest, report, objective } = context;
  if (!chest.opened) return unavailable('Open the bonus chest to view its contents first.');
  // Earlier builds deposited items on open and have no stored flag. Only the
  // explicit pending value introduced with the acquisition screen can deposit.
  if (chest.stored !== false || (report && objective?.rewardStored !== false) ||
      report?.loot?.some(drop => drop.id === chest.id) || journal.recent?.some(drop => drop.id === chest.id)) {
    return unavailable('These contents have already been added to village storage.');
  }

  const stored = { ...chest, stored: true };
  const drop = { ...chest.contents, status: 'collected', destination: 'village-storage' };
  const inventory = createCombatItemInventory(run);
  for (const [itemId, count] of Object.entries(drop.items)) inventory[itemId] = (inventory[itemId] || 0) + count;
  const result = updateObjectiveChestReport({
    ...run,
    rewardJournal: {
      ...journal,
      objectiveChests: { ...journal.objectiveChests, [chest.id]: stored },
      recent: [drop, ...(journal.recent || [])].slice(0, 40)
    },
    fieldInventory: { ...run.fieldInventory, items: inventory }
  }, context, { rewardOpened: true, rewardStored: true }, drop);
  return { ok: true, ...result, chest: stored, find: drop };
}

export function settleMissionRewards(run){
 const finalized=run.lastMissionReport;if(!finalized?.finalized||run.rewardJournal?.settled?.[finalized.missionId])return run;
 const medical=settleCampaignMedicalReport(run,finalized);
 const growth=applyMissionAttributeGrowth(medical.run,medical.report);
 const report=growth.report;
 run=creditReturnedEquipment(growth.run,report.returnedEquipment);
 const journal=structuredClone(run.rewardJournal||{settled:{},stats:{},claimed:[],pending:[],recent:[]});
 const success=report.outcome==='Success',partial=report.outcome==='Partial success';
 const drops=structuredClone(report.loot||[]);const inventory=createCombatItemInventory(run);
 if(success||partial||report.completionRelief){const drop=rollDrop(report.missionId,'completion',partial&&!report.completionRelief?'partial':'completion');drops.push(drop);for(const [id,n]of Object.entries(drop.items))inventory[id]=(inventory[id]||0)+n;}
 const participants=report.actors||report.resources||[];
 const conscious=a=>Number(a.hp??a.hpPercent)>0;
 const alive=participants.filter(a=>a.id!=='player-jonin'&&conscious(a)).map(a=>a.id);
 for(const drop of drops.filter(x=>x.technique)){
  const eligible=alive.filter(id=>run.squad?.some(s=>s.id===id&&!(drop.techniques||CAT_JUTSU).every(t=>s.visible?.techniques?.includes(t))));
  if(eligible.length){journal.pending.push({...drop,eligible});}
  else{inventory['sage-ration']=(inventory['sage-ration']||0)+1;drop.label='Sage Ration ×1 (no eligible learner)';drop.technique=false;drop.items={'sage-ration':1};}
 }
 const delta={herbCare:Number(report.engine==='herb-v28'&&success&&report.rootsIntact),herbAid:Number(report.engine==='herb-v28'&&!!report.humanitarian),herbReplacement:Number(report.engine==='herb-v28'&&!!report.replacedShortfall),success:Number(success),clean:Number(success&&participants.length>0&&participants.every(conscious)&&!report.repair&&!report.environmentDamage),clues:report.searchPlan?.clues?.length||0,gentle:Number(success&&report.engine==='cat-v18'&&!report.mutated&&!report.repair),crates:Number(success&&report.crates===3&&report.driverSafe),containment:Number(success&&report.mutated),fieldCast:Number(!!report.successfulFieldCast)};
 for(const [id,n]of Object.entries(delta))journal.stats[id]=(journal.stats[id]||0)+n;
 journal.settled[report.missionId]=true;journal.recent=[...drops.filter(d=>d.rarity!=='None'),...(journal.recent||[])].slice(0,40);
 const nextReport=registerObjectiveChests({...report,loot:drops},journal);return {...run,rewardJournal:journal,fieldInventory:{...run.fieldInventory,items:inventory},lastMissionReport:nextReport,missions:{...run.missions,history:run.missions.history.map(r=>r.missionId===report.missionId?nextReport:r)}};
}
export function claimQuest(run,id){const q=QUESTS.find(q=>q.id===id),j=run.rewardJournal;if(!q||!j||(j.stats[q.metric]||0)<q.goal||j.claimed.includes(id)||run.missions?.activeMission?.status==='deployed')return run;const items=createCombatItemInventory(run);for(const [id,n]of Object.entries(q.items))items[id]=(items[id]||0)+n;return {...run,fieldInventory:{...run.fieldInventory,items},rewardJournal:{...j,claimed:[...j.claimed,id]}};}
export function learnReward(run,dropId,studentId){const j=run.rewardJournal,drop=j?.pending?.find(d=>d.id===dropId),student=run.squad?.find(s=>s.id===studentId);if(!drop||!drop.eligible.includes(studentId)||!student||(drop.techniques||CAT_JUTSU).every(t=>student.visible?.techniques?.includes(t))||run.missions?.activeMission?.status==='deployed')return run;
 return {...run,squad:run.squad.map(s=>s.id!==studentId?s:{...s,visible:{...s.visible,techniques:[...new Set([...(s.visible?.techniques||[]),...(drop.techniques||CAT_JUTSU)])]},development:{...s.development,techniqueSources:{...s.development?.techniqueSources,...Object.fromEntries((drop.techniques||CAT_JUTSU).filter(t=>!s.visible?.techniques?.includes(t)).map(t=>[t,drop.label]))}}}),rewardJournal:{...j,pending:j.pending.filter(d=>d.id!==dropId),recent:[{...drop,label:`${student.name||student.visible?.name||'Genin'} learned ${(drop.techniques||CAT_JUTSU).join(' / ')}`},...j.recent].slice(0,40)}};
}

export function exchangeInsight(run,id){const j=run.rewardJournal;if(!j?.pending?.some(d=>d.id===id)||run.missions?.activeMission?.status==='deployed')return run;return {...run,fieldInventory:{...run.fieldInventory,items:{...run.fieldInventory?.items,'sage-ration':(run.fieldInventory?.items?.['sage-ration']||0)+1}},rewardJournal:{...j,pending:j.pending.filter(d=>d.id!==id),recent:[{id:id+':exchange',label:'Sage Ration ×1 (insight exchanged)',rarity:'Legendary',channel:'completion'},...j.recent].slice(0,40)}};}

