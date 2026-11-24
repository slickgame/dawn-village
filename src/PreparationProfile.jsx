import React, { useId, useRef, useState } from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import PreparationTechniques from './PreparationTechniques.jsx';
import './PreparationProfile.css';

const tabs = ['Profile', 'Attributes', 'Techniques'];
const attributeGuides = {
  Vitality: 'Maximum HP and physical endurance.',
  Strength: 'Contact damage from strikes and weapons.',
  Agility: 'Turn speed and evasion.',
  Chakra: 'Maximum chakra reserves.',
  Control: 'Chakra precision and technique execution.',
  Perception: 'Scouting, trap detection, and enemy analysis.',
  Resolve: 'Genjutsu effectiveness and resistance.',
};

function Fact({ label, value }) {
  if (value == null || value === '') return null;
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}

function Vital({ label, value, max, theme }) {
  if (!Number.isFinite(value)) return null;
  const hasMax = Number.isFinite(max) && max > 0;
  return (
    <div className={`shinobi-details__vital shinobi-details__vital--${theme}`}>
      <dt>{label}</dt>
      <dd>
        {hasMax ? `${value} / ${max}` : value}
        {hasMax && <meter aria-label={label} min={0} max={max} value={value} />}
      </dd>
    </div>
  );
}

function AcademyFolio({ run, character, assignment }) {
  const { id, name, rank, eligible, status, reason, affinity, hp, maxHp, chakra, maxChakra, member } = character;
  const age = Number.isInteger(member?.age) ? `Age ${member.age}` : null;
  const identity = [rank, age, member?.background].filter(Boolean).join(' · ');
  const duty = eligible ? status || 'Fit for duty' : reason || status || 'Unavailable';
  return (
    <div className="shinobi-details__profile">
      <div className="shinobi-details__portrait-frame" role="img" aria-label={`Portrait of ${name}`}>
        <FieldPortrait run={run} actorId={id} name={name} />
      </div>
      <div className="shinobi-details__folio">
        <h2>{name}</h2>
        {identity && <p className="shinobi-details__identity">{identity}</p>}
        <dl className="shinobi-details__facts">
          <Fact label="Duty status" value={duty} />
          <Fact label="Chakra nature" value={affinity} />
          <Fact label="Assignment" value={assignment} />
        </dl>
        {(Number.isFinite(hp) || Number.isFinite(chakra)) && <dl className="shinobi-details__vitals">
          <Vital label="HP" value={hp} max={maxHp} theme="hp" />
          <Vital label="Chakra" value={chakra} max={maxChakra} theme="chakra" />
        </dl>}
        {member?.academyRecord && (
          <section className="shinobi-details__academy-record">
            <h3>Academy record</h3>
            <p>{member.academyRecord}</p>
          </section>
        )}
      </div>
    </div>
  );
}

function AttributeAssessments({ attributes }) {
  const entries = Object.entries(attributeGuides).filter(([name]) =>
    typeof attributes?.[name] === 'string' || Number.isFinite(attributes?.[name]));
  if (!entries.length) return <p className="shinobi-details__empty">No attribute assessments recorded.</p>;
  return (
    <dl className="shinobi-details__attributes">
      {entries.map(([name, guide]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{attributes[name]}</dd>
          <dd className="shinobi-details__attribute-guide">{guide}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function PreparationProfile({ run, character, selected, fieldLeaderId, fieldLeaderLabel }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const id = useId();
  const assignment = fieldLeaderId === character.id || character.isLeader
    ? fieldLeaderLabel
    : selected ? 'Squad member' : 'Not assigned';

  function moveTab(event, index) {
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <>
      <div className="shinobi-details__tabs" role="tablist" aria-label="Character information sections">
        {tabs.map((label, index) => (
          <button type="button" role="tab" key={label} id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`}
            aria-selected={active === index} tabIndex={active === index ? 0 : -1}
            ref={element => { tabRefs.current[index] = element; }}
            onClick={() => setActive(index)} onKeyDown={event => moveTab(event, index)}>
            {label}
          </button>
        ))}
      </div>
      <div className="shinobi-details__body">
        {tabs.map((label, index) => (
          <section key={label} className="shinobi-details__panel" id={`${id}-panel-${index}`} role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`} tabIndex={0} hidden={active !== index}>
            {index === 0 && <AcademyFolio run={run} character={character} assignment={assignment} />}
            {index === 1 && (
              <>
                <header className="shinobi-details__panel-title"><h2>Attributes</h2><p>{character.name}</p></header>
                <AttributeAssessments attributes={character.attributes} />
              </>
            )}
            {index === 2 && <PreparationTechniques techniques={character.knownTechniques || character.techniques || []} />}
          </section>
        ))}
      </div>
    </>
  );
}
