import React, { useId, useState } from 'react';
import { groupPairHistory } from './relationshipMemoryDisplay.js';

const shelfLabels = [
  { key: 'encounters', label: 'Field encounters' },
  { key: 'reports', label: 'Mission reports' },
  { key: 'other', label: 'Other memories' },
];

function ShelfIcon({ kind }) {
  return <svg className="rm-archive-icon" aria-hidden="true" focusable="false"
    viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'encounters' ? <>
      <path d="M12.5 3.5h-8a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2H5v2.75l3-2.75h4.5a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2Z"/>
      <path d="M16.5 7a2 2 0 0 1 1 1.75v4a2 2 0 0 1-2 2H15v2.5l-2.75-2.5H9M6 7.5h5"/>
    </> : kind === 'reports' ? <>
      <path d="M5.75 2.75h5.75l4.5 4.5V16a1.25 1.25 0 0 1-1.25 1.25h-9A1.25 1.25 0 0 1 4.5 16V4a1.25 1.25 0 0 1 1.25-1.25Z"/>
      <path d="M11.5 2.75v4.5H16M7.5 10.5H13m-5.5 3H13"/>
    </> : <path d="m10 3 7 7-7 7-7-7Zm0 4.5 2.5 2.5-2.5 2.5L7.5 10Z"/>}
  </svg>;
}

function ArchiveRecord({ record, renderMemory }) {
  const [open, setOpen] = useState(false);
  const date = record.day == null ? 'Earlier mission' : `Day ${record.day}`;
  return <details className="rm-archive-record" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>
      <span>{record.title}</span>
      <small>{date} · {record.fromName} → {record.towardName}</small>
    </summary>
    {open && renderMemory(record)}
  </details>;
}

export default function PairHistoryArchive({ history, renderMemory }) {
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
      {shelfLabels.map(({ key, label }) => {
        const records = shelves[key];
        if (!records.length) return null;
        const expanded = activeShelf === key;
        const id = `${baseId}-${key}`;
        return <section className="rm-archive-shelf" key={key}>
          <button type="button" aria-label={`${label} (${records.length})`} aria-expanded={expanded} aria-controls={id}
            onClick={() => setActiveShelf(expanded ? null : key)}>
            <ShelfIcon kind={key} />
            <span>{label}</span><b>{records.length}</b>
            <span aria-hidden="true" className="rm-archive-chevron" />
          </button>
          <div id={id} className="rm-archive-rows" hidden={!expanded}>
            {expanded && records.map(record => <ArchiveRecord key={JSON.stringify([record.id, record.fromName, record.towardName])}
              record={record} renderMemory={renderMemory} />)}
          </div>
        </section>;
      })}
    </div>}
  </details>;
}
