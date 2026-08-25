import React, { useMemo, useState } from 'react';
import {
  acknowledgeMissionReport,
  buildMissionReport,
  finalizeMission
} from './missionPersistence.js';

function outcomeClass(outcome) {
  return String(outcome || 'Incomplete').toLowerCase();
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(value || 0)));
}

function teamworkChange(report) {
  if (report?.outcome !== 'Success') return 0;
  return (report.dangerous ? 2 : 1) + (report.objectiveResult?.result === 'Excellent' ? 1 : 0);
}

function missionFatigueGain(report, row) {
  return 5
    + Number(report?.elapsedDays || 0)
    + (report?.dangerous ? 4 : 0)
    + (row?.hpPercent <= 0 ? 8 : row?.hpPercent < 40 ? 4 : 0);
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
      <div><small>Field supply remaining</small><b>{supplies || 'No projectile stock'}</b></div>
    </div>
  );
}

function ConsequencePanel({ run, report, finalized }) {
  const teamwork = teamworkChange(report);
  const squadById = new Map((run?.squad || []).map(student => [student.id, student]));
  const fatigueRows = (report.resources || [])
    .filter(row => row.id !== 'player-jonin')
    .map(row => {
      const student = squadById.get(row.id);
      const gain = missionFatigueGain(report, row);
      const stored = Number(student?.development?.fatigue || 0);
      const before = finalized ? clamp(stored - gain) : stored;
      const after = finalized ? stored : clamp(stored + gain);
      return { ...row, gain, before: Math.round(before), after: Math.round(after) };
    });

  return (
    <section className={`m40d-resolution ${finalized ? 'applied' : 'pending'}`}>
      <div className="m40d-section-title">
        <div>
          <p className="m40d-eyebrow">Persistent Consequences</p>
          <h2>{finalized ? 'Filed to the village record' : 'Applied when this report is filed'}</h2>
        </div>
        <span>{finalized ? 'Saved' : 'Pending confirmation'}</span>
      </div>

      <div className="m40d-resolution-grid">
        <div><small>Village time</small><b>Day {report.completedDay}</b><span>+{report.elapsedDays} day{report.elapsedDays === 1 ? '' : 's'}</span></div>
        <div><small>Ryō</small><b>{report.reward.total > 0 ? '+' : ''}{report.reward.total.toLocaleString()}</b><span>{report.outcome === 'Success' ? 'Mission payout' : 'No mission payout'}</span></div>
        <div><small>Reputation</small><b>{report.reputationChange >= 0 ? '+' : ''}{report.reputationChange}</b><span>Dawn standing</span></div>
        <div><small>Teamwork</small><b>{teamwork > 0 ? `+${teamwork}` : '—'}</b><span>Squad cohesion</span></div>
      </div>

      {fatigueRows.length > 0 && <div className="m40d-fatigue-list">
        {fatigueRows.map(row => <div key={row.id}>
          <span><b>{row.name}</b><small>{row.condition}</small></span>
          <span className="m40d-fatigue-values"><small>Fatigue</small><b>{row.before} → {row.after}</b><em>+{row.gain}</em></span>
        </div>)}
      </div>}

      <p className="m40d-resolution-note">Combat XP, technique usage, proficiency growth, and combat relationship events are recorded when each fight resolves. Filing the report commits the mission-level reward, reputation, fatigue, teamwork, mission history, field-development evidence, objective result, and relationship memory.</p>
    </section>
  );
}

function TechniqueProgressPanel({ run }) {
  const progress = run?.combatGrowth?.lastResult?.techniqueProgress || [];
  if (!progress.length) return null;
  return (
    <section className="m40d-report-section m40d-combat-development">
      <div className="m40d-section-title">
        <div><p className="m40d-eyebrow">Combat Development</p><h2>Latest encounter progress</h2></div>
        <span>{progress.length} technique track{progress.length === 1 ? '' : 's'}</span>
      </div>
      <div className="m40d-technique-progress-list">
        {progress.map(row => {
          const hasProficiency = row.proficiencyAfter != null;
          const before = hasProficiency ? row.proficiencyBefore : row.usesBefore;
          const after = hasProficiency ? row.proficiencyAfter : row.usesAfter;
          const percent = hasProficiency ? clamp(after) : clamp(Math.min(100, row.usesAfter * 5));
          const delta = hasProficiency ? Number(row.proficiencyDelta || 0) : Number(row.usesGained || 0);
          return <div key={`${row.actorId}-${row.techniqueLabel}`} className="m40d-technique-progress-row">
            <div className="m40d-technique-progress-head">
              <span><b>{row.actorName}</b><small>{row.techniqueLabel} · {row.category}</small></span>
              <span><b>{hasProficiency ? `${row.tierAfter || 'Proficiency'} ${after}%` : `${row.usesAfter} recorded use${row.usesAfter === 1 ? '' : 's'}`}</b><small>{before} → {after}{delta > 0 ? ` · +${delta}` : ''}</small></span>
            </div>
            <div className="m40d-progress-track"><span style={{ width: `${percent}%` }}/></div>
          </div>;
        })}
      </div>
      <p className="m40d-muted">Jutsu bars show numerical proficiency. Techniques without a jutsu-proficiency score still show recorded field uses, which feed later mastery and related-technique discovery.</p>
    </section>
  );
}

function fieldEvidenceRead(run, report, entry, finalized) {
  if (!entry?.actorId || entry.actorId === 'player-jonin' || !entry.capability) return null;
  const student = (run?.squad || []).find(candidate => candidate.id === entry.actorId);
  if (!student) return null;
  const sameMissionUses = (report.contributions || []).filter(item => item.actorId === entry.actorId && item.capability === entry.capability).length;
  const stored = Number(student.development?.fieldEvidence?.[entry.capability] || 0);
  const after = finalized ? stored : stored + sameMissionUses;
  const shown = Math.min(3, Math.max(0, after));
  return { shown, percent: Math.round((shown / 3) * 100), confirmed: after >= 3 };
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

  const returnToVillage = () => {
    const updated = acknowledgeMissionReport(run);
    onChange?.(updated);
    onClose?.();
  };

  return (
    <section className={`m40d-report ${outcomeClass(report.outcome)}`}>
      <header className="m40d-report-header">
        <div>
          <p className="m40d-eyebrow">Mission Debrief</p>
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

      <ConsequencePanel run={run} report={report} finalized={finalized}/>
      <TechniqueProgressPanel run={run}/>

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
        <div className="m40d-section-title"><div><p className="m40d-eyebrow">Squad Condition</p><h2>Return state</h2></div><span>Persistent fatigue active · permanent injury/death not yet enabled</span></div>
        <div className="m40d-condition-list">{report.resources.map(row => <ResourceRow key={row.id} row={row}/>)}</div>
        {report.injuryNotes.length > 0 && <div className="m40d-injury-notes">{report.injuryNotes.map(note => <p key={note.actorId}><b>{note.actorName}:</b> {note.note}</p>)}</div>}
      </section>

      <section className="m40d-report-section">
        <div className="m40d-section-title"><div><p className="m40d-eyebrow">Field Development</p><h2>Notable applications</h2></div><span>{report.contributions.length} utility contribution{report.contributions.length === 1 ? '' : 's'}</span></div>
        {report.contributions.length ? <div className="m40d-contributions">{report.contributions.map((entry, index) => {
          const evidence = fieldEvidenceRead(run, report, entry, finalized);
          return <div key={`${entry.actorId}-${entry.node}-${index}`}><b>{entry.actorName}</b><span>{entry.source}</span><small>{entry.node} · {String(entry.capability || 'field').replaceAll('-', ' ')}</small>{evidence && <><div className="m40d-progress-track field"><span style={{ width: `${evidence.percent}%` }}/></div><small>{evidence.confirmed ? 'Field capability confirmed' : `Field evidence ${evidence.shown}/3`}</small></>}</div>;
        })}</div> : <p className="m40d-muted">The squad completed the mission without a documented specialized field-technique contribution.</p>}
        <p className="m40d-muted">Repeated Genin field applications become development evidence. Three observations confirm that field capability; raw hidden aptitude values remain hidden. Jonin utility is logged but does not use the Genin discovery track.</p>
      </section>

      {hooks.length > 0 && <section className="m40d-report-section m41b-relationship-section">
        <div className="m40d-section-title"><div><p className="m41b-eyebrow">Relationship Memory</p><h2>Squad moments carried forward</h2></div><span>{hooks.length} persistent memory seed{hooks.length === 1 ? '' : 's'}</span></div>
        <div className="m41b-hook-list">{hooks.map(hook => <div key={hook.id}><b>{hook.fromName} → {hook.towardName}</b><span>{hook.note}</span><small>{hook.type.replaceAll('-', ' ')} · intensity {hook.intensity}</small></div>)}</div>
        <p className="m40d-muted">These mission memories feed the squad's persistent relationship state and can influence later trust, rivalry, friction, protective reactions, and combat behavior.</p>
      </section>}

      {report.warnings.length > 0 && <section className="m40d-report-section"><p className="m40d-eyebrow">Intelligence Warnings</p>{report.warnings.map((warning, index) => <p className="m40d-warning" key={`${warning}-${index}`}>⚠ {warning}</p>)}</section>}

      {error && <p className="m40d-error">{error}</p>}
      <footer className="m40d-report-actions">
        {!finalized ? <>
          <div><b>Debrief not yet filed.</b><span>Review the consequences above, then commit the mission result to the persistent run.</span></div>
          <button type="button" onClick={finalize}>File Mission Report</button>
          {onClose && <button className="secondary" type="button" onClick={onClose}>Leave Debrief</button>}
        </> : <>
          <div><b>Mission record saved.</b><span>Day {report.completedDay} · {report.reward.total.toLocaleString()} ryō recorded · reputation {report.reputationChange >= 0 ? '+' : ''}{report.reputationChange}</span></div>
          <button type="button" onClick={returnToVillage}>Return to Village</button>
          <button className="secondary" type="button" onClick={acknowledge}>Mission Board</button>
        </>}
      </footer>
    </section>
  );
}
