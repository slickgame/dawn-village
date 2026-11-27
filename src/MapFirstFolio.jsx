import React from 'react';
import { chanceText } from './summonPresentation.js';
import { techniqueTargetReadout } from './techniqueRepertoire.js';

function CostSeal() {
  return <svg className="folio-cost-seal" width="17" height="17" viewBox="0 0 22 22" aria-hidden="true">
    <path d="M17.9 3.8C10.9 2.8 4.8 7.4 4.8 13.3c0 3.4 2.7 5.3 5.6 5.1 3-.2 5-2 4.9-4.5-.1-2-2.5-3.2-4.1-2.1-1.3.9-1.3 2.5 0 3.2" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/>
    <path d="M17.3 2.7 19.8 5 16.2 5.8" fill="currentColor"/>
  </svg>;
}

export default function MapFirstFolio({ action, preview, aim }) {
  if (!action) return <p className="folio-description">Choose a technique to see its cost, range, and effects.</p>;
  const range = techniqueTargetReadout(action);
  const cost = preview?.action?.cost ?? action.cost ?? 0;
  const damage = !preview?.supportLabel && preview?.healing == null && !preview?.cure
    && Number.isFinite(preview?.minDamage) && Number.isFinite(preview?.maxDamage)
    && (preview.maxDamage > 0 || action.basePower > 0);
  const hit = Number.isFinite(preview?.hitChance) && (damage || action.targetType === 'enemy');
  return <>
    <dl className="folio-facts" aria-label="Technique estimate">
      <div><dt>Cost</dt><dd className="folio-cost"><CostSeal/>{cost}<small className="folio-accessible"> chakra</small></dd></div>
      <div><dt>{range?.label || 'Range'}</dt><dd>
        {range?.kind === 'adjacent' && <span className="folio-range-cross" aria-hidden="true"><i/><i/><i/><i/><i/></span>}
        {range?.value ?? '—'}
      </dd></div>
      <div><dt>Est. Damage</dt><dd>{damage ? `${preview.minDamage}–${preview.maxDamage}` : '—'}</dd></div>
      <div><dt>Hit chance</dt><dd className={hit ? 'folio-hit' : undefined}>{hit ? chanceText(preview.hitChance) : '—'}</dd></div>
    </dl>
    {action.description && <p className="folio-description">{action.description.split(/\s+(?:Beginner study:|Hand signs:\s*\d+; current cast burden:)/, 1)[0]}</p>}
    {aim?.kind === 'blocked' && <p className="folio-blocked"><b>{aim.label}.</b> {aim.detail}</p>}
    {action.chartedArea && <p className="folio-target-note">Damage and hit chance vary by target in the area.</p>}
    {!action.chartedArea && action.basePower > 0 && !preview && !aim && <p className="folio-target-note">
      Select a target for damage and hit estimates.
    </p>}
  </>;
}
