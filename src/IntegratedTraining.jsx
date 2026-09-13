import React, { useRef, useState } from 'react';
import { TrainingPlanScreen, TrainingResultsScreen } from './M2Hub.jsx';
import UnifiedTraining from './UnifiedTraining.jsx';
import { ensureIntegratedRun, resolveIntegratedTraining } from './trainingIntegration.js';
import { loadCombatCheckpoint } from './combatCheckpoint.js';

export default function IntegratedTraining({ run, onChange, onClose }) {
  const [report, setReport] = useState(null);
  const [advanced, setAdvanced] = useState(false);
  const [error, setError] = useState('');
  const resolving = useRef(false);
  const prepared = ensureIntegratedRun(run);
  const complete = schedule => {
    if (resolving.current) return;
    resolving.current = true;
    try {
      if (loadCombatCheckpoint(run)) throw Error('Finish the saved battle before advancing training days.');
      const result = resolveIntegratedTraining(prepared, schedule);
      onChange(result.run);
      setReport(result.report);
    } catch (failure) { setError(failure.message); resolving.current = false; }
  };
  if (loadCombatCheckpoint(run)) return <div className="m6-training-overlay"><section className="m6-training-message"><h1>Battle in progress</h1><p>Resume and finish the saved battle before advancing training days.</p><button onClick={onClose}>Return to Hub</button></section></div>;
  if (advanced) return <UnifiedTraining run={prepared} initialMode="mastery" onChange={onChange} onClose={() => setAdvanced(false)}/>;
  return <div className="m6-training-overlay">
    {!report && <nav className="m6-training-tools" aria-label="Additional training"><button className="m6-advanced-training" onClick={() => setAdvanced(true)}>Technique Instruction &amp; Sensei Practice</button></nav>}
    {error && <div className="m6-training-error" role="alert">{error}</div>}
    {report ? <TrainingResultsScreen run={prepared} report={report} onContinue={onClose}/>
      : <TrainingPlanScreen run={prepared} onBack={onClose} onComplete={complete}/>}
  </div>;
}
