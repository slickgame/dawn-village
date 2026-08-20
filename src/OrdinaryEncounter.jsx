import React from 'react';
import { continueAfterOrdinaryEncounter } from './ordinaryEncounter.js';

export default function OrdinaryEncounter({ run, onChange, onOpenCombat, onClose }) {
  const mission = run?.missions?.activeMission;
  const state = mission?.ordinaryEncounterState;
  if (!mission || !state) return null;

  if (state.status === 'combat') {
    return (
      <section className="m41a-ordinary-panel combat-ready">
        <p className="m41a-eyebrow">Expected-Threat Encounter</p>
        <h1>{state.spec?.title || 'Field Encounter'}</h1>
        <p>This opposition fits the posted mission’s expected danger. The Jonin is still much stronger than the Genin, but this is the kind of threat the squad is supposed to learn to handle together.</p>
        <div className="m41a-ordinary-grid">
          <div><span>Posted rank</span><b>{mission.rank}-Rank</b></div>
          <div><span>Enemies</span><b>{state.spec?.enemyCount || 1}</b></div>
          <div><span>Preparation</span><b>{state.preparation === 'prepared' ? 'Prepared approach' : 'Standard formation'}</b></div>
          <div><span>Terrain</span><b>{mission.terrain}</b></div>
        </div>
        <div className="m41a-ordinary-actions"><button type="button" onClick={() => onOpenCombat?.(run)}>Enter Combat</button></div>
      </section>
    );
  }

  if (state.status === 'victory') {
    return (
      <section className="m41a-ordinary-panel aftermath victory">
        <p className="m41a-eyebrow">Encounter Cleared</p>
        <h1>The squad controls the route again.</h1>
        <p>The fight is recorded as a normal mission encounter. Remaining HP, Chakra, items, and projectile supplies stay exactly where combat left them.</p>
        <div className="m41a-ordinary-actions"><button type="button" onClick={() => onChange?.(continueAfterOrdinaryEncounter(run))}>Continue Mission</button></div>
      </section>
    );
  }

  if (state.status === 'defeat') {
    return (
      <section className="m41a-ordinary-panel aftermath defeat">
        <p className="m41a-eyebrow">Mission Failure</p>
        <h1>The squad is overwhelmed.</h1>
        <p>This was not a hidden escalation; the squad was defeated by opposition within the mission’s expected threat band. Permanent injury and death remain disabled for the prototype.</p>
        <div className="m41a-ordinary-actions"><button type="button" onClick={onClose}>Return to Game</button></div>
      </section>
    );
  }

  return null;
}
