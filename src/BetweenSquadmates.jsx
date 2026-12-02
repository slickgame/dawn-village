import React, { useEffect, useRef, useState } from 'react';
import { renderSentryChapter, renderSentryStory } from '../public/design-reviews/squadmates-combat/views.js';
import { fieldPortraitRoster } from './FieldPortrait.jsx';
import { relationshipChoicesFor } from './fieldRelationships.js';
import { currentCampaignDay } from './campaignCalendar.js';
import { routeFieldState } from './routeFieldState.js';
import { PackHandoffLedger } from './PackHandoffLedger.jsx';
import '../public/design-reviews/squadmates-combat/cast-art.css';
import '../public/design-reviews/squadmates-combat/styles.css';
import './between-squadmates.css';

const chapters = {
  banter: { kind: 'banter', kindLabel: 'Inside joke', title: 'You Had to Be There' },
  help: { kind: 'help', sceneKind: 'strap', kindLabel: 'Practical help', title: 'A Hand Without Asking' },
  handoff: { kind: 'handoff', sceneKind: 'help', kindLabel: 'Practical help', title: 'A Hand Without Asking' },
  disagreement: { kind: 'disagreement', kindLabel: 'Disagreement', title: 'A Sharp Reply' },
  contest: { kind: 'contest', sceneKind: 'trailKnot', kindLabel: 'Friendly contest', title: 'Anything You Can Do' },
  credit: { kind: 'credit', kindLabel: 'Credit dispute', title: 'That Was My Idea' },
  ambition: { kind: 'ambition', kindLabel: 'Ambition', title: 'What I Am Working Toward' },
  reconciliation: { kind: 'reconciliation', kindLabel: 'Reconciliation', title: 'Can We Start Again?' },
};

function storyFor(run, moment, mentorCredit) {
  if (!moment || !chapters[moment.kind]) return null;
  const roster = fieldPortraitRoster(run);
  function actor(id, savedName) {
    const member = roster.find(person => person.id === id);
    const name = savedName || member?.name || 'Squadmate';
    return { id, name, short: name.split(' ')[0], rank: member?.rank || 'Genin', art: member?.appearance };
  }
  const actors = [actor(moment.fromId, moment.fromName), actor(moment.towardId, moment.towardName)];
  return { ...chapters[moment.kind], text: moment.text, context: moment.context, actors,
    sourceLabel: moment.sourceLabel, sourceIncident: moment.sourceIncident,
    sourceContributions: moment.sourceContributions, sourceByline: moment.sourceByline, mentorCredit };
}

export default function BetweenSquadmates({ run, node, outcome, onConfirm, onSkip, onContinue,
  onPause, onBingo, onWithdraw, error }) {
  const field = routeFieldState(run);
  const moment = field.routeMap.moment;
  const mentorCredit = moment?.kind === 'credit' && [moment.fromId, moment.towardId].includes('player-jonin');
  const story = storyFor(run, moment, mentorCredit);
  const filedAttribution = outcome && mentorCredit
    ? run.relationships?.fieldCreditNotes?.find(note => note.id === moment.sourceNoteId)?.writtenText
    : null;
  const packOffer = moment?.kind === 'handoff' ? moment.offer : null;
  const choices = relationshipChoicesFor(moment);
  const [selected, select] = useState(null);
  const receipt = useRef(null);
  const submitted = useRef(false);
  useEffect(() => {
    if (outcome) receipt.current?.focus({ preventScroll: true });
  }, [outcome]);
  function commit(action) {
    if (submitted.current || outcome) return;
    submitted.current = true;
    if (!action()) submitted.current = false;
  }
  const response = outcome && choices.find(choice => choice.id === outcome.response);
  const heading = response?.title || (outcome?.skipped ? 'The squad moves on' : 'Exchange recorded');
  let decisionHeading = 'Your response';
  if (story?.kind === 'reconciliation') {
    const [initiator, listener] = story.actors;
    if (initiator.id === 'player-jonin') decisionHeading = 'Your approach to ' + listener.short;
    if (listener.id === 'player-jonin') decisionHeading = 'Your reply to ' + initiator.short;
  }
  if (mentorCredit) {
    const [initiator] = story.actors;
    decisionHeading = initiator.id === 'player-jonin'
      ? 'How do you raise the omission?'
      : 'How do you answer ' + initiator.short + '?';
  }
  if (packOffer) {
    decisionHeading = packOffer.carrierId === 'player-jonin' ? 'How much will you hand over?' : 'How should they share the load?';
  }
  const witnessedCallback = moment?.kind === 'banter' && moment.sourceIncidentId;
  return <section className="sm-mission" aria-label="Between Squadmates" data-encounter={moment?.kind}
    data-callback={witnessedCallback ? 'witnessed' : undefined}>
    <header className="sm-mission-mast">
      <div className="sm-mission-identity"><span aria-hidden="true">☀</span><div><small>Village in the Dawn · Day {currentCampaignDay(run)}</small>
        <b>{run.missions.activeMission.title}</b></div></div>
      <nav aria-label="Mission controls">
        {onPause && <button type="button" onClick={onPause}>Pause mission</button>}
        {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
        {onWithdraw && <button type="button" onClick={onWithdraw}>Withdraw squad</button>}
      </nav>
    </header>
    <article className="sm-design sm-slate">
      {/* The same escaped chapter and story renderer also drives the interactive design review. */}
      <div dangerouslySetInnerHTML={{ __html: renderSentryChapter({ stage: node?.stage }) }} />
      <div className={'sm-slate-grid' + (story ? '' : ' sm-mission-solo')}>
        {story && <div className="sm-mission-story" dangerouslySetInnerHTML={{ __html: renderSentryStory(story) }} />}
        <aside className="sm-command-panel">
          {outcome ? <section className="sm-result" aria-label="Saved field outcome">
            <div className="sm-label">Field record</div>
            <h2 ref={receipt} tabIndex={-1}>{heading}</h2>
            <p className="sm-reaction">{outcome.text}</p>
            {outcome.packHandoff && <PackHandoffLedger record={outcome.packHandoff}/>}
            {filedAttribution && <div className="sm-filed-attribution">
              <h3>Filed attribution</h3>
              <p>{filedAttribution}</p>
            </div>}
            {outcome.rows?.length > 0 && <ul className="sm-mission-rows" aria-label="Relationship changes">
              {outcome.rows.map(row => <li key={row}>{row}</li>)}
            </ul>}
            <button type="button" className="sm-primary" onClick={event => {
              if (event.detail < 2) onContinue();
            }}>Continue mission <i aria-hidden="true">→</i></button>
          </section> : <section className="sm-decision" aria-label="Respond to the encounter">
            <h2 className="sm-decision-heading">{decisionHeading}</h2>
            {packOffer && <PackHandoffLedger offer={packOffer} selected={selected}/>}
            <div className="sm-options" role="group" aria-label="Choose a response">
              {choices.map(choice => <button key={choice.id} type="button"
                className="sm-choice" aria-pressed={selected === choice.id} disabled={!story}
                onClick={() => select(choice.id)}>
                <span className="sm-action-copy"><strong>{choice.title}</strong><small>{choice.detail}</small></span>
                <span className="sm-choice-tail" aria-hidden="true">{selected === choice.id ? '◆' : '◇'}</span>
              </button>)}
            </div>
            {!story && <p>The squad can continue past this stop.</p>}
            <div className="sm-mission-actions">
              <button type="button" className="sm-mission-quiet" onClick={() => commit(onSkip)}>Pass by</button>
              <button type="button" className="sm-primary sm-confirm" disabled={!selected || !story}
                onClick={() => commit(() => onConfirm({mode: selected}))}>Confirm response <i aria-hidden="true">→</i></button>
            </div>
          </section>}
          {error && <p className="sm-mission-error" role="alert">{error}</p>}
        </aside>
      </div>
    </article>
  </section>;
}
