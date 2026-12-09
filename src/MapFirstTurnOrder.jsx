import React, { useLayoutEffect, useRef, useState } from 'react';
import { getEnemyAsset } from './enemyAssets.js';
import { getGeninAsset } from './geninAssets.js';
import { getJoninPortrait } from './joninAssets.js';
import { mapFirstTimeline } from './mapFirstTimeline.js';

function Portrait({ actor }) {
  const [failed, setFailed] = useState(null);
  if (!actor) return null;
  const enemyVisual = actor.role === 'Trickster' && actor.name === 'Hired Shinobi' ? { ...actor, name: 'Roadside Trickster' } : actor;
  const portrait = actor.kind === 'jonin' ? getJoninPortrait()
    : actor.kind === 'genin' ? getGeninAsset(actor.sourceStudent, 'portrait', 'neutral')
      : actor.kind === 'enemy' ? getEnemyAsset(enemyVisual) : null;
  return <span className="hud-order-portrait" aria-hidden="true">
    {portrait && failed !== portrait
      ? <img src={portrait} alt="" loading="eager" onError={() => setFailed(portrait)}/>
      : actor.name.slice(0, 1)}
  </span>;
}

function CastRangeButton({ event, onPreview, disabled }) {
  return <button type="button" className="hud-order-range" data-order-cast-range=""
    aria-label={'Preview range of ' + event.title}
    disabled={disabled}
    onClick={click => onPreview(event.entry, click.currentTarget)}>Range</button>;
}

function ShallowsDelay({ amount }) {
  return amount > 0 ? <span className="hud-order-shallows-delay" data-shallows-delay={amount}>+{amount} delay</span> : null;
}

function OrderCard({ event, onPreview, previewActive, shallowsDelay }) {
  const isCast = event.kind === 'pending' || event.kind === 'projected';
  return <li className="hud-order-card" data-event-kind={event.kind}
    aria-current={event.kind === 'now' ? 'step' : undefined}>
    {isCast ? <span className="hud-order-seal" aria-hidden="true">◈</span> : <Portrait actor={event.actor}/>}
    <div>
      <small className="hud-order-badge">
        {isCast && event.position ? <span>{event.position} · </span> : null}{event.badge}
      </small>
      <strong>{event.title}</strong>
      {event.detail && <span className="hud-order-detail">{event.detail}</span>}
      <ShallowsDelay amount={shallowsDelay}/>
      {event.entry?.comboRole && <span className="hud-order-detail">{event.entry.comboCue || event.entry.comboRole}</span>}
      {onPreview && <CastRangeButton event={event} onPreview={onPreview} disabled={previewActive}/>}
    </div>
  </li>;
}

const eventKey = (event, index) => (event.actor?.id || 'stage') + ':' + event.kind + ':' + index;

export default function MapFirstTurnOrder({ entries, actor, resolving, ended, beat, canPreviewCast, onPreviewCast, castPreviewActive }) {
  const dialog = useRef(null);
  const fullStack = useRef(null);
  const rail = useRef(null);
  const compactFullOrder = useRef(null);
  const desktopFullOrder = useRef(null);
  const { now, upcoming } = mapFirstTimeline(entries, { actor, resolving, ended, beat });
  const visible = upcoming.slice(0, 5).reverse();
  const full = [...upcoming].reverse();
  const next = upcoming[0];
  // Mark only the next pending action of a delayed actor, not later forecasts for the same unit.
  const delayedActors = new Set();
  const delayByEvent = new Map();
  for (const event of now.kind === 'now' ? [now, ...upcoming] : upcoming) {
    if (event.actor?.side !== 'ally') continue;
    const amount = event.actor?.shallowsActionDelay?.amount;
    if (event.kind === 'pending' || event.kind === 'projected' || !(amount > 0) || delayedActors.has(event.actor.id)) continue;
    delayedActors.add(event.actor.id);
    delayByEvent.set(event, amount);
  }
  const forecastKey = visible.map(event => [event.kind, event.actor?.id, event.title].join(':')).join('|');
  useLayoutEffect(() => {
    if (rail.current) rail.current.scrollTop = rail.current.scrollHeight;
  }, [now.actor?.id, now.kind, forecastKey]);
  const open = () => {
    dialog.current?.showModal();
    if (fullStack.current) fullStack.current.scrollTop = fullStack.current.scrollHeight;
  };
  const canOpen = !ended && !!upcoming.length;
  const previewable = event => onPreviewCast && !resolving && event?.kind === 'pending' && canPreviewCast?.(event.entry);
  const preview = (entry, button) => {
    const wasInDialog = dialog.current?.contains(button);
    const scrollTop = fullStack.current?.scrollTop;
    const restoreFocus = () => {
      if (button.isConnected && !button.disabled) {
        if (wasInDialog && dialog.current?.isConnected) {
          if (!dialog.current.open) dialog.current.showModal();
          if (fullStack.current) fullStack.current.scrollTop = scrollTop;
        }
        if (button.getClientRects().length) {
          button.focus({ preventScroll: true });
          return;
        }
      }
      const fallback = [compactFullOrder.current, desktopFullOrder.current]
        .find(control => !control?.disabled && control?.getClientRects().length);
      fallback?.focus({ preventScroll: true });
    };
    if (onPreviewCast?.(entry, button, restoreFocus) && wasInDialog) dialog.current?.close();
  };
  return <>
    <section className="m31-turn-order hud-turn-order" aria-label="Turn order">
      <div className="hud-order-header">
        <h2>Turn Order</h2>
        <button type="button" ref={desktopFullOrder} onClick={open} disabled={!canOpen || castPreviewActive} aria-haspopup="dialog">Full Order</button>
      </div>
      <p className="hud-order-direction">↑ Read from bottom to top</p>
      <ol className="hud-order-stack" ref={rail} aria-label="Upcoming events above current turn">
        {visible.map((event, i) => <OrderCard key={eventKey(event, i)} event={event}
          onPreview={previewable(event) ? preview : undefined} previewActive={castPreviewActive} shallowsDelay={delayByEvent.get(event)}/>)}
        <OrderCard key="current" event={now} shallowsDelay={delayByEvent.get(now)}/>
      </ol>
      <div className="hud-order-mobile">
        <div>
          {next && <p data-event-kind={next.kind}><b>Next</b>
            <span>{next.kind === 'pending' ? 'Cast · ' : next.kind === 'projected' ? 'Projected · ' : ''}{next.title}</span>
            <ShallowsDelay amount={delayByEvent.get(next)}/>
            {previewable(next) && <CastRangeButton event={next} onPreview={preview} disabled={castPreviewActive}/>}
          </p>}
          <p data-event-kind={now.kind}><b>{now.badge}</b>{now.title}<ShallowsDelay amount={delayByEvent.get(now)}/></p>
        </div>
        <button type="button" ref={compactFullOrder} onClick={open} disabled={!canOpen || castPreviewActive} aria-haspopup="dialog">Full Order</button>
      </div>
    </section>
    <dialog className="hud-order-dialog" ref={dialog} aria-labelledby="hud-order-dialog-heading">
      <header><div><h2 id="hud-order-dialog-heading">Full turn order</h2><p>↑ Read from bottom to top</p></div>
        <form method="dialog"><button type="submit">Close</button></form></header>
      <ol className="hud-order-dialog-list" ref={fullStack} aria-label="Full order, earliest at the bottom">
        {full.map((event, i) => <OrderCard key={eventKey(event, i)} event={event}
          onPreview={previewable(event) ? preview : undefined} previewActive={castPreviewActive} shallowsDelay={delayByEvent.get(event)}/>)}
        <OrderCard key="current" event={now} shallowsDelay={delayByEvent.get(now)}/>
      </ol>
    </dialog>
  </>;
}
