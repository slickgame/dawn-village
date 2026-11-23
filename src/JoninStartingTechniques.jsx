import React, {useEffect, useRef} from 'react';
import {CREATION_RULES, SPECIALTY_PATHS, accessChannel, creationTechnique, includedIds, techniqueReason} from './joninCreation.js';
import {techniqueById} from './techniques.js';
import {JoninCreatorHeader} from './JoninIdentity.jsx';
import {TechniquePreviewButton} from './TechniquePreview.jsx';
import {techniqueCardArt} from './techniqueCardArt.js';
import './jonin-starting-techniques.css';

const FILTERS = ['All Eligible', 'Primary', 'Secondary', 'Specialty', 'Nature'];
const filterLabel = filter => filter === 'Nature' ? 'Affinity' : filter;
const TARGETS = {enemy: 'One enemy', self: 'Self', ally: 'One ally', any: 'One target'};
const CARD_EFFECTS = {
  'wind-cutter': 'Deals cutting damage with a chance to inflict Off-Balance.',
  'gale-step': 'Makes the next clean hit harder to land.',
  'chakra-burst': 'Fires a heavier ranged chakra strike.',
  'restorative-palm': 'Restores HP. Combat self-healing is 80% of final healing.',
};

function techniqueCardEffect(technique) {
  const description = technique.description?.split(' Beginner study:')[0].trim() ?? '';
  return CARD_EFFECTS[technique.id] ?? (description.match(/^.*?[.!?](?=\s+[A-Z]|$)/)?.[0] || description);
}

function TechniqueCard({technique, jonin, foundations, unavailable, onToggle, onInspect}) {
  const selected = jonin.selectedTechniqueIds.includes(technique.id);
  const reason = unavailable ? technique.unavailableReason : techniqueReason(jonin, technique);
  const requirement = technique.requires && creationTechnique(technique.requires);
  const target = technique.id === 'restorative-palm' ? 'Ally or self' : technique.targetLabel ||
    (technique.area && technique.maxTargets > 1 ? `Up to ${technique.maxTargets} targets` : TARGETS[technique.targetType]);
  const channel = accessChannel(jonin, technique);
  const source = channel === 'Nature' ? `${technique.element} affinity` : channel || technique.category;
  const {background, icon} = techniqueCardArt(technique);

  return (
    <article className="jst-card" data-technique-id={technique.id} data-selected={selected || undefined}
      style={{'--jst-card-art': `url('${background}')`}}>
      <header>
        <h3><TechniquePreviewButton className="jst-card-name" technique={technique} onInspect={onInspect}>
          <img className="jst-card-icon" src={icon} alt="" />
          <span>{technique.label}</span>
          {technique.rank && <span className="jst-rank" aria-label={`${technique.rank} rank`}>{technique.rank}</span>}
        </TechniquePreviewButton></h3>
      </header>
      <p className="jst-card-effect">{techniqueCardEffect(technique)}</p>
      <p className="jst-card-source">{[source, target].filter(Boolean).join(' · ')}</p>
      {(reason || requirement) && <p className="jst-card-requirement" id={`jst-require-${technique.id}`}>
        {reason || `Requires ${requirement.label}${foundations.includes(requirement.id) ? ' · Included' : ''}`}
      </p>}
      <footer>
        <div><strong>{technique.tp ?? 0} TP</strong><span>{technique.cost ?? 0} Chakra</span></div>
        <button type="button" className={selected || unavailable ? undefined : 'jst-gold'}
          aria-label={unavailable ? undefined : `${selected ? 'Remove' : 'Add'} ${technique.label}`}
          aria-describedby={reason || requirement ? `jst-require-${technique.id}` : undefined}
          disabled={unavailable || !selected && !!reason} onClick={() => onToggle(technique.id)}>
          {unavailable ? 'Unavailable' : selected ? 'Remove' : 'Add'}
        </button>
      </footer>
    </article>
  );
}

function Repertoire({jonin, onToggle, onInspect}) {
  const selected = jonin.selectedTechniqueIds;
  const slotCount = Math.max(selected.length, CREATION_RULES.techniqueLimit);
  const columns = Array.from({length: slotCount}, (_, index) => index < selected.length ? 'minmax(0, 1.5fr)' : 'minmax(0, 1fr)');

  return (
    <section className="jst-repertoire" aria-labelledby="jst-repertoire-title">
      <header>
        <h2 id="jst-repertoire-title">Selected repertoire</h2>
        <strong aria-live="polite">{selected.length} / {CREATION_RULES.techniqueLimit}</strong>
      </header>
      <ol style={{'--jst-repertoire-columns': columns.join(' ')}}>
        {selected.map(id => {
          const technique = creationTechnique(id);
          const label = technique?.label || id;
          const reason = techniqueReason(jonin, technique, {ignoreBudget: true});
          return (
            <li key={id} data-invalid={!!reason || undefined}>
              <div>
                {technique ? <TechniquePreviewButton technique={technique} onInspect={onInspect}>{label}</TechniquePreviewButton> : <strong>{label}</strong>}
                {reason ? <small className="jst-invalid-note">{reason}</small> : <small>{technique?.tp ?? 0} TP</small>}
              </div>
              <button type="button" className="jst-remove" aria-label={`Remove ${label} from repertoire`} onClick={() => onToggle(id)}>×</button>
            </li>
          );
        })}
        {Array.from({length: slotCount - selected.length}, (_, index) => (
          <li key={index} className="jst-empty" aria-label="Empty slot">—</li>
        ))}
      </ol>
    </section>
  );
}

export default function JoninStartingTechniques({jonin, heading, steps, onStep, tp, errors, filter, onFilter,
  branch, onBranch, search, onSearch, techniqueRows, extraFilters, pendingRows, onToggle, onInspect}) {
  const catalogue = useRef(null);
  const more = useRef(null);
  const foundations = includedIds(jonin);
  const moreOptions = [...extraFilters, ...(jonin.specialty === 'Generalist' ? ['Flex'] : []), 'Selected', 'Later / restricted'];
  const unavailable = filter === 'Later / restricted';
  const rows = unavailable ? pendingRows : techniqueRows;

  useEffect(() => { catalogue.current.scrollTop = 0; }, [branch, filter, search]);

  function chooseFilter(value) {
    more.current.open = false;
    onFilter(value);
  }

  return (
    <main className="jc-scene jc-identity jst-creator">
      <div className="jci-overlook" aria-hidden="true" />
      <JoninCreatorHeader steps={steps} activeStep={3} onStep={onStep} heading={heading} title={steps[3]} />

      <div className="jst-layout">
        <section className="jst-book" aria-labelledby="jst-title">
          <header className="jst-summary">
            <div>
              <h2 id="jst-title">Choose your starting techniques</h2>
              <div className="jst-build">
                <strong>{jonin.name.trim() || 'Unnamed Jōnin'}</strong>
                <span>{jonin.primary} primary</span><span>{jonin.secondary} secondary</span>
                <span>{jonin.specialty}</span><span>{jonin.affinity}</span>
              </div>
            </div>
            <div className="jst-budget" aria-live="polite">
              <strong>{tp} <small>/ {CREATION_RULES.techniqueBudget}</small></strong><span>TP remaining</span>
            </div>
          </header>

          <details className="jst-foundations">
            <summary>
              <strong>Included foundations</strong><span>{foundations.length} techniques · 0 TP</span>
              <span className="jst-foundations-label"><span className="jst-view-foundations">View foundations</span><span className="jst-hide-foundations">Hide foundations</span> <i className="jst-down" aria-hidden="true" /></span>
            </summary>
            <p className="jst-foundations-help">These techniques are already part of your build. They cost 0 TP and use none of your seven picks.</p>
            <ul>
              {foundations.map(id => {
                const technique = creationTechnique(id) || techniqueById(id);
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

          <div className="jst-tools">
            <nav className="jst-filters" aria-label="Technique filters">
              {FILTERS.map(value => <button key={value} type="button" aria-pressed={filter === value}
                onClick={() => chooseFilter(value)}>{filterLabel(value)}</button>)}
              <details className="jst-more" ref={more} onKeyDown={event => {
                if (event.key === 'Escape' && more.current.open) {
                  more.current.open = false;
                  more.current.querySelector('summary').focus();
                }
              }}>
                <summary data-active={moreOptions.includes(filter) || undefined}>More <i className="jst-down" aria-hidden="true" /></summary>
                <div className="jst-more-options">
                  {moreOptions.map(value => <button key={value} type="button" aria-pressed={filter === value}
                    onClick={() => {
                      chooseFilter(value);
                      more.current.querySelector('summary').focus();
                    }}>{value}</button>)}
                </div>
              </details>
            </nav>
            <label className="jst-search">
              <span aria-hidden="true" />
              <input type="search" aria-label="Find a technique" placeholder="Find a technique" value={search}
                onChange={event => onSearch(event.target.value)} />
            </label>
          </div>
          {filter === 'Specialty' && <label className="jst-branch">Browse branch
            <select value={branch} onChange={event => onBranch(event.target.value)}>
              {['All branches', ...(SPECIALTY_PATHS[jonin.specialty] || [])].map(value => <option key={value}>{value}</option>)}
            </select>
          </label>}

          <div className="jc-catalogue jst-catalogue" role="region" aria-label="Starting technique catalogue" ref={catalogue} tabIndex={0}>
            {rows.map(technique => <TechniqueCard key={technique.id} technique={technique} jonin={jonin}
              foundations={foundations} unavailable={unavailable} onToggle={onToggle} onInspect={onInspect} />)}
            {!rows.length && <p className="jst-empty-catalogue" role="status">No techniques match this filter.</p>}
          </div>

          <Repertoire jonin={jonin} onToggle={onToggle} onInspect={onInspect} />
          {errors.length > 0 && <div className="jst-errors" role="status">{errors.map(error => <p key={error.message}>{error.message}</p>)}</div>}

          <footer className="jst-controls">
            <button type="button" onClick={() => onStep(2)}>Back to chakra nature</button>
            <button type="button" className="jst-gold" disabled={errors.length > 0} onClick={() => onStep(4)}>
              Continue to final review <span className="jd-next-mark" aria-hidden="true" />
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}
