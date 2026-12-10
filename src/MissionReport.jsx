import React, { useMemo, useState } from 'react';
import MissionDebriefC from './MissionDebriefC.jsx';
import {
  acknowledgeMissionReport,
  buildMissionReport,
  finalizeMission,
} from './missionPersistence.js';

export default function MissionReport({ run, onChange, onClose }) {
  const report = useMemo(() => buildMissionReport(run), [run]);
  const [error, setError] = useState('');
  if (!report) return null;

  const fileReport = () => {
    const result = finalizeMission(run);
    if (!result.ok) {
      setError(result.reason || 'Unable to finalize mission.');
      return;
    }
    setError('');
    onChange?.(result.run);
  };

  const returnToBoard = () => {
    onChange?.(acknowledgeMissionReport(run));
  };

  const returnToVillage = () => {
    returnToBoard();
    onClose?.();
  };

  return (
    <MissionDebriefC
      key={report.id}
      run={run}
      report={report}
      finalized={Boolean(report.finalized)}
      error={error}
      onFile={fileReport}
      onReviewLater={onClose}
      onMissionBoard={returnToBoard}
      onReturnToVillage={returnToVillage}
    />
  );
}
