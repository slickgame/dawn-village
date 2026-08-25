import React, { useMemo, useState } from 'react';
import { getGeninAssets, getGeninBattleAsset } from './geninAssets.js';
import './battlePreview.css';

const BATTLE_STATES = [
  'idle', 'attack', 'dodge', 'guard', 'handSign', 'hitLight',
  'hitHeavy', 'exhausted', 'knockedDown', 'ko', 'victory'
];

const STATE_LABELS = {
  idle: 'Idle',
  attack: 'Attack',
  dodge: 'Dodge',
  guard: 'Guard',
  handSign: 'Hand Sign',
  hitLight: 'Hit — Light',
  hitHeavy: 'Hit — Heavy',
  exhausted: 'Low HP',
  knockedDown: 'Knocked Down',
  ko: 'KO',
  victory: 'Victory'
};

function getRequestedAsset(student, perspective, state) {
  const artSetId = student.visualProfile?.artSetId;
  return getGeninAssets(artSetId)?.battle?.[perspective]?.[state] || null;
}

function BattleFigure({ student, perspective, state, selected, onSelect }) {
  const artSetId = student.visualProfile?.artSetId;
  const requestedAsset = getRequestedAsset(student, perspective, state);
  const resolvedAsset = getGeninBattleAsset(artSetId, perspective, state);
  const fellBack = state !== 'idle' && !requestedAsset && !!resolvedAsset;

  return (
    <button
      type="button"
      className={`battle-figure ${selected ? 'selected' : ''}`}
      onClick={onSelect}
      aria-label={`Select ${student.name}`}
    >
      <div className="battle-figure-art">
        {resolvedAsset ? (
          <img src={resolvedAsset} alt="" draggable="false" />
        ) : (
          <div className="battle-figure-missing">No art</div>
        )}
      </div>
      <strong>{student.name}</strong>
      <span>{STATE_LABELS[state]}</span>
      {fellBack && <em>idle fallback</em>}
    </button>
  );
}

export default function BattleArtPreview({ run, onBack }) {
  const [perspective, setPerspective] = useState('rear');
  const [selectedId, setSelectedId] = useState(run.squad[0]?.id || null);
  const [states, setStates] = useState(() => Object.fromEntries(run.squad.map(student => [student.id, 'idle'])));

  const selected = useMemo(
    () => run.squad.find(student => student.id === selectedId) || run.squad[0],
    [run.squad, selectedId]
  );

  const selectedState = selected ? states[selected.id] || 'idle' : 'idle';
  const requested = selected ? getRequestedAsset(selected, perspective, selectedState) : null;
  const resolved = selected ? getGeninBattleAsset(selected.visualProfile?.artSetId, perspective, selectedState) : null;
  const selectedUsesFallback = !!selected && selectedState !== 'idle' && !requested && !!resolved;

  const setSelectedState = nextState => {
    if (!selected) return;
    setStates(current => ({ ...current, [selected.id]: nextState }));
  };

  return (
    <main className="shell battle-preview-page">
      <header className="topbar">
        <button className="ghost" onClick={onBack}>← Squad</button>
        <div className="battle-preview-brand">DAWN VILLAGE · COMBAT STAGING</div>
        <span className="prototype-pill">ART TEST</span>
      </header>

      <section className="battle-preview-heading">
        <div>
          <p className="eyebrow">Training Ground · Visual Integration</p>
          <h1>Battle Staging Preview</h1>
          <p>Preview the current squad with the real battle-pose registry before combat rules are wired in.</p>
        </div>
        <div className="perspective-toggle" aria-label="Battle perspective">
          <button className={perspective === 'rear' ? 'active' : ''} onClick={() => setPerspective('rear')}>Rear</button>
          <button className={perspective === 'front' ? 'active' : ''} onClick={() => setPerspective('front')}>Front</button>
        </div>
      </section>

      <section className="battle-stage">
        <div className="enemy-rank" aria-label="Placeholder enemy formation">
          {[1, 2, 3].map(enemy => (
            <div className="enemy-placeholder" key={enemy}>
              <div className="enemy-head" />
              <div className="enemy-body" />
              <span>Enemy {enemy}</span>
            </div>
          ))}
        </div>

        <div className="battle-ground-line"><span>ENGAGEMENT LINE</span></div>

        <div className="ally-rank">
          {run.squad.map(student => (
            <BattleFigure
              key={student.id}
              student={student}
              perspective={perspective}
              state={states[student.id] || 'idle'}
              selected={student.id === selected?.id}
              onSelect={() => setSelectedId(student.id)}
            />
          ))}
        </div>
      </section>

      {selected && (
        <section className="battle-preview-controls">
          <div className="battle-control-heading">
            <div>
              <p className="eyebrow">Selected Genin</p>
              <h2>{selected.name}</h2>
            </div>
            <div className={`asset-status ${selectedUsesFallback ? 'fallback' : resolved ? 'ready' : 'missing'}`}>
              {selectedUsesFallback ? 'Missing state · showing idle' : resolved ? 'Mapped asset' : 'No mapped asset'}
            </div>
          </div>

          <div className="battle-state-grid">
            {BATTLE_STATES.map(state => {
              const exactAsset = getRequestedAsset(selected, perspective, state);
              return (
                <button
                  type="button"
                  key={state}
                  className={`${selectedState === state ? 'selected' : ''} ${exactAsset ? 'available' : 'unavailable'}`}
                  onClick={() => setSelectedState(state)}
                >
                  <strong>{STATE_LABELS[state]}</strong>
                  <span>{exactAsset ? 'available' : 'fallback'}</span>
                </button>
              );
            })}
          </div>

          <p className="battle-preview-note">
            Rear is the intended player-squad perspective for the eventual combat screen. Front view is included here to inspect the alternate pose library. Missing requested states deliberately fall back to that Genin's idle art instead of breaking the screen.
          </p>
        </section>
      )}
    </main>
  );
}
