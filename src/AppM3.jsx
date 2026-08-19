import React, { useState } from 'react';
import AppM2 from './AppM2.jsx';
import CombatSandbox from './CombatSandbox.jsx';
import EquipmentManager from './EquipmentManager.jsx';
import { ensureRunDevelopment } from './training.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { ensureEquipmentState } from './equipment.js';
import './m3.css';
import './m3-1.css';
import './m3-2.css';
import './m3-2d.css';

const SAVE_KEY = 'dawn-village-m1-save';

function hydrateM3Run(run) {
  return run ? ensurePrototypeVisuals(ensureEquipmentState(ensureRunDevelopment(run))) : null;
}

function loadSavedRun() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY));
    return save?.run ? hydrateM3Run(save.run) : null;
  } catch {
    return null;
  }
}

function persistRun(run) {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, run }));
  } catch {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ screen: 'squad', run }));
  }
}

export default function AppM3() {
  const [combatOpen, setCombatOpen] = useState(false);
  const [combatRun, setCombatRun] = useState(null);
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [equipmentRun, setEquipmentRun] = useState(null);

  const openCombat = () => {
    setCombatRun(loadSavedRun());
    setCombatOpen(true);
  };

  const openEquipment = () => {
    setEquipmentRun(loadSavedRun());
    setEquipmentOpen(true);
  };

  const updateEquipment = nextRun => {
    const hydrated = hydrateM3Run(nextRun);
    setEquipmentRun(hydrated);
    persistRun(hydrated);
  };

  return (
    <>
      <AppM2 />
      <button className="m32d-launcher" onClick={openEquipment} type="button">
        <span>M3.2D</span>
        Equipment
      </button>
      <button className="m3-launcher" onClick={openCombat} type="button">
        <span>M3</span>
        Combat Test
      </button>
      {equipmentOpen && equipmentRun && <EquipmentManager run={equipmentRun} onChange={updateEquipment} onClose={() => setEquipmentOpen(false)} />}
      {combatOpen && <CombatSandbox run={combatRun} onClose={() => setCombatOpen(false)} />}
    </>
  );
}
