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
  aim: 'No aim selected',
  stopped: 'Move stops',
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
const canHighlight = option => Boolean(option.route);

function InterruptOption({ option, selected, select }) {
  const id = useId();
  const aim = option.aim || option.route?.aim;
  const details = [
    option.delaySteps === 0 ? 'Instant' : option.delaySteps != null
      ? option.delaySteps + (option.delaySteps === 1 ? ' step to release' : ' steps to release') : null,
    aim ? 'Chosen aim ' + chartedTileLabel(aim) : null,
    option.status !== 'range' && option.distance != null && option.range != null
      ? option.distance + ' tiles away / ' + option.range + '-tile reach' : null,
    option.maxDamage != null ? 'Est. ' + (option.minDamage === option.maxDamage ? option.maxDamage : option.minDamage + '–' + option.maxDamage) + ' HP damage' : null,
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

function InterruptForecast({ forecast, selected, onSelect, summaryRef }) {
  const {actorName, projected, rows} = forecast;
  const details = useRef(null);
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
        <span className="archive-interrupt-draft">{projected ? 'From your move preview' : 'From your current tile'}</span>
      </span>
      {selected && <span className="archive-interrupt-quick" data-interrupt-highlight={selected.id}>
        <span className="archive-interrupt-on-map"><i className="archive-interrupt-map-icon" aria-hidden="true"/>On map</span>
        <b>{selected.name}</b><span>{interruptResult(selected)}</span>
      </span>}
      <span className="archive-interrupt-toggle">
        {rows.length} {rows.length === 1 ? 'technique' : 'techniques'} <i aria-hidden="true"/>
      </span>
    </summary>
    <div className="archive-interrupt-panel" role="region" aria-label="Interrupt techniques" tabIndex={0}>
      <p className="archive-interrupt-hint">{projected ? 'Checks the tile you selected. No movement or action is committed.' : 'Checks this position only. Choose a destination with Move and reopen the forecast to check it.'}</p>
      {rows.length ? <ul>{rows.map(option => <InterruptOption key={option.id} option={option}
        selected={option.id === selected?.id} select={select}/>)}</ul> : <p>No interrupt techniques available this turn.</p>}
    </div>
  </details>;
}

function InterruptRouteLegend({ option, onClear, projected }) {
  const route = option.route;
  const legend = route ? [['interrupt-origin', projected ? 'Preview position' : 'Your position']] : [];
  if (route?.path.size) legend.push(['interrupt-path', option.status === 'range' ? 'Attack reach' : 'Attack line']);
  if (route?.aim) legend.push(['interrupt-aim', 'Your chosen aim']);
  if (route?.footprint.size) legend.push(['interrupt-area', 'Potential effect area']);
  if (route?.blocker) legend.push(['interrupt-blocker', 'Blocked here']);
  return <div className="archive-reach-legend archive-interrupt-route-legend"
    data-interrupt-route-legend="" role="group" aria-label={option.name + ' map legend'}>
    {legend.map(([mark, label]) => <span key={mark}><i data-archive-legend={mark} aria-hidden="true"/>{label}</span>)}
    <button type="button" className="archive-interrupt-clear" data-interrupt-clear="" onClick={onClear}>Clear highlight</button>
  </div>;
}

export function ArchiveReachReadout({
  preview, onReturn, returnLabel, selectedInterruptId, onSelectInterrupt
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
    back.current?.focus({preventScroll:true});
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
      {selected && <InterruptRouteLegend option={selected} projected={interrupt.projected} onClear={() => {
        onSelectInterrupt(null);
        interruptSummary.current?.focus({preventScroll:true});
      }}/>}
    </div>
    <button className="archive-reach-return" type="button" ref={back} onClick={onReturn}>
      <span aria-hidden="true">‹</span> {returnLabel}
    </button>
    {interrupt && <InterruptForecast forecast={interrupt} selected={selected} onSelect={onSelectInterrupt}
      summaryRef={interruptSummary}/>}
  </section>;
}
