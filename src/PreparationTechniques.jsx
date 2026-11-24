import React, { useId, useState } from 'react';
import { creationTechnique } from './joninCreation.js';
import { techniqueCardArt } from './techniqueCardArt.js';
import { techniqueById, techniqueByLabel } from './techniques.js';
import './PreparationTechniques.css';

function repertoire(known) {
  const entries = new Map();
  for (const reference of known) {
    const label = typeof reference === 'string' ? reference.trim() : reference?.label || reference?.name;
    const id = typeof reference === 'string' ? label : reference?.id;
    const definition = (label && techniqueByLabel(label)) || (id && techniqueById(id)) ||
      (label && label !== id && techniqueById(label)) || ((id || label) && creationTechnique(id || label));
    const name = definition?.label || label || id;
    const key = definition?.id || name;
    if (typeof name !== 'string' || !name || entries.has(key)) continue;

    const tags = definition?.tags || [];
    const category = definition?.category === 'Special' && tags.includes('Ninjutsu')
      ? 'Ninjutsu'
      : definition?.category;
    const meta = tags.find(tag => !['Academy', category, definition?.element].includes(tag));
    const group = [category, definition?.element || meta].filter(Boolean).join(' · ');
    const discipline = [tags.includes('Academy') ? 'Academy' : null, category].filter(Boolean).join(' ');
    const art = definition?.id && techniqueCardArt({ ...definition, category });
    entries.set(key, { key, name, definition, group, discipline, art });
  }
  return [...entries.values()];
}

function TechniqueImage({ src }) {
  return src ? <img key={src} src={src} alt="" onError={event => { event.currentTarget.hidden = true; }} /> : null;
}

function TechniqueDetails({ entry, headingId }) {
  const { definition, name, art, discipline } = entry;
  const { cooldown, cooldownLabel, cost, costLabel, description, oncePerEncounter, rank } = definition || {};
  const effect = description?.split(' Beginner study:')[0].trim();
  const recovery = oncePerEncounter ? 'Once per encounter' : cooldownLabel ||
    (cooldown > 0 ? `${cooldown} turn${cooldown === 1 ? '' : 's'}` : cooldown === 0 ? 'None' : null);

  return (
    <article className="prep-techniques__detail" aria-labelledby={headingId}>
      {art?.background && <div className="prep-techniques__art"><TechniqueImage src={art.background} /></div>}
      <div className="prep-techniques__copy">
        {(discipline || rank) && (
          <p className="prep-techniques__discipline">{[discipline, rank && `Rank ${rank}`].filter(Boolean).join(' · ')}</p>
        )}
        <h3 id={headingId}>{name}</h3>
        <p className="prep-techniques__description">{effect || 'Reference details unavailable.'}</p>
        {(recovery != null || cost != null || costLabel) && (
          <dl className="prep-techniques__stats">
            {(costLabel || cost != null) && <div><dt>Chakra cost</dt><dd>{costLabel || cost}</dd></div>}
            {recovery != null && <div><dt>Cooldown</dt><dd>{recovery}</dd></div>}
          </dl>
        )}
      </div>
    </article>
  );
}

export default function PreparationTechniques({ techniques = [] }) {
  const id = useId();
  const entries = repertoire(techniques);
  const [selected, setSelected] = useState(null);
  const active = entries.find(entry => entry.key === selected) || entries[0];
  const headingId = `${id}-technique`;

  return (
    <div className="prep-techniques">
      <header className="prep-techniques__heading">
        <h2>Known techniques</h2>
        <span>{entries.length} known</span>
      </header>
      {active ? (
        <div className="prep-techniques__browser">
          <fieldset className="prep-techniques__list" aria-label="Select a technique">
            {entries.map(entry => (
              <label className="prep-techniques__choice" key={entry.key}>
                <input type="radio" name={id} checked={entry.key === active.key} aria-label={entry.name}
                  onChange={() => setSelected(entry.key)} />
                <span className="prep-techniques__icon" aria-hidden="true"><TechniqueImage src={entry.art?.icon} /></span>
                <span>
                  <strong>{entry.name}</strong>
                  {entry.group && <small>{entry.group}</small>}
                </span>
                {entry.definition?.rank && (
                  <span className="prep-techniques__rank" data-rank={entry.definition.rank} aria-hidden="true">
                    {entry.definition.rank}
                  </span>
                )}
              </label>
            ))}
          </fieldset>
          <div aria-live="polite"><TechniqueDetails entry={active} headingId={headingId} /></div>
        </div>
      ) : <p className="prep-techniques__empty">No known techniques on record.</p>}
    </div>
  );
}
