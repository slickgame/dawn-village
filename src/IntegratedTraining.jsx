import React, { useRef, useState } from 'react';
import { loadCombatCheckpoint } from './combatCheckpoint.js';
import { campaignDowntimeReason } from './hospitalCare.js';
import { COMBINATION_GUIDE, pairPracticeChoices, resolvePairPractice } from './pairPractice.js';

export default function IntegratedTraining({ run, onChange, onClose }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const resolving = useRef(false);
  const options = { battlePending: !!loadCombatCheckpoint(run) };
  const blocked = campaignDowntimeReason(run, options);
  const choices = blocked || report ? [] : pairPracticeChoices(run, options);

  const complete = id => {
    if (resolving.current) return;
    resolving.current = true;
    const result = resolvePairPractice(run, id, options);
    if (!result.ok) {
      setError(result.reason);
      resolving.current = false;
      return;
    }
    setError('');
    setReport(result);
    onChange(result.run);
  };

  return (
    <div className="m6-training-overlay">
      <section className="m6-training-message" aria-label="Pair practice">
        <h1>{report?.label || 'Pair Practice'}</h1>
        {error && <p role="alert">{error}</p>}
        {report ? <div role="status"><p>Day {report.run.day}</p><p>{report.message}</p></div>
          : blocked ? <p>{blocked}</p>
          : choices.length ? <ul>{choices.map(choice => <li key={choice.id}>
              <p>{choice.description}</p>
              <button className="m6-advanced-training" type="button" onClick={() => complete(choice.id)}>
                {choice.label} · {choice.days} day
              </button>
            </li>)}</ul>
          : <p>A drill opens when two rested teammates know its component techniques.</p>}
        {!report && <details className="m6-combination-guide" open={choices.length === 0}>
          <summary>Combination requirements</summary>
          <ul>{COMBINATION_GUIDE.map(recipe => <li key={recipe.id}>
            <h2>{recipe.label}</h2>
            <p>{recipe.components} · Chemistry {recipe.chemistry} · Drill {recipe.drill}</p>
            <p>{recipe.path}</p>
          </li>)}</ul>
        </details>}
        <p><button type="button" onClick={onClose}>Return to Hub</button></p>
      </section>
    </div>
  );
}
