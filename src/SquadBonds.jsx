import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { currentCampaignDay } from './campaignCalendar.js';
import StoryLedger from './StoryLedger.jsx';
import { storyLedger } from './storyLedger.js';
import RelationshipMatrix from './RelationshipMatrix.jsx';
import './storyLedger.css';
import './relationshipMatrix.css';
import {
  ensureRelationshipState,
  relationshipParticipants
} from './relationships.js';

export default function SquadBonds({ run: runInput, onClose, initialView = 'relationships', initialPair, previewLabel }) {
  const run = useMemo(() => ensureRelationshipState(runInput), [runInput]);
  const participants = useMemo(() => relationshipParticipants(run), [run]);
  const ledger = useMemo(() => storyLedger(run), [run]);
  const [pair, setPair] = useState(() => initialPair ? { from: initialPair.fromId, toward: initialPair.towardId } : null);
  const [axis, setAxis] = useState('respect');
  const [view, setView] = useState(initialView === 'stories' ? 'stories' : 'relationships');
  const [jump, setJump] = useState(null);
  const [storyJump, setStoryJump] = useState(null);
  const dialogRef = useRef(null);
  const baseId = useId();
  const source = participants.find(person => person.id === pair?.from) || participants[1] || participants[0];
  const target = participants.find(person => person.id === pair?.toward && person.id !== source?.id)
    || participants.find(person => person.id !== source?.id && person.kind === 'genin')
    || participants.find(person => person.id !== source?.id);
  const selected = source && target ? { from: source.id, toward: target.id } : null;
  const pairId = `${baseId}-selected-pair`;
  useEffect(() => {
    const previous = document.activeElement;
    dialogRef.current?.focus({ preventScroll:true });
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll:true }); };
  }, []);
  useEffect(() => {
    if (!jump || view !== 'relationships') return;
    const card = document.getElementById(pairId);
    const details = card?.querySelector('.rm-pair-scroll');
    if (details) details.scrollTop = 0;
    card?.focus({ preventScroll:true });
    card?.scrollIntoView({ block:'nearest' });
  }, [pairId, jump, view]);

  if (!run || !source) return null;
  const switchView = next => { setJump(null); setView(next); };
  const viewPair = (sourceId, participantId) => {
    if (!participants.some(p => p.id === sourceId) || !participants.some(p => p.id === participantId) || sourceId === participantId) return;
    setPair({ from: sourceId, toward: participantId });
    setJump({ towardId:participantId });
    setView('relationships');
  };
  const viewStory = target => {
    if (!ledger[target.group]?.some(record => record.id === target.id)) return;
    setJump(null);
    setStoryJump(previous => ({ ...target, visit: (previous?.visit || 0) + 1 }));
    setView('stories');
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
  const isMatrix = view === 'relationships';

  return (
    <div className={`dbonds${isMatrix ? ' dbonds-matrix' : ''}`} role="dialog" aria-modal="true" aria-labelledby={`${baseId}-title`} tabIndex={-1} ref={dialogRef} onKeyDown={onDialogKey} style={{
      '--dbonds-backdrop': `url('${root}images/hub/village-overlook.webp')`,
      '--rm-backdrop': `url('${root}images/ui/dawn-relationship-silk.webp')`
    }}>
      <header className="dbonds-brand">
        <div className="dbonds-brand-inner">
          <div className="dbonds-wordmark"><svg className="dbonds-crest" viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" role="img" aria-label="Dawn Village crest"><path d="M10 34h44M32 22V10M21 24l-6-9M43 24l6-9" /></svg><span>Dawn Village</span></div>
          <div className="dbonds-meta"><span>Squad {String(run.squadNumber || 1).padStart(2, '0')}</span><span>Day {String(currentCampaignDay(run)).padStart(2, '0')}</span></div>
        </div>
      </header>
      <main className="dbonds-frame">
        <header className="dbonds-masthead">
          <div>
            <p className="dbonds-kicker">{isMatrix ? <>Squad Archive <span aria-hidden="true">◆</span> Day {String(currentCampaignDay(run)).padStart(2, '0')}{previewLabel && <> <span aria-hidden="true">◆</span> {previewLabel}</>}</> : <>Village <span>/</span> Squad <span>/</span> Relationships</>}</p>
            <h1 id={`${baseId}-title`} className="dbonds-heading">{isMatrix ? 'Relationship Matrix' : 'Relationships'}</h1>
            {!isMatrix && <p className="dbonds-subtitle">Read how your squad relates and revisit its filed stories.</p>}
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
          <StoryLedger key={storyJump?.visit || 0} run={run} ledger={ledger} initialTarget={storyJump}
            onViewRelationship={viewPair} />
        </div>
        <div id={`${baseId}-relationships`} className="dbonds-relations" hidden={view !== 'relationships'}>
          <RelationshipMatrix run={run} participants={participants} pair={selected}
            axis={axis} onAxis={setAxis} pairId={pairId}
            ledger={ledger} onViewStory={viewStory}
            onPick={(from, toward) => { setJump(null); setPair({ from, toward }); }} />
        </div>
        </div>
        {view === 'stories' && <p className="dbonds-footnote">Recorded squad history</p>}
      </main>
    </div>
  );
}
