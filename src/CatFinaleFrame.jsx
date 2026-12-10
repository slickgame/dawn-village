import React, { useEffect, useRef } from 'react';
import './cat-finale.css';

const ART_ROOT = '/images/missions/lantern-trail/';
export const finaleArt = (filename) => ART_ROOT + filename + '.webp';

export function CaseButton({ children, kind = 'primary', ...props }) {
  return <button type="button" className={`button ${kind}`} {...props}>
    {children}<span aria-hidden="true">→</span>
  </button>;
}

export function CasePanel({ title, kind, children }) {
  return <section className={`panel ${kind}-panel`}>
    <h2 className="panel-title">{title}</h2>
    {children}
  </section>;
}

export function CaseObservation({ icon, type, title, children }) {
  return <div className="observation">
    <span className="obs-art">{icon && <img src={finaleArt(icon)} alt="" />}</span>
    <div>
      {type && <span className="note-type">{type}</span>}
      <strong className="note-key">{title}</strong>
      {children && <p className="note-copy">{children}</p>}
    </div>
  </div>;
}

export function CaseChoices({ choices, label, selected, onSelect }) {
  return <div className="choices" role="group" aria-label={label}>
    {choices.map(({ id, title, detail, art }) => {
      const active = selected === id;
      return <button type="button" className="choice" key={id} aria-pressed={active}
        data-choice={id} onClick={() => onSelect(id)}>
        <span className="choice-art">{art && <img src={finaleArt(art)} alt="" />}</span>
        <span className="choice-copy">
          <span className="choice-name">{title}</span>
          <span className="choice-detail">{detail}</span>
        </span>
        <span className="choice-mark" aria-hidden="true">{active ? '◆' : '◇'}</span>
      </button>;
    })}
  </div>;
}

export default function CatFinaleFrame({
  mission, destination, view, artwork, illustration, illustrationAlt = '', title, ribbon,
  description, badge, site, place, onPause, options, evidence, status, actions, error, children,
}) {
  const heading = useRef(null);
  const layout = useRef(null);

  useEffect(() => {
    layout.current.scrollTop = 0;
    const missionScroll = layout.current.closest('.dv14-content');
    if (missionScroll) missionScroll.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }, [view]);

  return <section className="case-shell cat-finale" data-view={view} data-place={place} aria-label={mission}>
    <header className="case-header">
      <div className="masthead"><span className="masthead-mark" aria-hidden="true">❖</span>{mission}</div>
      <div className="mission-location">{destination}<span aria-hidden="true">◆</span><span className="stage-label">Stage 12 of 12</span></div>
      {onPause && <button type="button" className="overview-btn" onClick={onPause} aria-label="Pause" title="Pause">❖</button>}
    </header>
    <div className="case-layout" ref={layout}>
      <section className="scene" style={{ '--scene-image': `url("${finaleArt(artwork)}")` }}>
        {illustration && <img className="cat-art" src={finaleArt(illustration)} alt={illustrationAlt} />}
        <div className="scene-copy">
          <div className="scene-tags">
            <span className="ribbon"><span aria-hidden="true">◇</span> {ribbon}</span>
            {badge && <span className="badge alert">{badge}</span>}
          </div>
          <h1 className="scene-title" ref={heading} tabIndex={-1}>{title}</h1>
          <p className="scene-intro">{description}</p>
        </div>
        {site && <div className="scene-caption">{site}</div>}
      </section>
      <div className="body-grid">{options}{evidence}</div>
    </div>
    <footer className="case-footer">
      <div className="footer-copy">
        {error ? <p className="case-feedback" role="alert">{error}</p> : <p role="status">{status}</p>}
      </div>
      <div className="footer-actions">{actions}</div>
    </footer>
    {children}
  </section>;
}
