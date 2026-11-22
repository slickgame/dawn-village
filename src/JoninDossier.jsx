import React, {useId, useRef, useState} from 'react';
import {DISCIPLINES, SPECIALTIES} from './gameData.js';
import {SPECIALTY_PATHS, WEAPONS, creationTechnique, includedIds, startingEquipment, startingLoadout} from './joninCreation.js';
import {startingDisciplines} from './startingDisciplines.js';
import {startingMedicalScore} from './medicalMath.js';
import {Crest} from './missionPresentation.jsx';
import {JoninCreatorHeader} from './JoninIdentity.jsx';
import './jonin-dossier.css';

const TABS = ['Disciplines', 'Specialty'];
const ROLES = [
  {id: 'primary', name: 'Primary', rank: 'A'},
  {id: 'secondary', name: 'Secondary', rank: 'B'},
];
const DISCIPLINE_DESCRIPTIONS = {
  Ninjutsu: 'Chakra techniques',
  Taijutsu: 'Physical combat',
  Genjutsu: 'Illusion techniques',
};
const SPECIALTY_DETAILS = {
  Puppetry: {
    art: 'puppetry', category: 'Puppetry', proficiency: 70,
    growth: 'You start with a Field Training Puppet with 50 Integrity. Puppet commands replace your action, with 2 Chakra in upkeep per owner turn. Ammunition and repair kits come from your supplies.',
  },
  'Ninja Tools': {
    art: 'ninja-tools',
    growth: 'Choose one or two Priority Weapons. You stay familiar with other weapon families. Your first close weapon and first chosen projectile kit are equipped. Additional gear starts in the armory.',
  },
  Summoning: {
    art: 'summoning',
    growth: 'An established contract costs 0 TP. Learn individual calls on the Starting Techniques page before deploying a companion in battle. Family progression and Sage paths are earned later.',
  },
  'Medical Arts': {
    art: 'medical', category: 'Medical',
    growth: 'Medical Arts proficiency and technique mastery grow separately. Find additional eligible medical techniques on the Starting Techniques page.',
  },
  'Sensory Arts': {
    art: 'sensory', category: 'Sensory Arts', proficiency: 70,
    growth: 'Starting Techniques offers training in detection, tactical relay, tracking, and stealth. Analyze remains a deliberate action in battle.',
  },
  'Sealing Arts': {
    art: 'sealing', foundation: 'Basic Fuinjutsu literacy',
    growth: 'Learn seals on the Starting Techniques page. Prepare learned storage seals through Mission Supplies. Technique prerequisites and materials still apply.',
  },
  Generalist: {
    art: 'generalist',
    growth: 'Starting Techniques offers up to two eligible D- or C-rank Flex techniques outside your disciplines, spending at most 4 TP. Equipment and other prerequisites still apply.',
  },
};
const ART = `${import.meta.env.BASE_URL}images/creator`;
const artSlug = label => label.toLowerCase().replaceAll(' & ', ' and ').replaceAll(' ', '-');
const branchImage = (family, branch) => `${ART}/specialty-branches/${family}-${artSlug(branch)}.webp`;

function Info({label, children}) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [opened, setOpened] = useState(false);
  const visible = hovered || focused || opened;
  const dismiss = () => {
    setHovered(false);
    setFocused(false);
    setOpened(false);
  };

  return (
    <span className="jd-info"
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}>
      <button type="button" aria-label={`About ${label}`} aria-describedby={id}
        onFocus={event => setFocused(event.currentTarget.matches(':focus-visible'))} onBlur={dismiss}
        onClick={() => { if (opened) dismiss(); else setOpened(true); }}
        onKeyDown={event => {
          if (event.key === 'Escape' && visible) {
            event.stopPropagation();
            dismiss();
          }
        }}><span aria-hidden="true">i</span></button>
      <span id={id} className="jd-tooltip" role="tooltip" hidden={!visible}>{children}</span>
    </span>
  );
}

function DisciplineSummary({jonin}) {
  const scores = startingDisciplines(jonin);
  return (
    <div className="jd-summary" aria-label="Selected disciplines">
      {ROLES.map(role => (
        <div className="jd-summary-entry" key={role.id}>
          <span><b>{role.name}:</b> {jonin[role.id]}</span>
          <strong>{scores[jonin[role.id]]}</strong>
          <small>Up to {role.rank}-rank</small>
        </div>
      ))}
    </div>
  );
}

function Disciplines({jonin, onChange}) {
  const groupId = useId();
  const scores = startingDisciplines(jonin);
  return (
    <section className="jd-discipline-page">
      <span id={`${groupId}-duplicate`} hidden>Already selected as your primary discipline. Choose two different disciplines to continue.</span>
      {ROLES.map(role => (
        <div className="jd-discipline-track" key={role.id} role="group" aria-labelledby={`${groupId}-${role.id}`}>
          <header className="jd-discipline-role">
            <h2 id={`${groupId}-${role.id}`}>{role.name} discipline</h2>
            <strong><span className="jd-discipline-proficiency-label">Proficiency </span>{scores[jonin[role.id]]}</strong>
            <div className="jd-discipline-rank"><span>Up to {role.rank}-rank</span></div>
          </header>
          <div className="jd-discipline-row">
            {DISCIPLINES.map(discipline => {
              const selected = jonin[role.id] === discipline;
              const matchesPrimary = role.id === 'secondary' && !selected && jonin.primary === discipline;
              return (
                <button key={discipline} type="button" className="jd-discipline-choice"
                  aria-pressed={selected} data-discipline={discipline} data-matches-primary={matchesPrimary || undefined}
                  aria-describedby={matchesPrimary ? `${groupId}-duplicate` : undefined}
                  onClick={() => onChange(role.id, discipline)}>
                  <img className="jd-discipline-art" src={`${ART}/disciplines/${artSlug(discipline)}.webp`} alt="" width="650" height="351" />
                  {selected && <span className="jd-discipline-check" aria-hidden="true">✓</span>}
                  <span className="jd-discipline-name">{discipline}</span>
                  <small>{DISCIPLINE_DESCRIPTIONS[discipline]}</small>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="jd-discipline-note">
        <Info label="rank access">Choose two different disciplines to continue. Primary can reach A-rank and secondary can reach B-rank when technique requirements are met.</Info>
        <span>Rank access depends on technique requirements.</span>
      </div>
    </section>
  );
}

function SpecialtyOptions({jonin, onChange}) {
  return (
    <div className="jd-specialties" role="group" aria-label="Specialty choices">
      {SPECIALTIES.map(specialty => (
        <button key={specialty} type="button" className="jd-specialty-tile"
          aria-pressed={jonin.specialty === specialty} onClick={() => onChange('specialty', specialty)}>
          <img src={`${ART}/specialty-icons/${artSlug(specialty)}.webp`} alt="" width="126" height="74" />
          <span>{specialty}</span>
          {jonin.specialty === specialty && <span className="jd-tile-check" aria-hidden="true">✓</span>}
        </button>
      ))}
    </div>
  );
}

function Foundations({jonin, details}) {
  const abilities = details.category ? includedIds(jonin).map(creationTechnique).filter(technique => technique?.category === details.category) : [];
  const names = details.foundation ? [details.foundation] : abilities.map(technique => technique.label);
  if (!names.length) return null;
  return (
    <div className="jd-foundation-block">
      <div className="jd-detail-heading">
        <h3>Included foundations</h3>
        <Info label="included foundations">These foundations come with your specialty and cost 0 Technique Points.</Info>
      </div>
      <ul className="jd-foundations">
        {names.map(name => <li key={name}><span className="jd-foundation-check" aria-hidden="true">✓</span>{name}<span>0 TP</span></li>)}
      </ul>
    </div>
  );
}

function SpecialtyBranches({jonin, family, onChange}) {
  const branches = SPECIALTY_PATHS[jonin.specialty] || [];
  const contracts = jonin.specialty === 'Summoning';
  const flex = jonin.specialty === 'Generalist';
  const heading = contracts ? 'Contract species' : flex ? 'Flex examples' : 'Learnable branches';
  return (
    <div className="jd-branch-block">
      <div className="jd-detail-heading">
        <h3 id="jd-branches-heading">{heading}</h3>
        <Info label={heading.toLowerCase()}>{contracts
          ? 'Choose one established contract. Eligible calls for that family appear in Starting Techniques.'
          : 'Browse technique families here. You choose individual eligible techniques on the Starting Techniques page.'}</Info>
      </div>
      <div className={`jd-branches${contracts ? ' jd-contracts' : ''}`} role="group" aria-labelledby="jd-branches-heading">
        {branches.map(branch => {
          const illustration = <><img src={branchImage(family, branch)} alt="" width="320" height="174" /><span>{branch}</span></>;
          return contracts
            ? <button key={branch} type="button" className="jd-branch" aria-pressed={jonin.contractSpecies === branch}
              onClick={() => onChange('contractSpecies', branch)}>{illustration}</button>
            : <figure key={branch} className="jd-branch"><img src={branchImage(family, branch)} alt="" width="320" height="174" /><figcaption>{branch}</figcaption></figure>;
        })}
      </div>
    </div>
  );
}

function PriorityWeapons({jonin, onChange}) {
  const equipped = Object.values(startingLoadout(jonin));
  const gear = startingEquipment(jonin);
  const loadoutNames = gear.filter(item => equipped.includes(item.id)).map(item => item.name || item.label);
  const reserveNames = gear.filter(item => !equipped.includes(item.id)).map(item => item.name || item.label);
  const toggle = weapon => {
    const picks = jonin.priorityWeapons;
    onChange('priorityWeapons', picks.includes(weapon) ? picks.filter(pick => pick !== weapon) : [...picks, weapon]);
  };
  return (
    <section className="jd-priority" aria-labelledby="jd-priority-heading">
      <div className="jd-detail-heading"><h3 id="jd-priority-heading">Priority Weapons</h3><span>Choose 1–2</span></div>
      <div className="jd-weapon-choices">
        {Object.keys(WEAPONS).map(weapon => (
          <button type="button" key={weapon} aria-pressed={jonin.priorityWeapons.includes(weapon)}
            disabled={!jonin.priorityWeapons.includes(weapon) && jonin.priorityWeapons.length >= 2}
            onClick={() => toggle(weapon)}>{weapon}{weapon === 'War Fan' && <small>Requires Wind affinity</small>}</button>
        ))}
      </div>
      <p aria-live="polite"><b>Equipped:</b> {loadoutNames.join(', ') || 'None'} <b>Armory:</b> {reserveNames.join(', ') || 'None'}</p>
      {jonin.priorityWeapons.includes('Senbon') && (
        <label className="jd-checkbox"><input type="checkbox" checked={jonin.anatomyTraining === true}
          onChange={event => onChange('anatomyTraining', event.target.checked)} />
          <span>Senbon anatomy training <small>Required for Senbon Nerve Strike</small></span></label>
      )}
    </section>
  );
}

function Specialty({jonin, onChange}) {
  const details = SPECIALTY_DETAILS[jonin.specialty];
  const proficiency = jonin.specialty === 'Medical Arts' ? startingMedicalScore(jonin) : details?.proficiency;

  return (
    <>
      <DisciplineSummary jonin={jonin} />
      <SpecialtyOptions jonin={jonin} onChange={onChange} />
      {details && <section className="jd-details" aria-labelledby="jd-specialty-title">
        <div className="jd-details-header">
          <div className="jd-detail-heading">
            <h2 id="jd-specialty-title">{jonin.specialty}</h2>
            <Info label={jonin.specialty}>{details.growth}</Info>
          </div>
          {proficiency != null && <div className="jd-proficiency">
            <strong>{proficiency} / 100</strong>
            <div className="jci-meter" role="meter" aria-label={`${jonin.specialty} starting proficiency`}
              aria-valuemin={0} aria-valuemax={100} aria-valuenow={proficiency} style={{'--jci-fill': `${proficiency}%`}}><i aria-hidden="true" /></div>
          </div>}
        </div>
        <Foundations jonin={jonin} details={details} />
        <SpecialtyBranches jonin={jonin} family={details.art} onChange={onChange} />
        {jonin.specialty === 'Ninja Tools' && <PriorityWeapons jonin={jonin} onChange={onChange} />}
        <details className="jd-growth" key={jonin.specialty}>
          <summary>Training &amp; growth</summary>
          <div className="jd-growth-body">
            <p>{details.growth}</p>
            {jonin.specialty !== 'Medical Arts' && <label className="jd-checkbox">
              <input type="checkbox" checked={jonin.medicalBackground === 'hospital'}
                onChange={event => onChange('medicalBackground', event.target.checked ? 'hospital' : null)} />
              <span>Hospital First Aid <small>Chakra Diagnostic at Control 75. Field Stabilization at Control 85.</small></span>
            </label>}
          </div>
        </details>
      </section>}
    </>
  );
}

export default function JoninDossier({heading, jonin, steps, activeTab, errors, onStep, onTab, onChange}) {
  const tabButtons = useRef({});
  const onDisciplines = activeTab === 'Disciplines';
  const validDisciplines = DISCIPLINES.includes(jonin.primary) && DISCIPLINES.includes(jonin.secondary)
    && jonin.primary !== jonin.secondary;
  const chooseTab = (event, index) => {
    const keys = {ArrowRight: (index + 1) % TABS.length, ArrowLeft: (index + TABS.length - 1) % TABS.length,
      Home: 0, End: TABS.length - 1};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = TABS[keys[event.key]];
    onTab(next);
    tabButtons.current[next]?.focus();
  };

  return (
    <main className="jc-scene jc-identity jd-creator">
      <div className="jci-overlook" aria-hidden="true" />
      <JoninCreatorHeader steps={steps} activeStep={1} onStep={onStep} heading={heading} title={steps[1]} />
      <div className="jd-layout">
        <section className="jd-book" aria-label="Training dossier">
          <span className="jd-spine-mark" aria-hidden="true"><Crest /></span>
          <div className="jd-tab-list" role="tablist" aria-label="Training dossier">
            {TABS.map((tab, index) => (
              <button type="button" key={tab} id={`jd-tab-${tab}`} role="tab"
                aria-selected={activeTab === tab} aria-controls="jd-tab-panel" tabIndex={activeTab === tab ? 0 : -1}
                ref={button => { tabButtons.current[tab] = button; }}
                onClick={() => onTab(tab)} onKeyDown={event => chooseTab(event, index)}>{tab}</button>
            ))}
          </div>
          <div className="jd-content" id="jd-tab-panel" role="tabpanel" aria-labelledby={`jd-tab-${activeTab}`}>
            {onDisciplines ? <Disciplines jonin={jonin} onChange={onChange} /> : <Specialty jonin={jonin} onChange={onChange} />}
          </div>
          {!!errors.length && <div className="jd-errors" role="status">{errors.map(error => <p key={error.message}>{error.message}</p>)}</div>}
          <footer className="jci-actions jd-actions">
            <button type="button" onClick={() => onStep(0)}>Back to identity</button>
            <button type="button" className="jci-continue" disabled={onDisciplines ? !validDisciplines : errors.length > 0}
              onClick={() => {
                if (onDisciplines) {
                  onTab('Specialty');
                  tabButtons.current.Specialty?.focus();
                } else onStep(2);
              }}>{onDisciplines ? 'Continue to specialty' : 'Continue to chakra nature'}<span className="jd-next-mark" aria-hidden="true" /></button>
          </footer>
        </section>
      </div>
    </main>
  );
}
