import {newPuppet,puppetActor} from './puppetry.js';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {NATURE_PACKAGES, techniqueById} from './techniques.js';
import {createCombat, getActionPreview} from './combatTimeline.js';
import {ensureIntegratedRun} from './trainingIntegration.js';
import {castProfileForAction, handSignCountForAction} from './handSignTimeline.js';
import {CONDITIONS, statusId} from './combatConditions.js';
import {CREATION_RULES as RULES, CREATOR_CATALOGUE, freshCreator, attributeCost, attributeSpent, techniqueSpent, includedIds, creationTechnique, accessChannel, techniqueReason, creatorErrors, finalizeCreator, startingLoadout} from './joninCreation.js';
import './jonin-creator.css';
import JoninIdentity from './JoninIdentity.jsx';
import JoninDossier from './JoninDossier.jsx';
import JoninAffinity from './JoninAffinity.jsx';
import JoninStartingTechniques from './JoninStartingTechniques.jsx';
import JoninFinalReview from './JoninFinalReview.jsx';
import {TechniquePreviewProvider} from './TechniquePreview.jsx';

const STEPS=['Identity & Attributes','Disciplines & Specialty','Chakra Nature','Starting Techniques','Final Review'];
const DRAFT_KEY='dawn-village-creator-v1';
function readDraft(){try{const value=JSON.parse(sessionStorage.getItem(DRAFT_KEY));if(value?.creationVersion===1&&Array.isArray(value.selectedTechniqueIds)&&Array.isArray(value.priorityWeapons)&&value.attributes&&typeof value.name==='string')return {...freshCreator(),...value};}catch{}return freshCreator();}
function Dialog({title,onClose,children}){
 const ref=useRef(null);
 useEffect(()=>{const dialog=ref.current,previous=document.activeElement;dialog.showModal();return()=>{dialog.close();previous?.focus?.();};},[]);
 return <dialog className="jc-dialog" ref={ref} aria-labelledby="jc-dialog-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div className="jc-dialog-head"><h2 id="jc-dialog-title">{title}</h2><button onClick={onClose} aria-label="Close dialog">×</button></div>{children}</dialog>;
}
function TechniqueDetails({technique:t,jonin,onClose}){
 const simulation=useMemo(()=>{
  if(t.summonId||t.unavailableReason)return {preview:null,cast:{handSigns:handSignCountForAction(t),delaySteps:null}};
  const j={...jonin,knownTechniques:[...new Set([...includedIds(jonin),...jonin.selectedTechniqueIds,t.id])].map(id=>techniqueById(id)?.label).filter(Boolean),equipmentLoadout:startingLoadout(jonin)};
  const battle=createCombat(ensureIntegratedRun({jonin:j,squad:[]}));const actor=battle.combatants.find(c=>c.kind==='jonin');
  if(t.category==='Puppetry'){actor.puppetState={...newPuppet(),deployed:true};actor.puppetryProficiency=70;if(t.id!=='puppet-deployment'){battle.combatants.push(puppetActor(actor));battle.inventory={...battle.inventory,'packed-senbon':6,'puppet-repair-kit':1};}}
  const target=t.targetType==='enemy'?battle.combatants.find(c=>c.side==='enemy'):actor;
  actor.hp=Math.max(1,actor.hp-80);
  return {preview:getActionPreview(battle,actor.id,t.id,target.id),cast:castProfileForAction(actor,actor.actions.find(a=>a.id===t.id)||t)};
 },[jonin,t]);
 const {preview:p,cast}=simulation;
 const condition=t.debuff?CONDITIONS[statusId(t.debuff.label)]:t.buff?CONDITIONS[t.buff.id]:null;
 const reason=techniqueReason(jonin,t);
 const physical=t.canonicalTaijutsu||t.canonicalTrip||t.canonicalGuardBreaker||t.taijutsuPrecisionCounter||t.projectileChoices||t.id==='burst-step'||t.id==='counterstep'||t.id==='senbon-nerve-strike';
 const scaling=t.category==='Puppetry'?'Owner Control + Puppetry; puppet origin':{taijutsu:'Taijutsu • Strength',ninjutsu:'Ninjutsu • Chakra / Control',genjutsu:'Genjutsu • Control',weapon:'Weapon familiarity • Agility',medical:'Medical Arts'}[t.formula]||t.formula;
 return <Dialog title={t.sourceName||t.label} onClose={onClose}>
  <p className="jc-eyebrow">{t.rank||'E'} Rank · {t.category}{t.element?' · '+t.element:''}</p><p>{t.description}</p>{t.runtimeNote&&<p className="jc-muted">{t.runtimeNote}</p>}
  <dl className="jc-detail-grid"><div><dt>Hand signs</dt><dd>{cast.handSigns} <small>· {cast.delaySteps?`${cast.delaySteps} casting beat${cast.delaySteps===1?'':'s'}`:cast.handSigns?'cast time follows hand-sign speed':'immediate'}</small></dd></div><div><dt>Chakra cost</dt><dd>{p?.action?.cost??t.cost}{p?.action?.cost!=null&&p.action.cost!==t.cost&&<small> · {t.cost} base</small>}</dd></div><div><dt>Damage</dt><dd>{p?.maxDamage?`${p.minDamage}–${p.maxDamage}`:physical&&t.basePower>0&&t.targetType==='enemy'?'Situational preview':'None'}</dd></div><div><dt>Target</dt><dd>{t.targetLabel||t.targetType}{t.area&&t.maxTargets?` · up to ${t.maxTargets}`:''}</dd></div><div><dt>Scaling</dt><dd>{t.medicalScaling&&['heal','medical-regenerate','medical-party-heal'].includes(t.effect)?'Control + Medical Arts · self ×80%':t.basePower>0?scaling:'No damage scaling'}</dd></div><div><dt>Cooldown</dt><dd>{t.cooldownLabel&&!/^\d+$/.test(t.cooldownLabel)?t.cooldownLabel:t.cooldown?`${t.cooldown} turns`:'None'}</dd></div></dl>
  {p?.maxDamage>0&&<p className="jc-muted">Damage and {p.hitChance}% hit chance preview against a Roadside Scout. Defenses, conditions and technique proficiency change the result.</p>}
  <section className="jc-inset"><h3>Effects</h3><p>{physical||t.category==='Medical'||t.summonId||t.sourceId?.startsWith('PLN-')||t.id.startsWith('body-flicker')||includedIds(jonin).includes(t.id)?t.description:p?.debuffLabel||p?.supportLabel||t.debuff?.label||t.buff?.id||t.cure||t.effect||'No additional effect.'}</p>{p?.debuffChance!=null&&<p>Effect chance: {p.debuffChance}% against the preview target.</p>}{(t.buff?.turns||t.debuff?.options?.turns||condition?.turns)&&<p>Duration: {t.buff?.turns||t.debuff?.options?.turns||condition.turns} target turns.</p>}{p?.healing!=null&&<p>Healing: {p.healing} HP on the injured preview target (self for Medical heals).</p>}{p?.interactionLabel&&<p>{p.interactionLabel}</p>}</section>
  <p><strong>Requirements:</strong> {t.prerequisiteText?.replace(/\s*\((?:PLN-)?[A-Z]+-\d+\)/g,'')|| (t.element?`${t.element} affinity`:t.category==='Medical'?'Medical Arts':t.toolsSpecialty?'Ninja Tools':t.category==='Weapon Arts'?'Ninja Tools or eligible Generalist flex':`${t.category} training`)}{t.requires&&!t.prerequisiteText?` · ${creationTechnique(t.requires)?.label}`:''}{t.requiredEquipment?.length?` · ${t.requiredEquipment.join(', ')}`:''}</p>
  <p className="jc-muted">{includedIds(jonin).includes(t.id)?'Included foundation · 0 TP':`${t.tp||0} Technique Points`}{reason&&!includedIds(jonin).includes(t.id)?` · ${reason}`:''}</p>
  <button className="jc-primary" onClick={onClose}>Close details</button>
 </Dialog>;
}
export default function JoninCreator({onComplete,onBack,creationError}){
 const [jonin,setJonin]=useState(readDraft),[step,setStep]=useState(0),[detail,setDetail]=useState(null),[confirm,setConfirm]=useState(false),[filter,setFilter]=useState('All Eligible'),[branch,setBranch]=useState('All branches'),[search,setSearch]=useState('');
 const [trainingTab,setTrainingTab]=useState('Disciplines');
 const heading=useRef(null),completing=useRef(false);
 useEffect(()=>{try{sessionStorage.setItem(DRAFT_KEY,JSON.stringify(jonin));}catch{}},[jonin]);
 useEffect(()=>{heading.current?.focus();},[step]);
 const change=(key,value)=>{if(key==='specialty')setBranch('All branches');setJonin(j=>({...j,[key]:value}));};
 const errors=creatorErrors(jonin), remaining=RULES.budget-attributeSpent(jonin),tp=RULES.techniqueBudget-techniqueSpent(jonin);
 const toggleTechnique=id=>setJonin(current=>{
  const selected=current.selectedTechniqueIds.includes(id);
  if(!selected&&techniqueReason(current,creationTechnique(id)))return current;
  return {...current,selectedTechniqueIds:selected?current.selectedTechniqueIds.filter(value=>value!==id):[...current.selectedTechniqueIds,id]};
 });
 const matches=t=>[t.label,t.sourceName].filter(Boolean).some(name=>name.toLowerCase().includes(search.toLowerCase()))&&(filter!=='Specialty'||branch==='All branches'||t.branch===branch);
 const techniqueRows=CREATOR_CATALOGUE.filter(t=>!includedIds(jonin).includes(t.id)&&!t.unavailableReason&&matches(t)&&(filter==='All Eligible'?!techniqueReason(jonin,t,{ignoreBudget:true}):filter==='Selected'?jonin.selectedTechniqueIds.includes(t.id):accessChannel(jonin,t)===filter));
 if(step===3&&filter==='All Eligible'&&!search.trim()){
  const featured=[...(NATURE_PACKAGES[jonin.affinity]??[]),'Chakra Burst','Restorative Palm'];
  const priority=new Map(featured.map((label,index)=>[label,index]));
  techniqueRows.sort((a,b)=>(priority.get(a.label)??featured.length)-(priority.get(b.label)??featured.length));
 }
 const extraFilters=['Mobility','Background','Aptitude'].filter(channel=>CREATOR_CATALOGUE.some(t=>accessChannel(jonin,t)===channel));
 const pendingRows=CREATOR_CATALOGUE.filter(t=>t.unavailableReason&&matches(t)&&accessChannel(jonin,t)&&(!t.contract||t.contract===jonin.contractSpecies));
 const showTechnique=t=>setDetail(typeof t==='string'?creationTechnique(t)||techniqueById(t):t);
 const details=detail&&<TechniqueDetails technique={detail} jonin={jonin} onClose={()=>setDetail(null)}/>;
 function finish(){
  if(completing.current||creatorErrors(jonin).length)return;
  completing.current=true;
  try{
   if(onComplete(finalizeCreator(jonin))===false){completing.current=false;return;}
  }catch(error){completing.current=false;throw error;}
  try{sessionStorage.removeItem(DRAFT_KEY);}catch{/* The assignment has already been saved. */}
 }

 if(step===0) return <JoninIdentity heading={heading} jonin={jonin} steps={STEPS} remaining={remaining}
  errors={errors.filter(error=>error.step===0)} onBack={onBack} onStep={setStep}
  onName={name=>change('name',name)}
  onAdjust={(attribute,delta)=>setJonin(current=>{
   const value=current.attributes[attribute],next=value+delta;
   if(next<RULES.baseline||next>RULES.cap||
      (delta>0&&attributeSpent(current)+attributeCost(next)-attributeCost(value)>RULES.budget))return current;
   return {...current,attributes:{...current.attributes,[attribute]:next}};
  })}
  onReset={()=>change('attributes',freshCreator().attributes)}/>;
 if(step===1) return <JoninDossier heading={heading} jonin={jonin} steps={STEPS} activeTab={trainingTab}
  errors={errors.filter(error=>error.step===1)} onStep={setStep} onTab={setTrainingTab} onChange={change}/>;
 if(step===2) return <TechniquePreviewProvider jonin={jonin} key={step}>
  <JoninAffinity heading={heading} jonin={jonin} steps={STEPS} onStep={setStep}
    errors={errors.filter(error=>error.step===2)} onAffinity={affinity=>change('affinity',affinity)}
    onBack={()=>{setTrainingTab('Specialty');setStep(1);}} onTechnique={showTechnique}/>
  {details}
 </TechniquePreviewProvider>;

 if(step===3) return <TechniquePreviewProvider jonin={jonin} key={step}>
  <JoninStartingTechniques jonin={jonin} heading={heading} steps={STEPS} onStep={setStep}
    tp={tp} errors={errors.filter(error=>error.step===3)} filter={filter}
    onFilter={next=>{setFilter(next);setBranch('All branches');}}
    branch={branch} onBranch={setBranch} search={search} onSearch={setSearch}
    techniqueRows={techniqueRows} extraFilters={extraFilters} pendingRows={pendingRows}
    onToggle={toggleTechnique} onInspect={showTechnique} />
  {details}
 </TechniquePreviewProvider>;

 return <TechniquePreviewProvider jonin={jonin} key={step}>
  <JoninFinalReview jonin={jonin} heading={heading} steps={STEPS} errors={errors} tp={tp}
   onStep={setStep} onBack={onBack} onTraining={tab=>{setTrainingTab(tab);setStep(1);}}
   onBegin={()=>setConfirm(true)} onInspect={showTechnique}/>
  {details}
  {confirm&&<Dialog title="Begin your assignment?" onClose={()=>setConfirm(false)}><p>{jonin.name.trim()} will lead a newly assigned squad. Your attributes, training, affinity and starting techniques will be saved.</p>{tp>0&&<p>{tp} unspent Technique Points will expire.</p>}<p>This begins a new campaign in a separate local save.</p>{creationError&&<p className="jc-invalid" role="alert">{creationError}</p>}<div className="jc-inline"><button onClick={()=>setConfirm(false)}>Keep reviewing</button><button className="jc-primary" onClick={finish}>Begin Assignment</button></div></Dialog>}
 </TechniquePreviewProvider>;
}
