import React, { useId, useState } from 'react';
import { groupPairHistory } from './relationshipMemoryDisplay.js';

const shelfLabels = [
  { key: 'encounters', label: 'Field encounters', icon: '◇' },
  { key: 'reports', label: 'Mission reports', icon: '▤' },
  { key: 'other', label: 'Other memories', icon: '◈' },
];

function ArchiveRecord({ record, axis, Memory }) {
  const [open, setOpen] = useState(false);
  const date = record.day == null ? 'Earlier mission' : `Day ${record.day}`;
  return <details className="rm-archive-record" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>
      <span>{record.title}</span>
      <small>{date} · {record.fromName} → {record.towardName}</small>
    </summary>
    {open && <Memory memory={record} axis={axis} />}
  </details>;
}

export default function PairHistoryArchive({ history, axis, Memory }) {
  const [open, setOpen] = useState(false);
  const [activeShelf, setActiveShelf] = useState('encounters');
  const baseId = useId();
  const shelves = groupPairHistory(history);

  return <details className="rm-pair-details rm-archive" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary aria-label={`Pair history (${history.length})`}>
      <span>Pair history</span><b>{history.length}</b>
    </summary>
    {open && <div className="rm-archive-shelves">
      <p>Open a shelf to browse its records.</p>
      {shelfLabels.map(({ key, label, icon }) => {
        const records = shelves[key];
        if (!records.length) return null;
        const expanded = activeShelf === key;
        const id = `${baseId}-${key}`;
        return <section className="rm-archive-shelf" key={key}>
          <button type="button" aria-label={`${label} (${records.length})`} aria-expanded={expanded} aria-controls={id}
            onClick={() => setActiveShelf(expanded ? null : key)}>
            <span aria-hidden="true" className="rm-archive-icon">{icon}</span>
            <span>{label}</span><b>{records.length}</b>
            <span aria-hidden="true" className="rm-archive-chevron" />
          </button>
          <div id={id} className="rm-archive-rows" hidden={!expanded}>
            {expanded && records.map(record => <ArchiveRecord key={JSON.stringify([record.id, record.fromName, record.towardName])}
              record={record} axis={axis} Memory={Memory} />)}
          </div>
        </section>;
      })}
    </div>}
  </details>;
}
