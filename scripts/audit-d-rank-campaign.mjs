// Economy sensitivity audit, not an autonomous combat playtest.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createMissionRoute} from '../src/missionRoute.js';
import {createTreasure} from '../src/fieldTreasure.js';
import {rollDrop} from '../src/missionRewards.js';
import {rngFromSeed} from '../src/generator.js';
import {carrierLimit,carriedCount,offerFieldFind,decideFieldFind,reconcileCarriedSupplies} from '../src/carriedSupplies.js';
import {packedTotals,returnedSupplies} from '../src/missionPacking.js';
import {attributeCeiling,attributeGain,ensureAttributeGrowth} from '../src/attributeGrowth.js';
const ids=['player-jonin','student-a','student-b','student-c'];
const consumables=['first-aid-kit','chakra-ration','smoke-bomb'];
const count=carriedCount, campaigns=100,missions=20,results=[];
for(const strategy of ['random','loot-seeking'])for(const loadout of ['light','full'])for(const demand of [0,2,4]){
 const t={offered:0,collected:0,left:0,spent:0,unmetDemand:0,reportRewards:0,keys:0,opened:0,locked:0,net:0};
 const finalKeys={Bronze:0,Silver:0,Gold:0};
 for(let c=0;c<campaigns;c++){
  let stock=Object.fromEntries(consumables.map(id=>[id,40]));const initial=count(stock),keys={Bronze:0,Silver:0,Gold:0};
  const beforeCollected=t.collected,beforeSpent=t.spent,beforeReport=t.reportRewards;
  for(let m=0;m<missions;m++){
   const seed=`campaign46:${c}:${m}`,route=createMissionRoute(seed,'cat',{treasure:true,fundamentals:true}),rng=rngFromSeed(seed+':path');
   const reserve={...stock},packs=Object.fromEntries(ids.map(id=>[id,{}]));
   for(const id of ids)for(let slot=0;slot<(loadout==='light'?2:carrierLimit(id));slot++){
    const item=Object.keys(reserve).find(k=>reserve[k]>0);if(!item)break;reserve[item]--;packs[id][item]=(packs[id][item]||0)+1;
   }
   let run={missions:{activeMission:{cat:{actors:ids.map(id=>({id,name:id,hp:100})),inventory:packedTotals(packs),carriedPacks:packs,villageReserve:reserve,log:[],loot:[]}}}};
   const field=()=>run.missions.activeMission.cat;
   const ledger=()=>{assert.deepEqual(Object.fromEntries(Object.entries(field().inventory).filter(([,v])=>v)),Object.fromEntries(Object.entries(packedTotals(field().carriedPacks)).filter(([,v])=>v)));for(const id of ids)assert.ok(count(field().carriedPacks[id])<=carrierLimit(id));};
   const offer=(drop)=>{
    t.offered+=count(drop.items);const next=offerFieldFind(field(),drop);if(!next)return;run.missions.activeMission.cat=next;
    run=JSON.parse(JSON.stringify(run)); // A saved pending decision must preserve the offer.
    const carrier=ids.find(id=>count(field().carriedPacks[id])+count(drop.items)<=carrierLimit(id));
    const decision={findId:drop.id,mode:carrier?'collect':'leave',actorId:carrier};const resolved=decideFieldFind(run,decision);assert.ok(resolved.ok);run=resolved.run;
    assert.equal(decideFieldFind(run,decision).ok,false);t[carrier?'collected':'left']+=count(drop.items);ledger();
   };
   let prev=null;
   for(let stage=1;stage<=12;stage++){
    // Assumed item demand, deliberately not inferred from combat difficulty or healing needs.
    if(stage===3||stage===8)for(let n=0;n<demand/2;n++){
     const item=consumables.find(id=>(field().inventory[id]||0)>0);if(!item){t.unmetDemand++;continue;}
     field().inventory[item]--;run.missions.activeMission.cat=reconcileCarriedSupplies(field());t.spent++;ledger();
    }
    const choices=route.nodes.filter(n=>n.stage===stage&&(!prev||prev.next.includes(n.id)));
    const value=n=>n.event==='chest'&&Object.values(keys).some(v=>v>0)?5:({key:4,supplies:3}[n.event]||1);
    const node=strategy==='random'?choices[Math.floor(rng()*choices.length)]:choices.slice().sort((a,b)=>value(b)-value(a))[0];prev=node;
    if(node.event==='key'){keys[createTreasure(seed,node,45).tier]++;t.keys++;}
    if(node.event==='chest'){
     // Reproduce the original consumable-only baseline. Version 46 adds armory cargo.
     const treasure=createTreasure(seed,node,45);if(keys[treasure.tier]){keys[treasure.tier]--;t.opened++;offer({id:seed+node.id,items:treasure.contents.items,label:'Chest'});}else t.locked++;
    }
    if(node.event==='supplies')offer(rollDrop(seed,'route:'+node.id,'field'));
    if(stage===6)for(let j=0;j<3;j++)offer(rollDrop(seed,'midpoint:'+j,'field'));
   }
   stock=returnedSupplies(field(),field().inventory);
   const reward=rollDrop(seed,'completion','completion');t.reportRewards+=count(reward.items);
   for(const [id,n]of Object.entries(reward.items))stock[id]=(stock[id]||0)+n;
   // Report rewards are village stock; no in-field carrying limit is applied after return.
  }
  const net=count(stock)-initial;assert.equal(net,t.collected-beforeCollected+t.reportRewards-beforeReport-(t.spent-beforeSpent));t.net+=net;
  for(const tier of Object.keys(keys))finalKeys[tier]+=keys[tier];
 }
 results.push({strategy,loadout,assumedSpendPerMission:demand,perMission:Object.fromEntries(Object.entries(t).map(([k,v])=>[k,Number((v/(campaigns*missions)).toFixed(3))])),meanKeysAfter20:Object.fromEntries(Object.entries(finalKeys).map(([k,v])=>[k,v/campaigns]))});
}
const growth=[];
for(const [label,rank,start,potential]of [['ordinary','Genin',40,0],['high-potential','Genin',40,5],['legacy-above-cap','Genin',80,0],['promoted','Chunin',58,0]]){
 let student=ensureAttributeGrowth({rank,hidden:{attributes:{Control:start},growth:{Control:50+potential*10}}});const checkpoints={};
 for(let i=1;i<=100;i++){const g=attributeGain(student,'Control',1,{missionRank:'D'});student.hidden.attributes.Control=g.after;if([10,20,50,100].includes(i))checkpoints[i]=g.after;assert.ok(g.after>=g.before);assert.ok(g.after<=Math.max(start,g.ceiling));}
 growth.push({label,rank,start,ceiling:attributeCeiling(student,'Control'),afterPracticeOpportunities:checkpoints});
}
const report={campaigns,missionsPerCampaign:missions,assumptions:['Sensitivity model using production route/drop, capacity, collection, reconciliation, return and growth helpers; not end-to-end mission or combat play.','Persistent stock starts with 40 each of aid kits, chakra rations and smoke bombs; no purchases. Light packs take 2 units/member; full packs fill available slots.','Demand is assumed at stages 3 and 8, fulfilled only by carried aid/ration/smoke stock. No fabricated HP or combat outcome claims.','Three midpoint searches and successful report every mission; no battle drops, quests, consumption effects or swaps. All four carriers conscious. Keys start at zero and persist.','Growth assumes +1 base Control per practice opportunity, not per mission. Technique proficiency is unaffected.'],results,growth};
fs.writeFileSync('docs/d-rank-campaign-audit.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
