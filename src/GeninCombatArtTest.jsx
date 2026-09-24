import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  GENIN_VISUAL_LIBRARY,
  PROTOTYPE_VISUAL_ORDER,
  getGeninBattleAsset,
  getGeninPortrait
} from './geninAssets.js';
import './m4-genin-art-test.css';

const REAR_STATES = Object.freeze([
  ['idle', 'Idle'],
  ['attack', 'Attack'],
  ['dodge', 'Dodge'],
  ['guard', 'Guard'],
  ['handSign', 'Hand Sign'],
  ['hitLight', 'Light Hit'],
  ['hitHeavy', 'Heavy Hit'],
  ['exhausted', 'Exhausted'],
  ['knockedDown', 'Knocked Down'],
  ['ko', 'KO'],
  ['victory', 'Victory']
]);

function nextIndex(index, delta, length) {
  return (index + delta + length) % length;
}

function LauncherButton({ onOpen }) {
  const [panel, setPanel] = useState(() => document.querySelector('.m4-dev-panel'));

  useEffect(() => {
    const refresh = () => setPanel(document.querySelector('.m4-dev-panel'));
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  if (!panel) return null;
  return createPortal(
    <button type="button" onClick={onOpen}>Genin Art Test</button>,
    panel
  );
}

function ArtTestOverlay({ onClose }) {
  const [artIndex, setArtIndex] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [motion, setMotion] = useState(true);
  const sequenceTimer = useRef(null);
  const [stateIndex, setStateIndex] = useState(0);
  const [scale, setScale] = useState(100);
  const [showGuides, setShowGuides] = useState(true);
  const [failed, setFailed] = useState(false);

  const artId = PROTOTYPE_VISUAL_ORDER[artIndex];
  const [state, stateLabel] = REAR_STATES[stateIndex];
  const artLabel = GENIN_VISUAL_LIBRARY[artId]?.sourceName || artId;
  const asset = getGeninBattleAsset(artId, 'rear', state);
  const portrait = getGeninPortrait(artId, 'neutral');

  const shortcutText = useMemo(() => '←/→ pose · ↑/↓ Genin · Esc close', []);

  useEffect(() => {
    setFailed(false);
  }, [asset]);

  useEffect(() => {
    if (!playing) return;
    // A single pass, one pose file at a time. Starts with breathing and ends at rest.
    const sequence = [['idle', 1800], ['attack', 900], ['idle', 600], ['handSign', 1400], ['guard', 850], ['hitLight', 650], ['dodge', 650], ['hitHeavy', 700], ['exhausted', 1400], ['knockedDown', 650], ['ko', 1300], ['idle', 600]];
    let index = 0;
    const step = () => {
      if (index === sequence.length) { setPlaying(false); return; }
      const [pose, duration] = sequence[index++];
      setStateIndex(REAR_STATES.findIndex(([id]) => id === pose));
      sequenceTimer.current = setTimeout(step, duration);
    };
    step();
    return () => clearTimeout(sequenceTimer.current);
  }, [playing, artIndex]);

  useEffect(() => {
    const onKey = event => {
      if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(event.target.tagName) && event.key !== 'Escape') return;
      if (event.key.startsWith('Arrow')) { event.preventDefault(); setPlaying(false); }
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') setStateIndex(index => nextIndex(index, -1, REAR_STATES.length));
      if (event.key === 'ArrowRight') setStateIndex(index => nextIndex(index, 1, REAR_STATES.length));
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setArtIndex(index => nextIndex(index, -1, PROTOTYPE_VISUAL_ORDER.length));
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setArtIndex(index => nextIndex(index, 1, PROTOTYPE_VISUAL_ORDER.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="m4-arttest-backdrop" role="dialog" aria-modal="true" aria-label="Genin rear combat art test">
      <main className="m4-arttest-shell">
        <header className="m4-arttest-header">
          <div>
            <p>DEV · GENIN ART INTEGRATION</p>
            <h1>Rear Combat State Test</h1>
            <span>All nine curated Genin · 11 required player-facing rear states</span>
          </div>
          <div className="m4-arttest-header-actions">
            <small>{shortcutText}</small>
            <button type="button" onClick={onClose} aria-label="Close art test">×</button>
          </div>
        </header>

        <section className="m4-arttest-character-strip" aria-label="Choose Genin art set">
          {PROTOTYPE_VISUAL_ORDER.map((id, index) => {
            const name = GENIN_VISUAL_LIBRARY[id]?.sourceName || id;
            const thumb = getGeninPortrait(id, 'neutral');
            return (
              <button
                key={id}
                type="button"
                className={index === artIndex ? 'active' : ''}
                onClick={() => { setPlaying(false); setArtIndex(index); }}
              >
                {thumb && <img src={thumb} alt="" />}
                <span>{name}</span>
              </button>
            );
          })}
        </section>

        <div className="m4-arttest-body">
          <section className="m4-arttest-stage-card">
            <div className="m4-arttest-stage-heading">
              <div>
                <p>PLAYER-SIDE COMBAT READ</p>
                <h2>{artLabel} · {stateLabel}</h2>
              </div>
              <span>{stateIndex + 1} / {REAR_STATES.length}</span>
            </div>

            <div className={`m4-arttest-stage ${showGuides ? 'show-guides' : ''}`}>
              <div className="m4-arttest-horizon" />
              <div className="m4-arttest-road" />
              <div className="m4-arttest-enemy enemy-a"><i /></div>
              <div className="m4-arttest-enemy enemy-b"><i /></div>
              <div className="m4-arttest-enemy enemy-c"><i /></div>
              <div className="m4-arttest-player-slot">
                <div key={`${artId}-${state}-${motion}`} className="m4-motion" data-enabled={motion} data-pose={state} data-motion="preview">
                {!failed && asset
                  ? <img
                      key={asset}
                      src={asset}
                      alt={`${artLabel} rear ${stateLabel}`}
                      style={{ '--art-scale': scale / 100 }}
                      onError={() => setFailed(true)}
                    />
                  : <div className="m4-arttest-error">Asset failed to load</div>}
                </div>
              </div>
              {showGuides && <>
                <div className="m4-arttest-safe safe-player">PLAYER SAFE AREA</div>
                <div className="m4-arttest-safe safe-target">TARGET ZONE</div>
              </>}
            </div>

            <div className="m4-arttest-state-strip" aria-label="Choose rear combat state">
              {REAR_STATES.map(([id, label], index) => (
                <button
                  key={id}
                  type="button"
                  className={index === stateIndex ? 'active' : ''}
                  onClick={() => { setPlaying(false); setStateIndex(index); }}
                >
                  <span>{String(index + 1).padStart(2, '0')}</span>{label}
                </button>
              ))}
            </div>
          </section>

          <aside className="m4-arttest-inspector">
            <section>
              <p>CURRENT ASSET</p>
              <div className="m4-arttest-id-row">
                {portrait && <img src={portrait} alt="" />}
                <div><b>{artLabel}</b><span>{stateLabel}</span></div>
              </div>
              <code>{asset || 'No mapped asset'}</code>
            </section>

            <section>
              <p>ANIMATION REVIEW</p>
              <div className="m4-arttest-motion-controls">
                <button type="button" onClick={() => setPlaying(value => !value)}>{playing ? 'Stop sequence' : 'Play sequence'}</button>
                <button type="button" aria-pressed={motion} onClick={() => setMotion(value => !value)}>{motion ? 'Motion on' : 'Motion off'}</button>
              </div>
              <p>DISPLAY CHECKS</p>
              <label>
                Combat scale
                <input
                  type="range"
                  min="75"
                  max="125"
                  step="1"
                  value={scale}
                  onChange={event => setScale(Number(event.target.value))}
                />
                <b>{scale}%</b>
              </label>
              <label className="m4-arttest-check">
                <input type="checkbox" checked={showGuides} onChange={event => setShowGuides(event.target.checked)} />
                Show placement guides
              </label>
            </section>

            <section>
              <p>WHAT TO REVIEW</p>
              <ul>
                <li>Character identity stays consistent between states.</li>
                <li>Feet and body stay inside the player combat area.</li>
                <li>Pose reads clearly from the rear at gameplay scale.</li>
                <li>Attack direction points toward the opposition.</li>
                <li>Light hit, heavy hit, knockdown and KO remain distinct.</li>
                <li>No clipping, unexpected opaque background, or excessive empty padding.</li>
              </ul>
            </section>

            <div className="m4-arttest-cycle">
              <button type="button" onClick={() => { setPlaying(false); setStateIndex(index => nextIndex(index, -1, REAR_STATES.length)); }}>← Previous Pose</button>
              <button type="button" onClick={() => { setPlaying(false); setStateIndex(index => nextIndex(index, 1, REAR_STATES.length)); }}>Next Pose →</button>
            </div>
          </aside>
        </div>
      </main>
    </div>,
    document.body
  );
}

export default function GeninCombatArtTest() {
  const [open, setOpen] = useState(false);
  return <>
    <LauncherButton onOpen={() => setOpen(true)} />
    {open && <ArtTestOverlay onClose={() => setOpen(false)} />}
  </>;
}

