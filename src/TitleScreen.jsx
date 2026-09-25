import React, { useEffect, useRef, useState } from 'react';
import './title-screen.css';

const ART = `${import.meta.env.BASE_URL}images/title/`;
const PREFERENCES_KEY = 'dawn-village-title-preferences-v1';

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFERENCES_KEY));
    return { largeText: saved?.largeText === true, reduceMotion: saved?.reduceMotion === true };
  } catch { return { largeText: false, reduceMotion: false }; }
}

function TitleDialog({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog.showModal();
    return () => { dialog.close(); previous?.focus?.(); };
  }, []);
  return <dialog ref={ref} className="dv-title-dialog" aria-labelledby="dv-title-dialog-heading"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="dv-title-dialog-top">
      <h2 id="dv-title-dialog-heading">{title}</h2>
      <button type="button" onClick={onClose} aria-label="Close dialog" autoFocus>×</button>
    </div>
    {children}
  </dialog>;
}

export default function TitleScreen({ onNew, onContinue, savedRun }) {
  const hasSave = !!savedRun;
  const initialOption = hasSave ? 0 : 1;
  const [selected, setSelected] = useState(initialOption);
  const [dialog, setDialog] = useState(null);
  const [preferences, setPreferences] = useState(readPreferences);
  const [preferenceError, setPreferenceError] = useState('');
  const buttons = useRef([]);
  useEffect(() => { setSelected(initialOption); }, [initialOption]);

  const changePreference = (key, value) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next)); setPreferenceError(''); }
    catch { setPreferenceError('Your setting is active, but could not be saved for next time.'); }
  };
  const choices = [
    { label: 'Continue', disabled: !hasSave, action: onContinue },
    { label: 'New Game', action: () => hasSave ? setDialog('new') : onNew() },
    { label: 'Load Game', disabled: !hasSave, action: () => setDialog('load') },
    { label: 'Settings', action: () => setDialog('settings') }
  ];
  const handleNavigation = event => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const available = choices.map((choice, index) => choice.disabled ? -1 : index).filter(index => index >= 0);
    const focused = buttons.current.indexOf(document.activeElement);
    const current = Math.max(0, available.indexOf(focused >= 0 ? focused : selected));
    const index = event.key === 'Home' ? available[0] : event.key === 'End' ? available.at(-1)
      : available[(current + (event.key === 'ArrowDown' ? 1 : -1) + available.length) % available.length];
    buttons.current[index]?.focus();
  };

  return <main className={`dv-title${preferences.largeText ? ' dv-title-large' : ''}${preferences.reduceMotion ? ' dv-title-still' : ''}`}>
    <img className="dv-title-scene" src={`${ART}gate-background.webp`} alt="" fetchPriority="high" />
    <div className="dv-title-shade" aria-hidden="true" />
    <div className="dv-title-content">
      <h1 className="dv-title-heading"><img src={`${ART}title-logo.webp`} alt="Village in the Dawn" /></h1>
      <nav className="dv-title-menu" aria-label="Main menu" onKeyDown={handleNavigation}
        onPointerLeave={() => {
          const focused = buttons.current.indexOf(document.activeElement);
          setSelected(focused >= 0 ? focused : initialOption);
        }}>
        <div className="dv-title-selection" style={{ '--selected': selected }} aria-hidden="true">
          <img src={`${ART}selection-brush.webp`} alt="" />
        </div>
        {choices.map((choice, index) => <button key={choice.label} type="button"
          ref={element => { buttons.current[index] = element; }} disabled={choice.disabled}
          className={`dv-title-option${index === selected ? ' is-selected' : ''}`}
          onPointerEnter={() => { if (!choice.disabled) setSelected(index); }}
          onFocus={() => setSelected(index)} onClick={choice.action}>
          {choice.label}
        </button>)}
      </nav>
      {!hasSave && <p className="dv-title-save-hint">Your story begins with a new game.</p>}
    </div>

    {dialog === 'new' && <TitleDialog title="Begin a new game?" onClose={() => setDialog(null)}>
      <p>Your current campaign will be replaced when you finish creating your new assignment.</p>
      <p>You can return from character creation to keep playing your current squad.</p>
      <div className="dv-title-dialog-actions">
        <button type="button" onClick={() => setDialog(null)}>Keep current game</button>
        <button type="button" className="dv-title-dialog-primary" onClick={onNew}>Create new assignment</button>
      </div>
    </TitleDialog>}

    {dialog === 'load' && <TitleDialog title="Load Game" onClose={() => setDialog(null)}>
      <p className="dv-title-dialog-muted">Current campaign · Saved on this device</p>
      <div className="dv-title-save-card">
        <h3>{savedRun?.squadNumber ? `Squad ${savedRun.squadNumber}` : 'Your squad'}</h3>
        <p>Day {savedRun?.day || 1}{savedRun?.jonin?.name ? ` · ${savedRun.jonin.name}` : ''}</p>
        <p>{savedRun?.squad?.map(member => member.name).join(' · ') || 'Assignment in progress'}</p>
      </div>
      <div className="dv-title-dialog-actions">
        <button type="button" onClick={() => setDialog(null)}>Back</button>
        <button type="button" className="dv-title-dialog-primary" onClick={onContinue}>Resume campaign</button>
      </div>
    </TitleDialog>}

    {dialog === 'settings' && <TitleDialog title="Settings" onClose={() => setDialog(null)}>
      <p className="dv-title-dialog-muted">Title-screen appearance</p>
      <label className="dv-title-setting"><span>Larger menu text</span><input type="checkbox"
        checked={preferences.largeText} onChange={event => changePreference('largeText', event.target.checked)} /></label>
      <label className="dv-title-setting"><span>Reduce menu motion</span><input type="checkbox"
        checked={preferences.reduceMotion} onChange={event => changePreference('reduceMotion', event.target.checked)} /></label>
      {preferenceError && <p role="status">{preferenceError}</p>}
      <div className="dv-title-dialog-actions"><button type="button" onClick={() => setDialog(null)}>Done</button></div>
    </TitleDialog>}
  </main>;
}
