import React, { useId, useRef, useState } from 'react';
import MissionRankStamp from './MissionRankStamp.jsx';
import MissionHouseDialogue from './MissionHouseDialogue.jsx';
import PostedBonusObjectives from './PostedBonusObjectives.jsx';
import { Crest } from './missionPresentation.jsx';
import './PhysicalMissionBoard.css';

const rankFilters = [
  { value: 'All', label: 'All ranks' },
  { value: 'D', label: 'D rank' },
  { value: 'C', label: 'C rank' },
];

function PostedContract({ entry, isSelected, onSelect }) {
  const termsId = useId();

  return (
    <button type="button" className="pmb-post" aria-pressed={isSelected}
      aria-label={entry.title} aria-describedby={termsId} onClick={() => onSelect(entry.id)}>
      <span className="pmb-paper" aria-hidden="true" />
      <MissionRankStamp rank={entry.rank} />
      <span className="pmb-post-content">
        <span className="pmb-post-image"><img src={entry.scene} alt="" /></span>
        <span className="pmb-post-title">{entry.title}</span>
        <span className="pmb-post-type">{entry.type} · {entry.terrain}</span>
        <span className="pmb-post-metrics" id={termsId}>
          <span><small>Duration</small><strong>{entry.duration}</strong></span>
          <span><small>Danger</small><strong title={entry.fullDanger}>{entry.danger}</strong></span>
          <span><small>Squad pay</small><strong>{entry.pay}</strong></span>
        </span>
      </span>
    </button>
  );
}

function ContractDetail({ entry, onBriefing }) {
  return (
    <section className="pmb-detail-note" aria-label="Selected contract">
      <span className="pmb-paper" aria-hidden="true" />
      <div className="pmb-detail-contents">
        <div className="pmb-detail-header">
          <MissionRankStamp rank={entry.rank} />
          <h2>{entry.title}</h2>
          <p>{[entry.type, entry.destination].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="pmb-detail-art"><img src={entry.scene} alt="" /></div>
        <p className="pmb-objective">{entry.objective}</p>
        <PostedBonusObjectives objectives={entry.additionalObjectives} />
        <div className="pmb-return"><span>Expected return</span><strong>{entry.returnDay}</strong></div>
        {entry.conflicts.length > 0 && (
          <div className="pmb-conflicts">
            {entry.conflicts.map((conflict, index) => (
              <div className="pmb-warning" key={conflict.id ?? index}>
                <span className="pmb-warn-icon" aria-hidden="true">!</span>
                <span>
                  <strong>{conflict.title} · Day {conflict.day}</strong>
                  {conflict.forecastNote && <small>{conflict.forecastNote}</small>}
                </span>
              </div>
            ))}
          </div>
        )}
        <button type="button" className="pmb-briefing-button" onClick={onBriefing}>
          View Briefing <span aria-hidden="true">›</span>
        </button>
      </div>
    </section>
  );
}

export default function PhysicalMissionBoard({
  day, rank, onRankChange, entries, selected, onSelect, onBriefing,
  onClose, onRewards, onBingo, onResume, onRelease, page, pageCount, onPageChange,
}) {
  const [emaOpen, setEmaOpen] = useState(false);
  const emaTrigger = useRef(null);

  return (
    <div className="pmb-root">
      <header className="pmb-top-bar">
        <div className="pmb-day-plaque">
          <Crest /><strong>Village in the Dawn</strong><span className="pmb-day">Day {day}</span>
        </div>
        <nav aria-label="Mission Board tools" className="pmb-top-tools">
          {onResume && <button type="button" className="pmb-nav-button" onClick={onResume}>Resume Preparation</button>}
          {onRelease && <button type="button" className="pmb-nav-button" onClick={onRelease}>Release Assignment</button>}
          <button type="button" className="pmb-nav-button" aria-haspopup="dialog" ref={emaTrigger}
            onClick={() => setEmaOpen(true)}>Talk to Ema</button>
          <button type="button" className="pmb-nav-button" onClick={onRewards}>Quests &amp; Rewards</button>
          {onBingo && <button type="button" className="pmb-nav-button" aria-haspopup="dialog" onClick={onBingo}>Bingo Book</button>}
          <button type="button" className="pmb-nav-button" onClick={onClose}>Back to Hub</button>
        </nav>
      </header>
      <main className="pmb-noticeboard" aria-labelledby="physical-mission-board-title">
        <div className="pmb-board-frame" aria-hidden="true" />
        <header className="pmb-board-header">
          <div className="pmb-title-plaque">
            <span className="pmb-title-diamond" aria-hidden="true">✦</span>
            <h1 id="physical-mission-board-title">Mission Board</h1>
            <span className="pmb-title-diamond" aria-hidden="true">✦</span>
          </div>
          <nav className="pmb-rank-filters" aria-label="Filter missions by rank">
            {rankFilters.map(({ value, label }) => (
              <button key={value} type="button" className="pmb-tab" aria-pressed={rank === value}
                onClick={() => onRankChange(value)}>{label}</button>
            ))}
          </nav>
        </header>
        <div className="pmb-board-content">
          <div className="pmb-posting-area">
            <section className="pmb-postings" aria-label="Posted contracts">
              {entries.map(entry => (
                <PostedContract key={entry.id} entry={entry} isSelected={selected?.id === entry.id} onSelect={onSelect} />
              ))}
              {!entries.length && <p className="pmb-empty">No contracts posted at this rank.</p>}
            </section>
            {pageCount > 1 && (
              <nav className="pmb-pager" aria-label="Contract pages">
                <button type="button" className="pmb-nav-button" aria-label="Previous page"
                  disabled={page === 0} onClick={() => onPageChange(page - 1)}>
                  <span aria-hidden="true">‹</span> Previous
                </button>
                <span className="pmb-page-label" aria-live="polite" aria-label={`Page ${page + 1} of ${pageCount}`}>
                  {page + 1} / {pageCount}
                </span>
                <button type="button" className="pmb-nav-button" aria-label="Next page"
                  disabled={page >= pageCount - 1} onClick={() => onPageChange(page + 1)}>
                  Next <span aria-hidden="true">›</span>
                </button>
              </nav>
            )}
          </div>
          {selected && <ContractDetail entry={selected} onBriefing={onBriefing} />}
        </div>
      </main>
      {emaOpen && <MissionHouseDialogue onClose={() => {
        setEmaOpen(false);
        emaTrigger.current?.focus({ preventScroll: true });
      }} />}
    </div>
  );
}
