import React, { useState } from 'react';
import AppM2 from './AppM2.jsx';
import CombatSandbox from './CombatSandbox.jsx';
import { ensureRunDevelopment } from './training.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import './m3.css';
import './m3-1.css';
import './m3-2.css';

const SAVE_KEY = 'dawn-village-m1-save';

function loadSavedRun() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY));
    return save?.run ? ensurePrototypeVisuals(ensureRunDevelopment(save.run)) : null;
  } catch {
    return null;
  }
}

export default function AppM3() {
  const [combatOpen, setCombatOpen] = useState(false);
  const [combatRun, setCombatRun] = useState(null);

  const openCombat = () => {
    setCombatRun(loadSavedRun());
    setCombatOpen(true);
  };

  return (
    <>
      <AppM2 />
      <button className="m3-launcher" onClick={openCombat} type="button">
        <span>M3</span>
        Combat Test
      </button>
      {combatOpen && <CombatSandbox run={combatRun} onClose={() => setCombatOpen(false)} />}
    </>
  );
}
