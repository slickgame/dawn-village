import React, { useId, useLayoutEffect, useRef } from 'react';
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

const interruptResult = option => option.status === 'ready' ? interruptChance(option) : interruptStatus[option.status];
const canHighlight = option => Boolean(option.route) || option.status === 'range' || option.status === 'blocked';

function InterruptOption({ option, selected, select }) {
  const id = useId();
  const aim = option.aim || option.route?.aim;
  const details = [
    option.delaySteps === 0 ? 'Instant' : option.delaySteps != null
      ? option.delaySteps + (option.delaySteps === 1 ? ' step to release' : ' steps to release') : null,
    aim ? 'Aim ' + chartedTileLabel(aim) : null,
    option.hitChance != null ? option.hitChance + '% hit' : null,
    option.reason
  ].filter(Boolean).join(' · ');
  const result = interruptResult(option);
  const Control = canHighlight(option) && select ? 'button' : 'div';
  return <li data-interrupt-option={option.id} data-interrupt-status={option.status}>
    <Control className="archive-interrupt-entry" {...(Control === 'button' ? {
      type:'button', 'data-interrupt-select':'', 'aria-pressed':selected,
      'aria-label':'Highlight ' + option.name + ' on map',
      'aria-describedby':details ? id + '-result ' + id + '-details' : id + '-result',
      onClick:() => select(option.id, selected)
    } : {})}>
      <span className="archive-interrupt-option-name">
        {Control === 'button' && <i className="archive-interrupt-map-icon" aria-hidden="true"/>}
        <strong>{option.name}</strong>
      </span>
      <span className="archive-interrupt-result" id={id + '-result'}>{result}</span>
      {details && <span className="archive-interrupt-result-detail" id={id + '-details'}>{details}</span>}
    </Control>
  </li>;
}

function InterruptForecast({ forecast, selected, onSelect, summaryRef, comparingMove }) {
  const {actorName, projected, rows} = forecast;
  const details = useRef(null);
  const ready = rows.filter(option => option.status === 'ready');
  const main = selected || ready[0];
  const select = onSelect && ((id, wasSelected) => {
    onSelect(wasSelected ? null : id);
    if (window.matchMedia('(max-width: 700px), (max-height: 592px)').matches) {
      details.current.open = false;
      summaryRef.current.focus({preventScroll:true});
    }
  });
  return <details className="archive-interrupt" data-cast-interrupt-forecast="" ref={details}>
    <summary ref={summaryRef}>
      <span className="archive-interrupt-title">
        <b>Interrupt forecast</b><span>{actorName}</span>
        {projected && <span className="archive-interrupt-draft">Move preview</span>}
      </span>
      {main && <span className="archive-interrupt-quick" data-interrupt-highlight={selected?.id}>
        {selected && <span className="archive-interrupt-on-map"><i className="archive-interrupt-map-icon" aria-hidden="true"/>On map</span>}
        <b>{main.name}</b><span>{comparingMove && selected ? 'Current line · ' : ''}{interruptResult(main)}</span>
      </span>}
      <span className="archive-interrupt-toggle">
        {ready.length ? ready.length + ' ready' : 'None ready'} <i aria-hidden="true"/>
      </span>
    </summary>
    <div className="archive-interrupt-panel" role="region" aria-label="Interrupt techniques" tabIndex={0}>
      {select && rows.some(canHighlight) && <p className="archive-interrupt-hint">Select a technique to highlight its line or see where a move would open it.</p>}
      {rows.length ? <ul>{rows.map(option => <InterruptOption key={option.id} option={option}
        selected={option.id === selected?.id} select={select}/>)}</ul> : <p>No interrupt techniques available this turn.</p>}
    </div>
  </details>;
}

function InterruptRouteLegend({ option, onClear, comparingMove }) {
  const route = option.route;
  const legend = route ? [['interrupt-origin', comparingMove ? 'Preview position' : 'Your position']] : [];
  if (route?.path.size) legend.push(['interrupt-path', option.status === 'range' ? 'Attack reach' : 'Attack line']);
  if (route?.aim) legend.push(['interrupt-aim', 'Suggested aim']);
  if (route?.footprint.size) legend.push(['interrupt-area', 'Potential effect area']);
  if (route?.blocker) legend.push(['interrupt-blocker', 'Blocked here']);
  return <div className="archive-reach-legend archive-interrupt-route-legend"
    data-interrupt-route-legend="" role="group" aria-label={option.name + ' map legend'}>
    {legend.map(([mark, label]) => <span key={mark}><i data-archive-legend={mark} aria-hidden="true"/>{label}</span>)}
    <button type="button" className="archive-interrupt-clear" data-interrupt-clear="" onClick={onClear}>Clear highlight</button>
  </div>;
}

function InterruptReposition({ reposition, tile, onClear }) {
  const count = reposition.tiles.size;
  const hazard = tile?.hazard;
  return <div className="archive-interrupt-reposition" data-interrupt-reposition="">
    <p role="status" data-reposition-count={count}>
      {count > 0 ? <>
        <i className="archive-reposition-marker" aria-hidden="true"/>
        <b>{count} reachable {count === 1 ? 'tile opens' : 'tiles open'} a line</b>
        {!tile && <span>Select an outlined tile to compare.</span>}
      </> : reposition.reason || 'No reachable tile opens a line this turn.'}
    </p>
    {tile && <div className="archive-reposition-preview" data-reposition-preview={chartedTileLabel(tile.to)}>
      <p role="status">
        <b>From {chartedTileLabel(tile.to)}</b>
        <span>{tile.steps} {tile.steps === 1 ? 'tile' : 'tiles'} of movement</span>
        <span>Before release</span>
        {tile.aim && <span>Aim {chartedTileLabel(tile.aim)}</span>}
        {tile.option.hitChance != null && <span>{tile.option.hitChance}% hit</span>}
        <span>{interruptChance(tile.option)}</span>
        {hazard && <span className="archive-reposition-hazard">{hazard.label} · {hazard.damage} HP on landing</span>}
      </p>
      {onClear && <button type="button" className="archive-interrupt-clear" onClick={onClear}>Back to current tile</button>}
    </div>}
  </div>;
}

export function ArchiveReachReadout({
  preview, onReturn, returnLabel, selectedInterruptId, onSelectInterrupt,
  reposition, repositionTile, onClearReposition
}) {
  const back = useRef(null);
  const interruptSummary = useRef(null);
  const { casterName, techniqueName, range, kind, origin, tiles, coverTiles, blockedTiles, intent, castSteps } = preview;
  const interrupt = castSteps != null && preview.interrupt;
  const selected = interrupt && interrupt.rows.find(option => option.id === selectedInterruptId && canHighlight(option));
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
    <div className="archive-reach-legends">
      <div className="archive-reach-legend" role="group" aria-label="Range legend">
        {legend.map(([mark, label]) => <span key={mark}><i data-archive-legend={mark} aria-hidden="true"/>{label}</span>)}
      </div>
      {selected && <InterruptRouteLegend option={repositionTile?.option || selected} comparingMove={Boolean(repositionTile)} onClear={() => {
        onSelectInterrupt(null);
        interruptSummary.current?.focus({preventScroll:true});
      }}/>}
    </div>
    <button className="archive-reach-return" type="button" ref={back} onClick={onReturn}>
      <span aria-hidden="true">‹</span> {returnLabel}
    </button>
    {selected && reposition && <InterruptReposition reposition={reposition} tile={repositionTile}
      onClear={onClearReposition && (() => {
        onClearReposition();
        interruptSummary.current?.focus({preventScroll:true});
      })}/>}
    {interrupt && <InterruptForecast forecast={interrupt} selected={selected} onSelect={onSelectInterrupt}
      summaryRef={interruptSummary} comparingMove={Boolean(repositionTile)}/>}
  </section>;
}
