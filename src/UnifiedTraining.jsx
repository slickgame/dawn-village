import React, { useMemo, useState } from 'react';
import {
  TRAINING_ACTIVITIES,
  SQUAD_ACTIVITIES,
  resolveTrainingBlock
} from './training.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { getTeachableTechniquesForStudent } from './techniqueLearning.js';
import {
  practiceRowsForJonin,
  practiceRowsForStudent,
  resolveMasteryTrainingBlock
} from './masteryTraining.js';

function FocusTabs({ mode, onChange }) {
  return (
    <div className="m4ut-mode-tabs" role="tablist" aria-label="Training mode">
      <button type="button" className={mode === 'general' ? 'active' : ''} onClick={() => onChange('general')}>
        <b>General Development</b>
        <span>Attributes, disciplines, affinity, instruction, tools, rest</span>
      </button>
      <button type="button" className={mode === 'mastery' ? 'active' : ''} onClick={() => onChange('mastery')}>
        <b>Mastery & Hand Signs</b>
        <span>Known-jutsu proficiency, casting speed, mentorship, rest</span>
      </button>
    </div>
  );
}

function TechniqueSelect({ rows, value, onChange, label = 'Technique to practice' }) {
  if (!rows.length) return <p className="m4ut-empty">No proficiency-eligible known jutsu are available.</p>;
  const selected = rows.find(row => row.label === value) || rows[0];
  return (
    <div className="m4ut-technique-select">
      <label>{label}
        <select value={selected.label} onChange={event => onChange(event.target.value)}>
          {rows.map(row => <option key={row.label} value={row.label}>{row.label} · {row.proficiencyTier} {row.proficiencyScore}%</option>)}
        </select>
      </label>
      <div>
        <b>{selected.proficiencyTier} · {selected.proficiencyScore}%</b>
        <span>{selected.combatUses} field use{selected.combatUses === 1 ? '' : 's'} · {Number(selected.practiceXp || 0).toFixed(1)} practice XP</span>
      </div>
    </div>
  );
}

function GeneralPlanner({ run, students, joninAvailable, plans, setPlans, instructions, setInstructions, squadActivity, setSquadActivity }) {
  const setPlan = (student, activity) => {
    setPlans(current => ({ ...current, [student.id]: activity }));
    if (activity === 'instruction' && !instructions[student.id]) {
      const first = getTeachableTechniquesForStudent(run.jonin, student).find(item => item.teachable);
      if (first) setInstructions(current => ({ ...current, [student.id]: first.label }));
    }
  };

  return (
    <>
      <section className="m4ut-student-grid">
        {students.map(student => {
          const teachable = joninAvailable ? getTeachableTechniquesForStudent(run.jonin, student) : [];
          const eligible = teachable.filter(item => item.teachable);
          const selectedTechnique = teachable.find(item => item.label === instructions[student.id]);
          const activity = TRAINING_ACTIVITIES.find(row => row.id === plans[student.id]);
          return (
            <article className="m4ut-card" key={student.id}>
              <div className="m4ut-card-head">
                <div><span>Genin</span><h2>{student.name}</h2></div>
                <b>Fatigue {Math.round(student.development?.fatigue || 0)}</b>
              </div>
              <label className="m4ut-label">Primary focus
                <select value={plans[student.id]} onChange={event => setPlan(student, event.target.value)}>
                  {TRAINING_ACTIVITIES.map(row => <option key={row.id} value={row.id} disabled={row.id === 'instruction' && !joninAvailable}>{row.label}</option>)}
                </select>
              </label>
              <p className="m4ut-copy">{activity?.description}</p>
              {plans[student.id] === 'instruction' && <div className="m4ut-subpanel">
                <label className="m4ut-label">Technique to teach
                  <select
                    value={instructions[student.id] || ''}
                    onChange={event => setInstructions(current => ({ ...current, [student.id]: event.target.value }))}
                    disabled={!eligible.length}
                  >
                    {!eligible.length && <option value="">No new Jonin-known techniques available</option>}
                    {eligible.map(row => <option key={row.id} value={row.label}>{row.label} · {row.rank || '—'}-rank · {row.type}</option>)}
                  </select>
                </label>
                {selectedTechnique && <p><b>{selectedTechnique.currentProgress}% learned</b><br/>{selectedTechnique.description}</p>}
              </div>}
            </article>
          );
        })}
      </section>

      <section className="m4ut-squad-drill">
        <div><span>Shared fifth-day exercise</span><h2>Squad Drill</h2></div>
        <div className="m4ut-drill-options">
          {SQUAD_ACTIVITIES.map(row => (
            <button type="button" key={row.id} className={squadActivity === row.id ? 'active' : ''} onClick={() => setSquadActivity(row.id)}>
              <b>{row.label}</b><span>{row.description}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function MasteryPlanner({ run, students, joninAvailable, plans, setPlans, joninRows, studentRows }) {
  const setJoninType = type => setPlans(current => ({
    ...current,
    jonin: { ...current.jonin, type, techniqueLabel: current.jonin.techniqueLabel || joninRows[0]?.label || '' }
  }));
  const setStudentType = (studentId, type) => setPlans(current => ({
    ...current,
    students: {
      ...current.students,
      [studentId]: {
        ...current.students[studentId],
        type,
        techniqueLabel: current.students[studentId]?.techniqueLabel || studentRows[studentId]?.[0]?.label || ''
      }
    }
  }));

  return (
    <>
      <section className="m4ut-mentor-card">
        <div className="m4ut-card-head"><div><span>Player Jonin</span><h2>Sensei Focus</h2></div><b>Hand Sign Speed {Math.round(run.jonin?.handSignSpeed || 78)}</b></div>
        {joninAvailable ? <>
          <div className="m4ut-focus-buttons">
            {[
              ['mentor', 'Mentor Squad'],
              ['technique', 'Technique Practice'],
              ['handsigns', 'Hand Sign Drills']
            ].map(([id, label]) => <button type="button" key={id} className={plans.jonin.type === id ? 'active' : ''} onClick={() => setJoninType(id)}>{label}</button>)}
          </div>
          {plans.jonin.type === 'mentor' && <p className="m4ut-copy">The Jonin spends the block correcting participating Genin. Students receive the strongest practice bonus when working on a jutsu the Jonin also knows.</p>}
          {plans.jonin.type === 'handsigns' && <p className="m4ut-copy">The Jonin gives up the active mentoring bonus this block to improve personal Hand Sign Speed.</p>}
          {plans.jonin.type === 'technique' && <TechniqueSelect rows={joninRows} value={plans.jonin.techniqueLabel} onChange={techniqueLabel => setPlans(current => ({ ...current, jonin: { ...current.jonin, techniqueLabel } }))} />}
        </> : <p className="m4ut-copy">The Jōnin is unavailable for this block.</p>}
      </section>

      <section className="m4ut-student-grid">
        {students.map(student => {
          const rows = studentRows[student.id] || [];
          const plan = plans.students[student.id] || { type: rows.length ? 'technique' : 'handsigns', techniqueLabel: rows[0]?.label || '' };
          return (
            <article className="m4ut-card" key={student.id}>
              <div className="m4ut-card-head"><div><span>Genin</span><h2>{student.name}</h2></div><b>Fatigue {Math.round(student.development?.fatigue || 0)}</b></div>
              <div className="m4ut-mini-read"><span>Hand Sign Speed <b>{Math.round(student.development?.handSignSpeed || 50)}</b></span><span>Practice jutsu <b>{rows.length}</b></span></div>
              <div className="m4ut-focus-buttons">
                {[
                  ['technique', 'Technique Practice'],
                  ['handsigns', 'Hand Sign Drills'],
                  ['rest', 'Rest & Recovery']
                ].map(([id, label]) => <button type="button" key={id} className={plan.type === id ? 'active' : ''} onClick={() => setStudentType(student.id, id)}>{label}</button>)}
              </div>
              {plan.type === 'technique' && <TechniqueSelect rows={rows} value={plan.techniqueLabel} onChange={techniqueLabel => setPlans(current => ({ ...current, students: { ...current.students, [student.id]: { ...current.students[student.id], techniqueLabel } } }))} />}
              {plan.type === 'handsigns' && <p className="m4ut-copy">Seal-transition drills improve general casting speed. Control, Agility, Ninjutsu aptitude, fatigue, and mentorship influence the gain.</p>}
              {plan.type === 'rest' && <p className="m4ut-copy">Skip intensive mastery work and reduce fatigue for this block.</p>}
            </article>
          );
        })}
      </section>
    </>
  );
}

function ResultCard({ result, student }) {
  const activity = result.activity || result.label || 'Training';
  const fatigue = result.fatigue ?? result.fatigueAfter;
  return (
    <article className="m4ut-result-card">
      <span>{activity}</span>
      <h2>{student?.name || result.name || 'Player Jonin'}</h2>
      <p>{result.narrative}</p>
      {result.techniqueProgress && <div className="m4ut-result-metric"><b>{result.techniqueProgress.label}</b><span>{result.techniqueProgress.learned ? 'Learned' : `${result.techniqueProgress.progress}% · +${result.techniqueProgress.gained}`}</span></div>}
      {result.type === 'technique' && <div className="m4ut-result-metric"><b>{result.techniqueLabel}</b><span>{result.tierBefore} {result.scoreBefore}% → {result.tierAfter} {result.scoreAfter}%</span></div>}
      {result.type === 'handsigns' && <div className="m4ut-result-metric"><b>Hand Sign Speed</b><span>{result.handSignBefore} → {result.handSignAfter}</span></div>}
      {fatigue != null && <small>Fatigue after block: {Math.round(fatigue)} / 100</small>}
      {!!result.discoveries?.length && <div className="m4ut-discoveries">{result.discoveries.map((row, index) => <span key={`${row.label}-${index}`}><b>{row.label}</b>{row.status}: {row.read}</span>)}</div>}
    </article>
  );
}

export default function UnifiedTraining({ run, onChange, onClose, initialMode = 'general' }) {
  const [mode, setMode] = useState(initialMode);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [generalPlans, setGeneralPlans] = useState(() => Object.fromEntries((run?.squad || []).map(student => [student.id, student.visible.affinity === 'Untested' ? 'affinity' : 'control'])));
  const [instructions, setInstructions] = useState(() => Object.fromEntries((run?.squad || []).map(student => {
    const first = getTeachableTechniquesForStudent(run.jonin, student).find(item => item.teachable);
    return [student.id, first?.label || ''];
  })));
  const [squadActivity, setSquadActivity] = useState('formation');

  const joninRows = useMemo(() => practiceRowsForJonin(run?.jonin), [run]);
  const studentRows = useMemo(() => Object.fromEntries((run?.squad || []).map(student => [student.id, practiceRowsForStudent(student)])), [run]);
  const [masteryPlans, setMasteryPlans] = useState(() => ({
    jonin: { type: 'mentor', techniqueLabel: joninRows[0]?.label || '' },
    students: Object.fromEntries((run?.squad || []).map(student => {
      const rows = studentRows[student.id] || [];
      return [student.id, { type: rows.length ? 'technique' : 'handsigns', techniqueLabel: rows[0]?.label || '' }];
    }))
  }));

  if (!run) return null;

  const joninAvailable = !campaignFighterUnavailable(run.jonin);
  const students = run.squad.filter(student => !campaignFighterUnavailable(student));
  const unavailableNames = run.squad.filter(campaignFighterUnavailable).map(student => student.name);
  if (!joninAvailable && mode === 'general') unavailableNames.unshift(run.jonin.name || 'Jōnin');

  const resolveBlock = () => {
    if (report) return;
    try {
      if (mode === 'mastery') {
        const resolved = resolveMasteryTrainingBlock(run, masteryPlans);
        onChange?.(resolved.run);
        const squadNote = !resolved.report.joninResult
          ? 'The Jōnin was unavailable during this mastery block.'
          : resolved.report.mentorActive
            ? 'The Jonin remained available for active corrections throughout the block.'
            : 'The Jonin used the block for personal practice, so students trained with less direct correction.';
        setReport({
          ...resolved.report,
          mode,
          completedDay: resolved.run.day,
          squadActivity: 'Focused Mastery Block',
          squadNote
        });
        return;
      }
      const resolved = resolveTrainingBlock(run, generalPlans, squadActivity, instructions);
      onChange?.(resolved.run);
      setReport({ ...resolved.report, mode });
    } catch (failure) {
      setError(failure.message);
    }
  };

  return (
    <div className="m4ut-backdrop">
      <main className="m4ut-shell">
        <header className="m4ut-header">
          <div><span>DAWN VILLAGE · TRAINING</span><h1>{report ? 'Five Days Later' : 'Plan 5-Day Training'}</h1><p>{report ? `Training completed on Day ${report.completedDay}.` : `Days ${run.day}–${run.day + 4} · one shared training calendar for development and mastery.`}</p></div>
          <button type="button" onClick={onClose}>×</button>
        </header>

        {!report ? <>
          <FocusTabs mode={mode} onChange={setMode}/>
          {unavailableNames.length > 0 && <p className="m4ut-copy">Unavailable for this block — {unavailableNames.join(', ')}.</p>}
          {mode === 'general'
            ? <GeneralPlanner run={run} students={students} joninAvailable={joninAvailable} plans={generalPlans} setPlans={setGeneralPlans} instructions={instructions} setInstructions={setInstructions} squadActivity={squadActivity} setSquadActivity={setSquadActivity}/>
            : <MasteryPlanner run={run} students={students} joninAvailable={joninAvailable} plans={masteryPlans} setPlans={setMasteryPlans} joninRows={joninRows} studentRows={studentRows}/>
          }
          {error && <p className="m4ut-copy" role="alert">{error}</p>}
          <footer className="m4ut-footer"><button type="button" className="secondary" onClick={onClose}>Not Now</button><button type="button" className="primary" onClick={resolveBlock}>Advance 5 Days</button></footer>
        </> : <>
          {report.joninResult && <section className="m4ut-jonin-result"><ResultCard result={report.joninResult}/></section>}
          <section className="m4ut-results-grid">{report.results.map(result => <ResultCard key={result.studentId || result.name} result={result} student={run.squad.find(student => student.id === result.studentId)}/>)}</section>
          <section className="m4ut-summary"><span>{report.squadActivity}</span><h2>Squad Development</h2><p>{report.squadNote}</p></section>
          <footer className="m4ut-footer"><button type="button" className="primary" onClick={onClose}>Return to Squad</button></footer>
        </>}
      </main>
    </div>
  );
}

