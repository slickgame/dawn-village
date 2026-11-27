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

export function ArchiveReachReadout({ preview, onReturn, returnLabel }) {
  const back = useRef(null);
  const { casterName, techniqueName, range, kind, origin, tiles, coverTiles, blockedTiles } = preview;
  const legend = [['origin', 'Origin']];
  const originKey = chartedTileKey(origin);
  if ([...tiles].some(tile => tile !== originKey && !coverTiles.has(tile))) legend.push(['reach', archiveReachRangeLabel(kind)]);
  if (coverTiles?.size) legend.push(['cover', archiveReachTileLabels.cover]);
  if (blockedTiles?.size) legend.push(['blocked', archiveReachTileLabels.blocked]);
  const distance = kind === 'self' ? 'Self' : Number.isFinite(range) && range > 0
    ? range + (range === 1 ? ' tile' : ' tiles') : '';

  useLayoutEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, []);

  return <section className="archive-reach-readout" data-archive-reach-readout="" aria-label="Technique range preview">
    <div className="archive-reach-caption" role="status">
      <small>Range preview</small>
      <div><strong>{techniqueName}</strong><span>{[casterName, chartedTileLabel(origin), distance].filter(Boolean).join(' · ')}</span></div>
    </div>
    <div className="archive-reach-legend" aria-label="Range legend">
      {legend.map(([mark, label]) => <span key={mark}><i data-archive-legend={mark} aria-hidden="true"/>{label}</span>)}
    </div>
    <button className="archive-reach-return" type="button" ref={back} onClick={onReturn}>
      <span aria-hidden="true">‹</span> {returnLabel}
    </button>
  </section>;
}
