import React, { useRef, useState } from 'react';
import { TrainingPlanScreen, TrainingResultsScreen } from './M2Hub.jsx';
import UnifiedTraining from './UnifiedTraining.jsx';
import { ensureIntegratedRun, resolveIntegratedTraining } from './trainingIntegration.js';
import { loadCombatCheckpoint } from './combatCheckpoint.js';
import { campaignDowntimeReason, ensureHospitalCareState } from './hospitalCare.js';

export default function IntegratedTraining({ run, onChange, onClose }) {
  const [report, setReport] = useState(null);
  const [advanced, setAdvanced] = useState(false);
  const [error, setError] = useState('');
  const resolving = useRef(false);
  const prepared = ensureIntegratedRun(ensureHospitalCareState(run));
  const battlePending = !!loadCombatCheckpoint(run);
  const blocked = campaignDowntimeReason(run, { battlePending });
  const complete = schedule => {
    if (resolving.current || blocked) return;
    resolving.current = true;
    try {
      const result = resolveIntegratedTraining(prepared, schedule);
      onChange(result.run);
      setReport(result.report);
    } catch (failure) { setError(failure.message); resolving.current = false; }
  };
  if (blocked) return <div className="m6-training-overlay"><section className="m6-training-message"><h1>{battlePending ? 'Battle in progress' : 'Assignment in progress'}</h1><p>{blocked}</p><button onClick={onClose}>Return to Hub</button></section></div>;
  if (advanced) return <UnifiedTraining run={prepared} initialMode="mastery" onChange={onChange} onClose={() => setAdvanced(false)}/>;
  return <div className="m6-training-overlay">
    {error && <div className="m6-training-error" role="alert">{error}</div>}
    {report ? <TrainingResultsScreen run={prepared} report={report} onContinue={onClose}/>
      : <TrainingPlanScreen run={prepared} onBack={onClose} onComplete={complete} onAdvanced={() => setAdvanced(true)}/>}
  </div>;
}
