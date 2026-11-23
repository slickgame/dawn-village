import React, {useState} from 'react';
import {ATTRIBUTES} from './gameData.js';
import {CREATION_RULES as RULES, attributeCost} from './joninCreation.js';
import {Crest} from './missionPresentation.jsx';
import './jonin-identity.css';

const SHORT_STEPS = ['Identity', 'Disciplines', 'Chakra Nature', 'Techniques', 'Final Review'];
const EXPLANATIONS = {
  Vitality: 'Increases maximum health and physical staying power.',
  Strength: 'Increases contact damage from physical strikes and weapons.',
  Agility: 'Supports turn speed, evasion, and physical precision.',
  Chakra: 'Increases maximum chakra reserves.',
  Control: 'Supports precise chakra use, technique execution, and ranged jutsu damage.',
  Perception: 'Helps spot traps while scouting and analyze opponents in combat.',
  Resolve: 'Improves genjutsu effectiveness and resistance to illusions.',
};

export function JoninCreatorHeader({steps, activeStep, onStep, onBack, heading, title = 'Create your Jōnin'}) {
  return (
    <header className="jci-header">
      <div className="jci-brand">
        {onBack
          ? <button type="button" className="jci-brand-mark" aria-label="Back to title" onClick={onBack}><Crest /></button>
          : <span className="jci-brand-mark"><Crest /></span>}
        {heading ? <h1 ref={heading} tabIndex={-1}>{title}</h1> : <span>{title}</span>}
      </div>
      <nav className="jci-steps" aria-label="Creator steps">
        {steps.map((step, index) => (
          <button key={step} type="button" aria-current={index === activeStep ? 'step' : undefined}
            aria-label={`${String(index + 1).padStart(2, '0')} ${step}`} onClick={() => onStep(index)}>
            <b aria-hidden="true">{index + 1}</b>
            <span>{SHORT_STEPS[index]}</span>
          </button>
        ))}
      </nav>
    </header>
  );
}

export default function JoninIdentity({heading, jonin, steps, remaining, errors, onBack, onStep, onName, onAdjust, onReset}) {
  const [help, setHelp] = useState(null);

  function showHelp(attribute, source) {
    setHelp(current => {
      const sameAttribute = current?.attribute === attribute;
      if (sameAttribute && (current.source === 'press' || source === 'hover' && current.source === 'focus')) return current;
      return {attribute, source};
    });
  }

  function hideHelp(attribute, source) {
    setHelp(current => current?.attribute === attribute && (!source || current.source === source) ? null : current);
  }

  function toggleHelp(attribute) {
    setHelp(current => current?.attribute === attribute && current.source === 'press' ? null : {attribute, source: 'press'});
  }

  return (
    <main className="jc-scene jc-identity"
      onKeyDown={event => {
        if (event.key === 'Escape' && help) {
          event.stopPropagation();
          setHelp(null);
        }
      }}
      onPointerDownCapture={event => {
        if (help?.source === 'press' && !event.target.closest('.jci-attribute-name')) setHelp(null);
      }}>
      <div className="jci-overlook" aria-hidden="true" />
      <JoninCreatorHeader steps={steps} activeStep={0} onStep={onStep} />

      <div className="jci-layout">
        <section className="jci-panel" aria-labelledby="jc-identity-heading">
          <div className="jci-heading jci-rule">
            <h1 id="jc-identity-heading" ref={heading} tabIndex={-1}>Identity &amp; Attributes</h1>
          </div>

          <label className="jci-name jci-rule">
            <span>Jōnin name</span>
            <input value={jonin.name} maxLength={32} placeholder="Enter your name" onChange={event => onName(event.target.value)} />
          </label>

          <div className="jci-attribute-heading jci-rule">
            <h2>Attributes</h2>
            <div>
              <strong data-testid="attribute-budget" aria-live="polite">{remaining} / {RULES.budget} points remaining</strong>
              <p>Base {RULES.baseline} · Creation cap {RULES.cap} · 2 points above {RULES.softLimit}</p>
            </div>
          </div>

          <div className="jci-attributes">
            {ATTRIBUTES.map(attribute => {
              const value = jonin.attributes[attribute];
              const helpId = `jci-help-${attribute.toLowerCase()}`;
              const fill = Math.min(RULES.cap, Math.max(0, value)) / RULES.cap * 100;
              return (
                <div className="jci-attribute jci-rule" key={attribute}>
                  <div className="jci-attribute-name"
                    onPointerEnter={event => { if (event.pointerType === 'mouse') showHelp(attribute, 'hover'); }}
                    onPointerLeave={event => { if (event.pointerType === 'mouse') hideHelp(attribute, 'hover'); }}>
                    <button type="button" aria-describedby={helpId}
                      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) showHelp(attribute, 'focus'); }}
                      onBlur={() => hideHelp(attribute)}
                      onClick={() => toggleHelp(attribute)}>
                      {attribute} <span aria-hidden="true">i</span>
                    </button>
                    <div className="jci-attribute-tip" id={helpId} role="tooltip" hidden={help?.attribute !== attribute}>
                      <strong aria-hidden="true">{attribute}</strong>
                      <span>{EXPLANATIONS[attribute]}</span>
                      <small>Current: {value}. Creation cap: {RULES.cap}. Growth slows after 60 and 80, up to the normal cap of 100.</small>
                    </div>
                  </div>

                  <div className="jci-scale">
                    <div className={'jci-meter' + (value === RULES.cap ? ' is-capped' : '')}
                      role="meter" aria-label={attribute} aria-valuemin={0} aria-valuemax={RULES.cap} aria-valuenow={value}
                      style={{'--jci-fill': `${fill}%`}}>
                      <i aria-hidden="true" />
                    </div>
                    <small aria-label={`Creation cap ${RULES.cap}`}>{RULES.cap}</small>
                  </div>

                  <button type="button" className="jci-adjust" aria-label={`Decrease ${attribute}`}
                    disabled={value <= RULES.baseline} onClick={() => onAdjust(attribute, -1)}>−</button>
                  <b className="jci-value">{value}</b>
                  <button type="button" className="jci-adjust" aria-label={`Increase ${attribute}`}
                    disabled={value >= RULES.cap || attributeCost(value + 1) - attributeCost(value) > remaining}
                    onClick={() => onAdjust(attribute, 1)}>+</button>
                </div>
              );
            })}
          </div>

          <div className="jci-reset jci-rule">
            <button type="button" onClick={onReset}><span aria-hidden="true">⟳</span> Reset attributes</button>
          </div>
          {errors.length > 0 && <div className="jci-validation" role="status">
            {errors.map(({message}) => <p key={message}>{message}</p>)}
          </div>}

          <footer className="jci-actions">
            <button type="button" onClick={onBack}>Back to title</button>
            <button type="button" className="jci-continue" disabled={errors.length > 0} onClick={() => onStep(1)}>Continue to disciplines</button>
          </footer>
        </section>
      </div>
    </main>
  );
}
