import React, { useMemo, useState } from 'react';
import { getGeninPortrait } from './geninAssets.js';
import { TRAINING_ACTIVITIES, SQUAD_ACTIVITIES, getDiscoveryRows } from './training.js';
import './m2Hub.css';

import hubBackgroundV2 from '../Concept Art/UI/Home Squad Hub/dawn_village_hub_background_m2a_master.png';
import geninCardShell from '../Concept Art/Home_Squad_Hub_UI_Assets_AUDITED_2026-08-23/Home_Squad_Hub_UI_Assets_AUDITED_2026-08-23/04_Genin/genin_character_card_shell.png';

import trainingMainShell from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_main_shell.png';
import trainingDaySelector from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_day_week_selector.png';
import trainingStudentCard from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_student_card.png';
import trainingFocusCard from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_focus_option_card.png';
import trainingSquadDrill from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_squad_drill_selector.png';
import trainingInsights from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_insights_panel.png';
import trainingConfirm from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_confirm_cta_shell.png';

function CrestMark({ size = 34 }) {
  return (
    <svg className="m2-crest" width={size} height={size} viewBox="0 0 64 48" aria-label="Dawn Village crest">
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <line x1="10" y1="34" x2="54" y2="34" />
        <line x1="32" y1="22" x2="32" y2="10" />
        <line x1="21" y1="24" x2="15" y2="15" />
        <line x1="43" y1="24" x2="49" y2="15" />
      </g>
    </svg>
  );
}

function StudentPortrait({ student, expression = 'neutral' }) {
  const artSetId = student.visualProfile?.artSetId;
  const portrait = artSetId ? getGeninPortrait(artSetId, expression) : null;
  return (
    <div className="m2-student-portrait">
      {portrait
        ? <img src={portrait} alt="" draggable="false" />
        : <span>{student.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2)}</span>}
    </div>
  );
}

function countDiscoveries(run) {
  return run.squad.reduce((sum, student) => sum + getDiscoveryRows(student).length, 0);
}

function averageFatigue(run) {
  if (!run.squad.length) return 0;
  return Math.round(run.squad.reduce((sum, student) => sum + (student.development?.fatigue ?? 0), 0) / run.squad.length);
}

const HUB_MENU = [
  { id: 'training', label: 'Training', sub: 'Plan development', active: true },
  { id: 'squad', label: 'Squad Records', sub: 'Review your Genin', active: true },
  { id: 'missions', label: 'Mission Board', sub: 'M3 · coming next', active: false },
  { id: 'bingo', label: 'Bingo Book', sub: 'Enemy intelligence', active: false },
  { id: 'relationships', label: 'Relationships', sub: 'Squad bonds', active: false },
  { id: 'equipment', label: 'Equipment', sub: 'Loadouts & tools', active: false }
];

function getCardInsights(student) {
  const rows = getDiscoveryRows(student).slice(0, 3);
  return Array.from({ length: 3 }, (_, index) => rows[index] || null);
}

function AffinityBadge({ affinity }) {
  const known = affinity && affinity !== 'Untested';
  return (
    <span className={`m2-v2-affinity ${known ? 'known' : 'unknown'}`} aria-label={known ? `${affinity} affinity` : 'Affinity untested'}>
      {known ? affinity.slice(0, 1).toUpperCase() : '?'}
    </span>
  );
}

export function HomeHub({ run, onTraining, onSquad, onBattlePreview, onTitle }) {
  const discoveries = countDiscoveries(run);
  const fatigue = averageFatigue(run);
  const currentDirective = run.trainingBlock > 0
    ? {
        kicker: 'Current Directive',
        title: 'Review the Evidence',
        body: 'Your first training observations are on record. Keep testing assumptions before field deployment.'
      }
    : {
        kicker: 'Current Directive',
        title: 'Assess Your New Squad',
        body: 'Plan the first five-day training block and begin turning Academy impressions into evidence.'
      };

  const handleMenu = id => {
    if (id === 'training') onTraining();
    if (id === 'squad') onSquad();
  };

  return (
    <main className="m2-home-v2">
      <section className="m2-v2-stage" style={{ '--m2-hub-bg': `url("${hubBackgroundV2}")` }}>
        <header className="m2-v2-title">
          <span>VILLAGE HIDDEN IN THE DAWN</span>
          <strong>Squad {run.squadNumber}</strong>
        </header>

        <section className="m2-v2-resources" aria-label="Squad resources">
          <div><span>DAY</span><b>{run.day}</b></div>
          <div><span>TEAMWORK</span><b>{run.teamwork}</b></div>
          <div><span>INTEL</span><b>{discoveries}</b></div>
        </section>

        <button type="button" className="m2-v2-title-button" onClick={onTitle}>Title</button>

        <aside className="m2-v2-mentor">
          <CrestMark size={42} />
          <span className="m2-kicker">JONIN MENTOR</span>
          <h2>Faceless Jonin</h2>
          <p>{run.jonin.primary} · {run.jonin.specialty}</p>
          <p>{run.jonin.affinity} affinity · {run.jonin.mentorStyle} mentor</p>
        </aside>

        <section className="m2-v2-genin-row">
          {run.squad.map(student => {
            const insights = getCardInsights(student);
            return (
              <button
                key={student.id}
                className="m2-v2-genin-card m2-art-panel"
                style={{ '--panel-art': `url("${geninCardShell}")` }}
                onClick={onSquad}
                type="button"
              >
                <StudentPortrait student={student} expression="focused" />
                <AffinityBadge affinity={student.visible.affinity} />
                <div className="m2-v2-genin-copy">
                  <span className="m2-kicker">GENIN</span>
                  <h3>{student.name}</h3>
                  <p>{student.visible.affinity} · {student.background}</p>
                  <div className="m2-v2-card-stats">
                    <span>Fatigue <b>{Math.round(student.development?.fatigue ?? 0)}</b></span>
                    <span>Insights <b>{getDiscoveryRows(student).length}</b></span>
                  </div>
                </div>
                <div className="m2-v2-insight-list" aria-label="Key insights">
                  {insights.map((insight, index) => (
                    <div
                      key={index}
                      className={insight ? `filled ${insight.status.toLowerCase()}` : 'empty'}
                      aria-label={insight ? `${insight.status}: ${insight.label}, ${insight.read}` : 'Empty insight slot'}
                    >
                      <i aria-hidden="true">{insight ? (insight.status === 'Confirmed' ? '◆' : '◇') : ''}</i>
                      <span>{insight ? `${insight.label} · ${insight.read}` : ''}</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </section>

        <aside className="m2-v2-command">
          <div className="m2-v2-command-title">
            <span>DAWN VILLAGE</span>
            <strong>COMMAND MENU</strong>
          </div>
          <div className="m2-v2-menu-list">
            {HUB_MENU.map(item => (
              <button
                type="button"
                key={item.id}
                className={item.active ? '' : 'locked'}
                disabled={!item.active}
                onClick={() => handleMenu(item.id)}
              >
                <strong>{item.label}</strong>
                <span>{item.sub}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="m2-v2-overview">
          <h2>Squad Overview</h2>
          <div>
            <span>Day <b>{run.day}</b></span>
            <span>Training Blocks <b>{run.trainingBlock}</b></span>
            <span>Teamwork <b>{run.teamwork}</b></span>
            <span>Avg. Fatigue <b>{fatigue}</b></span>
            <span>Discoveries <b>{discoveries}</b></span>
          </div>
        </section>

        <section className="m2-v2-directive">
          <div>
            <span className="m2-kicker">{currentDirective.kicker}</span>
            <h2>{currentDirective.title}</h2>
            <p>{currentDirective.body}</p>
          </div>
          <button type="button" onClick={onTraining}>Plan Training</button>
        </section>

        <button type="button" className="m2-v2-dev" onClick={onBattlePreview}>DEV · Combat Test</button>
      </section>
    </main>
  );
}

function TrainingStudentCard({ student, plan, setPlan }) {
  const activity = TRAINING_ACTIVITIES.find(entry => entry.id === plan) || TRAINING_ACTIVITIES[0];
  return (
    <article className="m2-training-student m2-art-panel" style={{ '--panel-art': `url("${trainingStudentCard}")` }}>
      <div className="m2-training-student-top">
        <StudentPortrait student={student} expression="focused" />
        <div>
          <span className="m2-kicker">GENIN TRAINING PLAN</span>
          <h2>{student.name}</h2>
          <p>Fatigue {Math.round(student.development?.fatigue ?? 0)} · Affinity {student.visible.affinity}</p>
        </div>
      </div>
      <div className="m2-training-focus m2-art-panel" style={{ '--panel-art': `url("${trainingFocusCard}")` }}>
        <label>
          <span>Primary Focus</span>
          <select value={plan} onChange={event => setPlan(student.id, event.target.value)}>
            {TRAINING_ACTIVITIES.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select>
        </label>
        <p>{activity.description}</p>
      </div>
    </article>
  );
}

export function TrainingPlanScreen({ run, onBack, onComplete }) {
  const [plans, setPlans] = useState(() => Object.fromEntries(
    run.squad.map(student => [student.id, student.visible.affinity === 'Untested' ? 'affinity' : 'control'])
  ));
  const [squadActivity, setSquadActivity] = useState('formation');
  const setPlan = (studentId, activityId) => setPlans(current => ({ ...current, [studentId]: activityId }));
  const fatigue = averageFatigue(run);
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => run.day + index), [run.day]);

  return (
    <main className="m2-training-page">
      <header className="m2-training-header">
        <button type="button" className="m2-back-button" onClick={onBack}>← Hub</button>
        <div><span>DAWN VILLAGE</span><b>TRAINING PLAN</b></div>
        <span>Block {run.trainingBlock + 1}</span>
      </header>

      <section className="m2-training-shell m2-art-panel" style={{ '--panel-art': `url("${trainingMainShell}")` }}>
        <div className="m2-training-title">
          <span className="m2-kicker">FIVE-DAY DEVELOPMENT BLOCK</span>
          <h1>Plan the week.</h1>
          <p>Assign one primary focus to each Genin. Results reveal evidence gradually instead of exposing hidden numbers.</p>
        </div>

        <div className="m2-day-selector m2-art-panel" style={{ '--panel-art': `url("${trainingDaySelector}")` }}>
          {days.map((day, index) => (
            <div key={day} className={index < 5 ? 'active' : 'recovery'}>
              <span>{index < 5 ? `DAY ${index + 1}` : 'OPEN'}</span>
              <b>{day}</b>
            </div>
          ))}
        </div>

        <div className="m2-training-grid">
          <div className="m2-training-students">
            {run.squad.map(student => (
              <TrainingStudentCard
                key={student.id}
                student={student}
                plan={plans[student.id]}
                setPlan={setPlan}
              />
            ))}
          </div>

          <aside className="m2-training-side">
            <section className="m2-training-insights m2-art-panel" style={{ '--panel-art': `url("${trainingInsights}")` }}>
              <span className="m2-kicker">TRAINING INSIGHTS</span>
              <h3>Squad Readiness</h3>
              <div><span>Average fatigue</span><b>{fatigue}/100</b></div>
              <div><span>Teamwork</span><b>{run.teamwork}</b></div>
              <div><span>Known discoveries</span><b>{countDiscoveries(run)}</b></div>
              <p>Standard intensity is locked for M2A. Method and intensity controls can be layered in after the core discovery loop is proven.</p>
            </section>

            <section className="m2-squad-drill m2-art-panel" style={{ '--panel-art': `url("${trainingSquadDrill}")` }}>
              <span className="m2-kicker">SQUAD DRILL</span>
              <div className="m2-drill-list">
                {SQUAD_ACTIVITIES.map(activity => (
                  <button
                    type="button"
                    key={activity.id}
                    className={squadActivity === activity.id ? 'selected' : ''}
                    onClick={() => setSquadActivity(activity.id)}
                  >
                    <b>{activity.label}</b>
                    <span>{activity.description}</span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>

        <div className="m2-training-actions">
          <button type="button" className="m2-secondary-action" onClick={onBack}>Cancel</button>
          <button
            type="button"
            className="m2-confirm-training m2-art-panel"
            style={{ '--panel-art': `url("${trainingConfirm}")` }}
            onClick={() => onComplete(plans, squadActivity)}
          >
            Confirm Plan · Advance 5 Days
          </button>
        </div>
      </section>
    </main>
  );
}

export function TrainingResultsScreen({ run, report, onContinue }) {
  return (
    <main className="m2-results-page">
      <header className="m2-results-header">
        <CrestMark size={46} />
        <div><span>TRAINING REPORT</span><h1>Five Days Later</h1></div>
      </header>

      <section className="m2-results-summary">
        <span>Completed Day {report.completedDay}</span>
        <b>{report.squadActivity}</b>
        <p>{report.squadNote}</p>
      </section>

      <div className="m2-results-grid">
        {report.results.map(result => {
          const student = run.squad.find(entry => entry.id === result.studentId);
          return (
            <article key={result.studentId} className="m2-result-card">
              <StudentPortrait student={student} expression={result.discoveries.length ? 'confident' : 'focused'} />
              <div>
                <span className="m2-kicker">{result.activity}</span>
                <h2>{student.name}</h2>
                <p>{result.narrative}</p>
                <div className="m2-result-meta"><span>Fatigue</span><b>{result.fatigue}/100</b></div>
                {result.discoveries.length > 0 && (
                  <div className="m2-result-discoveries">
                    {result.discoveries.map((discovery, index) => (
                      <div key={`${discovery.key}-${index}`}>
                        <span>{discovery.label}</span>
                        <strong>{discovery.status}: {discovery.read}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <button type="button" className="m2-primary-action m2-results-continue" onClick={onContinue}>
        Return to Squad Hub
      </button>
    </main>
  );
}
