import {createCombatItemInventory} from './fieldInventory.js';
import {herbLearningLead} from './naoHerbLearning.js';
import {getJoninKnownTechniqueLabels,grantJoninTechniqueProgress,grantStudentTechniqueProgress} from './techniqueLearning.js';

export const FIELD_MATERIALS = [
 {id:'arsenal-packet',label:'Arsenal Packet (4 stored projectiles)',technique:'Scatter Release',price:8},
 {id:'weapon-scroll',label:'Weapon Scroll',technique:'Storage Draw',price:20},
 {id:'explosive-tag',label:'Explosive Tag',technique:'Layered Trapline',price:15},
 {id:'wire-charge',label:'Trap Wire Charge',technique:'Layered Trapline',price:10},
 {id:'anchor-tool',label:'Trap Anchor',technique:'Layered Trapline',price:5},
 {id:'caltrop-pouch',label:'Caltrop Pouch',technique:'Caltrop Scatter',alternatives:['Kill Zone'],price:10},
 {id:'smoke-bomb',label:'Smoke Bomb',technique:'Smoke Screen',alternatives:['Smoke Withdrawal'],price:10},
 {id:'flash-bomb',label:'Flash Bomb',technique:'Flash Bomb Burst',price:15},
 {id:'reserve-seal',label:'Reserve Seal',technique:'Chakra Reserve Seal',price:10},
 {id:'puppet-repair-kit',label:'Puppet Repair Kit',technique:'Puppet Deployment',price:20},
 {id:'packed-senbon',label:'Senbon (puppet chamber)',technique:'Needle Chamber',price:2},
 {id:'basic-toxin-dose',label:'Basic Toxin Dose',technique:'Venom Coating',price:15},
 {id:'refined-toxin-dose',label:'Refined Toxin Dose',technique:'Debilitating Coating',price:30},
 {id:'antidote',label:'Antidote',technique:'Broad Antitoxin Treatment',price:20},
 {id:'marking-sachet',label:'Marking Sachet',technique:'Dust Marker',price:8},
 {id:'paper-prop',label:'Paper Prop',technique:'Paper Skitter',price:5},
 {id:'bitterleaf-packet',label:'Bitterleaf Packet',technique:'Bitterleaf Flick',price:12}
];
const roster=run=>[{...run.jonin,id:'player-jonin',isJonin:true},...(run.squad||[])];
const known=a=>a.isJonin?getJoninKnownTechniqueLabels(a):a.visible?.techniques||[];
export function materialPreparationReason(run,id){
 const material=FIELD_MATERIALS.find(m=>m.id===id);
 if(!material)return 'Unknown material.';
 if(run.missions?.activeMission)return 'Finish your assignment first.';
 if(!roster(run).some(a=>[material.technique,...(material.alternatives||[])].some(t=>known(a).includes(t))))return `Learn ${material.technique} first.`;
 return Number(run.ryo||0)<material.price?`Needs ${material.price} ryō.`:null;
}
export function prepareFieldMaterial(run,id){
 if(materialPreparationReason(run,id))return run;
 const material=FIELD_MATERIALS.find(m=>m.id===id),items=createCombatItemInventory(run);
 return {...run,ryo:run.ryo-material.price,fieldInventory:{...run.fieldInventory,items:{...items,[id]:Number(items[id]||0)+1}}};
}
export const availableFieldMaterials=run=>FIELD_MATERIALS.filter(m=>roster(run).some(a=>[m.technique,...(m.alternatives||[])].some(t=>known(a).includes(t))));
export function bitterleafLearners(run){
 const lead=herbLearningLead(run);
 return roster(run).filter(a=>lead.eligible.includes(a.id)).map(a=>{
  const d=a.isJonin?a:a.development||{},progress=known(a).includes('Bitterleaf Flick')?100:Number(d.techniqueProgress?.['Bitterleaf Flick']||0);
  const reason=run.missions?.activeMission?'Finish your assignment first.':!a.isJonin&&Number(a.hidden?.attributes?.Control||0)<45?'Requires 45 Control for safe handling.':progress>=100?'Already learned.':run.herbStudy?.lastDay?.[a.id]===Number(run.day||1)?'Already studied herbs today.':Number(d.fatigue||0)>92?'Rest before studying.':Number(run.ryo||0)<10?'Needs 10 ryō for safe practice materials.':null;
  return {id:a.id,name:a.name||a.visible?.name||'Jōnin',progress,reason};
 });
}
export function studyBitterleafFlick(run,id){
 const row=bitterleafLearners(run).find(a=>a.id===id);if(!row||row.reason)return run;
 const lead=herbLearningLead(run),source={type:lead.peaceful?'NPC Mentor':'Self Discovery',sourceName:lead.source,day:run.day,note:'Supervised bitterleaf handling; 25 learning, no medical expertise or mastery.'};
 const next={...run,ryo:run.ryo-10,herbStudy:{...run.herbStudy,lastDay:{...run.herbStudy?.lastDay,[id]:Number(run.day||1)}}};
 if(id==='player-jonin'){next.jonin=grantJoninTechniqueProgress(run.jonin,'Bitterleaf Flick',25,source).jonin;next.jonin={...next.jonin,fatigue:Number(next.jonin.fatigue||0)+8};}
 else next.squad=run.squad.map(a=>{if(a.id!==id)return a;const s=grantStudentTechniqueProgress(a,'Bitterleaf Flick',25,source).student;return {...s,development:{...s.development,fatigue:Number(s.development.fatigue||0)+8}};});
 return next;
}


// Working service price is paid through kit purchase; repair consumes one owned kit.
export function puppetServiceReason(run){
 if(run.missions?.activeMission)return 'Finish your assignment before servicing the puppet.';
 if(!run.jonin?.puppetEquipment)return 'No owned puppet.';
 if(run.jonin.puppetEquipment.integrity>=50)return 'Puppet Integrity is full.';
 if(Number(createCombatItemInventory(run)['puppet-repair-kit']||0)<1)return 'Requires one Puppet Repair Kit from village stock.';
 return null;
}
export function servicePuppet(run){
 if(puppetServiceReason(run))return run;
 const items=createCombatItemInventory(run);
 return {...run,jonin:{...run.jonin,puppetEquipment:{...run.jonin.puppetEquipment,integrity:50,maxIntegrity:50,broken:false}},fieldInventory:{...run.fieldInventory,items:{...items,'puppet-repair-kit':items['puppet-repair-kit']-1}}};
}
