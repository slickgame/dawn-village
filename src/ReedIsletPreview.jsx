import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { makeReedIsletPractice } from './reedIsletPreview.js';

function ReedIsletGuide() {
  return <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div>
      <strong>Reed Crossing · Reed Islet</strong>
      <p>Defeat the Reed Lookout and Toll Enforcer to clear the footbridge. Both the dry bridge and walkable shallows offer ways across.</p>
      <p>Fire fizzles against targets in the shallows. The deep channel blocks movement, and the bridge and islet stay dry.</p>
      <p>Reset Practice restores the opening formation. No campaign save, injury, supply, or reward is changed.</p>
      <p><a href="?preview=combat&amp;scenario=lantern-run">Compare Lantern Run</a></p>
    </div>
  </details>;
}

export default function ReedIsletPreview() {
  const [revision, setRevision] = useState(0);
  const run = useMemo(() => makeReedIsletPractice(), [revision]);
  // Unlike campaign combat, practice passes no save, checkpoint or result callbacks.
  return <div className="reed-islet-preview" data-reed-islet-preview="">
    <CombatSandbox key={revision} run={run} onClose={() => window.location.assign(import.meta.env.BASE_URL)}
      practice={{ onReset: () => setRevision(current => current + 1), hint: <ReedIsletGuide /> }} />
  </div>;
}
