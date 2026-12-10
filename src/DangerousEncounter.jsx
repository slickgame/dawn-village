import React, { useState } from 'react';
import { missionFieldLeaderName, missionIncludesShinobi } from './missionDeployment.js';
import {
  attemptDangerousWithdrawal,
  beginDangerousEncounter,
  continueAfterDangerousEncounter
} from './missionEncounter.js';

export default function DangerousEncounter({ run, onChange, onOpenCombat, onClose }) {
  const mission = run?.missions?.activeMission;
  const encounter = mission?.encounterState;
  const [message, setMessage] = useState('');
  if (!mission || !encounter) return null;
  const hasJonin = missionIncludesShinobi(run, 'player-jonin');
  const leader = mission.deployment?.leaderId ? missionFieldLeaderName(run) : 'The Jōnin';

  if (encounter.status === 'combat') {
    return (
      <section className="m40c-danger-panel combat-ready">
        <p className="m40c-eyebrow">Dangerous Encounter</p>
        <h1>{encounter.spec?.title || 'Unexpected Shinobi Contact'}</h1>
        <p>The squad is committed. The opposition exceeds the threat described in the briefing.</p>
        <div className="m40c-danger-actions"><button type="button" onClick={() => onOpenCombat?.(run)}>Enter Combat</button></div>
      </section>
    );
  }

  if (encounter.status === 'victory') {
    return (
      <section className="m40c-danger-panel aftermath victory">
        <p className="m40c-eyebrow">Danger Cleared</p>
        <h1>The squad survived the escalation.</h1>
        <p>The hostile shinobi are no longer blocking the route. The mission can continue, but the original briefing was clearly wrong.</p>
        <div className="m40c-danger-actions"><button type="button" onClick={() => onChange?.(continueAfterDangerousEncounter(run))}>Continue Mission</button></div>
      </section>
    );
  }

  if (encounter.status === 'defeat') {
    return (
      <section className="m40c-danger-panel aftermath defeat">
        <p className="m40c-eyebrow">Squad Overwhelmed</p>
        <h1>The mission has failed.</h1>
        <p>Permanent injury/death is still disabled. M4.0D will turn this result into a persistent mission report and consequences.</p>
        <div className="m40c-danger-actions"><button type="button" onClick={onClose}>Return to Game</button></div>
      </section>
    );
  }

  if (encounter.status === 'withdrawn') {
    return (
      <section className="m40c-danger-panel aftermath withdrawn">
        <p className="m40c-eyebrow">Emergency Withdrawal</p>
        <h1>{leader} gets the squad out.</h1>
        <p>The mission is abandoned, but the Genin avoid a fight against opposition far beyond the briefing. M4.0D will score this as a retreat rather than a combat loss.</p>
        <div className="m40c-danger-actions"><button type="button" onClick={onClose}>Return to Game</button></div>
      </section>
    );
  }

  const start = preparation => {
    const result = beginDangerousEncounter(run, preparation);
    if (!result.ok) { setMessage(result.reason || 'Unable to begin encounter.'); return; }
    onChange?.(result.run);
  };

  const withdraw = () => {
    const result = attemptDangerousWithdrawal(run);
    if (!result.ok) { setMessage(result.reason || 'Unable to withdraw.'); return; }
    setMessage(result.success ? `Withdrawal succeeds (${result.chance}% estimated chance).` : `Withdrawal fails (${result.chance}% estimated chance). The hostile shinobi close the distance.`);
    onChange?.(result.run);
  };

  return (
    <section className="m40c-danger-panel reveal">
      <div className="m40c-threat-mark">!</div>
      <p className="m40c-eyebrow">Mission Escalation</p>
      <h1>This is not the mission Dawn was briefed for.</h1>
      <p>{encounter.detectedEarly
        ? 'Your earlier field work gives the squad a few precious moments of warning. The chakra presence ahead is disciplined and far stronger than ordinary criminals.'
        : 'The hostile shinobi reveal themselves with almost no warning. Their movement and chakra control immediately mark them as professionals.'}</p>
      <div className="m40c-reveal-grid">
        <div><span>Posted mission</span><b>{mission.rank}-Rank · {mission.archetypeLabel}</b></div>
        <div><span>Intel gathered</span><b>{mission.fieldState?.intel || 0}</b></div>
        <div><span>Squad readiness</span><b>{mission.fieldState?.readiness || 0}</b></div>
        <div><span>Advance warning</span><b>{encounter.detectedEarly ? 'Yes' : 'No'}</b></div>
      </div>
      <div className="m40c-rule-callout">{hasJonin
        ? 'The Jōnin can take point and draw attention away from the Genin.'
        : 'The field cell faces the same opposition without Jōnin backup.'}</div>
      {message && <p className="m40c-message">{message}</p>}
      <div className="m40c-prep-grid">
        {hasJonin
          ? <button type="button" onClick={() => start('jonin-lead')}><b>Jonin Takes Point</b><span>The Jōnin begins guarded and draws the opponent’s attention.</span></button>
          : <button type="button" onClick={() => start('none')}><b>Face the Opposition</b><span>{leader} commits the field cell to the encounter.</span></button>}
        <button type="button" disabled={!encounter.detectedEarly} onClick={() => start('defensive-formation')}><b>Defensive Formation</b><span>{encounter.detectedEarly ? 'Use the warning to start the entire squad braced for the first exchange.' : 'Requires advance warning from field intelligence.'}</span></button>
        <button type="button" onClick={withdraw}><b>Attempt Emergency Withdrawal</b><span>Try to get the Genin/client away instead of proving the squad can win. Intel, readiness, and early detection improve the chance.</span></button>
      </div>
    </section>
  );
}
