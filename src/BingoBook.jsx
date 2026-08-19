import React from 'react';
import { bingoBookRows } from './bingoBook.js';

function EntryCard({ entry }) {
  return (
    <article className="m32f-bingo-card">
      <header>
        <div>
          <p className="m3-eyebrow">{entry.role || 'Unknown role'}</p>
          <h3>{entry.name}</h3>
        </div>
        <span>{entry.affinity ? `${entry.affinity} affinity` : 'Affinity unknown'}</span>
      </header>
      <dl>
        <div><dt>Analyzed</dt><dd>{entry.analyzedCount || 1}×</dd></div>
        <div><dt>Strong attributes</dt><dd>{entry.strongestAttributes?.join(', ') || 'Unknown'}</dd></div>
        <div><dt>Strong disciplines</dt><dd>{entry.strongestDisciplines?.join(', ') || 'Unknown'}</dd></div>
        <div><dt>Equipment</dt><dd>{entry.equipment?.join(', ') || 'None recorded'}</dd></div>
      </dl>
      <div className="m32f-bingo-techniques">
        <b>Known techniques</b>
        <p>{entry.techniques?.length ? entry.techniques.join(' · ') : 'No techniques recorded yet.'}</p>
      </div>
      <small>Identical enemy types will begin future encounters with this profile already known.</small>
    </article>
  );
}

export default function BingoBook({ run, onClose }) {
  const rows = bingoBookRows(run);
  return (
    <div className="m3-backdrop m32f-bingo-backdrop">
      <section className="m32f-bingo-shell">
        <header className="m32f-bingo-header">
          <div>
            <p className="m3-eyebrow">Dawn Village Intelligence Record</p>
            <h1>Bingo Book</h1>
            <p>Field analysis is retained between encounters. Records are keyed to the enemy type, not a single temporary battle instance.</p>
          </div>
          <button className="m3-close" type="button" onClick={onClose}>×</button>
        </header>

        {rows.length ? (
          <div className="m32f-bingo-grid">{rows.map(entry => <EntryCard key={entry.key} entry={entry}/>)}</div>
        ) : (
          <div className="m32f-bingo-empty">
            <p className="m3-eyebrow">No entries yet</p>
            <h2>Analyze an enemy in combat.</h2>
            <p>Use <b>Tactics → Analyze</b>, preview an enemy, then confirm. The resulting profile will be saved here for future encounters with that same enemy type.</p>
          </div>
        )}
      </section>
    </div>
  );
}
