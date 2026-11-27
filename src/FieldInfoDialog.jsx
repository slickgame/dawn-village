import React, { useId, useLayoutEffect, useRef } from 'react';

export function FieldInfoButton({ subject, onOpen }) {
  if (!subject) return null;
  const label = 'Information about ' + subject.title;
  return <button type="button" className="field-info-button" data-subject-info={subject.kind}
    aria-label={label} title={label} aria-haspopup="dialog"
    onClick={event => { event.stopPropagation(); onOpen(subject.id, event.currentTarget); }}>
    <span aria-hidden="true">ⓘ</span>
  </button>;
}

export function FieldInfoDialog({ subject, onDismiss }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const backdropDown = useRef(false);
  const heading = useId();
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    closeButton.current.focus({ preventScroll: true });
    return () => { if (node.open) node.close(); };
  }, []);
  const outside = event => {
    if (event.target !== dialog.current) return false;
    const rect = dialog.current.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  return <dialog ref={dialog} className="map-first-survey field-info-dialog" data-field-info-dialog=""
    aria-labelledby={heading}
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onDismiss(); }}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.key === 'Tab') {
        event.preventDefault();
        closeButton.current.focus({ preventScroll: true });
      }
    }}
    onPointerDown={event => { event.stopPropagation(); backdropDown.current = outside(event); }}
    onPointerCancel={() => { backdropDown.current = false; }}
    onClick={event => {
      event.stopPropagation();
      if (backdropDown.current && outside(event)) onDismiss();
      backdropDown.current = false;
    }}>
    <header>
      <h3 id={heading}>{subject.title}</h3>
      <button type="button" ref={closeButton} onClick={onDismiss}>Close</button>
    </header>
    <div className="charted-brief field-info-body">
      {subject.subtitle && <p className="field-info-subtitle">{subject.subtitle}</p>}
      {subject.rows?.length > 0 && <dl>{subject.rows.map(({ label, value }, index) =>
        <div key={label + index}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {subject.notes?.map((note, index) => <p key={index}>{note}</p>)}
    </div>
  </dialog>;
}
