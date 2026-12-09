import MissionAttributeGains from './MissionAttributeGains.jsx';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import {FieldFinds} from './MissionRewards.jsx';
import TreasureArt from './TreasureArt.jsx';
import {cacheGearId, fieldPackItem, findPackItems} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import React, { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {MissionIcon} from './missionPresentation.jsx';
import { LANTERN_RUN_ARCHETYPE, REED_CROSSING_ARCHETYPE } from './missionGeneration.js';
import {
  acknowledgeMissionReport,
  buildMissionReport,
  finalizeMission
} from './missionPersistence.js';
import './mission-report-v193.css';
import './mission-objective-rewards.css';

const mobileReportWidth = '(max-width: 760px)';
const reputationFormat = new Intl.NumberFormat('en', { signDisplay: 'always' });

function subscribeToReportWidth(onChange) {
  const media = window.matchMedia(mobileReportWidth);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const isMobileReport = () => window.matchMedia(mobileReportWidth).matches;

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

function BattlefieldRecoveries({ report }) {
  if (!report.fieldRecoveries) return null;
  return <section>
    <h3>Battlefield recoveries</h3>
    {Object.entries(report.fieldRecoveries).map(([encounter, entries]) =>
      <ul key={encounter}>{entries.map(entry => <li key={entry.objectId}>{entry.message}</li>)}</ul>
    )}
  </section>;
}

const objectiveStatus = { earned: 'Earned', met: 'Met', missed: 'Not met', untracked: 'Not recorded' };

function ObjectiveChestContents({ objective, reward, tier }) {
  const contents = Object.entries(findPackItems(reward)).filter(([, count]) => count > 0);
  return <details className="dvmo-contents">
    <summary aria-label={`View ${tier} Chest contents for ${objective}`}>View contents</summary>
    {contents.length ? <ul className="dvmo-items">
      {contents.map(([token, count]) => {
        const item = fieldPackItem(token);
        const art = chestItemArt(token, item?.equipment ? item.art : null);
        return <li key={token}>
          {art && <img src={art} alt="" loading="lazy" decoding="async"/>}
          <span>{item?.label || (cacheGearId(token) || token).replaceAll('-', ' ')} <b>×{count}</b></span>
        </li>;
      })}
    </ul> : reward.label && <p>{reward.label}</p>}
  </details>;
}

function OptionalObjectiveRewards({ report }) {
  const rows = report.optionalObjectives;
  if (!rows?.length) return null;
  const success = report.outcome === 'Success';
  const hasEarned = success && report.finalized && rows.some(row => row.result === 'met' && row.reward);
  const summary = !success ? 'Complete the mission successfully to earn chests.'
    : !report.finalized ? 'File the report to receive earned chests. No key required.'
      : hasEarned ? 'Rewards recorded. No key required.' : 'No chests earned on this mission.';

  return <section className="dvmo" aria-label="Additional objectives">
    <header className="dvmo-header">
      <h2>Additional Objectives</h2>
      <p aria-live="polite">{summary}</p>
    </header>
    <ul className="dvmo-grid">
      {rows.map(row => {
        const reward = success && report.finalized && row.result === 'met' ? row.reward : null;
        const tier = reward?.chestTier || row.tier;
        const state = reward ? 'earned' : row.result;
        return <li className="dvmo-card" data-result={state} data-tier={tier?.toLowerCase()} key={row.id}>
          <div className="dvmo-row">
            <div className="dvmo-copy">
              <h3>{row.label}</h3>
              <div className="dvmo-meta">
                <span className="dvmo-status">{objectiveStatus[state] || objectiveStatus.untracked}</span>
                {success && tier && <span className="dvmo-tier">{tier} Chest</span>}
              </div>
            </div>
            {success && tier && <TreasureArt tier={tier} kind="chest" compact decorative/>}
          </div>
          {reward && <ObjectiveChestContents objective={row.label} reward={reward} tier={tier}/>}
        </li>;
      })}
    </ul>
  </section>;
}

function MobileReceipt({ report, squad, routine, mapNote, error, onClose, onFile }) {
  const { finalized, postedRank, outcome, reward, reputationChange, completedDay, objectiveResult } = report;
  const lanternRun = objectiveResult?.archetype === LANTERN_RUN_ARCHETYPE;
  const receiptRef = useRef(null);
  useLayoutEffect(() => {
    // The Mission Board keeps the same scroll container from route to receipt.
    const scroller = receiptRef.current?.closest('.dv14-content');
    if (scroller) scroller.scrollTop = 0;
  }, [report.id, finalized]);

  return (
    <section className="dv193-mobile-receipt" aria-label="Mission receipt" ref={receiptRef}>
      <div className="dv193-receipt-outcome" aria-live="polite">
        <p className="dv193-receipt-rank">{postedRank}-rank{objectiveResult?.result && ` · ${objectiveResult.result}`}</p>
        <h2>{finalized ? outcome : 'Ready to file'}</h2>
        <p>{finalized
          ? `${reward.total.toLocaleString()} ryō · Reputation ${reputationFormat.format(reputationChange)}`
          : 'File the report to record rewards and attribute gains.'}</p>
      </div>
      <p className="dv193-receipt-contacts">
        <span>{lanternRun ? objectiveResult.primaryValue : <><b>{routine.victories}</b> contact{routine.victories === 1 ? '' : 's'} cleared</>}</span>
        <span><b>Day {completedDay}</b> return to Dawn</span>
      </p>
      {mapNote && <p>{mapNote}</p>}
      <BattlefieldRecoveries report={report}/>
      <MissionAttributeGains report={report} mobileReceipt squad={squad}/>
      {error && <p role="alert">{error}</p>}
      {!finalized && <div className="dv193-file-actions">
        <button onClick={onClose}>Review Later</button>
        <button className="dv14-primary" onClick={onFile}>File Mission Report</button>
      </div>}
    </section>
  );
}

export default function MissionReport({ run, onChange, onClose }) {
  const report = useMemo(() => buildMissionReport(run), [run]);
  const [error, setError] = useState('');
  const mobile = useSyncExternalStore(subscribeToReportWidth, isMobileReport, () => false);
  if (!report) return null;
  const finalized = !!report.finalized;
  const routine = report.routineContacts || { victories: 0, avoided: 0, defeats: 0, totalResolved: 0 };
  const objective = report.objectiveResult || null;
  const lanternRun = objective?.archetype === LANTERN_RUN_ARCHETYPE;
  const mapNote = objective?.archetype === REED_CROSSING_ARCHETYPE && report.outcome === 'Success'
    ? finalized ? 'Tomoe’s chart is now available in the village hub.' : 'File the report to add Tomoe’s chart to the village hub.'
    : null;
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

  return <section className="dv14-report">
    <header><div><h1>{report.title}</h1>{!mobile && <p>{report.postedRank}-Rank · {report.outcome} · Day {report.completedDay}</p>}</div>{!mobile && <strong>{finalized?'Report saved':'Ready to file'}</strong>}</header>
    {mobile && <MobileReceipt report={report} squad={run.squad} routine={routine} mapNote={mapNote} error={error} onClose={onClose} onFile={finalize}/>}
    <div className="dv14-result-banner"><h2>{objective?.result||report.outcome}</h2><p>{objective?.narrative||report.objective}</p>{!mobile && mapNote && <p>{mapNote}</p>}</div>
    <OptionalObjectiveRewards report={report}/>
    <div className="dv14-report-panels">
      <section><h2><MissionIcon kind="coin"/>Contract Pay</h2><dl><div><dt>Base compensation</dt><dd>{report.reward.base.toLocaleString()} ryō</dd></div>{report.reward.objectiveAdjustment!==0&&<div><dt>Objective adjustment</dt><dd>{report.reward.objectiveAdjustment>0?'+':''}{report.reward.objectiveAdjustment.toLocaleString()} ryō</dd></div>}{report.reward.dangerBonus>0&&<div><dt>Danger compensation</dt><dd>+{report.reward.dangerBonus.toLocaleString()} ryō</dd></div>}<div className="dv14-total"><dt>Squad wallet credit</dt><dd>{report.reward.total.toLocaleString()} ryō</dd></div></dl><p className="dv14-muted">{finalized?'Recorded in your funds.':'Applied when the report is filed.'}</p></section>
      <section><h2><MissionIcon kind="people"/>Character Progress</h2><p>Squad teamwork {teamworkChange(report)>0?`+${teamworkChange(report)}`:'unchanged'}</p>{report.contributions.length?<ul>{report.contributions.filter((entry,i,all)=>all.findIndex(x=>x.actorId===entry.actorId&&x.capability===entry.capability)===i).map((entry,i)=>{const evidence=fieldEvidenceRead(run,report,entry,finalized);return <li key={i}><b>{entry.actorName}</b> · {String(entry.capability||entry.source).replaceAll('-',' ')}{evidence&&<span> — {evidence.confirmed?'Confirmed':`${evidence.shown}/3 evidence`}</span>}</li>})}</ul>:<p>No specialized field applications recorded.</p>}<p className="dv14-muted">Combat proficiency is recorded after each encounter.</p>{!mobile && <MissionAttributeGains report={report}/>}</section>
      <section><h2><MissionIcon kind="map"/>Village Gains</h2><p><b>Reputation {report.reputationChange>=0?'+':''}{report.reputationChange}</b></p><p>{lanternRun ? objective.primaryValue : `${routine.victories} hostile contacts cleared · ${routine.avoided} avoided`}</p>{report.dangerResult&&<p>Unexpected opposition recorded in the mission report.</p>}<p className="dv14-muted">{finalized?'Mission added to village history.':'Mission history updates when filed.'}</p></section>
      <section><h2><MissionIcon kind="book"/>Lasting Consequences</h2>{Object.entries(report.recoveredItems||{}).map(([id,n])=><p key={id}><b>Recovered supplies:</b> {id.replaceAll('-',' ')} ×{n}</p>)}<p>{report.elapsedDays} day{report.elapsedDays===1?'':'s'} elapsed · Day {report.completedDay}</p>{(report.resources||[]).filter(row=>row.id!=='player-jonin').map(row=>{const student=run.squad?.find(s=>s.id===row.id),gain=missionFatigueGain(report,row),stored=Number(student?.development?.fatigue||0),before=finalized?clamp(stored-gain):stored,after=finalized?stored:clamp(stored+gain);return <p key={row.id}><b>{row.name}</b> · {row.condition} · <span className="dv14-muted">Fatigue {finalized?Math.round(after):`${Math.round(before)} → ${Math.round(after)}`}</span></p>})}{hooks.length>0&&<details><summary>{hooks.length} relationship memories</summary>{hooks.map(h=><p key={h.id}>{h.fromName} → {h.towardName}: {h.note}</p>)}</details>}</section>
    </div>
{!mobile && <BattlefieldRecoveries report={report}/>}
    <CampaignMedicalReport report={report}/>    <details className="dv14-report-journal"><summary>Mission Journal & return condition</summary><div>{report.resources.map(row=><p key={row.id}><b>{row.name}</b> · HP {row.hpPercent}% · Chakra {row.chakraPercent}% · {row.condition}</p>)}{report.warnings.map((w,i)=><p key={i}>{w}</p>)}{report.injuryNotes.map((n,i)=><p key={i}>{n.actorName}: {n.note}</p>)}</div></details>
    {!mobile&&error&&<p role="alert">{error}</p>}
    <FieldFinds state={report}/>{(!mobile || finalized) && <footer><span>{finalized?'Mission record saved.':'Review and file to apply mission rewards and consequences.'}</span>{finalized?<><button onClick={acknowledge}>Mission Board</button><button className="dv14-primary" onClick={returnToVillage}>Return to Village</button></>:<><button onClick={onClose}>Review Later</button><button className="dv14-primary" onClick={finalize}>File Mission Report</button></>}</footer>}
  </section>;
}
