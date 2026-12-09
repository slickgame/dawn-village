import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { makeEarthWallPractice } from './earthWallPractice.js';

function EarthWallGuide() {
  return <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div>
      <strong>Earth Wall · Reed Islet prototype</strong>
      <p>On Rin’s opening turn, choose <b>Techniques → Browse All → Ninjutsu → Earth Wall</b>. Aim at an empty soil tile such as <b>E8</b> or <b>G8</b>, then confirm the cast.</p>
      <p>Compare the dry gravel at <b>H6</b>, timber bridge at <b>C7</b>, walkable shallows at <b>H7</b>, and rough current at <b>G7</b>. The technique will explain which tiles can support a wall.</p>
      <p>Reset Practice restores the opening. Campaign saves, supplies, and rewards are not changed.</p>
    </div>
  </details>;
}

export default function EarthWallPreview() {
  const [revision, setRevision] = useState(0);
  const { run, battle } = useMemo(() => makeEarthWallPractice(), [revision]);
  return <div className="earth-wall-preview" data-earth-wall-preview="">
    <CombatSandbox key={revision} run={run} initialCheckpoint={{ battle }} onClose={() => window.location.assign(import.meta.env.BASE_URL)}
      practice={{ onReset: () => setRevision(current => current + 1), hint: <EarthWallGuide /> }} />
  </div>;
}
