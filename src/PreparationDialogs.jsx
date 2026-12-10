import React, {useId, useLayoutEffect, useRef} from 'react';
import PreparationPortrait from './PreparationPortrait.jsx';
import PreparationProfile from './PreparationProfile.jsx';
import './PreparationDialogs.css';

function PreparationDialog({open, onDismiss, children, ...props}) {
  const ref = useRef(null);
  const opener = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      opener.current = document.activeElement;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      if (opener.current instanceof HTMLElement && opener.current.isConnected) {
        opener.current.focus({preventScroll: true});
      }
      opener.current = null;
    }
  }, [open]);

  return (
    <dialog {...props} ref={ref} onCancel={event => {
      event.preventDefault();
      onDismiss();
    }}>
      {children}
    </dialog>
  );
}

function rosterAvailability(character, slots, slotIndex) {
  const assigned = slots.indexOf(character.id);
  if (assigned === slotIndex) return {kind: 'current', label: 'In this slot'};
  if (assigned >= 0) return {kind: 'assigned', label: `Assigned to slot ${assigned + 1}`};
  if (!character.eligible) return {kind: 'unavailable', label: character.reason || character.status || 'Unavailable'};
  return {kind: 'available', label: 'Available'};
}

function RosterRow({run, character, slots, slotIndex, replacing, onAssign, onShowDetails}) {
  const {id, name, rank, hp, chakra} = character;
  const availability = rosterAvailability(character, slots, slotIndex);
  return (
    <li className="picker-row" data-availability={availability.kind}>
      <div className="picker-avatar"><PreparationPortrait run={run} actorId={id} name={name}/></div>
      <div className="picker-identity">
        <span className="picker-name">{name}</span>
        <span className="picker-rank">{rank}</span>
        <span className="picker-status">{availability.label}</span>
      </div>
      <dl className="picker-vitals">
        <div className="picker-vital"><dt>HP</dt><dd>{hp ?? '—'}</dd></div>
        <div className="picker-vital"><dt>Chakra</dt><dd>{chakra ?? '—'}</dd></div>
      </dl>
      <div className="picker-row-actions">
        <button type="button" className="shinobi-info picker-info" aria-haspopup="dialog"
          aria-label={`Character information for ${name}`} onClick={() => onShowDetails(id)}>i</button>
        <button type="button" className="picker-select" disabled={availability.kind !== 'available'}
          aria-label={`${replacing ? 'Replace with' : 'Add'} ${name}`} onClick={() => onAssign(id)}>
          {replacing ? 'Replace' : 'Add'}
        </button>
      </div>
    </li>
  );
}

export default function PreparationDialogs({run, roster, slots, pickerIndex, detailsId, fieldLeaderId, fieldLeaderLabel = 'Field leader',
  onClosePicker, onCloseDetails, onShowDetails, onAssign}) {
  const titleId = useId();
  const descriptionId = useId();
  const currentId = slots[pickerIndex];
  const current = roster.find(character => character.id === currentId);
  const details = roster.find(character => character.id === detailsId);
  const replacing = Boolean(current);
  const pickerOpen = Number.isInteger(pickerIndex) && pickerIndex >= 0 && pickerIndex < slots.length;

  function selectForSlot(id) {
    onAssign(pickerIndex, id);
    onClosePicker();
  }

  return <>
    <PreparationDialog className="roster-picker" open={pickerOpen} onDismiss={onClosePicker}
      aria-labelledby={titleId} aria-describedby={descriptionId}>
      <header className="picker-header">
        <div className="picker-heading">
          <p className="picker-slot">Squad slot {pickerOpen && pickerIndex + 1}</p>
          <h2 id={titleId}>{replacing ? 'Replace shinobi' : 'Choose a shinobi'}</h2>
          <p className="picker-description" id={descriptionId}>
            {replacing ? `Currently assigned to this slot: ${current.name}` : 'Select an available member from your roster.'}
          </p>
        </div>
        <button type="button" className="picker-close" aria-label="Close roster picker" onClick={onClosePicker}>×</button>
      </header>
      <ul className="picker-list">
        {pickerOpen && roster.map(character => <RosterRow key={character.id} run={run} character={character}
          slots={slots} slotIndex={pickerIndex} replacing={replacing} onAssign={selectForSlot} onShowDetails={onShowDetails}/>)}
        {!roster.length && <li className="picker-empty">No shinobi on the roster.</li>}
      </ul>
      <footer className="picker-footer">
        {replacing && <button type="button" className="picker-remove" onClick={() => selectForSlot(null)}>Remove from slot</button>}
        <button type="button" className="picker-cancel" onClick={onClosePicker}>Cancel</button>
      </footer>
    </PreparationDialog>
    <PreparationDialog className="shinobi-details" open={Boolean(details)} onDismiss={onCloseDetails}
      aria-label={details ? `Character information for ${details.name}` : 'Character information'}>
      <header className="shinobi-details__header">
        <span className="shinobi-details__seal" aria-hidden="true">i</span>
        <span className="shinobi-details__caption">Character information</span>
        <button type="button" className="shinobi-details__close" aria-label="Close character information" onClick={onCloseDetails}>×</button>
      </header>
      {details && <PreparationProfile key={details.id} run={run} character={details} selected={slots.includes(details.id)}
        fieldLeaderId={fieldLeaderId} fieldLeaderLabel={fieldLeaderLabel}/>}
    </PreparationDialog>
  </>;
}
