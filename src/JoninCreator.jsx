import {newPuppet,puppetActor} from './puppetry.js';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ATTRIBUTES, DISCIPLINES, SPECIALTIES, AFFINITIES} from './gameData.js';
import {getJoninReference} from './joninAssets.js';
import {techniqueById} from './techniques.js';
import {createCombat, getActionPreview} from './combatTimeline.js';
import {ensureIntegratedRun} from './trainingIntegration.js';
import {castProfileForAction, handSignCountForAction} from './handSignTimeline.js';
import {CONDITIONS, statusId} from './combatConditions.js';
import {CREATION_RULES as RULES, CONTRACTS, WEAPONS, SPECIALTY_PATHS, CREATOR_CATALOGUE, freshCreator, attributeCost, attributeSpent, techniqueSpent, includedIds, creationTechnique, accessChannel, techniqueReason, creatorErrors, finalizeCreator, startingLoadout, startingEquipment} from './joninCreation.js';
import './jonin-creator.css';
import {startingDisciplines} from './startingDisciplines.js';
import JoninIdentity from './JoninIdentity.jsx';

const STEPS=['Identity & Attributes','Disciplines & Specialty','Chakra Nature','Starting Techniques','Final Review'];
const DRAFT_KEY='dawn-village-creator-v1';
const NATURES={Fire:['火','Pressure and burning attacks.'],Water:['水','Flowing defense and adaptable attacks.'],Wind:['風','Cutting attacks and battlefield movement.'],Earth:['土','Steady defense and solid attacks.'],Lightning:['雷','Fast strikes and disruptive attacks.']};
const SPECIALTY_NOTES={Puppetry:'Puppetry70. Includes one Field Training Puppet (50 Integrity), Deployment and Strike. No free ammunition or repair kits. Commands replace your action; upkeep2 Chakra per owner turn.',
 'Ninja Tools':'Choose one or two Priority Weapons. Other weapon families remain broadly familiar. The first close weapon and first thrown weapon are equipped; an additional weapon starts in the armory.',
 Summoning:'Choose a contract at no TP cost, then purchase eligible D–A calls for that contract. You can deploy a learned summon in battle.',
 'Medical Arts':'Starting Medical Arts proficiency is 70/100, with room for campaign growth. Healing Palm and Emergency Stabilization are included at no TP cost. Choose paid techniques across Healing, Combat Medicine and Toxins; these are browsing filters, not permanent subclasses.',
 'Sensory Arts':'Includes Basic Chakra Sense and Analyze at no TP cost. Choose paid techniques for detection, tactical relay, tracking and stealth.',
 'Sealing Arts':'Begin with Basic Fuinjutsu literacy. Choose paid seals for combat or prepare learned storage seals in Mission Supplies.',
 Generalist:'Choose up to two D- or C-rank techniques outside your disciplines from the available flex catalogue, using no more than 4 TP. Equipment requirements still apply.'
};
function readDraft(){try{const value=JSON.parse(sessionStorage.getItem(DRAFT_KEY));if(value?.creationVersion===1&&Array.isArray(value.selectedTechniqueIds)&&Array.isArray(value.priorityWeapons)&&value.attributes&&typeof value.name==='string')return {...freshCreator(),...value};}catch{}return freshCreator();}
function NatureMark({nature}){
 const paths={Fire:'M24 3C25 13 39 18 37 31C36 41 27 46 19 42C5 36 9 23 17 17C16 25 21 26 22 22C25 15 20 10 24 3Z',Water:'M24 4C19 14 10 22 10 31A14 14 0 0 0 38 31C38 22 29 14 24 4Z',Wind:'M6 17H31C41 17 41 5 33 7M4 25H39M8 33H29C38 33 38 44 30 42',Earth:'M4 39L17 13L25 26L31 18L44 39ZM13 30H36',Lightning:'M27 3L11 27H22L18 45L38 19H27Z'};
 return <svg viewBox="0 0 48 48" aria-hidden="true"><path d={paths[nature]} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function scrollRegion(event){
 if(event.target!==event.currentTarget)return;
 const element=event.currentTarget,changes={ArrowDown:48,ArrowUp:-48,PageDown:element.clientHeight,PageUp:-element.clientHeight,End:element.scrollHeight,Home:-element.scrollHeight};
 if(changes[event.key]!==undefined){event.preventDefault();element.scrollTop+=changes[event.key];}
}
function Dialog({title,onClose,children}){
 const ref=useRef(null);
 useEffect(()=>{const dialog=ref.current,previous=document.activeElement;dialog.showModal();return()=>{dialog.close();previous?.focus?.();};},[]);
 return <dialog className="jc-dialog" ref={ref} aria-labelledby="jc-dialog-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div className="jc-dialog-head"><h2 id="jc-dialog-title">{title}</h2><button onClick={onClose} aria-label="Close dialog">×</button></div>{children}</dialog>;
}
function Choice({selected,children,onClick,disabled=false}){return <button type="button" className={'jc-choice'+(selected?' is-selected':'')} aria-pressed={selected} disabled={disabled} onClick={onClick}>{children}{selected&&<span aria-hidden="true" className="jc-check"></span>}</button>;}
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
 const heading=useRef(null),completing=useRef(false);
 useEffect(()=>{try{sessionStorage.setItem(DRAFT_KEY,JSON.stringify(jonin));}catch{}},[jonin]);
 useEffect(()=>{heading.current?.focus();},[step]);
 const change=(key,value)=>{if(key==='specialty')setBranch('All branches');setJonin(j=>({...j,[key]:value}));};
 const errors=creatorErrors(jonin), remaining=RULES.budget-attributeSpent(jonin),tp=RULES.techniqueBudget-techniqueSpent(jonin);
 const toggleTechnique=id=>change('selectedTechniqueIds',jonin.selectedTechniqueIds.includes(id)?jonin.selectedTechniqueIds.filter(x=>x!==id):[...jonin.selectedTechniqueIds,id]);
 const matches=t=>[t.label,t.sourceName].filter(Boolean).some(name=>name.toLowerCase().includes(search.toLowerCase()))&&(filter!=='Specialty'||branch==='All branches'||t.branch===branch);
 const techniqueRows=CREATOR_CATALOGUE.filter(t=>!includedIds(jonin).includes(t.id)&&!t.unavailableReason&&matches(t)&&(filter==='All Eligible'?!techniqueReason(jonin,t,{ignoreBudget:true}):filter==='Selected'?jonin.selectedTechniqueIds.includes(t.id):accessChannel(jonin,t)===filter));
 const extraFilters=['Mobility','Background','Aptitude'].filter(channel=>CREATOR_CATALOGUE.some(t=>accessChannel(jonin,t)===channel));
 const pendingRows=CREATOR_CATALOGUE.filter(t=>t.unavailableReason&&matches(t)&&accessChannel(jonin,t)&&(!t.contract||t.contract===jonin.contractSpecies));
 const showTechnique=t=>setDetail(typeof t==='string'?creationTechnique(t)||techniqueById(t):t);
 const selectedRows=<>{jonin.selectedTechniqueIds.map(id=>{const t=creationTechnique(id);return <div className="jc-selected-row" key={id}><button className="jc-tech-name" onClick={()=>t&&showTechnique(t)}>{t?.label||id}<small>{t?.rank} Rank · {t?.tp} TP · {handSignCountForAction(t)} hand signs</small>{techniqueReason(jonin,t,{ignoreBudget:true})&&<small className="jc-invalid">{techniqueReason(jonin,t,{ignoreBudget:true})}</small>}</button><button aria-label={`Remove ${t?.label||id}`} onClick={()=>toggleTechnique(id)}>×</button></div>;})}{!jonin.selectedTechniqueIds.length&&<p className="jc-muted">No purchased techniques. Your fundamentals remain available.</p>}</>;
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

 return <main className="jc-scene">
  <div className="jc-scenery" style={{'--jc-background':`url(${import.meta.env.BASE_URL}images/creator/village-daylight.webp)`}} aria-hidden="true"/><header className="jc-top"><button onClick={onBack}>← Title</button><div><span className="jc-eyebrow">DAWN VILLAGE</span><p>Jōnin Registration</p></div><span className="jc-step-counter">STEP {step+1} / 5</span></header>
  <nav className="jc-steps" aria-label="Creator steps">{STEPS.map((title,i)=><button key={title} aria-current={step===i?'step':undefined} className={step===i?'is-current':''} onClick={()=>setStep(i)}><b>{String(i+1).padStart(2,'0')}</b><span>{title}</span></button>)}</nav>
  <div className="jc-layout"><aside className="jc-character"><img src={getJoninReference()} alt="Your village Jōnin in field uniform"/><div className="jc-character-caption"><span>YOUR STORY STARTS HERE</span><h2>{jonin.name.trim()||'A new beginning'}</h2><p>{jonin.primary} · {jonin.affinity} affinity</p></div></aside>
  <section className="jc-panel" aria-label={STEPS[step]}><div className="jc-panel-heading"><p className="jc-eyebrow">VILLAGE PERSONNEL RECORD · {String(step+1).padStart(2,'0')}</p><h1 ref={heading} tabIndex={-1}>{STEPS[step]}</h1><p>{[null,'Choose your training. Your leadership grows through play.','Choose the nature that comes most naturally to you.','Build a repertoire from currently playable techniques.','Review your record before meeting your squad.'][step]}</p></div>
  <div className="jc-panel-body">
  {step===1&&<><div className="jc-two-col">{['primary','secondary'].map(key=><section key={key}><h2>{key==='primary'?'Primary discipline':'Secondary discipline'}</h2><div className="jc-choices vertical">{DISCIPLINES.map(d=><Choice key={d} selected={jonin[key]===d} onClick={()=>change(key,d)}>{d}<small>{d==='Ninjutsu'?'Chakra techniques':d==='Taijutsu'?'Physical combat':'Illusion techniques'}</small></Choice>)}</div></section>)}</div><p className="jc-muted">Starting proficiency: {jonin.primary} {startingDisciplines(jonin)[jonin.primary]} · {jonin.secondary} {startingDisciplines(jonin)[jonin.secondary]}. B-rank discipline techniques require Primary or Secondary training. A-rank discipline techniques require Primary training. Specialty techniques have their own requirements.</p><h2>Specialty</h2><div className="jc-choices specialty">{SPECIALTIES.map(s=><Choice key={s} selected={jonin.specialty===s} onClick={()=>change('specialty',s)}>{s}</Choice>)}</div><section className="jc-inset"><h3>{jonin.specialty}</h3><p>{SPECIALTY_NOTES[jonin.specialty]}</p><div className="jc-tags">{SPECIALTY_PATHS[jonin.specialty]?.map(p=><span key={p}>{p}</span>)}</div></section>
   {jonin.specialty==='Ninja Tools'&&<><h3>Priority Weapons <small>· choose 1–2</small></h3><div className="jc-choices weapons">{Object.keys(WEAPONS).map(w=><Choice key={w} selected={jonin.priorityWeapons.includes(w)} disabled={!jonin.priorityWeapons.includes(w)&&jonin.priorityWeapons.length>=2} onClick={()=>change('priorityWeapons',jonin.priorityWeapons.includes(w)?jonin.priorityWeapons.filter(x=>x!==w):[...jonin.priorityWeapons,w])}>{w}{w==='War Fan'&&<small>Requires Wind affinity</small>}</Choice>)}</div></>}
   {jonin.specialty==='Ninja Tools'&&jonin.priorityWeapons.includes('Senbon')&&<label className="jc-inset">
     <input type="checkbox" checked={jonin.anatomyTraining===true} onChange={e=>change('anatomyTraining',e.target.checked)}/>
     Senbon anatomy training <small>· required for Senbon Nerve Strike</small>
   </label>}
   {jonin.specialty!=='Medical Arts'&&<label className="jc-inset">
     <input type="checkbox" checked={jonin.medicalBackground==='hospital'} onChange={e=>change('medicalBackground',e.target.checked?'hospital':null)}/>
     Hospital First Aid <small>· qualifies for Chakra Diagnostic at Control 75 and Field Stabilization at Control 85</small>
   </label>}
   {jonin.specialty==='Summoning'&&<><h3>Contract species</h3><div className="jc-choices contracts">{CONTRACTS.map(s=><Choice key={s} selected={jonin.contractSpecies===s} onClick={()=>change('contractSpecies',s)}>{s}<small>Established contract</small></Choice>)}</div></>}
  </>}
  {step===2&&<><div className="jc-natures">{AFFINITIES.map(n=><Choice key={n} selected={jonin.affinity===n} onClick={()=>change('affinity',n)}><span className={'jc-nature-symbol nature-'+n.toLowerCase()} aria-hidden="true"><NatureMark nature={n}/></span><strong>{n}</strong><small>{NATURES[n][1]}</small></Choice>)}</div><section className="jc-inset"><h3>{jonin.affinity} affinity</h3><p>Matching elemental techniques become available in the next step. Other natures can be explored through later training.</p><p>Changing your affinity keeps selected techniques visible so you can review and replace any that no longer qualify.</p></section></>}
  {step===3&&<><div className="jc-budget" aria-live="polite"><strong>{tp} / 14 TP remaining</strong><span>{jonin.selectedTechniqueIds.length} / 7 purchased</span></div><details className="jc-foundations"><summary>Included foundations · {includedIds(jonin).length} techniques · 0 TP</summary><div className="jc-tags">{includedIds(jonin).map(id=><button key={id} onClick={()=>showTechnique(id)}>{creationTechnique(id)?.sourceName||techniqueById(id)?.label}</button>)}</div></details><label className="jc-search">Find a technique<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name"/></label><div className="jc-filter" aria-label="Technique filters">{['All Eligible','Primary','Secondary','Nature','Specialty',...extraFilters,...(jonin.specialty==='Generalist'?['Flex']:[]),'Selected'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>{setFilter(f);setBranch('All branches');}}>{f}</button>)}</div>{filter==='Specialty'&&<label className="jc-search">Browse branch<select value={branch} onChange={e=>setBranch(e.target.value)}>{['All branches',...(SPECIALTY_PATHS[jonin.specialty]||[])].map(b=><option key={b}>{b}</option>)}</select></label>}<div className="jc-catalogue" tabIndex={0} role="region" aria-label="Starting technique catalogue">{techniqueRows.map(t=>{const reason=techniqueReason(jonin,t),selected=jonin.selectedTechniqueIds.includes(t.id);return <article key={t.id} className={'jc-technique'+(selected?' is-selected':'')}><div><button className="jc-tech-name" onClick={()=>showTechnique(t)}>{t.label}<small>{t.rank} Rank · {t.tp} TP · {t.cost} chakra · {handSignCountForAction(t)} hand signs</small></button><p>{reason||t.description}</p></div><button className={selected?'':'jc-add'} aria-label={`${selected?'Remove':'Add'} ${t.label}`} disabled={!selected&&!!reason} onClick={()=>toggleTechnique(t.id)}>{selected?'Remove':'+ Add'}</button></article>;})}{!techniqueRows.length&&<p>No techniques match this filter.</p>}</div><h3>Purchased techniques</h3><div className="jc-selected-list" tabIndex={0} role="region" aria-label="Purchased techniques" onKeyDown={scrollRegion}>{selectedRows}</div><details className="jc-foundations"><summary>Later / restricted / pending implementation · {pendingRows.length}</summary>{pendingRows.map(t=><article className="jc-technique" key={t.id}><div><button className="jc-tech-name" onClick={()=>showTechnique(t)}>{t.label}<small>{t.rank} Rank · {t.later?'Later acquisition':`${t.tp} TP when implemented`} · {t.cost} Chakra · {t.handSigns} hand signs</small></button><p>{t.unavailableReason}</p></div><button disabled>Unavailable</button></article>)}</details><p className="jc-muted">Select a name for damage, effects and requirements. Medical healing scales with Control and Medical Arts proficiency. Combat self-healing restores 80% of the normal amount. Unspent TP expires when you begin.</p></>}
  {step===4&&<><section className="jc-review-identity"><div><span className="jc-eyebrow">JŌNIN OF DAWN VILLAGE</span><h2>{jonin.name.trim()||'Name required'}</h2><p>{jonin.primary} / {jonin.secondary} · {jonin.specialty}</p></div><button onClick={()=>setStep(0)}>Edit identity</button></section><div className="jc-two-col"><section className="jc-inset"><div className="jc-section-title"><h3>Attributes</h3><button onClick={()=>setStep(0)}>Edit</button></div>{ATTRIBUTES.map(k=><div className="jc-review-stat" key={k}><span>{k}</span><div className="jc-meter"><i style={{width:`${jonin.attributes[k]/100*100}%`}}/></div><b>{jonin.attributes[k]}</b><small>/ 100</small></div>)}</section><section className="jc-inset"><h3>Training & Nature</h3><p><strong>{jonin.primary}</strong> primary<br/><strong>{jonin.secondary}</strong> secondary</p><p>{jonin.specialty}{jonin.specialty==='Ninja Tools'?' · '+jonin.priorityWeapons.join(' / '):jonin.specialty==='Summoning'?' · '+jonin.contractSpecies+' contract':''}</p>{jonin.specialty==='Ninja Tools'&&jonin.priorityWeapons.includes('Senbon')&&jonin.anatomyTraining===true&&<p>Senbon anatomy training</p>}{jonin.specialty!=='Medical Arts'&&jonin.medicalBackground==='hospital'&&<p>Hospital First Aid</p>}<p className="jc-review-affinity">{jonin.affinity} affinity</p><div className="jc-inline"><button onClick={()=>setStep(1)}>Edit training</button><button onClick={()=>setStep(2)}>Edit nature</button></div></section></div><section className="jc-review-techniques"><div className="jc-section-title"><h3>Starting Techniques <span>({jonin.selectedTechniqueIds.length})</span></h3><button onClick={()=>setStep(3)}>Edit techniques</button></div><div className="jc-selected-list" role="region" aria-label="Selected starting techniques" tabIndex={0} onKeyDown={scrollRegion}>{selectedRows}</div>{jonin.selectedTechniqueIds.length>2&&<p className="jc-overflow-cue">↕ Scroll to review all {jonin.selectedTechniqueIds.length} techniques</p>}<p className="jc-muted">Included foundations · 0 TP · {includedIds(jonin).length}: {includedIds(jonin).map(id=>creationTechnique(id)?.sourceName||techniqueById(id)?.label).join(', ')}.</p></section><div className="jc-budget"><strong>{techniqueSpent(jonin)} / 14 TP spent</strong><span>{tp?`${tp} unspent TP will expire`:'Technique budget complete'}</span></div><section className="jc-inset"><h3>Starting equipment</h3><p>Equipped: {startingEquipment(jonin).filter(e=>Object.values(startingLoadout(jonin)).includes(e.id)).map(e=>e.name||e.label).join(', ')}</p><p>Reserve: {startingEquipment(jonin).filter(e=>!Object.values(startingLoadout(jonin)).includes(e.id)).map(e=>e.name||e.label).join(', ')||'None'}</p></section>{jonin.specialty==='Summoning'&&<section className="jc-inset"><h3>{jonin.contractSpecies} contract · free setup</h3><p>Learned calls: {jonin.selectedTechniqueIds.map(creationTechnique).filter(t=>t?.summonId).map(t=>t.label.replace('Summon: ','')).join(', ')||'None purchased'}</p><p>One active summon at a time. Calls begin undeployed.</p></section>}<p className="jc-muted">Your decisions in play define your combat and mentoring style.</p></>}
  {errors.filter(e=>step===4||e.step===step).length>0&&<div className="jc-errors" role="status">{errors.filter(e=>step===4||e.step===step).map((e,i)=><button key={i} onClick={()=>setStep(e.step)}>{e.message}</button>)}</div>}
  </div><footer className="jc-footer"><span>STEP {step+1} OF 5</span><div>{step>0&&<button onClick={()=>setStep(step-1)}>Back</button>}{step<4?<button className="jc-primary" disabled={errors.some(e=>e.step===step)} onClick={()=>setStep(step+1)}>Continue →</button>:<button className="jc-primary" disabled={errors.length>0} onClick={()=>setConfirm(true)}>Confirm & Begin</button>}</div></footer>
  </section></div>
  {detail&&<TechniqueDetails technique={detail} jonin={jonin} onClose={()=>setDetail(null)}/>}
   {confirm&&<Dialog title="Begin your assignment?" onClose={()=>setConfirm(false)}><p>{jonin.name.trim()} will lead a newly assigned squad. Your attributes, training, affinity and starting techniques will be saved.</p>{tp>0&&<p>{tp} unspent Technique Points will expire.</p>}<p>This begins a new campaign in a separate local save.</p>{creationError&&<p className="jc-invalid" role="alert">{creationError}</p>}<div className="jc-inline"><button onClick={()=>setConfirm(false)}>Keep reviewing</button><button className="jc-primary" onClick={finish}>Begin Assignment</button></div></Dialog>}
 </main>;
}
