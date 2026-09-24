import React, { useMemo, useState } from 'react';
import {
  practiceRowsForJonin,
  practiceRowsForStudent,
  resolveMasteryTrainingBlock
} from './masteryTraining.js';

function FocusButtons({ value, onChange, allowMentor = false }) {
  const options = allowMentor
    ? [
        ['mentor', 'Mentor Squad'],
        ['technique', 'Technique Practice'],
        ['handsigns', 'Hand Sign Drills']
      ]
    : [
        ['technique', 'Technique Practice'],
        ['handsigns', 'Hand Sign Drills'],
        ['rest', 'Rest & Recovery']
      ];
  return (
    <div className="m33d-focus-buttons">
      {options.map(([id, label]) => (
        <button type="button" key={id} className={value === id ? 'active' : ''} onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  );
}

function TechniqueSelect({ rows, value, onChange }) {
  if (!rows.length) return <p className="m33d-empty">No proficiency-eligible known jutsu are available yet.</p>;
  const selected = rows.find(row => row.label === value) || rows[0];
  return (
    <div className="m33d-technique-picker">
      <label>
        Jutsu to practice
        <select value={selected.label} onChange={event => onChange(event.target.value)}>
          {rows.map(row => <option key={row.label} value={row.label}>{row.label} · {row.proficiencyTier} {row.proficiencyScore}%</option>)}
        </select>
      </label>
      <div className="m33d-technique-read">
        <b>{selected.proficiencyTier} · {selected.proficiencyScore}%</b>
        <span>{selected.combatUses} field use{selected.combatUses === 1 ? '' : 's'} · {Number(selected.practiceXp || 0).toFixed(1)} practice</span>
        <small>{selected.rank || '—'}-rank · {selected.type || selected.category}</small>
      </div>
    </div>
  );
}

function ResultCard({ result, jonin = false }) {
  const improvedTechnique = result.type === 'technique';
  const improvedSigns = result.type === 'handsigns';
  return (
    <article className="m33d-result-card">
      <p className="m33d-eyebrow">{jonin ? 'Jonin' : result.name}</p>
      <h3>{result.label}</h3>
      <p>{result.narrative}</p>
      {improvedTechnique && <div className="m33d-result-metric"><span>{result.techniqueLabel}</span><b>{result.tierBefore} {result.scoreBefore}% → {result.tierAfter} {result.scoreAfter}%</b></div>}
      {improvedSigns && <div className="m33d-result-metric"><span>Hand Sign Speed</span><b>{result.handSignBefore} → {result.handSignAfter}</b></div>}
      {!jonin && result.fatigueAfter != null && <small>Fatigue: {result.fatigueBefore} → {result.fatigueAfter}</small>}
    </article>
  );
}

export default function MasteryTraining({ run, onChange, onClose }) {
  const joninRows = useMemo(() => practiceRowsForJonin(run?.jonin), [run]);
  const studentRows = useMemo(() => Object.fromEntries((run?.squad || []).map(student => [student.id, practiceRowsForStudent(student)])), [run]);
  const [plans, setPlans] = useState(() => ({
    jonin: { type: 'mentor', techniqueLabel: joninRows[0]?.label || '' },
    students: Object.fromEntries((run?.squad || []).map(student => {
      const rows = studentRows[student.id] || [];
      return [student.id, { type: rows.length ? 'technique' : 'handsigns', techniqueLabel: rows[0]?.label || '' }];
    }))
  }));
  const [report, setReport] = useState(null);

  if (!run) return null;

  const setJoninType = type => {
    const first = joninRows[0]?.label || '';
    setPlans(current => ({ ...current, jonin: { ...current.jonin, type, techniqueLabel: current.jonin.techniqueLabel || first } }));
  };
  const setJoninTechnique = techniqueLabel => setPlans(current => ({ ...current, jonin: { ...current.jonin, techniqueLabel } }));
  const setStudentType = (studentId, type) => {
    const first = studentRows[studentId]?.[0]?.label || '';
    setPlans(current => ({
      ...current,
      students: {
        ...current.students,
        [studentId]: { ...current.students[studentId], type, techniqueLabel: current.students[studentId]?.techniqueLabel || first }
      }
    }));
  };
  const setStudentTechnique = (studentId, techniqueLabel) => setPlans(current => ({
    ...current,
    students: { ...current.students, [studentId]: { ...current.students[studentId], techniqueLabel } }
  }));

  const resolveBlock = () => {
    if (report) return;
    const resolved = resolveMasteryTrainingBlock(run, plans);
    setReport(resolved.report);
    onChange?.(resolved.run);
  };

  return (
    <div className="m33d-backdrop">
      <main className="m33d-shell">
        <header className="m33d-header">
          <div>
            <p className="m33d-eyebrow">M3.3D · Advanced Training</p>
            <h1>{report ? 'Training Block Complete' : 'Technique Mastery & Hand Signs'}</h1>
            <p>{report ? `Days ${report.dayStart}–${report.dayEnd}` : `Plan Days ${run.day}–${run.day + 4}. This advances the same five-day training calendar used by the squad.`}</p>
          </div>
          <button className="m33d-close" type="button" onClick={onClose}>×</button>
        </header>

        {!report ? <>
          <section className="m33d-rule-banner">
            <b>Two different skills:</b> Technique Practice improves one known jutsu. Hand Sign Drills improve general Hand Sign Speed across every sign-based jutsu. If the Jonin spends the block mentoring, students receive stronger corrections instead of the Jonin training personally.
          </section>

          <section className="m33d-jonin-card">
            <div className="m33d-card-head">
              <div><p className="m33d-eyebrow">Player Jonin</p><h2>Sensei Focus</h2></div>
              <span>Hand Sign Speed {Math.round(run.jonin?.handSignSpeed || 78)}</span>
            </div>
            <FocusButtons value={plans.jonin.type} onChange={setJoninType} allowMentor />
            {plans.jonin.type === 'mentor' && <p className="m33d-copy">The Jonin circulates between all three Genin. Direct corrections strongly help a student practicing a jutsu the Jonin also knows and modestly help Hand Sign Drills.</p>}
            {plans.jonin.type === 'handsigns' && <p className="m33d-copy">The Jonin gives up the active mentoring bonus this block to improve their own general Hand Sign Speed.</p>}
            {plans.jonin.type === 'technique' && <TechniqueSelect rows={joninRows} value={plans.jonin.techniqueLabel} onChange={setJoninTechnique} />}
          </section>

          <section className="m33d-student-grid">
            {run.squad.map(student => {
              const rows = studentRows[student.id] || [];
              const plan = plans.students[student.id] || { type: 'handsigns', techniqueLabel: '' };
              return (
                <article className="m33d-student-card" key={student.id}>
                  <div className="m33d-card-head">
                    <div><p className="m33d-eyebrow">Genin</p><h2>{student.name}</h2></div>
                    <span>Fatigue {Math.round(student.development?.fatigue || 0)}</span>
                  </div>
                  <div className="m33d-mini-stats"><span>Hand Sign Speed <b>{Math.round(student.development?.handSignSpeed || 50)}</b></span><span>Known practice jutsu <b>{rows.length}</b></span></div>
                  <FocusButtons value={plan.type} onChange={type => setStudentType(student.id, type)} />
                  {plan.type === 'technique' && <TechniqueSelect rows={rows} value={plan.techniqueLabel} onChange={label => setStudentTechnique(student.id, label)} />}
                  {plan.type === 'handsigns' && <p className="m33d-copy">Repeated seal-transition drills improve general casting speed. Control, Agility, Ninjutsu aptitude, fatigue, and active mentorship influence the gain.</p>}
                  {plan.type === 'rest' && <p className="m33d-copy">Skip mastery work this block and reduce fatigue instead.</p>}
                </article>
              );
            })}
          </section>

          <footer className="m33d-footer">
            <button className="m33d-secondary" type="button" onClick={onClose}>Not Now</button>
            <button className="m33d-primary" type="button" onClick={resolveBlock}>Begin Five-Day Mastery Block</button>
          </footer>
        </> : <>
          <section className="m33d-results">
            <ResultCard result={report.joninResult} jonin />
            {report.results.map(result => <ResultCard key={result.studentId} result={result} />)}
          </section>
          <section className="m33d-rule-banner success">
            <b>Saved:</b> proficiency practice and Hand Sign Speed are persistent. Technique practice does not fake combat-use counts, so field-use discovery thresholds remain separate from training.
          </section>
          <footer className="m33d-footer"><button className="m33d-primary" type="button" onClick={onClose}>Return to Game</button></footer>
        </>}
      </main>
    </div>
  );
}
