import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { fieldRecordArt } from './fieldInspectionArt.js';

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

function IntelGroup({ group, newFindings }) {
  const cast = group.title === 'Cast details';
  const sources = [...new Set(group.rows.map(row => newFindings[row.label]).filter(Boolean))];
  const fresh = sources.length > 0;
  const attribution = fresh ? 'Revealed by ' + sources.join(' and ') : group.source ? 'Source · ' + group.source : null;
  return <section className="sensory-group" data-seal-group={group.title} data-locked={group.locked} data-fresh-seal={fresh || undefined}>
    <span className={'sensory-stamp' + (cast ? ' sensory-cast-stamp' : '') + (fresh ? ' sensory-fractured' : '')} aria-hidden="true"/>
    <div className="sensory-group-content">
      <h4>{group.title}
        {group.locked ? <span className="sensory-lock" role="img" aria-label="Locked"/>
          : (cast || group.title === 'Combat profile') && <span className="sensory-lock sensory-unlocked" role="img" aria-label="Revealed"/>}
      </h4>
      {group.guidance && <p className="sensory-guidance">{group.guidance}</p>}
      {attribution && <p className="sensory-finding-source" data-fresh={fresh || undefined}>{attribution}</p>}
      {group.rows.length > 0 && <dl>{group.rows.map(({ label, value }) =>
        <div key={label} data-new-finding={newFindings[label] ? label : undefined}>
          <dt>{label}{newFindings[label] && <> <span className="sensory-new-badge">New</span></>}</dt>
          <dd>{value}</dd>
        </div>)}</dl>}
    </div>
  </section>;
}

export function FieldInfoDialog({ subject, onRead, onDismiss }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const ledger = useRef(null);
  const ledgerContent = useRef(null);
  const backdropDown = useRef(false);
  const [scrolls, setScrolls] = useState(false);
  const [newFindings, setNewFindings] = useState({});
  const readOnOpen = useRef(false);
  const heading = useId();
  const seal = subject.seal;
  const revealSummary = useId();
  const newCount = seal.groups.reduce((count, group) => count + group.rows.filter(row => newFindings[row.label]).length, 0);
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    closeButton.current.focus({ preventScroll: true });
    if (!readOnOpen.current) {
      readOnOpen.current = true;
      const findings = onRead?.();
      if (findings && Object.keys(findings).length) setNewFindings(findings);
    }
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
  useLayoutEffect(() => {
    const node = ledger.current;
    const group = node.querySelector('[data-fresh-seal]');
    const row = group?.querySelector('[data-new-finding]');
    if (!row) return;
    const view = node.getBoundingClientRect();
    const finding = row.getBoundingClientRect();
    if (finding.top >= view.top && finding.bottom <= view.bottom) return;
    const headingTop = group.getBoundingClientRect().top;
    const firstInGroup = row === group.querySelector('dl > div');
    const showHeading = finding.bottom - headingTop <= view.height ||
      (firstInGroup && finding.top - headingTop < view.height / 2);
    node.scrollTop += (showHeading ? headingTop : finding.top) - view.top;
  }, [newFindings]);
  const outside = event => {
    if (event.target !== dialog.current) return false;
    // The portrait seal intentionally overlaps the paper above and below.
    const surfaces = [dialog.current, dialog.current.querySelector('.sensory-medallion')];
    return surfaces.every(surface => {
      const rect = surface.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    });
  };
  return <dialog ref={dialog} className="field-info-dialog" data-field-info-dialog="" data-sensory-seal=""
    aria-labelledby={heading} aria-describedby={newCount ? revealSummary : undefined}
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onDismiss(); }}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.key === 'Tab') {
        event.preventDefault();
        const next = scrolls && document.activeElement === closeButton.current ? ledger.current : closeButton.current;
        next.focus({ preventScroll: true });
      }
    }}
    onPointerDown={event => { event.stopPropagation(); backdropDown.current = outside(event); }}
    onPointerCancel={() => { backdropDown.current = false; }}
    onClick={event => {
      event.stopPropagation();
      if (backdropDown.current && outside(event)) onDismiss();
      backdropDown.current = false;
    }}>
    <span className="folio-accessible" id={revealSummary} role="status">
      {newCount > 0 && newCount + ' new ' + (newCount === 1 ? 'finding.' : 'findings.')}
    </span>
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
      </header>
      <div className="sensory-ledger-wrap">
        <div className="sensory-ledger" role="region" aria-label="Inspection details" ref={ledger}
          tabIndex={scrolls ? 0 : -1}>
          <div className="sensory-ledger-content" ref={ledgerContent}>
            {seal.groups.map(group => <IntelGroup key={group.title} group={group} newFindings={newFindings}/>)}
            {subject.notes.map(note => <p key={note} className="sensory-note">{note}</p>)}
          </div>
        </div>
      </div>
    </div>
    <button className="sensory-dismiss" type="button" ref={closeButton} onClick={onDismiss} aria-label="Close" title="Close">
      <span aria-hidden="true">×</span>
    </button>
  </dialog>;
}
