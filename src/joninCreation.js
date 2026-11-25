import {TOOL_CATALOGUE} from './ninjaTools.js';
import {SEALING_CATALOGUE} from './sealing.js';
import {SENSORY_CATALOGUE} from './sensory.js';
import {PUPPET_CATALOGUE,newPuppet} from './puppetry.js';
import {CHAKRA_THREAD} from './chakraThread.js';
import {FIRE_CATALOGUE} from './fireTechniques.js';
import {TERRAIN_CATALOGUE} from './elementalTerrain.js';
import {DEFLECTION_CURRENT} from './windDefense.js';
import {WIND_CATALOGUE} from './windTechniques.js';
import {GENJUTSU_PREREQUISITES} from './genjutsuPrerequisites.js';
import {WALL_CATALOGUE} from './bandWalls.js';
import {CHAKRA_GUARD} from './chakraDefense.js';
import {LIGHTNING_PREREQUISITES} from './lightningPrerequisites.js';
import {TOXIN_CARRIERS} from './toxinState.js';
import {startingMedicalScore} from './medicalMath.js';
import {ensureJoninThrowingFamiliarity} from './throwingFamiliarity.js';
import {ATTRIBUTES, DISCIPLINES, SPECIALTIES, AFFINITIES} from './gameData.js';
import {techniqueById} from './techniques.js';
import {basicEquipmentTechniqueLabels,equipmentById} from './equipment.js';
import {SUMMON_CATALOG, D_RANK_SUMMON_ACTIONS, C_RANK_SUMMON_ACTIONS, ADVANCED_SUMMON_ACTIONS} from './summoning.js';
import {MEDICAL_CATALOGUE} from './medicalCatalogue.js';
import {DISCIPLINE_EXPANSION} from './disciplineExpansion.js';
import {startingDisciplines} from './startingDisciplines.js';
import {BURST_STEP} from './bodyFlicker.js';
import {CANONICAL_TAIJUTSU_DEFENSE} from './canonicalTaijutsuDefense.js';
import {CANONICAL_WEAPON_ARTS} from './canonicalWeaponArts.js';
import {CANONICAL_TAIJUTSU} from './canonicalTaijutsu.js';
import {CANONICAL_GENJUTSU} from './canonicalGenjutsu.js';
import {CANONICAL_MEDICAL_SUPPORT} from './canonicalMedicalSupport.js';
import {CANONICAL_MEDICAL_PRECISION} from './medicalPrecision.js';
import {CANONICAL_EARTH} from './canonicalEarth.js';
import {CANONICAL_WATER} from './canonicalWater.js';
import {CANONICAL_LIGHTNING} from './canonicalLightning.js';
import {CANONICAL_GENERAL_NINJUTSU} from './canonicalGeneralNinjutsu.js';

export const CREATION_RULES = {version:1, baseline:60, budget:140, softLimit:80, cap:90, techniqueBudget:14, techniqueLimit:7};
export const CONTRACTS = ['Frog','Snake','Slug','Monkey','Dog'];
export const WEAPONS = {
 Sword:'field-sword', Shuriken:'shuriken-pouch', Kunai:'standard-kunai-pouch', Senbon:'senbon-kit', Staff:'field-staff',
 'Chain & Sickle':'chain-sickle', 'War Fan':'war-fan', 'Chakra Blades':'chakra-blades'
};
export const SPECIALTY_PATHS = {
 Puppetry:['Control','Assault','Protection','Maintenance'],
 'Medical Arts':['Healing','Combat Medicine','Toxins'],
 'Sensory Arts':['Detection & Tracking','Tactical Relay','Hunter & Stealth'],
 'Ninja Tools':['Thrown weapons','Close weapons','Traps & utility'],
 Summoning:['Frog','Snake','Slug','Monkey','Dog'],
 'Sealing Arts':['Storage & logistics','Alarms & detection','Restraint & containment','Barriers & protection'],
 Generalist:['Combat','Fieldcraft','Support']
};
export const FUNDAMENTALS = ['straight-punch','clone-technique','transformation','substitution','genjutsu-release'];
const FLICKER_RULES = [
 {id:'body-flicker',tp:1,requires:'substitution',mobilityAccess:true,
  prerequisiteText:'Substitution · Primary or Secondary Ninjutsu, or Agility 85 and Control 75'},
 {id:'body-flicker-feint-step',tp:2,requires:'body-flicker',requiresNinjutsu:true,
  prerequisiteText:'Body Flicker Technique · Primary or Secondary Ninjutsu'},
 {id:'body-flicker-rescue-dash',tp:2,requires:'body-flicker',mobilityAccess:true,minimumCreatorStrength:70,
  prerequisiteText:'Body Flicker Technique · Strength 70'},
];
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
const TP={D:1,C:2,B:3,A:5};
export const SUMMON_CALLS=Object.values(SUMMON_CATALOG).map(s=>({
 id:`call-${s.id}`,summonId:s.id,label:`Summon: ${s.name}`,category:'Summoning',rank:s.rank,contract:s.contract,branch:s.contract,
 tp:TP[s.rank]||0,cost:s.callCost,handSigns:s.handSigns,cooldown:0,targetType:'self',targetLabel:'Summoner · one active summon',tags:['Summon'],
 description:`Learn ${s.name}'s call (${s.contract}). ${s.roles.join(', ')}. Calling costs ${s.callCost} Chakra; learning does not deploy the summon or teach its attacks.`,
 prerequisiteText:`Summoning specialty · ${s.contract} contract`,later:s.progressionOnly,
 unavailableReason:s.progressionOnly?'Later / restricted summon.':!(D_RANK_SUMMON_ACTIONS[s.id]||C_RANK_SUMMON_ACTIONS[s.id]||ADVANCED_SUMMON_ACTIONS[s.id])?'Creature kit pending implementation.':null
}));
// Starter and specialty lists can share an ID. Keep the first entry, as creator lookups did before.
export const CREATOR_CATALOGUE = [
 ...IDS.map(techniqueById).filter(t=>t&&t.category!=='Medical'&&t.id!=='shuriken-fan').map(t=>({...t,tp:TP[t.rank]||1})),
 ...FLICKER_RULES.map(rule=>({...techniqueById(rule.id),...rule})),
 BURST_STEP, ...CANONICAL_TAIJUTSU_DEFENSE, ...CANONICAL_TAIJUTSU, ...CANONICAL_WEAPON_ARTS,
 ...CANONICAL_GENJUTSU, ...CANONICAL_MEDICAL_SUPPORT, ...CANONICAL_MEDICAL_PRECISION,
 ...CANONICAL_EARTH, ...CANONICAL_WATER, ...CANONICAL_LIGHTNING, ...CANONICAL_GENERAL_NINJUTSU,
 ...TOOL_CATALOGUE, ...SEALING_CATALOGUE, ...SENSORY_CATALOGUE, ...PUPPET_CATALOGUE, CHAKRA_THREAD, ...MEDICAL_CATALOGUE, ...SUMMON_CALLS, ...DISCIPLINE_EXPANSION, ...LIGHTNING_PREREQUISITES, CHAKRA_GUARD, ...WALL_CATALOGUE, ...GENJUTSU_PREREQUISITES, ...WIND_CATALOGUE, DEFLECTION_CURRENT, ...FIRE_CATALOGUE, ...TERRAIN_CATALOGUE
].filter((technique, index, catalogue) =>
 catalogue.findIndex(candidate => candidate.id === technique.id) === index
);
const EQUIPMENT_FOUNDATIONS = ['kunai-throw','shuriken-toss','senbon-throw'];
export const creationTechnique = id=>CREATOR_CATALOGUE.find(t=>t.id===id)||
 (FUNDAMENTALS.includes(id)||EQUIPMENT_FOUNDATIONS.includes(id)?{...techniqueById(id),tp:0}:undefined);
export const freshCreator = ()=>({creationVersion:1,name:'',attributes:Object.fromEntries(ATTRIBUTES.map(a=>[a,80])),primary:'Ninjutsu',secondary:'Taijutsu',specialty:'Sensory Arts',affinity:'Wind',priorityWeapons:['Sword'],contractSpecies:'Frog',selectedTechniqueIds:[]});
export const attributeCost = value=>Math.max(0,Math.min(value,80)-60)+Math.max(0,value-80)*2;
export const attributeSpent = j=>ATTRIBUTES.reduce((n,k)=>n+attributeCost(Number(j.attributes?.[k]||0)),0);
export const techniqueSpent = j=>(Array.isArray(j.selectedTechniqueIds)?j.selectedTechniqueIds:[]).reduce((n,id)=>n+(creationTechnique(id)?.tp||0),0);
export const includedIds = j=>[...FUNDAMENTALS,
 ...basicEquipmentTechniqueLabels(startingLoadout(j)).flatMap(label=>{
  const id=EQUIPMENT_FOUNDATIONS.find(id=>techniqueById(id)?.label===label);
  return id?[id]:[];
 }),
 ...(j.specialty==='Sensory Arts'?['basic-chakra-sense','analyze']:[]),
 ...(j.specialty==='Puppetry'?['puppet-deployment','puppet-strike']:[]),
 ...(j.specialty==='Medical Arts'?['healing-palm','emergency-stabilization']:[])];
export const selectedWeapons = j=>j.specialty==='Ninja Tools'?(j.priorityWeapons||[]):[];
export const startingEquipmentIds = j=>[...new Set(['standard-kunai-pouch',...selectedWeapons(j).map(w=>WEAPONS[w])].filter(Boolean))];
export const startingEquipment = j=>startingEquipmentIds(j).map(equipmentById).filter(Boolean);
export function startingLoadout(j){
 const gear=startingEquipment(j);
 return {weapon:gear.find(i=>i.slot==='weapon')?.id||null,tool:gear.find(i=>i.slot==='tool'&&i.id!=='standard-kunai-pouch')?.id||'standard-kunai-pouch'};
}
export function accessChannel(j,t){
 if(!t)return null;
 if(t.toolsSpecialty)return j.specialty==='Ninja Tools'?'Specialty':null;
 if(t.category==='Sealing Arts')return j.specialty==='Sealing Arts'?'Specialty':null;
 if(t.category==='Sensory Arts')return j.specialty==='Sensory Arts'?'Specialty':null;
 if(t.category==='Puppetry')return j.specialty==='Puppetry'?'Specialty':null;
 if(t.summonId)return j.specialty==='Summoning'?'Specialty':null;
 if(t.element)return t.element===j.affinity?'Nature':null;
 if(t.sensoryPerceptionAccess)return j.specialty==='Sensory Arts'?'Specialty':'Aptitude';
 if(t.sensoryNinjutsuAccess){
  if(j.primary==='Ninjutsu')return 'Primary';
  if(j.secondary==='Ninjutsu')return 'Secondary';
  return j.specialty==='Sensory Arts'?'Specialty':null;
 }
 if(SENSOR_IDS.includes(t.id))return j.specialty==='Sensory Arts'?'Specialty':null;
 if(t.category==='Medical')return j.specialty==='Medical Arts'?'Specialty':t.medicalControlAccess&&j.medicalBackground==='hospital'?'Background':j.specialty==='Generalist'?'Flex':null;
 if(t.category==='Weapon Arts')return j.specialty==='Ninja Tools'?'Specialty':j.specialty==='Generalist'?'Flex':null;
 if(t.category===j.primary)return 'Primary';
 if(t.category===j.secondary)return 'Secondary';
 if(t.teamReleaseAccess&&j.specialty==='Medical Arts')return 'Specialty';
 if(t.mobilityAccess)return 'Mobility';
 if(j.specialty==='Generalist'&&DISCIPLINES.includes(t.category))return 'Flex';
 return null;
}
export function techniqueReason(j,t,{ignoreBudget=false}={}){
 if(!t)return 'Technique is not in the starting catalogue.';
 if(t.unavailableReason)return t.unavailableReason;
 if(t.rank==='S')return 'S-rank techniques are unavailable at creation.';
 if(includedIds(j).includes(t.id))return 'Included foundation — no purchase needed.';
 if(EQUIPMENT_FOUNDATIONS.includes(t.id))return 'Included when its projectile kit is equipped.';
 if(t.id==='body-flicker-feint-step'&&![j.primary,j.secondary].includes('Ninjutsu')) {
  return 'Requires Primary or Secondary Ninjutsu.';
 }
 const channel=accessChannel(j,t);
 if(t.medicalControlAccess&&j.specialty!=='Medical Arts'&&(channel!=='Background'||!(j.attributes?.Control>=t.medicalControlAccess)))return `Requires Medical Arts or Hospital First Aid with Control ${t.medicalControlAccess}.`;
 if(t.sensoryPerceptionAccess&&j.specialty!=='Sensory Arts'&&!(j.attributes?.Perception>=t.sensoryPerceptionAccess))return `Requires Sensory Arts or Perception ${t.sensoryPerceptionAccess}.`;
 if(t.sensoryNinjutsuAccess&&!channel)return 'Requires Primary or Secondary Ninjutsu, or Sensory Arts.';
 if(!channel)return t.element?`Requires ${t.element} affinity.`:`Requires ${t.category==='Medical'?'Medical Arts':t.category==='Weapon Arts'?'Ninja Tools':SENSOR_IDS.includes(t.id)?'Sensory Arts':t.category} training.`;
 if(t.requiresWindTechnique&&![...j.selectedTechniqueIds,...includedIds(j)].some(id=>{const m=creationTechnique(id);return m?.element==='Wind'&&m.basePower>0;}))return 'Requires a learned damaging Wind technique.';
 if(t.requiredAffinity&&j.affinity!==t.requiredAffinity)return `Requires ${t.requiredAffinity} affinity.`;
 if(t.summonId&&t.contract!==j.contractSpecies)return `Requires the ${t.contract} contract.`;
 if(t.rank==='A'&&channel==='Secondary')return 'A rank requires the primary discipline.';
 if(t.element&&t.rank==='A'&&j.primary!=='Ninjutsu')return 'A-rank nature techniques require Primary Ninjutsu.';
 if(t.element&&t.rank==='B'&&![j.primary,j.secondary].includes('Ninjutsu'))return 'B-rank nature techniques require Secondary or Primary Ninjutsu.';
 if(t.requiresPrimaryDiscipline&&j.primary!==t.requiresPrimaryDiscipline)return `Requires Primary ${t.requiresPrimaryDiscipline}.`;
 if(t.requiresGenjutsuDiscipline&&![j.primary,j.secondary].includes('Genjutsu'))return 'Requires Primary or Secondary Genjutsu.';
 if((t.requiresTaijutsuDiscipline||t.requiresTaijutsuAccess)&&![j.primary,j.secondary].includes('Taijutsu'))return 'Requires Primary or Secondary Taijutsu.';
 if(t.minimumDiscipline){
  const discipline=t.element?'Ninjutsu':t.category;
  if(t.rank==='A'&&j.primary!==discipline)return `A rank requires Primary ${discipline}.`;
  if(t.rank==='B'&&![j.primary,j.secondary].includes(discipline))return `B rank requires Primary or Secondary ${discipline}.`;
  if((startingDisciplines(j)[discipline]||0)<t.minimumDiscipline)return `Requires ${discipline} ${t.minimumDiscipline}+.`;
 }
 if(t.requiresTrapTraining&&j.specialty!=='Ninja Tools')return 'Requires Ninja Tools specialty trap training (working creator gate).';
 if(t.minimumSensory&&(j.specialty==='Sensory Arts'?70:0)<t.minimumSensory)return `Requires Sensory Arts ${t.minimumSensory}+.`;
 if(t.minimumPuppetry&&(j.specialty==='Puppetry'?70:0)<t.minimumPuppetry)return `Requires Puppetry ${t.minimumPuppetry}+.`;
 if(t.minimumMedical&&startingMedicalScore(j)<t.minimumMedical)return `Requires Medical Arts ${t.minimumMedical}+.`;
 if(t.minimumTaijutsu&&!['primary','secondary'].some(k=>j[k]==='Taijutsu'))return `Requires Medical Arts and Taijutsu ${t.minimumTaijutsu}+.`;
 if(t.category==='Medical'&&channel==='Flex')return 'Requires Medical Arts training; Generalist does not bypass specialty prerequisites.';
 if((t.requiresNinjutsu||t.requiresCreatorNinjutsu)&&![j.primary,j.secondary].includes('Ninjutsu'))return 'Requires Primary or Secondary Ninjutsu access/fundamentals.';
 if(t.id==='body-flicker'&&channel==='Mobility'&&!(j.attributes?.Agility>=85&&j.attributes?.Control>=75)) {
  return 'Requires Primary or Secondary Ninjutsu, or Agility 85 and Control 75.';
 }
 if(t.canonicalTrip&&channel==='Mobility'&&!(j.attributes?.Agility>=75&&j.attributes?.Control>=65)) {
  return 'Requires Primary or Secondary Taijutsu, or Agility 75 and Control 65.';
 }
 for(const attribute of ATTRIBUTES){
  const minimum=t[`minimumCreator${attribute}`];
  if(minimum&&!(j.attributes?.[attribute]>=minimum))return `Requires ${attribute} ${minimum}.`;
 }
 if(t.requiresAnatomy&&j.anatomyTraining!==true)return 'Requires Senbon anatomy training under Specialty.';
 if(t.requiredPriority&&!selectedWeapons(j).includes(t.requiredPriority))return `Requires ${t.requiredPriority} as a Priority Weapon.`;
 if(t.id==='quick-swap'&&selectedWeapons(j).length<2)return 'Requires two Priority Weapons; carry both in Supplies.';
 const known=new Set([...j.selectedTechniqueIds,...includedIds(j)]);
 if(known.has('spark-needle-precision'))known.add('spark-needle');
 if(t.requiresAll&&!t.requiresAll.every(id=>known.has(id)))return `Requires ${t.requiresAll.map(id=>creationTechnique(id)?.label||id).join(' and ')}.`;
 if(t.requiresAny&&!t.requiresAny.some(id=>known.has(id)))return `Requires ${t.requiresAny.map(id=>creationTechnique(id)?.label||id).join(' or ')}.`;
 if(t.requires&&!known.has(t.requires))return `Requires ${creationTechnique(t.requires)?.label||techniqueById(t.requires)?.label||t.requires}.`;
 const capabilities=Object.values(startingLoadout(j)).map(equipmentById).filter(Boolean).flatMap(i=>i.capabilities);
 if(t.effect==='toxin-coat'&&!capabilities.some(x=>TOXIN_CARRIERS.includes(x)))return 'Requires a compatible starting weapon or projectile kit.';
 const missing=(t.requiredEquipment||[]).filter(x=>!capabilities.includes(x));
 if(missing.length)return `Requires starting equipment: ${missing.join(', ')}.`;
 if(t.projectileChoices&&!t.projectileChoices.some(projectile=>capabilities.includes(projectile)))return `Requires an equipped ${t.projectileChoices.join(' or ')} kit.`;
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
 return ensureJoninThrowingFamiliarity({creationVersion:1,name:j.name.trim(),attributes:{...j.attributes},primary:j.primary,secondary:j.secondary,specialty:j.specialty,affinity:j.affinity,
  ...(j.specialty==='Sensory Arts'?{sensoryProficiency:70}:{}),
  ...(j.specialty==='Puppetry'?{puppetryProficiency:70,puppetEquipment:newPuppet()}:{}),
  medicalProficiency:startingMedicalScore(j),priorityWeapons:selectedWeapons(j),summonContract:j.specialty==='Summoning'?{species:j.contractSpecies,established:true,sage:false}:null,
  ...(j.medicalBackground==='hospital'?{medicalBackground:'hospital'}:{}),
  knownSummonIds:j.selectedTechniqueIds.map(creationTechnique).filter(t=>t?.summonId).map(t=>t.summonId),
  specialtyFoundations:j.specialty==='Sealing Arts'?['Basic Fuinjutsu literacy']:j.specialty==='Sensory Arts'?['Basic Chakra Sense','Analyze']:[],
  ...(j.specialty==='Ninja Tools'&&selectedWeapons(j).includes('Senbon')&&j.anatomyTraining===true?{anatomyTraining:true}:{}),
  purchasedTechniqueIds:[...j.selectedTechniqueIds],fundamentalTechniqueIds:includedIds(j),knownTechniques:ids.filter(id=>!EQUIPMENT_FOUNDATIONS.includes(id)&&!creationTechnique(id)?.summonId).map(id=>techniqueById(id)?.label).filter(Boolean),
  equipmentLoadout:loadout,startingReserveEquipment:reserve,creationPointsSpent:techniqueSpent(j)});
}
