import React, { useMemo, useState } from 'react';
import {
  acknowledgeMissionReport,
  buildMissionReport,
  finalizeMission
} from './missionPersistence.js';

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

export default function MissionReport({ run, onChange, onClose }) {
  const report = useMemo(() => buildMissionReport(run), [run]);
  const [error, setError] = useState('');
  if (!report) return null;
  const finalized = !!report.finalized;
  const routine = report.routineContacts || { victories: 0, avoided: 0, defeats: 0, totalResolved: 0 };
  const objective = report.objectiveResult || null;
  const hooks = report.relationshipHooks || [];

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
          <p className="m40d-eyebrow">M4.1B · Mission Debrief</p>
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

      {objective && <section className={`m41b-debrief-objective ${objective.result.toLowerCase()}`}>
        <div className="m41b-objective-head"><div><p className="m41b-eyebrow">Objective Outcome</p><h2>{objective.title}</h2></div><span>{objective.result}</span></div>
        <div className="m41b-objective-metrics">
          <div><small>{objective.primaryLabel}</small><b>{objective.primaryValue}</b></div>
          <div><small>{objective.secondaryLabel}</small><b>{objective.secondaryValue}</b></div>
          <div><small>Quality</small><b>{objective.quality}%</b></div>
        </div>
        <p><b>{objective.choiceLabel || 'Objective resolved'}</b> · {objective.narrative}</p>
        {report.reward.objectiveAdjustment !== 0 && <small className="m41b-objective-pay">Objective adjustment: {report.reward.objectiveAdjustment > 0 ? '+' : ''}{report.reward.objectiveAdjustment.toLocaleString()} ryō</small>}
      </section>}

      {routine.totalResolved > 0 && <div className="m41a-debrief-routine">
        <b>Expected hostile contacts</b>
        <span>{routine.victories} cleared · {routine.avoided} avoided{routine.defeats ? ` · ${routine.defeats} defeat` : ''}</span>
        <small>These contacts matched the posted mission threat and are tracked separately from hidden dangerous escalations.</small>
      </div>}

      {report.dangerous && <div className="m40d-danger-summary">
        <b>Mission escalation recorded.</b>
        <span>{report.dangerResult === 'victory' ? 'The squad defeated opposition beyond the original briefing.' : report.dangerResult === 'withdrawn' ? 'The Jonin withdrew the squad from opposition beyond the original briefing.' : report.dangerResult === 'defeat' ? 'The squad was overwhelmed after the mission escalated.' : 'Unexpected professional opposition was encountered.'}</span>
        {report.reward.dangerBonus > 0 && <small>Danger compensation: +{report.reward.dangerBonus.toLocaleString()} ryō</small>}
      </div>}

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

      {hooks.length > 0 && <section className="m40d-report-section m41b-relationship-section">
        <div className="m40d-section-title"><div><p className="m41b-eyebrow">Relationship Memory</p><h2>Squad moments to carry forward</h2></div><span>{hooks.length} seed{hooks.length === 1 ? '' : 's'} for M4.2</span></div>
        <div className="m41b-hook-list">{hooks.map(hook => <div key={hook.id}><b>{hook.fromName} → {hook.towardName}</b><span>{hook.note}</span><small>{hook.type.replaceAll('-', ' ')} · intensity {hook.intensity}</small></div>)}</div>
        <p className="m40d-muted">M4.1B records these events but does not yet convert them into trust/rivalry bonuses. M4.2 will consume this history for relationship state and combat reactions.</p>
      </section>}

      {report.warnings.length > 0 && <section className="m40d-report-section"><p className="m40d-eyebrow">Intelligence Warnings</p>{report.warnings.map((warning, index) => <p className="m40d-warning" key={`${warning}-${index}`}>⚠ {warning}</p>)}</section>}

      {error && <p className="m40d-error">{error}</p>}
      <footer className="m40d-report-actions">
        {!finalized ? <>
          <div><b>Debrief not yet filed.</b><span>Finalizing advances village time and applies reward, reputation, fatigue, teamwork, mission records, field-development evidence, objective results, and relationship-memory seeds.</span></div>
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
