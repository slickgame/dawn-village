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
  </section>;
}
