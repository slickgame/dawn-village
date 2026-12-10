import React from 'react';
import {AFFINITIES, ATTRIBUTES} from './gameData.js';
import {CREATION_RULES, creationTechnique, includedIds, startingEquipment, startingLoadout} from './joninCreation.js';
import {JoninCreatorHeader} from './JoninIdentity.jsx';
import {TechniquePreviewButton} from './TechniquePreview.jsx';
import {techniqueCardArt} from './techniqueCardArt.js';
import './jonin-final-review.css';

const ICON_PATH = `${import.meta.env.BASE_URL}images/creator/assignment-brief/`;

function BriefIcon({name, className}) {
  return <img className={className} src={`${ICON_PATH}${name}.webp`} alt="" />;
}

function ReviewSection({title, icon, edit, onEdit, children}) {
  return (
    <section className="jfr-summary-card">
      <header>
        <h2><BriefIcon name={icon} /><span>{title}</span></h2>
        {edit && <button type="button" className="jfr-edit" aria-label={edit} onClick={onEdit}>Edit</button>}
      </header>
      {children}
    </section>
  );
}

function ReviewTechnique({id, invalid, onInspect}) {
  const technique = creationTechnique(id);
  if (!technique) {
    return <li className="jfr-unavailable">Unavailable technique</li>;
  }

  const {background, icon} = techniqueCardArt(technique);
  return (
    <li data-invalid={invalid || undefined}>
      <TechniquePreviewButton className="jfr-technique" technique={technique} onInspect={onInspect}
        data-technique-id={id} style={{'--jfr-art': `url('${background}')`}}>
        <span className="jfr-card-title">
          <img src={icon} alt="" />
          <span>{technique.label}</span>
          {technique.rank && <span className="jfr-rank" aria-label={`${technique.rank} rank`}>{technique.rank}</span>}
        </span>
        <span className="jfr-cost">{technique.tp ?? 0} TP</span>
      </TechniquePreviewButton>
    </li>
  );
}

function IncludedTechniques({jonin, onInspect}) {
  const foundations = includedIds(jonin);
  return (
    <details className="jst-foundations jfr-foundations">
      <summary>
        <BriefIcon name="foundations" />
        <strong>Techniques you start with</strong>
        <span>{foundations.length} techniques · 0 TP</span>
        <i className="jst-down" aria-hidden="true" />
      </summary>
      <p>Basic moves and techniques granted by your specialty or equipment. They cost 0 TP and use none of your seven picks.</p>
      <ul>
        {foundations.map(id => {
          const technique = creationTechnique(id);
          return (
            <li key={id}>
              <TechniquePreviewButton technique={technique} onInspect={onInspect}>
                {technique && <img src={techniqueCardArt(technique).icon} alt="" width="28" height="28" />}
                <span>{technique?.sourceName || technique?.label || id}</span>
              </TechniquePreviewButton>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export default function JoninFinalReview({
  jonin, heading, steps, errors, tp, onStep, onBack, onTraining, onBegin, onInspect,
}) {
  const selected = jonin.selectedTechniqueIds;
  const equippedIds = Object.values(startingLoadout(jonin));
  const equipment = startingEquipment(jonin);
  const equipped = equipment.filter(item => equippedIds.includes(item.id));
  const reserve = equipment.filter(item => !equippedIds.includes(item.id));
  const gearNames = items => items.map(item => item.name || item.label).join(', ');
  const tools = jonin.specialty === 'Ninja Tools';
  const affinityName = AFFINITIES.includes(jonin.affinity) ? jonin.affinity : '';
  const affinityIcon = affinityName.toLowerCase();
  const invalidIds = new Set(errors.map(error => error.id).filter(Boolean));

  return (
    <main className="jc-scene jc-identity jfr-creator">
      <div className="jci-overlook" aria-hidden="true" />
      <JoninCreatorHeader steps={steps} activeStep={4} onStep={onStep} onBack={onBack} />
      <div className="jfr-layout">
        <section className="jfr-book" aria-labelledby="jfr-heading">
          <header className="jfr-heading">
            {affinityIcon && <BriefIcon name={affinityIcon} className="jfr-affinity-emblem" />}
            <h1 ref={heading} tabIndex={-1} id="jfr-heading">Final Review</h1>
            <p>Review your choices before beginning.</p>
          </header>

          <div className="jfr-summary">
            <ReviewSection title={jonin.name.trim() || 'Unnamed Jōnin'} icon="identity"
              edit="Edit identity" onEdit={() => onStep(0)}>
              <p className="jfr-identity-rank">Rank: Jōnin</p>
              <ul className="jfr-attributes" aria-label="Attributes">
                {ATTRIBUTES.map(label => (
                  <li key={label}>
                    <span>{label}</span>
                    <span className="jfr-meter" aria-hidden="true">
                      <i style={{width: `${Math.min(100, jonin.attributes[label] / CREATION_RULES.cap * 100)}%`}} />
                    </span>
                    <strong>{jonin.attributes[label]} / {CREATION_RULES.cap}</strong>
                  </li>
                ))}
              </ul>
            </ReviewSection>

            <ReviewSection title="Disciplines" icon="disciplines" edit="Edit disciplines"
              onEdit={() => onTraining('Disciplines')}>
              <dl>
                <div><dt>Primary</dt><dd>{jonin.primary}</dd></div>
                <div><dt>Secondary</dt><dd>{jonin.secondary}</dd></div>
              </dl>
            </ReviewSection>

            <ReviewSection title="Specialty & Affinity" icon="specialty" edit="Edit specialty"
              onEdit={() => onTraining('Specialty')}>
              <dl>
                <div><dt>Specialty</dt><dd>{jonin.specialty}</dd></div>
                {tools && <div><dt>Priority weapons</dt><dd>{jonin.priorityWeapons.join(', ') || 'None chosen'}</dd></div>}
                {tools && jonin.priorityWeapons.includes('Senbon') && jonin.anatomyTraining === true &&
                  <div><dt>Training</dt><dd>Senbon anatomy</dd></div>}
                {jonin.specialty === 'Summoning' &&
                  <div><dt>Contract</dt><dd>{jonin.contractSpecies} · Established</dd></div>}
                {jonin.specialty !== 'Medical Arts' && jonin.medicalBackground === 'hospital' &&
                  <div><dt>Background</dt><dd>Hospital First Aid</dd></div>}
                <div className="jfr-affinity">
                  <dt>Affinity</dt>
                  <dd>{affinityIcon && <BriefIcon name={affinityIcon} />}{affinityName || 'None chosen'}</dd>
                  <button type="button" className="jfr-edit" aria-label="Edit chakra nature" onClick={() => onStep(2)}>Edit</button>
                </div>
              </dl>
            </ReviewSection>

            <ReviewSection title="Starting Equipment" icon="equipment" edit={tools ? 'Edit starting equipment' : undefined}
              onEdit={() => onTraining('Specialty')}>
              <dl>
                <div><dt>Equipped</dt><dd>{gearNames(equipped) || 'None'}</dd></div>
                {reserve.length > 0 && <div><dt>Reserve</dt><dd>{gearNames(reserve)}</dd></div>}
              </dl>
            </ReviewSection>
          </div>

          <section className="jfr-repertoire" aria-labelledby="jfr-techniques-title">
            <header>
              <h2 id="jfr-techniques-title">Selected Techniques</h2>
              <div className="jfr-totals">
                <span>{CREATION_RULES.techniqueBudget - tp} / {CREATION_RULES.techniqueBudget} TP spent</span>
                <span>{selected.length} / {CREATION_RULES.techniqueLimit} techniques</span>
                <button type="button" className="jfr-edit" aria-label="Edit techniques" onClick={() => onStep(3)}>Edit</button>
              </div>
            </header>
            {selected.length ? (
              <ol className="jfr-cards" aria-label="Selected starting techniques">
                {selected.map((id, index) =>
                  <ReviewTechnique key={`${id}-${index}`} id={id} invalid={invalidIds.has(id)} onInspect={onInspect} />
                )}
              </ol>
            ) : <p className="jfr-empty">No techniques chosen. You can start with the techniques included in your build.</p>}
            <IncludedTechniques jonin={jonin} onInspect={onInspect} />
          </section>

          <footer className="jfr-footer">
            {errors.length ? (
              <ul className="jfr-errors" aria-label="Fix before beginning">
                {errors.map(({step, message}, index) =>
                  <li key={`${step}-${index}`}><button type="button" onClick={() => onStep(step)}>{message}</button></li>
                )}
              </ul>
            ) : (
              <div className="jfr-status" data-warning={tp > 0 || undefined} role="status">
                <span aria-hidden="true">{tp > 0 ? '!' : '✓'}</span>
                {tp > 0 ? <><strong>{tp} TP unspent</strong><small>Unused points are lost when you begin.</small></>
                  : <strong>All technique requirements met</strong>}
              </div>
            )}
            <div className="jfr-actions">
              <button type="button" className="jfr-back" onClick={() => onStep(3)}>Back to techniques</button>
              <button type="button" className="jfr-primary" disabled={errors.length > 0} onClick={onBegin}>Begin Assignment</button>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
