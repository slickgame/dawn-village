import React, { useEffect, useRef, useState } from 'react';
import { CalendarIcon, CampaignCalendar, MissionScheduleCalendar } from './CampaignCalendar.jsx';
import MissionRankStamp from './MissionRankStamp.jsx';
import PostedBonusObjectives from './PostedBonusObjectives.jsx';
import { Crest } from './missionPresentation.jsx';
import { missionStagingScene } from './missionStagingScene.js';
import { missionEstimateLabel, missionSchedule } from './missionSchedule.js';
import './MissionBriefing.css';
import './BriefingScrollMotion.css';
import './BriefingAnime.css';

function BriefingScroll({ kind, label, children }) {
  const gesture = useRef(null);
  const suppressClick = useRef(false);

  function startDrag(event) {
    const panel = event.currentTarget;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    suppressClick.current = false;
    if (event.target.closest('dialog') || panel.scrollHeight <= panel.clientHeight) return;
    gesture.current = { id: event.pointerId, y: event.clientY, top: panel.scrollTop };
  }

  function moveDrag(event) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const panel = event.currentTarget;
    const offset = event.clientY - drag.y;
    if (!panel.hasPointerCapture(drag.id)) {
      if (Math.abs(offset) < 5) return;
      panel.setPointerCapture(drag.id);
      panel.dataset.dragging = 'true';
      suppressClick.current = true;
    }
    event.preventDefault();
    panel.scrollTop = drag.top - offset;
  }

  function endDrag(event) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function handleReleaseClick(event) {
    if (!suppressClick.current || event.detail === 0) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <details className={`mb-scroll mb-${kind}`}>
      <summary className="mb-scroll-toggle">
        <img src={`/images/mission-debrief/cel-icons/${kind === 'schedule' ? 'map' : 'scroll'}.webp`} alt="" />
        <span>{label}</span>
      </summary>
      <div className="mb-scroll-paper">
        <div className="mb-scroll-body" role="region" aria-label={label} tabIndex={0}
          onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
          onPointerCancel={endDrag} onLostPointerCapture={endDrag}
          onPointerLeave={event => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) endDrag(event);
          }}
          onClickCapture={handleReleaseClick}>
          {children}
        </div>
      </div>
    </details>
  );
}

function BriefingDetails({ mission, payout, travel, utility }) {
  const dangers = mission.route?.hazards ?? [];
  const notes = mission.briefingNotes ?? [];
  return (
    <>
      <div className="mb-objective">
        <h2>Objective</h2>
        <p>{mission.objective}</p>
      </div>
      <PostedBonusObjectives objectives={mission.additionalObjectives} />
      <dl className="mb-facts">
        <div><dt>Client</dt><dd>{mission.client}</dd></div>
        <div><dt>{payout.label}</dt><dd>{payout.squad.toLocaleString()} ryō</dd></div>
        <div><dt>Expected danger</dt><dd>{mission.publicRisk}</dd></div>
        <div><dt>Travel</dt><dd>{travel}</dd></div>
        {payout.dawn != null && (
          <div><dt>Gross pay</dt><dd>{payout.gross.toLocaleString()} ryō · {payout.dawn.toLocaleString()} ryō to Dawn</dd></div>
        )}
      </dl>
      <div className="mb-intel">
        <h2>Field intelligence {mission.briefingConfidence && <small>{mission.briefingConfidence}</small>}</h2>
        <p><b>Opposition</b> {mission.expectedOpposition}</p>
        <p><b>Civilian risk</b> {mission.civilianRisk}</p>
        {dangers.length > 0 && <p><b>Hazards</b> {dangers.join(' · ')}</p>}
        {notes.length > 0 && <ul>{notes.map((note, index) => <li key={index}>{note}</li>)}</ul>}
      </div>
      {mission.requestedUtility?.length > 0 && (
        <div className="mb-capabilities">
          <h3>Useful capabilities</h3>
          <ul>{mission.requestedUtility.map(tag => (
            <li key={tag} data-available={utility.tags.includes(tag)}>
              {tag.replaceAll('-', ' ')}{utility.tags.includes(tag) && <span aria-label=" available"> ✓</span>}
            </li>
          ))}</ul>
        </div>
      )}
    </>
  );
}

export default function MissionBriefing({ run, mission, payout, travel, utility, error, onAccept, onBack, onReviewEquipment, onOpenBingoBook }) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const title = useRef(null);
  const dayButton = useRef(null);
  const schedule = missionSchedule(run, mission);

  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);

  return (
    <main className="mb-scroll-page">
      <header className="mb-command-header">
        <Crest />
        <span className="mb-brand">Village in the Dawn</span>
        <span className="mb-crumb">Mission Board <span aria-hidden="true">›</span> <b>Briefing</b></span>
        <div className="mb-header-tools">
          {onOpenBingoBook && <button type="button" className="mb-button" aria-haspopup="dialog" onClick={onOpenBingoBook}>Bingo Book</button>}
          <button ref={dayButton} type="button" className="mb-button" aria-haspopup="dialog" onClick={() => setCalendarOpen(true)}>
            <CalendarIcon size={15} /> Day {schedule.departureDay}
          </button>
        </div>
      </header>

      <section className="mb-dossier" aria-label="Mission briefing">
        <header className="mb-hero">
          <img className="mb-hero-image" src={missionStagingScene(mission)} alt="" />
          <div className="mb-hero-content">
            <p>{mission.archetypeLabel}</p>
            <h1 ref={title} tabIndex={-1}>{mission.title}</h1>
            <p>{[mission.destination, mission.terrain].filter(Boolean).join(' · ')}</p>
          </div>
          <MissionRankStamp rank={mission.rank} />
        </header>

        <div className="mb-scrolls">
          <BriefingScroll kind="details" label="Mission Details">
            <BriefingDetails mission={mission} payout={payout} travel={travel} utility={utility} />
          </BriefingScroll>
          <BriefingScroll kind="schedule" label="Mission Schedule">
            <MissionScheduleCalendar run={run} schedule={schedule} />
          </BriefingScroll>
        </div>

        <footer className="mb-commit">
          <dl className="mb-estimate">
            <div><dt>Departure</dt><dd>Day {schedule.departureDay}</dd></div>
            <div><dt>Estimated duration</dt><dd>{missionEstimateLabel(schedule.earliestDuration, schedule.latestDuration)}</dd></div>
            <div><dt>Expected return</dt><dd>{missionEstimateLabel(schedule.earliestReturnDay, schedule.latestReturnDay, 'date')}</dd></div>
          </dl>
          {schedule.conflicts.length > 0 && (
            <div className="mb-conflict">
              <span className="mb-conflict-icon" aria-hidden="true">!</span>
              <div>
                <strong>Calendar conflict</strong>
                {schedule.conflicts.map((event, index) => (
                  <p key={event.id ?? index}><b>{event.title} · Day {event.day}</b>{event.forecastNote && ` · ${event.forecastNote}`}</p>
                ))}
              </div>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="mb-actions">
            <button type="button" className="mb-button" onClick={onBack}><span aria-hidden="true">←</span> Back to Board</button>
            {onReviewEquipment && <button type="button" className="mb-button" aria-haspopup="dialog" onClick={onReviewEquipment}>Review Equipment</button>}
            <button type="button" className="mb-button mb-button-primary" onClick={() => onAccept(mission.id)}>Accept Mission <span aria-hidden="true">→</span></button>
          </div>
        </footer>
      </section>

      <CampaignCalendar run={run} open={calendarOpen} closeLabel="Return to briefing" onClose={() => {
        setCalendarOpen(false);
        dayButton.current?.focus();
      }} />
    </main>
  );
}
