import React, { useLayoutEffect, useRef } from 'react';
import { chartedTileKey, chartedTileLabel } from './chartedBattlefield.js';
import './archive-reach.css';

export const archiveReachTileLabels = {
  origin: 'Technique origin',
  cover: 'Cover intercepts',
  blocked: 'Line blocked'
};

export const archiveReachRangeLabel = kind => kind === 'area' ? 'Aim tile'
  : kind === 'ally' || kind === 'any' ? 'Potential target' : 'Known range';

export const archiveCastAimLabel = {
  target: 'Intended target',
  area: 'Committed aim',
  self: 'Self target'
};

function CastClock({ steps }) {
  return <span className="archive-cast-clock" data-cast-clock="">Resolves in {steps} {steps === 1 ? 'step' : 'steps'}</span>;
}

function CastReadout({ intent, steps }) {
  const { kind, aim, targetName, impact, interceptName, status, projected } = intent;
  const tile = chartedTileLabel(aim);
  const aimLabel = kind === 'area' ? 'Aim tile' : 'Target';
  const resolvedTarget = kind === 'self' ? 'Self' : targetName;
  return <div className="archive-cast-readout" data-cast-readout="">
    <span className="archive-cast-aim"><b>{aimLabel}</b> {resolvedTarget ? resolvedTarget + ' · ' : ''}{tile}</span>
    <CastClock steps={steps}/>
    {status === 'intercepted' && impact &&
      <span className="archive-cast-note">{interceptName || 'Cover'} intercepts · {chartedTileLabel(impact)}</span>}
    {status === 'blocked' && <span className="archive-cast-note">Line currently blocked</span>}
    {status === 'out-of-range' && <span className="archive-cast-note">Aim currently out of range</span>}
    {status === 'uncertain' && <span className="archive-cast-note">Impact unconfirmed</span>}
    {projected && <span className="archive-cast-note">Uses move preview</span>}
  </div>;
}

const interruptStatus = {
  range: 'Out of range',
  blocked: 'Blocked',
  late: 'Too late',
  unavailable: 'Unavailable'
};

function interruptChance(option) {
  if (option.minChance == null || option.maxChance == null) return 'Can attempt';
  const chance = option.minChance === option.maxChance
    ? option.maxChance : option.minChance + '–' + option.maxChance;
  const condition = option.basis === 'damage' ? ' on HP damage'
    : option.basis === 'contest' ? ' contest' : ' to interrupt';
  return chance + '%' + condition;
}

function InterruptForecast({ forecast }) {
  const {actorName, projected, rows} = forecast;
  const ready = rows.filter(option => option.status === 'ready');
  const first = ready[0];
  return <details className="archive-interrupt" data-cast-interrupt-forecast="">
    <summary>
      <span className="archive-interrupt-title">
        <b>Interrupt forecast</b><span>{actorName}</span>
        {projected && <span className="archive-interrupt-draft">Move preview</span>}
      </span>
      {first && <span className="archive-interrupt-quick">
        <b>{first.name}</b><span>{interruptChance(first)}</span>
      </span>}
      <span className="archive-interrupt-toggle">
        {ready.length ? ready.length + ' ready' : 'None ready'} <i aria-hidden="true"/>
      </span>
    </summary>
    <div className="archive-interrupt-panel" role="region" aria-label="Interrupt techniques" tabIndex={0}>
      {rows.length ? <ul>
        {rows.map(option => <li key={option.id} data-interrupt-option={option.id} data-interrupt-status={option.status}>
          <strong>{option.name}</strong>
          <span className="archive-interrupt-result">
            {option.status === 'ready' ? interruptChance(option) : interruptStatus[option.status]}
          </span>
          <p>{[
            option.delaySteps === 0 ? 'Instant' : option.delaySteps != null
              ? option.delaySteps + (option.delaySteps === 1 ? ' step to release' : ' steps to release') : null,
            option.aim ? 'Aim ' + chartedTileLabel(option.aim) : null,
            option.hitChance != null ? option.hitChance + '% hit' : null,
            option.reason
          ].filter(Boolean).join(' · ')}</p>
        </li>)}
      </ul> : <p>No interrupt techniques available this turn.</p>}
    </div>
  </details>;
}

export function ArchiveReachReadout({ preview, onReturn, returnLabel }) {
  const back = useRef(null);
  const { casterName, techniqueName, range, kind, origin, tiles, coverTiles, blockedTiles, intent, castSteps } = preview;
  const legend = [['origin', 'Origin']];
  const originKey = chartedTileKey(origin);
  if ([...tiles].some(tile => tile !== originKey && !coverTiles.has(tile))) legend.push(['reach', kind === 'area' && intent ? 'Possible aim tiles' : archiveReachRangeLabel(kind)]);
  if (intent) legend.push(['aim', archiveCastAimLabel[intent.kind]]);
  if (intent?.kind === 'area' && intent.footprint?.size) legend.push(['footprint', 'Potential effect area']);
  if (coverTiles?.size) legend.push(['cover', intent ? 'Cover in range' : archiveReachTileLabels.cover]);
  if (blockedTiles?.size) legend.push(['blocked', archiveReachTileLabels.blocked]);
  const distance = kind === 'self' ? 'Self' : Number.isFinite(range) && range > 0
    ? range + (range === 1 ? ' tile' : ' tiles') : '';

  useLayoutEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, []);

  return <section className="archive-reach-readout" data-archive-reach-readout="" aria-label="Technique range preview">
    <div className="archive-reach-caption" role="status">
      <small>{castSteps != null ? 'Cast Read · Range preview' : 'Range preview'}</small>
      <div><strong>{techniqueName}</strong><span>{[casterName, chartedTileLabel(origin), distance].filter(Boolean).join(' · ')}</span></div>
      {intent ? <CastReadout intent={intent} steps={castSteps}/>
        : castSteps != null && <CastClock steps={castSteps}/>}
    </div>
    <div className="archive-reach-legend" aria-label="Range legend">
      {legend.map(([mark, label]) => <span key={mark}><i data-archive-legend={mark} aria-hidden="true"/>{label}</span>)}
    </div>
    <button className="archive-reach-return" type="button" ref={back} onClick={onReturn}>
      <span aria-hidden="true">‹</span> {returnLabel}
    </button>
    {castSteps != null && preview.interrupt && <InterruptForecast forecast={preview.interrupt}/>}
  </section>;
}
