import fs from 'node:fs';import {createMissionRoute} from '../src/missionRoute.js';import {createTreasure} from '../src/fieldTreasure.js';import {rollDrop} from '../src/missionRewards.js';import {rngFromSeed} from '../src/generator.js';
// Compare random pathing with loot-seeking. All participants are eligible, no consumption,
// three midpoint searches, successful reports, no optional combat or quest rewards.
const missions=5000,results={};
for(const strategy of ['random','loot-seeking']){
 const totals={keysFound:0,chestsSeen:0,chestsOpened:0,searches:0,itemUnits:0,maxItemUnits:0},keys={Bronze:0,Silver:0,Gold:0};
 for(let i=0;i<missions;i++){
  const id='loot-audit45:'+i,route=createMissionRoute(id,'cat',{treasure:true,fundamentals:true}),rng=rngFromSeed(id+':path');let prev=null,units=0;
  for(let stage=1;stage<=12;stage++){
   const candidates=route.nodes.filter(n=>n.stage===stage&&(!prev||prev.next.includes(n.id)));
   const value=n=>{if(n.event==='chest')return keys[createTreasure(id,n,45).tier]>0?5:0;return {key:4,supplies:3}[n.event]||1;};
   // Selection uses visible event type only, never hidden contents or tier.
   const publicValue=n=>n.event==='chest'&&Object.values(keys).some(n=>n>0)?5:({key:4,supplies:3}[n.event]||1);
   const node=strategy==='random'?candidates[Math.floor(rng()*candidates.length)]:candidates.slice().sort((a,b)=>publicValue(b)-publicValue(a))[0];prev=node;
   if(['key','chest'].includes(node.event)){const t=createTreasure(id,node,45);if(node.event==='key'){keys[t.tier]++;totals.keysFound++;}else{totals.chestsSeen++;if(keys[t.tier]>0){keys[t.tier]--;totals.chestsOpened++;units+=Object.values(t.contents.items).reduce((a,b)=>a+b,0);}}}
   if(node.event==='supplies'){totals.searches++;units+=Object.values(rollDrop(id,'route:'+node.id,'field').items).reduce((a,b)=>a+b,0);}
  }
  for(let j=0;j<3;j++)units+=Object.values(rollDrop(id,'midpoint:'+j,'field').items).reduce((a,b)=>a+b,0);
  units+=Object.values(rollDrop(id,'completion','completion').items).reduce((a,b)=>a+b,0);
  totals.itemUnits+=units;totals.maxItemUnits=Math.max(totals.maxItemUnits,units);
 }
 results[strategy]={missions,meanItemUnits:totals.itemUnits/missions,meanSearchNodes:totals.searches/missions,meanKeys:totals.keysFound/missions,meanChests:totals.chestsSeen/missions,meanOpened:totals.chestsOpened/missions,maxItemUnits:totals.maxItemUnits,remainingKeys:keys};
}
fs.mkdirSync('docs/visual-review-v45',{recursive:true});fs.writeFileSync('docs/visual-review-v45/loot-audit.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
