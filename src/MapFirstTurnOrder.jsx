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

function OrderCard({ event }) {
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
      {event.entry?.comboRole && <span className="hud-order-detail">{event.entry.comboCue || event.entry.comboRole}</span>}
    </div>
  </li>;
}

const eventKey = (event, index) => (event.actor?.id || 'stage') + ':' + event.kind + ':' + index;

export default function MapFirstTurnOrder({ entries, actor, resolving, ended, beat }) {
  const dialog = useRef(null);
  const fullStack = useRef(null);
  const rail = useRef(null);
  const { now, upcoming } = mapFirstTimeline(entries, { actor, resolving, ended, beat });
  const visible = upcoming.slice(0, 5).reverse();
  const full = [...upcoming].reverse();
  const forecastKey = visible.map(event => [event.kind, event.actor?.id, event.title].join(':')).join('|');
  useLayoutEffect(() => {
    if (rail.current) rail.current.scrollTop = rail.current.scrollHeight;
  }, [now.actor?.id, now.kind, forecastKey]);
  const open = () => {
    dialog.current?.showModal();
    if (fullStack.current) fullStack.current.scrollTop = fullStack.current.scrollHeight;
  };
  const canOpen = !ended && !!upcoming.length;
  return <>
    <section className="m31-turn-order hud-turn-order" aria-label="Turn order">
      <div className="hud-order-header">
        <h2>Turn Order</h2>
        <button type="button" onClick={open} disabled={!canOpen} aria-haspopup="dialog">Full Order</button>
      </div>
      <p className="hud-order-direction">↑ Read from bottom to top</p>
      <ol className="hud-order-stack" ref={rail} aria-label="Upcoming events above current turn">
        {visible.map((event, i) => <OrderCard key={eventKey(event, i)} event={event}/>)}
        <OrderCard key="current" event={now}/>
      </ol>
      <div className="hud-order-mobile">
        <div>
          {upcoming[0] && <p data-event-kind={upcoming[0].kind}><b>Next</b>
            {upcoming[0].kind === 'pending' ? 'Cast · ' : upcoming[0].kind === 'projected' ? 'Projected · ' : ''}{upcoming[0].title}
          </p>}
          <p data-event-kind={now.kind}><b>{now.badge}</b>{now.title}</p>
        </div>
        <button type="button" onClick={open} disabled={!canOpen} aria-haspopup="dialog">Full Order</button>
      </div>
    </section>
    <dialog className="hud-order-dialog" ref={dialog} aria-labelledby="hud-order-dialog-heading">
      <header><div><h2 id="hud-order-dialog-heading">Full turn order</h2><p>↑ Read from bottom to top</p></div>
        <form method="dialog"><button type="submit">Close</button></form></header>
      <ol className="hud-order-dialog-list" ref={fullStack} aria-label="Full order, earliest at the bottom">
        {full.map((event, i) => <OrderCard key={eventKey(event, i)} event={event}/>)}
        <OrderCard key="current" event={now}/>
      </ol>
    </dialog>
  </>;
}
