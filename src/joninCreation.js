import {ATTRIBUTES, DISCIPLINES, SPECIALTIES, AFFINITIES} from './gameData.js';
import {techniqueById} from './techniques.js';
import {equipmentById} from './equipment.js';

export const CREATION_RULES = {version:1, baseline:60, budget:140, softLimit:80, cap:90, techniqueBudget:14, techniqueLimit:7};
export const CONTRACTS = ['Frog','Snake','Slug','Monkey','Dog'];
export const WEAPONS = {
 Sword:'field-sword', Shuriken:'shuriken-pouch', Kunai:'standard-kunai-pouch', Senbon:'senbon-kit', Staff:'field-staff',
 'Chain & Sickle':'chain-sickle', 'War Fan':'war-fan', 'Chakra Blades':'chakra-blades'
};
export const SPECIALTY_PATHS = {
 'Medical Arts':['Healing','Combat Medicine','Toxins'],
 'Sensory Arts':['Detection & Tracking','Tactical Relay','Hunter & Stealth'],
 'Ninja Tools':['Thrown weapons','Close weapons','Traps & utility'],
 Summoning:['Scout','Guardian','Striker'],
 'Sealing Arts':['Storage & logistics','Alarms & detection','Restraint & containment','Barriers & protection'],
 Generalist:['Combat','Fieldcraft','Support']
};
export const FUNDAMENTALS = ['straight-punch','clone-technique','transformation','substitution','genjutsu-release'];
// Explicit shipped catalogue. Story unlocks and material-dependent lessons are deliberately excluded.
const IDS = `sweeping-kick driving-strike guard-break shoulder-check low-feint wrist-tap quick-footwork covering-retreat rallying-signal heel-pivot
 chakra-focus projected-strike chakra-burst chakra-padding chakra-reinforcement
 ember-shot cinder-veil cinder-flick kindling-touch soot-wisp
 water-bullet flowing-guard water-jet water-splash ankle-wash rinsing-stream
 wind-cutter gale-step focused-gust crosswind-nudge clearing-gust fan-the-embers
 stone-spear earthen-guard earthen-brace gravel-rise low-berm anchored-step
 spark-needle flash-step static-touch static-pulse spark-flinch
 false-sound distracting-image minor-veil swaying-floor heavy-sleeves
 kunai-feint shuriken-fan senbon-pin crosscut staff-sweep prepared-draw hilt-check braced-thrust double-needle steady-aim
 healing-palm steadying-touch guard-recovery mobility-recovery strength-recovery clear-sight nerve-release burn-treatment poison-purge warming-touch muscle-support firm-grip numbing-touch quiet-footfall`.split(/\s+/);
const SENSOR_IDS = ['quiet-footfall','clearing-gust'];
export const CREATOR_CATALOGUE = IDS.map(id=>techniqueById(id)).filter(Boolean).map(t=>({...t,tp:({E:1,D:1,C:2,B:3,A:5})[t.rank]||1,requires:null}));
export const creationTechnique = id=>CREATOR_CATALOGUE.find(t=>t.id===id);
export const freshCreator = ()=>({creationVersion:1,name:'',attributes:Object.fromEntries(ATTRIBUTES.map(a=>[a,80])),primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Sensory Arts',affinity:'Wind',priorityWeapons:['Sword'],contractSpecies:'Frog',selectedTechniqueIds:[]});
export const attributeCost = value=>Math.max(0,Math.min(value,80)-60)+Math.max(0,value-80)*2;
export const attributeSpent = j=>ATTRIBUTES.reduce((n,k)=>n+attributeCost(Number(j.attributes?.[k]||0)),0);
export const techniqueSpent = j=>(Array.isArray(j.selectedTechniqueIds)?j.selectedTechniqueIds:[]).reduce((n,id)=>n+(creationTechnique(id)?.tp||0),0);
export const includedIds = j=>[...FUNDAMENTALS,...(j.specialty==='Medical Arts'?['healing-palm']:[])];
export const selectedWeapons = j=>j.specialty==='Ninja Tools'?(j.priorityWeapons||[]):[];
export const startingEquipmentIds = j=>[...new Set(['standard-kunai-pouch',...selectedWeapons(j).map(w=>WEAPONS[w])].filter(Boolean))];
export const startingEquipment = j=>startingEquipmentIds(j).map(equipmentById).filter(Boolean);
export function startingLoadout(j){
 const gear=startingEquipment(j);
 return {weapon:gear.find(i=>i.slot==='weapon')?.id||null,tool:gear.find(i=>i.slot==='tool'&&i.id!=='standard-kunai-pouch')?.id||'standard-kunai-pouch'};
}
export function accessChannel(j,t){
 if(!t)return null;
 if(t.element)return t.element===j.affinity?'Affinity':null;
 if(SENSOR_IDS.includes(t.id))return j.specialty==='Sensory Arts'?'Specialty':null;
 if(t.category==='Medical')return j.specialty==='Medical Arts'?'Specialty':j.specialty==='Generalist'?'Flex':null;
 if(t.category==='Weapon Arts')return j.specialty==='Ninja Tools'?'Specialty':j.specialty==='Generalist'?'Flex':null;
 if(t.category===j.primary)return 'Primary';
 if(t.category===j.secondary)return 'Secondary';
 if(j.specialty==='Generalist'&&DISCIPLINES.includes(t.category))return 'Flex';
 return null;
}
export function techniqueReason(j,t,{ignoreBudget=false}={}){
 if(!t)return 'Technique is not in the starting catalogue.';
 if(includedIds(j).includes(t.id))return 'Included foundation — no purchase needed.';
 const channel=accessChannel(j,t);
 if(!channel)return t.element?`Requires ${t.element} affinity.`:`Requires ${t.category==='Medical'?'Medical Arts':t.category==='Weapon Arts'?'Ninja Tools':SENSOR_IDS.includes(t.id)?'Sensory Arts':t.category} training.`;
 if(t.rank==='A'&&channel!=='Primary')return 'Requires the primary discipline.';
 if(t.element&&['B','A'].includes(t.rank)&&!([j.primary,j.secondary].includes('Ninjutsu')))return 'Requires Ninjutsu discipline.';
 if(t.requires&&!j.selectedTechniqueIds.includes(t.requires)&&!includedIds(j).includes(t.requires))return `Requires ${creationTechnique(t.requires)?.label}.`;
 const capabilities=startingEquipment(j).flatMap(i=>i.capabilities);
 const missing=(t.requiredEquipment||[]).filter(x=>!capabilities.includes(x));
 if(missing.length)return `Requires starting equipment: ${missing.join(', ')}.`;
 const selected=j.selectedTechniqueIds.includes(t.id);
 if(channel==='Flex'){
  const flex=j.selectedTechniqueIds.map(creationTechnique).filter(x=>x&&accessChannel(j,x)==='Flex'&&x.id!==t.id);
  if(!['D','C'].includes(t.rank)||flex.length>=2||flex.reduce((n,x)=>n+x.tp,0)+t.tp>4)return 'Generalist allows two D/C flex techniques, up to 4 TP.';
 }
 if(!ignoreBudget&&!selected){
  if(j.selectedTechniqueIds.length>=CREATION_RULES.techniqueLimit)return 'Seven purchased techniques maximum.';
  if(techniqueSpent(j)+t.tp>CREATION_RULES.techniqueBudget)return 'Not enough Technique Points.';
 }
 return '';
}
export function creatorErrors(j){
 const errors=[];
 if(!j.name?.trim()||j.name.trim().length>32)errors.push({step:0,message:'Enter a name of 1–32 characters.'});
 if(ATTRIBUTES.some(k=>!Number.isInteger(j.attributes?.[k])||j.attributes[k]<60||j.attributes[k]>90)||attributeSpent(j)>140)errors.push({step:0,message:'Attributes must be 60–90 within the 140-point budget.'});
 if(!DISCIPLINES.includes(j.primary)||!DISCIPLINES.includes(j.secondary)||j.primary===j.secondary)errors.push({step:1,message:'Choose two different disciplines.'});
 if(!SPECIALTIES.includes(j.specialty))errors.push({step:1,message:'Choose a specialty.'});
 if(j.specialty==='Ninja Tools'&&(!j.priorityWeapons?.length||j.priorityWeapons.length>2||new Set(j.priorityWeapons).size!==j.priorityWeapons.length||j.priorityWeapons.some(w=>!WEAPONS[w])))errors.push({step:1,message:'Choose one or two Priority Weapons.'});
 if(j.specialty==='Summoning'&&!CONTRACTS.includes(j.contractSpecies))errors.push({step:1,message:'Choose one contract species.'});
 if(!AFFINITIES.includes(j.affinity))errors.push({step:2,message:'Choose a natural affinity.'});
 if(selectedWeapons(j).includes('War Fan')&&j.affinity!=='Wind')errors.push({step:2,message:'War Fan requires Wind affinity. Change Nature or your Priority Weapons.'});
 if(!Array.isArray(j.selectedTechniqueIds)||j.selectedTechniqueIds.length>7||new Set(j.selectedTechniqueIds).size!==j.selectedTechniqueIds.length||techniqueSpent(j)>14)errors.push({step:3,message:'Use at most seven different techniques within 14 TP.'});
 for(const id of Array.isArray(j.selectedTechniqueIds)?j.selectedTechniqueIds:[]){const t=creationTechnique(id);const reason=techniqueReason(j,t,{ignoreBudget:true});if(reason)errors.push({step:3,id,message:`${t?.label||id}: ${reason}`});}
 return errors;
}
export function finalizeCreator(j){
 const errors=creatorErrors(j);if(errors.length)throw new Error(errors.map(e=>e.message).join(' '));
 const loadout=startingLoadout(j);
 const reserve=startingEquipmentIds(j).filter(id=>!Object.values(loadout).includes(id));
 const ids=[...new Set([...includedIds(j),...j.selectedTechniqueIds])];
 return {creationVersion:1,name:j.name.trim(),attributes:{...j.attributes},primary:j.primary,secondary:j.secondary,specialty:j.specialty,affinity:j.affinity,
  priorityWeapons:selectedWeapons(j),summonContract:j.specialty==='Summoning'?{species:j.contractSpecies,established:true,sage:false}:null,
  specialtyFoundations:j.specialty==='Sealing Arts'?['Basic Fuinjutsu literacy']:j.specialty==='Sensory Arts'?['Basic Chakra Sense','Analyze']:[],
  purchasedTechniqueIds:[...j.selectedTechniqueIds],fundamentalTechniqueIds:includedIds(j),knownTechniques:ids.map(id=>techniqueById(id)?.label).filter(Boolean),
  equipmentLoadout:loadout,startingReserveEquipment:reserve,creationPointsSpent:techniqueSpent(j)};
}
