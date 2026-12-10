import React from 'react';
import { chanceText } from './summonPresentation.js';
import { techniqueTargetReadout } from './techniqueRepertoire.js';
import { chartedTileLabel } from './chartedBattlefield.js';

function CostSeal() {
  return <svg className="folio-cost-seal" width="17" height="17" viewBox="0 0 22 22" aria-hidden="true">
    <path d="M17.9 3.8C10.9 2.8 4.8 7.4 4.8 13.3c0 3.4 2.7 5.3 5.6 5.1 3-.2 5-2 4.9-4.5-.1-2-2.5-3.2-4.1-2.1-1.3.9-1.3 2.5 0 3.2" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/>
    <path d="M17.3 2.7 19.8 5 16.2 5.8" fill="currentColor"/>
  </svg>;
}

function damageRange(low, high) {
  return low === high ? String(low) : `${low}–${high}`;
}

function ForecastFactors({ factors, hitChance, direct = false }) {
  if (!factors?.length) return null;
  return <ul className={`folio-factors ${direct ? 'folio-direct-factors' : 'folio-area-factors'}`} aria-label="Factors affecting this estimate">
    {factors.map(factor => {
      const change = factor.metric === 'damage'
        ? `${factor.direction === 'lower' ? '↓' : '↑'} damage`
        : `${factor.delta > 0 ? '+' : '−'}${Math.abs(factor.delta)} pts vs ${factor.reference}`;
      const explanation = factor.metric === 'damage'
        ? `${factor.label} ${factor.direction === 'lower' ? 'reduces' : 'raises'} estimated damage. Without it: ${damageRange(...factor.without)}.`
        : `With all else unchanged, using the Agility of the enemy at ${factor.reference} would give this target a ${chanceText(hitChance - factor.delta)} hit chance.`;
      return <li key={factor.id} data-factor={factor.id} data-metric={factor.metric} title={explanation}>
        <span aria-hidden="true">{factor.label} {change}</span>
        {direct && factor.metric === 'damage' && <span className="folio-factor-without" aria-hidden="true">{damageRange(...factor.without)} without it</span>}
        <span className="folio-accessible">{explanation}</span>
      </li>;
    })}
  </ul>;
}

function AreaForecast({ targets, tile }) {
  if (!targets) return <p className="folio-target-note">Aim at a tile to see individual estimates.</p>;
  if (!targets.length) return <p className="folio-target-note">No visible enemy in this area.</p>;
  return <table className="folio-area-forecast">
    <caption>Visible targets{tile ? ` · Aim ${tile}` : ''}</caption>
    <thead><tr><th scope="col">Enemy</th><th scope="col">Est. Damage</th><th scope="col">Hit chance</th></tr></thead>
    <tbody>{targets.map(row => <tr key={row.id} data-forecast-tile={row.tile}>
      <th scope="row"><small>{row.tile}</small>{row.name}<ForecastFactors factors={row.factors} hitChance={row.hitChance}/></th>
      <td>{damageRange(row.minDamage, row.maxDamage)}</td>
      <td className="folio-hit">{chanceText(row.hitChance)}</td>
    </tr>)}</tbody>
  </table>;
}

export default function MapFirstFolio({ action, preview, aim, areaTargets, areaTile }) {
  if (!action) return <p className="folio-description">Choose a technique to see its cost, range, and effects.</p>;
  const range = techniqueTargetReadout(action);
  const cost = preview?.action?.cost ?? action.cost ?? 0;
  const damage = !preview?.supportLabel && preview?.healing == null && !preview?.cure
    && Number.isFinite(preview?.minDamage) && Number.isFinite(preview?.maxDamage)
    && (preview.maxDamage > 0 || action.basePower > 0);
  const hit = Number.isFinite(preview?.hitChance) && (damage || action.targetType === 'enemy');
  return <>
    <dl className="folio-facts" data-area={action.chartedArea || undefined} aria-label="Technique estimate">
      <div><dt>Cost</dt><dd className="folio-cost"><CostSeal/>{cost}<small className="folio-accessible"> chakra</small></dd></div>
      <div><dt>{range?.label || 'Range'}</dt><dd>
        {range?.kind === 'adjacent' && <span className="folio-range-cross" aria-hidden="true"><i/><i/><i/><i/><i/></span>}
        {range?.value ?? '—'}
      </dd></div>
      {!action.chartedArea && <><div><dt>{preview?.cover ? 'Cover damage' : 'Est. Damage'}</dt><dd>{damage ? damageRange(preview.minDamage, preview.maxDamage) : '—'}</dd></div>
      <div><dt>Hit chance</dt><dd className={hit ? 'folio-hit' : undefined}>{hit ? chanceText(preview.hitChance) : '—'}</dd></div></>}
    </dl>
    {preview?.cover && <p className="folio-blocked" data-cover-estimate="">
      <b>{preview.cover.name} · {chartedTileLabel(preview.cover.point)}</b> · {preview.cover.hp}/{preview.cover.maxHp} HP
      {preview.cover.id !== preview.target?.id && ' · Intercepts this attack'}
    </p>}
    {!action.chartedArea && damage && !aim && <ForecastFactors direct factors={preview.factors} hitChance={preview.hitChance}/>}
    {action.chartedArea && <AreaForecast targets={areaTargets} tile={areaTile}/>}
    {action.description && <p className="folio-description">{action.description.split(/\s+(?:Beginner study:|Hand signs:\s*\d+; current cast burden:)/, 1)[0]}</p>}
    {aim?.kind === 'blocked' && <p className="folio-blocked"><b>{aim.label}.</b> {aim.detail}</p>}
    {!action.chartedArea && action.basePower > 0 && !preview && !aim && <p className="folio-target-note">
      Select a target for damage and hit estimates.
    </p>}
  </>;
}
