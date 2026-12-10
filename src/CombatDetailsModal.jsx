import {chanceRows, summonRange} from './summonPresentation.js';
import {CONDITIONS} from './combatConditions.js';
import React, {useEffect, useRef, useId} from 'react';
import {createPortal} from 'react-dom';
import './combat-details.css';

export default function CombatDetailsModal({command, menu, preview, cast, target, targetValid, onClose}) {
 const ref=useRef(null),titleId=useId();
 useEffect(()=>{
  const opener=document.activeElement,root=document.getElementById('root'),wasInert=root?.inert;
  const overflow=document.body.style.overflow;
  if(root)root.inert=true;
  document.body.style.overflow='hidden';ref.current?.querySelector('button')?.focus();
  return()=>{if(root)root.inert=wasInert;document.body.style.overflow=overflow;if(opener?.isConnected)opener.focus();};
 },[]);
 function keys(e){
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose();}
  if(e.key==='Tab'){const buttons=[...ref.current.querySelectorAll('button:not(:disabled),a[href],input,select,[tabindex="0"]')].filter(el=>el.getClientRects().length),first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
 }
 const item=menu==='Items',fight=menu==='Fight';
 const targetLabel={enemy:'Single enemy',ally:'One ally',self:'Self'}[command.targetType]||command.targetType||'See requirements';
 const profile=command.proficiency;
 // These suffixes are appended by combatTimeline; their live values are shown below.
 const effect=String(command.description||'').split(/ Proficiency: | Hand signs: /)[0];
 const delay=cast?.delaySteps||0;
 const warnings=[command.disabledReason, !targetValid&&!command.disabledReason?'Choose a valid target.':null,
  cast?.interruptionRisk?`May be interrupted before release by ${(cast.enemiesBefore||[]).map(e=>e.name).join(', ')}.`:null,
  profile?.executionReliability<100?`${profile.executionReliability}% cast success — separate from hit chance.`:null,
  profile?.spikeChance>0?`${profile.spikeChance}% chance of extra chakra cost (${profile.effectiveNormalCost} → ${profile.effectiveSpikeCost}).`:null].filter(Boolean);
 return createPortal(<div className="dv12-shade" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section className="dv12-details" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref} onKeyDown={keys}>
  <header><div><h1 id={titleId}>{command.label}</h1><p>{[command.rank&&`Rank ${command.rank}`,command.category||command.type||menu,targetLabel].filter(Boolean).join(' · ')}</p></div><button className="dv12-close" aria-label="Close action details" onClick={onClose}>×</button></header>
  <div className="dv12-scroll">
   <dl className="dv12-metrics"><div><dt>{item?'Carried':'Chakra'}</dt><dd>{item?command.quantity:command.cost||0}</dd></div>
    {fight&&preview?.minDamage!=null&&<div><dt>{preview.supportLabel?'Effect':preview.cure?'Removes':preview.healing!=null?'HP restored':'Estimated damage'}</dt><dd className="damage">{preview.supportLabel||(preview.cure?CONDITIONS[preview.cure]?.label:preview.healing??`${preview.minDamage}–${preview.maxDamage}`)}</dd></div>}
    {preview?.followUpTargetId&&<div><dt>Strike damage</dt><dd className="damage">{preview.minDamage}–{preview.maxDamage}</dd></div>}
    {chanceRows(preview).map(row=><div key={row.label}><dt>{row.label}</dt><dd className="good">{row.value}</dd></div>)}
    {item&&preview?.amount!=null&&<div><dt>{preview.item?.effect==='heal'?'HP restored':preview.item?.effect==='chakra'?'Chakra restored':preview.item?.effect==='damage'?'Damage':'Amount'}</dt><dd>{preview.amount}</dd></div>}
    {command.supplyCost&&<div><dt>Supply</dt><dd>{command.supplyCost}</dd></div>}
    {command.element&&<div><dt>Element</dt><dd>{command.element}</dd></div>}
   </dl>
   <p className="dv13-effect">{effect}</p>
   {preview?.defenseLabel&&<p>{preview.defenseLabel}</p>}
   {preview?.interactionLabel&&<p>{preview.interactionLabel}</p>}
   {preview?.effectLabel&&preview.effectLabel!==effect&&<p>{preview.effectLabel}</p>}
   <dl className="dv13-facts">
    <div><dt>Target</dt><dd>{preview?.cover ? preview.cover.name + ' · ' + preview.cover.hp + '/' + preview.cover.maxHp + ' HP'
      : target?.name || 'Choose a target'}{!preview?.cover&&preview?.resolvedTargetId&&preview.resolvedTargetId!==target?.id&&<small>Actual recipient: {preview.target.name}</small>}</dd></div>
    {command.cooldown>0&&<div><dt>Cooldown</dt><dd>{command.cooldown} subsequent own turns</dd></div>}
    {command.tags?.includes('Summon')&&<div><dt>Range</dt><dd>{summonRange(command)}</dd></div>}
    <div><dt>Timing</dt><dd>{delay>0?`After ${delay} action${delay===1?'':'s'}`:'Immediate'}{fight&&<small>{cast?.handSigns ?? command.handSigns ?? 0} hand signs</small>}</dd></div>
    {profile&&<div><dt>Proficiency</dt><dd>{profile.tier} · {profile.score}%</dd></div>}
    {preview?.debuffChance>0&&<div><dt>Extra effect</dt><dd>{preview.debuffChance}% {preview.debuffLabel}</dd></div>}
   </dl>
   {preview?.affinitySynergy&&<p className="dv13-note">Affinity bonus: more power, lower chakra cost.</p>}
   {preview?.elementRead&&<p className="dv13-note">Nature read: {preview.elementRead}</p>}
   {command.requiredEquipment?.length>0&&<p className="dv13-note">Requires: {command.requiredEquipment.join(', ')}</p>}
   {item&&<p className="dv13-note">Uses 1 carried item.</p>}
   {warnings.length>0&&<ul className="dv13-warnings">{warnings.map((warning,i)=><li key={i}>{warning}</li>)}</ul>}
  </div>
  <footer><p>Viewing details uses no turn.</p><button className="dv12-back" onClick={onClose}>Back to Action</button></footer>
 </section></div>,document.body);
}

