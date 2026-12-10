import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { fieldRecordArt } from './fieldInspectionArt.js';
import { SealArchive } from './SealArchive.jsx';

export function FieldInfoButton({ subject, onOpen }) {
  if (!subject) return null;
  const label = 'Information about ' + subject.title;
  return <button type="button" className="field-info-button" data-subject-info={subject.kind} data-info-id={subject.id}
    aria-label={label} title={label} aria-haspopup="dialog"
    onClick={event => { event.stopPropagation(); onOpen(subject.id, event.currentTarget); }}>
    <span aria-hidden="true">ⓘ</span>
  </button>;
}

function Medallion({ subject }) {
  const [failed, setFailed] = useState([]);
  const { art, artFit, contact } = subject.seal;
  const src = !failed.includes(art) ? art : subject.kind === 'unit' && !contact && !failed.includes(fieldRecordArt) ? fieldRecordArt : null;
  return <div className="sensory-medallion" aria-hidden="true">
    <div className="sensory-portrait-mask">
      {src ? <img className="sensory-portrait" src={src} data-fit={src === art ? artFit : 'contain'} alt=""
        onError={() => setFailed(previous => [...previous, src])}/>
        : <span className="sensory-neutral-stamp"/>}
    </div>
  </div>;
}

function InspectionGroup({ group }) {
  return <section className="sensory-group" data-seal-group={group.title} data-locked={group.locked}>
    <span className="sensory-stamp" aria-hidden="true"/>
    <div className="sensory-group-content">
      <h4>{group.title}</h4>
      {group.guidance && <p className="sensory-guidance">{group.guidance}</p>}
      {group.rows.length > 0 && <dl>{group.rows.map(({ label, value }) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    </div>
  </section>;
}

export function FieldInfoDialog({ subject, onRead, onDismiss, onPreviewRange, resume, initialFullProfile = false }) {
  const [allyView, setAllyView] = useState(initialFullProfile ? 'archive' : 'summary');
  const identified = subject.kind === 'unit' && !subject.seal.contact;
  const isAlly = identified && subject.side === 'ally' && !!subject.seal.allyProfile;
  if (identified && subject.side === 'enemy') {
    return <SealArchive subject={subject} onRead={onRead} onDismiss={onDismiss}
      onPreviewRange={onPreviewRange} resume={resume}/>;
  }
  if (isAlly && allyView === 'archive') {
    return <SealArchive subject={subject} onBack={() => setAllyView('returned')} onDismiss={onDismiss}
      onPreviewRange={onPreviewRange} resume={resume}/>;
  }
  return <CompactInspection subject={subject} onDismiss={onDismiss}
    onOpenProfile={isAlly ? () => setAllyView('archive') : undefined} focusProfile={isAlly && allyView === 'returned'}/>;
}

function CompactInspection({ subject, onOpenProfile, focusProfile, onDismiss }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const profileButton = useRef(null);
  const ledger = useRef(null);
  const ledgerContent = useRef(null);
  const backdropDown = useRef(false);
  const [scrolls, setScrolls] = useState(false);
  const heading = useId();
  const seal = subject.seal;
  const terrain = subject.kind === 'terrain';
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    const first = focusProfile ? profileButton.current : closeButton.current;
    first?.focus({ preventScroll: true });
    return () => { if (node.open) node.close(); };
  }, []);
  useLayoutEffect(() => {
    const node = ledger.current;
    const measure = () => setScrolls(node.scrollHeight > node.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(ledgerContent.current);
    measure();
    return () => observer.disconnect();
  }, [subject]);
  const outside = event => {
    if (event.target !== dialog.current) return false;
    // The portrait seal intentionally overlaps the paper above and below.
    const surfaces = [dialog.current, dialog.current.querySelector('.sensory-medallion')];
    return surfaces.every(surface => {
      const rect = surface.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    });
  };
  return <dialog ref={dialog} className="field-info-dialog" data-field-info-dialog="" data-sensory-seal="" data-subject-kind={subject.kind}
    aria-labelledby={heading}
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onDismiss(); }}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.key === 'Tab') {
        event.preventDefault();
        const stops = [closeButton.current, profileButton.current, scrolls && ledger.current].filter(Boolean);
        const current = stops.indexOf(document.activeElement);
        const index = (current + (event.shiftKey ? -1 : 1) + stops.length) % stops.length;
        stops[index].focus({ preventScroll: true });
      }
    }}
    onPointerDown={event => { event.stopPropagation(); backdropDown.current = outside(event); }}
    onPointerCancel={() => { backdropDown.current = false; }}
    onClick={event => {
      event.stopPropagation();
      if (backdropDown.current && outside(event)) onDismiss();
      backdropDown.current = false;
    }}>
    <div className="sensory-scroll-art" aria-hidden="true"/>
    <div className="sensory-layout">
      <Medallion subject={subject}/>
      <header className="sensory-identity">
        <h3 className="sensory-seal-title" id={heading}>{subject.title}</h3>
        <p className="sensory-subtitle">{subject.subtitle}</p>
        {seal.vital && <div className="sensory-vital" role="meter" aria-label={seal.vital.label}
          aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(seal.vital.percentage)} aria-valuetext={seal.vital.value}
          style={{ '--seal-health': seal.vital.percentage + '%' }}>
          <b>{seal.vital.label} {seal.vital.value}</b>
        </div>}
        {onOpenProfile && <button type="button" ref={profileButton} className="sensory-profile-action"
          data-open-full-profile="" onClick={onOpenProfile}>View full profile</button>}
      </header>
      <div className="sensory-ledger-wrap">
        <div className="sensory-ledger" role="region" aria-label="Inspection details" ref={ledger}
          tabIndex={scrolls ? 0 : -1}>
          <div className="sensory-ledger-content" ref={ledgerContent}>
            {seal.groups.map(group => <InspectionGroup key={group.title} group={group}/>)}
            {terrain && subject.notes.length > 0 ? <div className="sensory-terrain-notes">
              <p className="sensory-terrain-notes-label">Field notes</p>
              {subject.notes.map(note => <p key={note} className="sensory-note">{note}</p>)}
            </div> : subject.notes.map(note => <p key={note} className="sensory-note">{note}</p>)}
          </div>
        </div>
      </div>
    </div>
    <button className="sensory-dismiss" type="button" ref={closeButton} onClick={onDismiss} aria-label="Close" title="Close">
      <span aria-hidden="true">×</span>
    </button>
  </dialog>;
}
