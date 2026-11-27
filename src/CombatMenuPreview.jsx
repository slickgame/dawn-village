import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { combatPracticeCast, makeCombatMenuPractice } from './combatMenuPractice.js';

export default function CombatMenuPreview() {
  const [revision, setRevision] = useState(0);
  const { run, battle } = useMemo(() => makeCombatMenuPractice(), [revision]);
  const cast = combatPracticeCast(battle);
  const reset = () => setRevision(value => value + 1);
  const exit = () => { window.location.assign(window.location.pathname); };
  const hint = <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div><strong>Combat Menu Practice</strong>
      <p>Try moving Ren to B7, then confirm the move and aim a technique. Undo Move brings Ren back to the starting tile before you act.</p>
      {cast && <p>Open Techniques, then Ninjutsu and select {cast.label}. The purple projected cast appears before you commit. Choose a legal tile and confirm to see it become pending in the turn order.</p>}
      <p>Reset Practice restarts this encounter. Campaign saves are not read or changed.</p>
    </div>
  </details>;
  return <CombatSandbox key={revision} run={run} initialCheckpoint={{ battle }} onClose={exit}
    practice={{ onReset: reset, hint }}/>;
}
