import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { getGeninAsset } from './geninAssets.js';
import { currentCampaignDay } from './campaignCalendar.js';
import StoryLedger from './StoryLedger.jsx';
import './storyLedger.css';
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

function RelationshipCard({ run, row, cardId }) {
  const target = relationshipParticipants(run).find(person => person.id === row.towardId);
  if (!target) return null;
  const fieldNotes = (run.relationships?.fieldCreditNotes || []).filter(note =>
    (note.fromId === row.fromId && note.towardId === row.towardId) ||
    (note.fromId === row.towardId && note.towardId === row.fromId)
  ).reverse();
  return (
    <article className="m42a-card dbonds-pair" id={cardId} tabIndex={-1}>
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

export default function SquadBonds({ run: runInput, onClose, initialView = 'relationships' }) {
  const run = useMemo(() => ensureRelationshipState(runInput), [runInput]);
  const participants = useMemo(() => relationshipParticipants(run), [run]);
  const [fromId, setFromId] = useState(participants[1]?.id || participants[0]?.id || null);
  const [view, setView] = useState(initialView === 'stories' ? 'stories' : 'relationships');
  const [jump, setJump] = useState(null);
  const dialogRef = useRef(null);
  const baseId = useId();
  const selected = participants.find(person => person.id === fromId) || participants[0] || null;
  const rows = useMemo(() => selected ? relationshipRowsFrom(run, selected.id) : [], [run, selected]);
  const cardId = towardId => `${baseId}-pair-${towardId}`;
  useEffect(() => {
    const previous = document.activeElement;
    dialogRef.current?.focus({ preventScroll:true });
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll:true }); };
  }, []);
  useEffect(() => {
    if (!jump || view !== 'relationships') return;
    const card = document.getElementById(`${baseId}-pair-${jump.towardId}`);
    card?.focus({ preventScroll:true });
    card?.scrollIntoView({ block:'nearest' });
  }, [baseId, jump, view]);

  if (!run || !selected) return null;
  const switchView = next => { setJump(null); setView(next); };
  const viewPair = (sourceId, participantId) => {
    if (!participants.some(p => p.id === sourceId) || !participants.some(p => p.id === participantId) || sourceId === participantId) return;
    setFromId(sourceId);
    setJump({ towardId:participantId });
    setView('relationships');
  };
  const onDialogKey = event => {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose?.();
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = [...(dialogRef.current?.querySelectorAll('button:not(:disabled), select:not(:disabled), summary, a[href], [tabindex="0"]') || [])]
      .filter(element => element.getClientRects().length > 0);
    const first = controls.at(0), last = controls.at(-1);
    if (event.shiftKey && (event.target === first || event.target === dialogRef.current) && last) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last && first) {
      event.preventDefault();
      first.focus();
    }
  };
  const root = import.meta.env.BASE_URL;

  return (
    <div className="dbonds" role="dialog" aria-modal="true" aria-labelledby={`${baseId}-title`} tabIndex={-1} ref={dialogRef} onKeyDown={onDialogKey} style={{'--dbonds-backdrop':`url('${root}images/hub/village-overlook.webp')`}}>
      <header className="dbonds-brand">
        <div className="dbonds-brand-inner">
          <div className="dbonds-wordmark"><svg className="dbonds-crest" viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" role="img" aria-label="Dawn Village crest"><path d="M10 34h44M32 22V10M21 24l-6-9M43 24l6-9" /></svg><span>Dawn Village</span></div>
          <div className="dbonds-meta"><span>Squad {String(run.squadNumber || 1).padStart(2, '0')}</span><span>Day {String(currentCampaignDay(run)).padStart(2, '0')}</span></div>
        </div>
      </header>
      <main className="dbonds-frame">
        <header className="dbonds-masthead">
          <div>
            <p className="dbonds-kicker">Village <span>/</span> Squad <span>/</span> Relationships</p>
            <h1 id={`${baseId}-title`} className="dbonds-heading">Relationships</h1>
            <p className="dbonds-subtitle">Read how your squad relates and revisit its filed stories.</p>
          </div>
          <button className="dbonds-close" type="button" onClick={onClose} aria-label="Close relationships"><span aria-hidden="true">×</span> Close</button>
        </header>
        <div className="dbonds-board">
        <div className="dbonds-tabstrip">
          <nav className="dbonds-tabs" aria-label="Squad records">
            <button className="dbonds-tab" type="button" aria-pressed={view === 'relationships'} aria-controls={`${baseId}-relationships`} onClick={() => switchView('relationships')}>Relationships</button>
            <button className="dbonds-tab" type="button" aria-pressed={view === 'stories'} aria-controls={`${baseId}-stories`} onClick={() => switchView('stories')}>Stories</button>
          </nav>
          <span className="dbonds-context">{view === 'stories' ? 'Recorded field stories' : 'Directional squad bonds'}</span>
        </div>
        <div id={`${baseId}-stories`} className="dbonds-stories" hidden={view !== 'stories'}>
          <StoryLedger run={run} onViewRelationship={viewPair} />
        </div>
        <div id={`${baseId}-relationships`} className="dbonds-relations" hidden={view !== 'relationships'}>
        <nav className="m42a-tabs" aria-label="Relationship perspective">
          {participants.map(person => (
            <button key={person.id} className={person.id === selected.id ? 'active' : ''} aria-pressed={person.id === selected.id} type="button" onClick={() => { setJump(null); setFromId(person.id); }}>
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
          {rows.map(row => <RelationshipCard key={`${row.fromId}-${row.towardId}`} run={run} row={row} cardId={cardId(row.towardId)}/>) }
        </section>
        </div>
        </div>
        {view === 'stories' && <p className="dbonds-footnote">Recorded squad history</p>}
      </main>
    </div>
  );
}
