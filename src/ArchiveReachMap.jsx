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

function InterruptForecast({ forecast, selected, onSelect, summaryRef, comparisonTile }) {
  const {actorName, projected, rows} = forecast;
  const details = useRef(null);
  const ready = rows.filter(option => option.status === 'ready');
  const main = selected || ready[0];
  useLayoutEffect(() => {
    if (comparisonTile && details.current) details.current.open = false;
  }, [comparisonTile]);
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
        <b>{main.name}</b><span>{comparisonTile && selected ? 'Current line · ' : ''}{interruptResult(main)}</span>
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

function InterruptRouteLegend({ option, onClear, tile }) {
  const route = tile && !tile.option ? null : option.route;
  const legend = route ? [['interrupt-origin', tile ? 'Preview position' : 'Your position']] : [];
  if (route?.path.size) legend.push(['interrupt-path', option.status === 'range' ? 'Attack reach' : 'Attack line']);
  if (route?.aim) legend.push(['interrupt-aim', 'Suggested aim']);
  if (route?.footprint.size) legend.push(['interrupt-area', 'Potential effect area']);
  if (route?.blocker) legend.push(['interrupt-blocker', 'Blocked here']);
  if (tile?.path?.length) legend.push(['interrupt-move', 'Movement trail']);
  if (tile?.hazard) legend.push(['interrupt-hazard', 'Landing hazard']);
  return <div className="archive-reach-legend archive-interrupt-route-legend"
    data-interrupt-route-legend="" role="group" aria-label={option.name + ' map legend'}>
    {legend.map(([mark, label]) => <span key={mark}><i data-archive-legend={mark} aria-hidden="true"/>{label}</span>)}
    <button type="button" className="archive-interrupt-clear" data-interrupt-clear="" onClick={onClear}>Clear highlight</button>
  </div>;
}

function RepositionTrail({ tile }) {
  const route = [tile.from, ...tile.path].map(chartedTileLabel);
  return <p className="archive-reposition-trail" data-reposition-trail="">
    <b>Movement trail</b>
    <span className="archive-reposition-trail-tiles">
      {route.map((label, index) => <span key={label} data-reposition-trail-tile="">
        {index > 0 && <span className="archive-reposition-trail-arrow"> → </span>}{label}
      </span>)}
    </span>
    <span className="archive-reposition-readonly">Preview only · movement unspent</span>
  </p>;
}

const movementRecoveryHint = 'Adds to your next-turn recovery. Does not add hand-sign steps.';

function turnOrderChangeLabel(fighter, actorName) {
  const added = fighter.addedTurns ?? 1;
  if (fighter.alreadyBefore) return added === 1
    ? ' gets another projected turn before ' + actorName
    : ' gets ' + added + ' more projected turns before ' + actorName;
  return ' moves ahead of ' + actorName + (added > 1 ? ' (' + added + ' projected turns)' : '');
}

export function MovementTurnOrderReadout({ projection, variant = 'forecast', id }) {
  const fighters = projection?.newlyBefore;
  if (!Array.isArray(fighters)) return null;
  const actorName = projection.actorName || 'you';
  const changed = fighters.length > 0;
  const staged = variant === 'staged';
  return <p id={id} className="archive-reposition-turn-order"
    data-reposition-turn-order={staged ? undefined : ''} data-staged-turn-order={staged ? '' : undefined}
    data-turn-order-change={changed ? 'changed' : 'unchanged'}
    title="Compares ending this turn from where you started versus after this move. Techniques and later events can change the order.">
    <b>Projected turn order · movement only</b>
    <span>{changed ? <>
      {fighters.map((fighter, index) => <React.Fragment key={fighter.id}>
        {index > 0 && ' · '}
        <strong data-reposition-turn-actor={fighter.id} data-turns-added={fighter.addedTurns}
          data-already-before={fighter.alreadyBefore}>{fighter.name}</strong>
        {turnOrderChangeLabel(fighter, actorName)}
      </React.Fragment>)}
    </> : <>No visible change before {actorName}</>}</span>
  </p>;
}

function InterruptReposition({ reposition, tile, onClear, onStage }) {
  const stageHint = useId();
  const count = reposition.tiles.size;
  const hazardCount = reposition.hazards?.size || 0;
  const hazard = tile?.hazard;
  const option = tile?.option;
  const ready = option?.status === 'ready' && !hazard;
  const canStage = ready && onStage;
  return <div className="archive-interrupt-reposition" data-interrupt-reposition="">
    <p role="status" data-reposition-count={count} data-reposition-hazard-count={hazardCount}>
      {count > 0 ? <>
        <i className="archive-reposition-marker" aria-hidden="true"/>
        <b>{count} reachable {count === 1 ? 'tile opens' : 'tiles open'} a line</b>
      </> : reposition.reason || 'No reachable tile opens a line this turn.'}
      {hazardCount > 0 && <span className="archive-reposition-hazard-count">
        {hazardCount} {hazardCount === 1 ? 'route stops at a hazard' : 'routes stop at hazards'}
      </span>}
      {!tile && count + hazardCount > 0 && <span>Select an outlined tile to compare.</span>}
    </p>
    {tile && <div className="archive-reposition-preview" data-reposition-preview={chartedTileLabel(tile.to)}>
      <div role="status" className="archive-reposition-readings">
        <p className="archive-reposition-result">
          <b>From {chartedTileLabel(tile.to)}</b>
          <span>{tile.steps} {tile.steps === 1 ? 'tile' : 'tiles'} of movement</span>
          {ready && Number.isFinite(tile.recoveryAdded) && <span className="archive-reposition-recovery"
            data-reposition-recovery={tile.recoveryAdded} title={movementRecoveryHint}>
            +{tile.recoveryAdded} movement recovery<span className="archive-reposition-recovery-hint">. {movementRecoveryHint}</span>
          </span>}
          {option && <>
            <span>Before release</span>
            {tile.aim && <span>Aim {chartedTileLabel(tile.aim)}</span>}
            {option.hitChance != null && <span>{option.hitChance}% hit</span>}
            <span>{interruptChance(option)}</span>
          </>}
          {hazard && <span className="archive-reposition-hazard" data-reposition-landing-hazard="">
            {hazard.label} · {hazard.damage} HP on landing · Stops movement and cancels the queued technique
          </span>}
        </p>
        {ready && <MovementTurnOrderReadout projection={tile.turnOrder}/>}
        {tile.from && tile.path?.length > 0 && <RepositionTrail tile={tile}/>}
      </div>
      {(canStage || onClear) && <div className="archive-reposition-actions">
        {canStage && <>
          <button type="button" className="archive-interrupt-stage" data-interrupt-stage-move=""
            aria-describedby={stageHint} onClick={() => onStage(tile)}>
            Stage this move
          </button>
          <span id={stageHint} hidden>Opens a normal move preview without confirming movement or choosing a technique.</span>
        </>}
        {onClear && <button type="button" className="archive-interrupt-clear" onClick={onClear}>Back to current tile</button>}
      </div>}
    </div>}
  </div>;
}

export function ArchiveReachReadout({
  preview, onReturn, returnLabel, selectedInterruptId, onSelectInterrupt,
  reposition, repositionTile, onClearReposition, onStageReposition, stageRepositionNotice, focusInterruptOnOpen = false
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
    const control = focusInterruptOnOpen && interruptSummary.current || back.current;
    control?.focus({preventScroll:true});
    if (focusInterruptOnOpen) control?.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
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
      {selected && <InterruptRouteLegend option={repositionTile?.option || selected} tile={repositionTile} onClear={() => {
        onSelectInterrupt(null);
        interruptSummary.current?.focus({preventScroll:true});
      }}/>}
    </div>
    <button className="archive-reach-return" type="button" ref={back} onClick={onReturn}>
      <span aria-hidden="true">‹</span> {returnLabel}
    </button>
    {onStageReposition && <p className="archive-interrupt-stage-notice"
      data-interrupt-stage-notice={stageRepositionNotice ? '' : undefined} role="status">{stageRepositionNotice}</p>}
    {selected && reposition && <InterruptReposition reposition={reposition} tile={repositionTile} onStage={onStageReposition}
      onClear={onClearReposition && (() => {
        onClearReposition();
        interruptSummary.current?.focus({preventScroll:true});
      })}/>}
    {interrupt && <InterruptForecast forecast={interrupt} selected={selected} onSelect={onSelectInterrupt}
      summaryRef={interruptSummary} comparisonTile={repositionTile && chartedTileLabel(repositionTile.to)}/>}
  </section>;
}
