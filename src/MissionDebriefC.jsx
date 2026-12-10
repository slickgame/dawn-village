import React, { useEffect, useId, useRef, useState } from 'react';
import { DebriefIcon, DebriefPanels } from './DebriefPanels.jsx';
import './mission-debrief-c.css';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'squad', label: 'Squad' },
  { id: 'rewards', label: 'Rewards' },
  { id: 'field', label: 'Field Record' },
];

const focusable = [
  'button:not([disabled])', '[href]', 'input:not([disabled])',
  'select:not([disabled])', 'textarea:not([disabled])', 'summary', '[tabindex]',
].join(',');

function DawnEmblem() {
  return <svg className="dc-dawn-mark" viewBox="0 0 62 36" fill="none" aria-hidden="true">
    <path d="M4 30Q31 25 58 30M13 13l6 7M31 4v13M49 13l-6 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>;
}

function CloudFlourish() {
  return <svg className="dc-tab-flourish" viewBox="0 0 109 34" fill="none" aria-hidden="true">
    <path d="M6 13h30c9 0 8-7 0-7H20c-6 0-6-4 0-4h26m-28 20h32c11 0 10-6 0-6H39m-35 13h61c12 0 9-7 1-7H53m16 7h26c8 0 9 4 1 4H76" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function outcomeTone(outcome) {
  if (/^success/i.test(outcome)) return 'success';
  if (/^fail/i.test(outcome)) return 'fail';
  return 'neutral';
}

function objectiveLabel(report) {
  const objective = report.objectiveResult;
  if (!objective) return '';
  if (objective.archetype === 'lantern-run' || objective.archetype === 'roadblock-escape') {
    return objective.choiceLabel || objective.primaryValue;
  }
  return objective.title || objective.primaryLabel || objective.choiceLabel || '';
}

export default function MissionDebriefC({
  run, report, finalized, error, onFile, onReviewLater, onMissionBoard, onReturnToVillage, onOpenObjectiveChest, initialTab = 'overview',
}) {
  const id = useId();
  const [tab, setTab] = useState(() => tabs.some(item => item.id === initialTab) ? initialTab : 'overview');
  const root = useRef(null);
  const panel = useRef(null);
  const tabButtons = useRef({});

  useEffect(() => {
    const previous = document.activeElement;
    root.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && document.contains(previous) && previous.getClientRects().length) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [tab]);

  if (!report) return null;

  const outcome = report.outcome || 'Pending';
  const rank = report.postedRank && String(report.postedRank).replace(/[- ]?rank$/i, '');
  const status = objectiveLabel(report);
  const day = report.completedDay ?? run?.day;
  const statusId = `${id}-heading`;
  const panelId = `${id}-panel`;

  const onTabKey = event => {
    const index = tabs.findIndex(item => item.id === tab);
    let next;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const selection = tabs[next].id;
    setTab(selection);
    tabButtons.current[selection]?.focus({ preventScroll: true });
  };

  const keepFocus = event => {
    if (event.key !== 'Tab' || event.defaultPrevented || !root.current) return;
    const targets = Array.from(root.current.querySelectorAll(focusable)).filter(
      element => element.tabIndex >= 0 && !element.closest('[hidden]') && element.getClientRects().length,
    );
    if (!targets.length) { event.preventDefault(); return; }
    const first = targets[0];
    const last = targets[targets.length - 1];
    const current = document.activeElement;
    if (event.shiftKey && (current === first || !targets.includes(current))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (current === last || !targets.includes(current))) {
      event.preventDefault();
      first.focus();
    }
  };

  return <section className="debrief-c" data-debrief-tab={tab} data-report-finalized={finalized ? 'true' : 'false'}
    role="dialog" aria-modal="true" aria-labelledby={statusId} tabIndex={-1} ref={root} onKeyDown={keepFocus}>
    <header className="dc-brand" aria-label="Dawn Village Mission Debrief">
      <DawnEmblem />
      <span className="dc-brand-village">Dawn Village</span>
      <span className="dc-brand-page">Mission Debrief</span>
    </header>

    <div className="dc-hero">
      <div className="dc-hero-title-row">
        <h1 id={statusId}>{report.title || 'Mission Report'}</h1>
        <span className={`dc-outcome is-${outcomeTone(outcome)}`}>{outcome}</span>
        {(rank || day != null) && <p className="dc-hero-meta">
          {[rank && `${rank}-Rank`, day != null && `Day ${day}`].filter(Boolean).join(' · ')}
        </p>}
      </div>
      {status && <p className="dc-hero-objective">{status}</p>}
    </div>

    <nav className="dc-tabs" role="tablist" aria-label="Debrief sections" onKeyDown={onTabKey}>
      {tabs.map(({ id: key, label }) =>
        <button key={key} type="button" role="tab" id={`${id}-${key}`} aria-selected={tab === key}
          aria-controls={panelId} tabIndex={tab === key ? 0 : -1}
          ref={element => { tabButtons.current[key] = element; }}
          className="dc-tab" onClick={() => setTab(key)}>
          {tab === key && <CloudFlourish />}
          <span>{label}</span>
        </button>)}
    </nav>

    <div className="dc-panel-scroll" role="tabpanel" id={panelId} aria-labelledby={`${id}-${tab}`} tabIndex={0} ref={panel}>
      <DebriefPanels key={tab} run={run} report={report} tab={tab} finalized={finalized} onOpenObjectiveChest={onOpenObjectiveChest} />
    </div>

    <footer className="dc-footer">
      <div className="dc-footer-left">
        <button type="button" className="dc-action" onClick={finalized ? onMissionBoard : onReviewLater}
          disabled={finalized ? !onMissionBoard : !onReviewLater}>
          <DebriefIcon name={finalized ? 'scroll' : 'clock'} />
          <span>{finalized ? 'Mission Board' : 'Review Later'}</span>
        </button>
        <div className="dc-file-state" aria-live="polite">
          {error ? <span className="dc-file-error" role="alert">{error}</span> :
            <><DebriefIcon name={finalized ? 'check' : 'report'} /><span>{finalized ? 'Report saved' : 'Ready to file'}</span></>}
        </div>
      </div>
      <button type="button" className="dc-action dc-action-primary" onClick={finalized ? onReturnToVillage : onFile}
        disabled={finalized ? !onReturnToVillage : !onFile}>
        <DebriefIcon name={finalized ? 'gate' : 'report'} />
        <span>{finalized ? 'Return to Village' : 'File Mission Report'}</span>
      </button>
    </footer>
  </section>;
}
