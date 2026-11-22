import React from 'react';
import {AFFINITIES} from './gameData.js';
import {CREATOR_CATALOGUE, techniqueReason} from './joninCreation.js';
import {NATURE_PACKAGES} from './techniques.js';
import {JoninCreatorHeader} from './JoninIdentity.jsx';
import {TechniquePreviewButton} from './TechniquePreview.jsx';
import './jonin-affinity.css';

const DESCRIPTIONS = {
  Fire: 'Pressure and burning attacks.',
  Water: 'Flowing defense and adaptable attacks.',
  Wind: 'Cutting attacks and battlefield movement.',
  Earth: 'Steady defense and solid attacks.',
  Lightning: 'Fast strikes and disruptive attacks.',
};
const ART = `${import.meta.env.BASE_URL}images/creator/affinity`;

function AffinityDetails({jonin, onTechnique}) {
  const {affinity} = jonin;
  const description = DESCRIPTIONS[affinity];
  const examples = (NATURE_PACKAGES[affinity] ?? [])
    .map(label => CREATOR_CATALOGUE.find(technique => technique.label === label))
    .filter(technique => !techniqueReason(jonin, technique, {ignoreBudget: true}));

  return (
    <div className="jan-detail" aria-live="polite" aria-atomic="true">
      <section className="jan-flavor" aria-labelledby="jan-affinity-name">
        {description && <img className="jan-detail-art" src={`${ART}/${affinity.toLowerCase()}-detail.webp`} alt="" />}
        <h3 id="jan-affinity-name">{description ? `${affinity} affinity` : 'Natural affinity'}</h3>
        <p>{description ?? 'Choose the nature that comes most naturally to your Jōnin.'}</p>
        <small>Other natures can be trained later.</small>
      </section>
      <section className="jan-examples" aria-labelledby="jan-technique-heading">
        <h3 id="jan-technique-heading">Starting technique examples</h3>
        {examples.length > 0 ? (
          <ul className="jan-example-list">
            {examples.map(technique => (
              <li key={technique.id}>
                <TechniquePreviewButton className="jan-example-button" technique={technique} onInspect={onTechnique}>
                  <span className="jan-example-name">{technique.label}</span>
                  <small>{technique.rank} rank</small>
                  <span className="jan-example-info" aria-hidden="true">i</span>
                </TechniquePreviewButton>
              </li>
            ))}
          </ul>
        ) : <p>{description ? 'There are no eligible starting technique examples.' : 'Choose an affinity to see examples.'}</p>}
      </section>
    </div>
  );
}

export default function JoninAffinity({heading, jonin, steps, errors, onStep, onBack, onAffinity, onTechnique}) {
  return (
    <main className="jc-scene jc-identity jan-creator">
      <div className="jci-overlook" aria-hidden="true" />
      <JoninCreatorHeader steps={steps} activeStep={2} onStep={onStep} heading={heading} title={steps[2]} />
      <div className="jan-layout">
        <section className="jan-guide" aria-labelledby="jan-heading">
          <h2 className="jan-heading" id="jan-heading">Choose your starting affinity</h2>
          <div className="jan-affinities" role="group" aria-label="Chakra affinities">
            {AFFINITIES.map(affinity => {
              const selected = jonin.affinity === affinity;
              return (
                <button key={affinity} className="jan-card" type="button" aria-pressed={selected}
                  onClick={() => onAffinity(affinity)}>
                  <img src={`${ART}/${affinity.toLowerCase()}-card.webp`} alt="" />
                  <span className="jan-card-name">{affinity}</span>
                  {selected && <span className="jan-card-check" aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>

          <AffinityDetails jonin={jonin} onTechnique={onTechnique} />
          {errors.length > 0 && <div className="jan-errors" role="status">
            {errors.map(error => <p key={error.message}>{error.message}</p>)}
          </div>}

          <footer className="jci-actions jan-actions">
            <button type="button" onClick={onBack}>Back to specialty</button>
            <button type="button" className="jci-continue" disabled={errors.length > 0} onClick={() => onStep(3)}>
              Continue to techniques<span className="jd-next-mark" aria-hidden="true" />
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}
