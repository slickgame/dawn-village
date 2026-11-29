import React, { useMemo, useState } from 'react';
import { getGeninAsset } from './geninAssets.js';
import {
  ensureRelationshipState,
  relationshipParticipants,
  relationshipRowsFrom
} from './relationships.js';

function Portrait({ run, person, compact = false }) {
  if (person.kind === 'jonin') {
    return <div className={`m42a-portrait jonin ${compact ? 'compact' : ''}`}><span>J</span><small>Dawn</small></div>;
  }
  const student = (run?.squad || []).find(member => member.id === person.id);
  const art = student ? (getGeninAsset(student, 'portrait', 'neutral') || getGeninAsset(student, 'portrait')) : null;
  if (art) return <img className={`m42a-portrait ${compact ? 'compact' : ''}`} src={art} alt="" />;
  return <div className={`m42a-portrait fallback ${compact ? 'compact' : ''}`}>{person.name.slice(0, 1)}</div>;
}

function Axis({ label, value, tone }) {
  return <div className={`m42a-axis ${tone || ''}`}><span>{label}</span><b>{value}</b></div>;
}

function Memory({ memory }) {
  return (
    <article className={`m42a-memory ${memory.positive === false ? 'negative' : ''}`}>
      <header><b>{memory.trigger}</b><span>{memory.day != null ? `Day ${memory.day}` : 'Earlier mission'}</span></header>
      <p>{memory.note}</p>
      {memory.mission && <small>{memory.mission}</small>}
    </article>
  );
}

function RelationshipCard({ run, row }) {
  const target = relationshipParticipants(run).find(person => person.id === row.towardId);
  if (!target) return null;
  const fieldNotes = (run.relationships?.fieldCreditNotes || []).filter(note =>
    (note.fromId === row.fromId && note.towardId === row.towardId) ||
    (note.fromId === row.towardId && note.towardId === row.fromId)
  ).reverse();
  return (
    <article className="m42a-card">
      <header className="m42a-card-head">
        <Portrait run={run} person={target} compact />
        <div><p>{row.fromName} → {row.towardName}</p><h2>{row.read.overall}</h2><small>{target.kind === 'jonin' ? 'Relationship toward mentor' : 'Directional teammate relationship'}</small></div>
      </header>

      <div className="m42a-axis-grid">
        <Axis label="Trust" value={row.read.trust} tone="trust" />
        <Axis label="Respect" value={row.read.respect} tone="respect" />
        <Axis label="Rivalry" value={row.read.rivalry} tone="rivalry" />
        <Axis label="Friction" value={row.read.friction} tone="friction" />
        <Axis label="Familiarity" value={row.read.familiarity} tone="familiarity" />
      </div>

      <section className="m42a-memory-section">
        <div><p className="m42a-eyebrow">Relationship Memory</p><b>Why the relationship reads this way</b></div>
        {row.memories?.length
          ? <div className="m42a-memory-list">{row.memories.slice().reverse().slice(0, 4).map(memory => <Memory key={memory.id} memory={memory}/>)}</div>
          : <p className="m42a-empty">No major shared event has changed this relationship yet. The pair is still learning how the other behaves in the field.</p>}
      </section>
      {fieldNotes.length > 0 && <details className="m42a-memory-section">
        <summary>Shared field notes ({fieldNotes.length})</summary>
        <div className="m42a-memory-list">{fieldNotes.map(note =>
          <article key={note.id} className="m42a-memory">
            <header><b>{note.mission}</b><span>Day {note.day}</span></header>
            <p>{note.fromContribution} {note.towardContribution}</p>
            <p>{note.writtenText}</p>
            {note.response === 'explain' && <small>Both contributions were acknowledged aloud.</small>}
          </article>
        )}</div>
      </details>}
    </article>
  );
}

export default function SquadBonds({ run: runInput, onClose }) {
  const run = useMemo(() => ensureRelationshipState(runInput), [runInput]);
  const participants = useMemo(() => relationshipParticipants(run), [run]);
  const [fromId, setFromId] = useState(participants[1]?.id || participants[0]?.id || null);
  const selected = participants.find(person => person.id === fromId) || participants[0] || null;
  const rows = useMemo(() => selected ? relationshipRowsFrom(run, selected.id) : [], [run, selected]);

  if (!run || !selected) return null;

  return (
    <div className="m42a-backdrop">
      <main className="m42a-shell">
        <header className="m42a-header">
          <div>
            <p className="m42a-eyebrow">M4.2A · Squad Bonds</p>
            <h1>Relationships & Rivalries</h1>
            <p>Trust, respect, rivalry, friction, and familiarity are directional. The game shows readable relationship states rather than raw internal scores.</p>
          </div>
          <button className="m42a-close" type="button" onClick={onClose}>×</button>
        </header>

        <nav className="m42a-tabs" aria-label="Relationship perspective">
          {participants.map(person => (
            <button key={person.id} className={person.id === selected.id ? 'active' : ''} type="button" onClick={() => setFromId(person.id)}>
              <Portrait run={run} person={person} compact />
              <span><b>{person.name}</b><small>{person.kind === 'jonin' ? 'Mentor perspective' : 'Genin perspective'}</small></span>
            </button>
          ))}
        </nav>

        <section className="m42a-perspective">
          <Portrait run={run} person={selected} />
          <div><p className="m42a-eyebrow">Current Perspective</p><h2>How {selected.name} relates to the squad</h2><p>These reads can diverge in the opposite direction. Respect does not imply trust, rivalry can coexist with admiration, and strong familiarity can exist alongside friction.</p></div>
        </section>

        <section className="m42a-grid">
          {rows.map(row => <RelationshipCard key={`${row.fromId}-${row.towardId}`} run={run} row={row}/>) }
        </section>

        <section className="m42a-design-note">
          <p className="m42a-eyebrow">M4.2A Boundary</p>
          <h3>Relationships are persistent now; combat bonuses come next.</h3>
          <p>Mission choices, standout performance, field utility, knockouts, leadership, and shared adversity can change these reads. M4.2B will consume the same relationship graph for assists, inspiration, protective reactions, and command-obedience modifiers. M4.2C will later use it for coordinated techniques.</p>
        </section>
      </main>
    </div>
  );
}
