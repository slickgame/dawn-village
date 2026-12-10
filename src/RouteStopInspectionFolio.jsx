import React, { useLayoutEffect, useRef, useState } from 'react';
import { WaypointIcon } from './RouteMap.jsx';
import { ROUTE_EVENTS } from './missionRoute.js';
import { getRouteStopGameplay } from './routeStopGameplay.js';
import './RouteStopInspectionFolio.css';

const ART = '/images/field-dispatch/stop-folio/';
const ILLUSTRATIONS = { control: 'water-step.webp', rest: 'resting-hearth.webp', teach: 'mentor-student.webp' };
const FLAVOR = {
  rest: 'A sheltered clearing gives the squad a moment to rest out of the wind.',
  teach: 'For a moment, the trail becomes a classroom with room for a lesson between squadmates.',
  herbFinale: 'The final patch is where the squad can put its Silverleaf findings to use.',
};

function ArtInset({ event, scene, Glyph }) {
  const [failed, setFailed] = useState(false);
  const illustration = !failed && ILLUSTRATIONS[event];
  return <figure className={`stop-folio-art${illustration ? ' illustrated' : ''}`}>
    <img src={illustration ? ART + illustration : scene} alt=""
      draggable={false} onError={illustration ? () => setFailed(true) : undefined} />
    <figcaption><Glyph name="compass" /> {illustration ? 'Illustrated stop preview' : 'Field view'}</figcaption>
  </figure>;
}

/** An inspection is presentation only. Its primary button delegates the sole entry action. */
export default function RouteStopInspectionFolio({ id, run, node, place, scene, missionTitle, missionObjective,
  onward, Glyph, cardLabel, error, returnFocusRef, onDismiss, onEnter }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const enterButton = useRef(null);
  const pointerDownOnBackdrop = useRef(false);
  const isOpen = Boolean(node);
  const event = node && ROUTE_EVENTS[node.event];
  const gameplay = node ? getRouteStopGameplay(run, node) : [];
  const titleId = `${id}-title`;
  const flavorId = `${id}-flavor`;

  useLayoutEffect(() => {
    const element = dialog.current;
    if (isOpen && !element.open) {
      element.showModal();
      closeButton.current?.focus({ preventScroll: true });
    } else if (!isOpen && element.open) {
      element.close();
      returnFocusRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen, returnFocusRef]);

  return <dialog id={id} ref={dialog} className="stop-folio-dialog" aria-labelledby={titleId}
    aria-describedby={flavorId}
    onCancel={e => { e.preventDefault(); onDismiss(); }}
    onKeyDown={e => {
      if (e.key !== 'Tab') return;
      const last = e.shiftKey ? closeButton.current : enterButton.current;
      if (document.activeElement !== last) return;
      e.preventDefault();
      (e.shiftKey ? enterButton : closeButton).current?.focus();
    }}
    onPointerDown={e => { pointerDownOnBackdrop.current = e.target === e.currentTarget; }}
    onPointerCancel={() => { pointerDownOnBackdrop.current = false; }}
    onClick={e => {
      if (e.target === e.currentTarget && pointerDownOnBackdrop.current) onDismiss();
      pointerDownOnBackdrop.current = false;
    }}>
    {event && <div className="stop-folio-book">
      <div className="stop-folio-substrate" aria-hidden="true" />
      <div className="stop-folio-view">
        <div className="stop-folio-location">
          <p className="kicker">Field dispatch · Stage {node.stage}</p>
          <h2>{place}</h2>
        </div>
        <ArtInset key={node.event} event={node.event} scene={scene} Glyph={Glyph} />
        <div className="stop-folio-brief">
          <span className="kicker"><Glyph name="flag" /> Current objective</span>
          <b>{missionTitle}</b>
          <p>{missionObjective}</p>
        </div>
      </div>
      <div className="stop-folio-page">
        <header className="stop-folio-top">
          <span className="kicker">Stop inspection</span>
          <button type="button" className="stop-folio-close" ref={closeButton} onClick={onDismiss} aria-label="Close inspection">
            <Glyph name="close" />
          </button>
        </header>
        <div className="stop-folio-heading">
          <span className="node-art"><WaypointIcon event={node.event} /></span>
          <div><span className="kicker">{cardLabel(node.event)}</span><h2 id={titleId}
            data-long-title={event.title.length > 21 ? '' : undefined}>{event.title}</h2></div>
        </div>
        <div className="stop-folio-status">
          <span>Stage {node.stage}</span><span><i aria-hidden="true" />Reachable</span>
        </div>
        <div className="stop-folio-read" role="region" aria-label="Stop details" tabIndex={0}>
          <p id={flavorId} className="stop-folio-flavor">{FLAVOR[node.event] || event.description}</p>
          {gameplay.length > 0 && <section className="stop-folio-gameplay" aria-labelledby={`${id}-gameplay`}>
            <h3 id={`${id}-gameplay`}>Gameplay details</h3>
            <dl>{gameplay.map(({ label, value }, index) => <div key={`${index}:${label}`}>
              <dt>{label}</dt><dd>{value}</dd>
            </div>)}</dl>
          </section>}
          {onward.length > 0 && <section className="stop-folio-next" aria-labelledby={`${id}-onward`}>
            <h3 id={`${id}-onward`}>Possible next stops <small>Stage {onward[0].stage}</small></h3>
            <ul>{onward.map(next => <li key={next.event}>
              <WaypointIcon event={next.event} />{cardLabel(next.event)}
            </li>)}</ul>
          </section>}
        </div>
        <footer className="stop-folio-actions">
          {error && <p className="stop-folio-error" role="alert">{error}</p>}
          <p className="stop-folio-not-entered">Inspecting only · Stop not entered</p>
          <div>
            <button type="button" className="stop-folio-back" onClick={onDismiss}>Back to choices</button>
            <button type="button" className="stop-folio-enter" ref={enterButton} onClick={() => onEnter(node.id)}>View activity <Glyph name="chevron" /></button>
          </div>
        </footer>
      </div>
    </div>}
  </dialog>;
}
