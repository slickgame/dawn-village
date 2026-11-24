import React, {useId, useLayoutEffect, useRef} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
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
      <div className="picker-avatar"><FieldPortrait run={run} actorId={id} name={name}/></div>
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

function Fact({label, value}) {
  if (value == null || value === '') return null;
  return <div className="shinobi-details__fact"><dt>{label}</dt><dd>{value}</dd></div>;
}

function Vital({label, value, max, theme}) {
  if (value == null) return null;
  const hasMax = Number.isFinite(max) && max > 0;
  return (
    <div className={`shinobi-details__vital shinobi-details__vital--${theme}`}>
      <dt>{label}</dt>
      <dd>
        {hasMax ? `${value} / ${max}` : value}
        {hasMax && Number.isFinite(value) && <meter className="shinobi-details__meter" aria-label={label} min={0} max={max} value={value}/>}
      </dd>
    </div>
  );
}

function CharacterInformation({run, character, selected, fieldLeaderId, fieldLeaderLabel}) {
  const {id, name, rank, eligible, reason, status, affinity, hp, maxHp, chakra, maxChakra} = character;
  const isLeader = fieldLeaderId === id || character.isLeader;
  const assignment = isLeader ? fieldLeaderLabel : selected ? 'Squad member' : null;
  const attributes = Object.entries(character.attributes || {}).filter(([, value]) =>
    typeof value === 'string' || typeof value === 'number');
  const techniques = character.knownTechniques || character.techniques || [];
  const known = [...new Set(techniques.map(technique =>
    typeof technique === 'string' ? technique : technique?.label || technique?.name).filter(Boolean))];
  return (
    <div className="shinobi-details__profile">
      <div className="shinobi-details__portrait-frame" role="img" aria-label={`Portrait of ${name}`}>
        <FieldPortrait run={run} actorId={id} name={name}/>
      </div>
      <div className="shinobi-details__summary">
        <h2 className="shinobi-details__name">{name}</h2>
        <dl className="shinobi-details__facts">
          <Fact label="Rank" value={rank}/>
          <Fact label="Availability" value={eligible ? status || 'Fit for duty' : reason || status || 'Unavailable'}/>
          <Fact label="Chakra nature" value={affinity}/>
          <Fact label="Assignment" value={assignment}/>
        </dl>
        <dl className="shinobi-details__condition">
          <Vital label="HP" value={hp} max={maxHp} theme="hp"/>
          <Vital label="Chakra" value={chakra} max={maxChakra} theme="chakra"/>
        </dl>
        {attributes.length > 0 && <>
          <h3 className="shinobi-details__section-title">Attributes</h3>
          <dl className="shinobi-details__attributes">
            {attributes.map(([label, value]) => <Fact key={label} label={label} value={value}/>)}
          </dl>
        </>}
        {known.length > 0 && <>
          <h3 className="shinobi-details__section-title">Known techniques</h3>
          <ul className="shinobi-details__techniques">
            {known.map(technique => <li key={technique}>{technique}</li>)}
          </ul>
        </>}
      </div>
    </div>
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
        <span className="shinobi-details__caption">Character information</span>
        <button type="button" className="shinobi-details__close" aria-label="Close character information" onClick={onCloseDetails}>×</button>
      </header>
      {details && <CharacterInformation run={run} character={details} selected={slots.includes(details.id)}
        fieldLeaderId={fieldLeaderId} fieldLeaderLabel={fieldLeaderLabel}/>}
    </PreparationDialog>
  </>;
}
