import React, { useMemo, useState } from 'react';
import {
  acknowledgeMissionReport,
  buildMissionReport,
  finalizeMission
} from './missionRewardsM41a.js';

function outcomeClass(outcome) {
  return String(outcome || 'Incomplete').toLowerCase();
}

function ResourceRow({ row }) {
  const supplies = Object.entries(row.supplies || {})
    .filter(([, amount]) => Number(amount) > 0)
    .map(([kind, amount]) => `${kind} ${amount}`)
    .join(' · ');
  return (
    <div className="m40d-condition-row">
      <div><b>{row.name}</b><span>{row.condition}</span></div>
      <div><small>HP</small><b>{row.hpPercent}%</b></div>
      <div><small>Chakra</small><b>{row.chakraPercent}%</b></div>
      <div><small>Field supply</small><b>{supplies || 'No projectile stock'}</b></div>
    </div>
  );
}

function RewardLedger({ report }) {
  const reward = report.reward || {};
  const ledger = reward.ledger;
  if (!ledger) return null;
  return (
    <section className="m40d-report-section m41a-reward-ledger">
      <div className="m40d-section-title"><div><p className="m40d-eyebrow">Reward Ledger</p><h2>Why the mission paid what it paid</h2></div><span>{reward.total.toLocaleString()} ryō total</span></div>
      <div className="m41a-ledger-rows">
        <div><span>Posted contract</span><b>{ledger.baseContract > 0 ? `+${ledger.baseContract.toLocaleString()}` : '0'} ryō</b></div>
        {ledger.optionalObjectives.map(row => <div key={row.id} className={row.achieved ? 'earned' : 'missed'}><span>{row.label}</span><b>{row.achieved ? `+${row.bonus.toLocaleString()}` : 'Not earned'}{row.achieved ? ' ryō' : ''}</b></div>)}
        {ledger.ordinaryEncounters > 0 && <div><span>Expected-threat encounters cleared ×{ledger.ordinaryEncounters}</span><b>+{ledger.ordinaryBonus.toLocaleString()} ryō</b></div>}
        {ledger.dangerBonus > 0 && <div className="danger"><span>Unexpected threat compensation</span><b>+{ledger.dangerBonus.toLocaleString()} ryō</b></div>}
        {ledger.withdrawalCompensation > 0 && <div className="danger"><span>Critical intelligence / responsible withdrawal</span><b>+{ledger.withdrawalCompensation.toLocaleString()} ryō</b></div>}
        <div className="total"><span>Total payout</span><b>{ledger.total.toLocaleString()} ryō</b></div>
      </div>
      <small>A mission that escalates beyond Dawn’s briefing is not scored as if the Jonin simply failed to overpower an unexpected elite threat. Protecting the squad and returning critical intelligence can be the correct professional decision.</small>
    </section>
  );
}

export default function MissionReport({ run, onChange, onClose }) {
  const report = useMemo(() => buildMissionReport(run), [run]);
  const [error, setError] = useState('');
  if (!report) return null;
  const finalized = !!report.finalized;

  const finalize = () => {
    const result = finalizeMission(run);
    if (!result.ok) {
      setError(result.reason || 'Unable to finalize mission.');
      return;
    }
    setError('');
    onChange?.(result.run);
  };

  const acknowledge = () => {
    const updated = acknowledgeMissionReport(run);
    onChange?.(updated);
  };

  return (
    <section className={`m40d-report ${outcomeClass(report.outcome)}`}>
      <header className="m40d-report-header">
        <div>
          <p className="m40d-eyebrow">M4.1A · Mission Debrief</p>
          <h1>{report.title}</h1>
          <p>{report.objective}</p>
        </div>
        <div className="m40d-outcome-stamp"><small>{report.postedRank}-Rank</small><b>{report.outcome}</b></div>
      </header>

      <div className="m40d-report-grid">
        <div><span>Mission time</span><b>{report.elapsedDays} day{report.elapsedDays === 1 ? '' : 's'}</b></div>
        <div><span>Field Intel</span><b>{report.intel}</b></div>
        <div><span>Readiness</span><b>{report.readiness}</b></div>
        <div><span>Combat encounters</span><b>{report.encountersCompleted}</b></div>
        <div><span>Reward</span><b>{report.reward.total.toLocaleString()} ryō</b></div>
        <div><span>Reputation</span><b>{report.reputationChange >= 0 ? '+' : ''}{report.reputationChange}</b></div>
      </div>

      <RewardLedger report={report}/>

      {report.dangerous && <div className="m40d-danger-summary">
        <b>Mission escalation recorded.</b>
        <span>{report.dangerResult === 'victory' ? 'The squad defeated opposition beyond the original briefing.' : report.dangerResult === 'withdrawn' ? 'The Jonin withdrew the squad from opposition beyond the original briefing.' : report.dangerResult === 'defeat' ? 'The squad was overwhelmed after the mission escalated.' : 'Unexpected professional opposition was encountered.'}</span>
        {report.reward.dangerBonus > 0 && <small>Danger compensation: +{report.reward.dangerBonus.toLocaleString()} ryō</small>}
      </div>}

      {report.ordinaryEncounters?.length > 0 && <section className="m40d-report-section">
        <div className="m40d-section-title"><div><p className="m40d-eyebrow">Expected Threats</p><h2>Ordinary combat encounters</h2></div><span>{report.ordinaryEncounters.length}</span></div>
        <div className="m41a-encounter-history">{report.ordinaryEncounters.map(entry => <div key={entry.id}><b>{entry.title}</b><span>{entry.result}</span><small>Round {entry.round}</small></div>)}</div>
      </section>}

      <section className="m40d-report-section">
        <div className="m40d-section-title"><div><p className="m40d-eyebrow">Squad Condition</p><h2>Return state</h2></div><span>Permanent injury/death disabled</span></div>
        <div className="m40d-condition-list">{report.resources.map(row => <ResourceRow key={row.id} row={row}/>)}</div>
        {report.injuryNotes.length > 0 && <div className="m40d-injury-notes">{report.injuryNotes.map(note => <p key={note.actorId}><b>{note.actorName}:</b> {note.note}</p>)}</div>}
      </section>

      <section className="m40d-report-section">
        <div className="m40d-section-title"><div><p className="m40d-eyebrow">Field Development</p><h2>Notable applications</h2></div><span>{report.contributions.length} utility contribution{report.contributions.length === 1 ? '' : 's'}</span></div>
        {report.contributions.length ? <div className="m40d-contributions">{report.contributions.map((entry, index) => <div key={`${entry.actorId}-${entry.node}-${index}`}><b>{entry.actorName}</b><span>{entry.source}</span><small>{entry.node} · {String(entry.capability || 'field').replaceAll('-', ' ')}</small></div>)}</div> : <p className="m40d-muted">The squad completed the mission without a documented specialized field-technique contribution.</p>}
        <p className="m40d-muted">Repeated Genin field applications become development evidence. Three observations confirm that field capability; raw hidden aptitude values remain hidden.</p>
      </section>

      {report.warnings.length > 0 && <section className="m40d-report-section"><p className="m40d-eyebrow">Intelligence Warnings</p>{report.warnings.map((warning, index) => <p className="m40d-warning" key={`${warning}-${index}`}>⚠ {warning}</p>)}</section>}

      {error && <p className="m40d-error">{error}</p>}
      <footer className="m40d-report-actions">
        {!finalized ? <>
          <div><b>Debrief not yet filed.</b><span>Finalizing advances village time and applies the payout ledger, reputation, fatigue, teamwork, mission records, and field-development evidence.</span></div>
          <button type="button" onClick={finalize}>File Mission Report</button>
        </> : <>
          <div><b>Mission record saved.</b><span>Day {report.completedDay} · {report.reward.total.toLocaleString()} ryō recorded · reputation {report.reputationChange >= 0 ? '+' : ''}{report.reputationChange}</span></div>
          <button type="button" onClick={acknowledge}>Return to Mission Board</button>
        </>}
        {onClose && <button className="secondary" type="button" onClick={onClose}>Close</button>}
      </footer>
    </section>
  );
}
