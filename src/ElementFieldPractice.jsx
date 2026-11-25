import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ELEMENT_EXERCISES, FIELD_PRACTICE_BALANCE, fieldLearners, previewFieldPractice, practiceTechniques,
} from './fieldPractice.js';
import { ROUTE_STAGES } from './missionRoute.js';
import { routeFieldKey, routeFieldState } from './routeFieldState.js';
import FieldPortrait from './FieldPortrait.jsx';
import './element-field-practice.css';

const natures = Object.keys(ELEMENT_EXERCISES);
const modes = ['nature', 'known', 'learn'];
const art = '/images/element-development';
const iconPaths = {
  wind: 'M3 13h20c6 0 6-8 1-8-2.4 0-3.8 1.3-4.2 3.2M3 17h14c5.1 0 5.1 7 1 7-1.8 0-3.2-1.1-3.5-2.6M4 21h5.5',
  fire: 'M17 3c1 7-6 8-6 13-2-1-2.7-3-2.4-5-5 4-5.1 10.4-2.2 14.2 3.5 4.3 13.2 5.3 17.5-.6 3.6-4.9 1.7-11.9-2.7-15.9.6 4.1-1.6 6.3-2.1 6.7 0-4.5 1.7-8.9-2.1-12.4ZM16 18c-2.8 3.4-4 5.5-2.6 8.4.8 1.8 3.5 2.3 4.8.4 1.9-2.5-.5-4.5-2.2-8.8Z',
  lightning: 'm17.3 3-10 14h7.3l-1 12L25 13.8h-7.8L20 3Z',
  earth: 'M2.5 25h27M5.2 24.7 15 8l7.2 11.6 3.1-4.8 4 9.9M11.2 14.4l3.8 2.7 2.9-3.8',
  water: 'M16 3C14 7 7 14 7 20a9 9 0 0 0 18 0c0-5-6.4-12-9-17ZM11.1 20.7a4.7 4.7 0 0 0 4 4.5',
  arrow: 'M6 16h19m-8-8 8 8-8 8',
  check: 'm8 16 5 5L25 9',
  leaf: 'M27.8 5c-13.8-1-21 5.9-18 14.4C20.4 24 26.5 16 27.8 5ZM4 28 21 12M14.2 18.8l.9-5.7M17.8 15.7l5.1.4',
  chakra: 'm16 3 9 13-9 13-9-13 9-13Zm0 6 4.8 7-4.8 7-4.8-7 4.8-7Z',
  fatigue: 'M7 4h18m-18 24h18M9 5v4c0 4 4.5 5.5 7 7-2.5 1.5-7 3.5-7 7v4m14-22v4c0 4-4.5 5.5-7 7 2.5 1.5 7 3.5 7 7v4',
  pause: 'M11 8v16m10-16v16',
};

function Icon({ name }) {
  return <svg viewBox="0 0 32 32" aria-hidden="true"><path d={iconPaths[name]} /></svg>;
}

function practiceOptions(run, element) {
  const byMode = { nature: [], known: [], learn: [] };
  const eligible = new Set();
  const known = [];
  for (const actor of fieldLearners(run, element)) {
    const techniques = practiceTechniques(run, actor.id, element);
    known.push(...techniques);
    for (const mode of modes) {
      const choices = mode === 'known' ? techniques : [{ label: '' }];
      const options = choices.flatMap(({ label, score }) => {
        const choice = { element, mode, actorId: actor.id, technique: label };
        const preview = previewFieldPractice(run, choice);
        return preview.ok ? [{ choice, preview, score }] : [];
      });
      if (options.length) {
        eligible.add(actor.id);
        byMode[mode].push({ actor, options });
      }
    }
  }
  return { byMode, eligible, mastered: known.length > 0 && known.every(technique => technique.score === 100) };
}

const number = value => String(Math.round(value * 10) / 10);
const signed = value => value < 0 ? `−${number(-value)}` : `+${number(value)}`;

function Metric({ kind, icon, label, before, after, percent = false }) {
  const delta = after - before;
  const unit = percent ? '%' : '';
  return (
    <div className={kind} data-resource={kind} data-before={before} data-after={after} data-delta={delta}>
      <span><Icon name={icon} /> {label}</span>
      <strong>{number(before)}{unit} <i aria-hidden="true">→</i> {number(after)}{unit}<b>{signed(delta)}{unit}</b></strong>
    </div>
  );
}

function Receipt({ result, mode }) {
  return (
    <div className="receipt-grid">
      <Metric kind="gain" icon="leaf" label={result.label} before={result.before} after={result.after} percent={mode !== 'nature'} />
      <Metric kind="chakra" icon="chakra" label="Chakra" before={result.chakraBefore} after={result.chakraBefore - result.chakra} />
      <Metric kind="fatigue" icon="fatigue" label="Fatigue" before={result.fatigueBefore} after={result.fatigueBefore + result.fatigue} />
    </div>
  );
}

function Participant({ run, actorId, name, element }) {
  return (
    <div className="participant" data-actor-id={actorId}>
      <div className="portrait"><FieldPortrait run={run} actorId={actorId} name={name} /></div>
      <div className="participant-copy">
        <strong>{name}</strong>
        <span><Icon name="check" /> {element} affinity</span>
      </div>
    </div>
  );
}

function ParticipantPicker({ dialog, element, members, query, setQuery, run, onSelect, onClose }) {
  const search = query.trim().toLocaleLowerCase();
  const matches = members.filter(({ actor }) => actor.name.toLocaleLowerCase().includes(search));
  return (
    <dialog ref={dialog} className="picker" aria-label="Choose a shinobi" onClose={onClose} onKeyDown={event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      dialog.current.close();
    }}>
      <header>
        <h2>Choose a shinobi</h2>
        <button type="button" aria-label="Close participant list" onClick={() => dialog.current.close()}>×</button>
      </header>
      <label className="picker-search">Search squad
        <input type="search" autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name" />
      </label>
      <div className="picker-roster">
        {matches.map(({ actor }) => (
          <button type="button" key={actor.id} className="picker-entry" onClick={() => onSelect(actor.id)}>
            <span className="portrait"><FieldPortrait run={run} actorId={actor.id} name={actor.name} /></span>
            <span className="picker-entry-copy">
              <strong>{actor.name}</strong>
              <small>{element} affinity · Nature proficiency {actor.nature}</small>
              <small>Chakra {number(actor.chakra)}/{number(actor.maxChakra)} · Fatigue {number(actor.fatigue)}</small>
            </span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
        {!matches.length && <p>No matching eligible shinobi.</p>}
      </div>
    </dialog>
  );
}

function practiceStage(run, node) {
  const route = routeFieldState(run)?.routeMap;
  const previous = route?.visited?.at(-1);
  const activeNode = route?.nodes?.find(candidate => candidate.id === (route.active ?? previous));
  return node?.stage ?? activeNode?.stage ?? (route?.visited?.length || 1);
}

function WaterlineFrame({ run, node, element, phase, title, description, onPause, onWithdraw, onBingo, children, actions, error }) {
  const stage = practiceStage(run, node);
  const isStream = routeFieldKey(run) === 'herb';
  const location = isStream ? 'Silverleaf Stream' : 'Dawn Village';
  const fallback = isStream ? '/images/route-silverleaf/stream.webp' : '/images/route-guided/dawn-training-yard.webp';
  const key = element?.toLowerCase();
  const scene = key ? `${art}/${isStream ? 'stream' : 'trail'}-${key}.webp` : fallback;
  const menu = useRef(null);
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.closest('.dv14-content')?.scrollTo({ top: 0 });
    if (phase === 'result') heading.current?.focus({ preventScroll: true });
  }, [phase]);
  function runMenuAction(action) {
    menu.current.open = false;
    menu.current.querySelector('summary').focus({ preventScroll: true });
    action();
  }
  return (
    <section className="element-waterline stage" data-state={phase} data-phase={phase} data-element={key}
      style={{ '--waterline-scene': `url('${scene}')`, '--waterline-fallback': `url('${fallback}')` }}>
      <div className="scene" aria-hidden="true" />
      <header className="masthead">
        <span className="mast-rule" aria-hidden="true" />
        <span className="mast-label">Elemental Development</span>
        <span className="mast-location">{location} <b>·</b> Stage {stage} of {ROUTE_STAGES}</span>
        <details className="mission-menu" ref={menu}>
          <summary className="pause" aria-label="Mission menu"><Icon name="pause" /></summary>
          <div>
            <button type="button" onClick={() => runMenuAction(onPause)}>Pause</button>
            {onWithdraw && <button type="button" onClick={() => runMenuAction(onWithdraw)}>Withdraw</button>}
            {onBingo && <button type="button" onClick={() => runMenuAction(onBingo)}>Bingo Book</button>}
          </div>
        </details>
      </header>
      <main>
        <section className="hero" aria-label="Field exercise">
          <div className="hero-copy">
            <div className="field-tag"><Icon name={key ?? 'leaf'} /> {element ? `${element} field practice` : 'Field practice'}</div>
            <h1 ref={heading} tabIndex={-1}>{title}</h1>
            <p>{description}</p>
          </div>
        </section>
        {children}
        {error && <p role="alert" className="waterline-error">{error}</p>}
      </main>
      <footer className="actions">{actions}</footer>
    </section>
  );
}

export default function ElementFieldPractice({ run, onConfirm, onSkip, ...frameProps }) {
  const [selectedElement, setElement] = useState(null);
  const [selectedMode, setMode] = useState('nature');
  const [actorId, setActor] = useState('');
  const [technique, setTechnique] = useState('');
  const [query, setQuery] = useState('');
  const dialog = useRef(null);
  const participantButton = useRef(null);
  const availability = useMemo(() => Object.fromEntries(natures.map(nature => [nature, practiceOptions(run, nature)])), [run]);
  const leader = run.missions?.activeMission?.deployment?.leaderId ?? 'player-jonin';
  const element = selectedElement && availability[selectedElement].eligible.size ? selectedElement
    : natures.find(nature => availability[nature].eligible.has(leader)) ?? natures.find(nature => availability[nature].eligible.size);
  const exercise = ELEMENT_EXERCISES[element];
  const available = availability[element];
  const mode = available?.byMode[selectedMode].length ? selectedMode : modes.find(key => available?.byMode[key].length);
  const members = available?.byMode[mode] ?? [];
  const participant = members.find(({ actor }) => actor.id === actorId)
    ?? members.find(({ actor }) => actor.id === leader) ?? members[0];
  const actor = participant?.actor;
  const options = participant?.options ?? [];
  const selected = options.find(({ choice }) => choice.technique === technique) ?? (options.length === 1 ? options[0] : null);
  const preview = selected?.preview;
  const title = element === 'Wind' ? <>Between the<br />Shutters</> : exercise?.title ?? 'Elemental Development';
  const description = exercise?.exercise ?? 'No eligible shinobi can practice at this stop.';
  const exerciseLabels = exercise && {
    nature: [`Practice ${element.toLowerCase()} control`, 'Nature proficiency'],
    known: ['Refine a known jutsu', available.mastered ? `Known ${element} jutsu mastered` : 'Technique proficiency'],
    learn: [`Explore ${exercise.technique}`, 'Technique learning'],
  };

  function chooseElement(next) {
    setElement(next);
    setMode('nature');
    setActor('');
    setTechnique('');
  }
  function chooseMode(next) {
    setMode(next);
    setActor(actor?.id ?? '');
    setTechnique('');
  }
  function selectParticipant(id) {
    setActor(id);
    setTechnique('');
    dialog.current.close();
  }
  return (
    <WaterlineFrame {...frameProps} run={run} element={element} phase="preview" title={title} description={description}
      actions={<>
        <div className="skip-area">
          <button type="button" className="quiet" onClick={onSkip}>Continue onward <Icon name="arrow" /></button>
          <span>No changes if skipped.</span>
        </div>
        <button type="button" className="primary" disabled={!preview} onClick={() => onConfirm(selected.choice)}>
          Begin practice <Icon name="arrow" />
        </button>
      </>}>
      <section aria-label="Practice setup">
        <div className="nature-heading"><h2>Choose a nature</h2><span /></div>
        <div className="nature-tabs" role="group" aria-label="Chakra natures">
          {natures.map(nature => {
            const count = availability[nature].eligible.size;
            return (
              <button type="button" key={nature} data-element={nature} disabled={!count}
                aria-pressed={element === nature} onClick={() => chooseElement(nature)}>
                <span className={`glyph ${nature.toLowerCase()}`}><img src={`${art}/${nature.toLowerCase()}.webp`} alt="" /></span>
                <span><strong>{nature}</strong><small>{count ? `${count} eligible` : 'No eligible shinobi'}</small></span>
              </button>
            );
          })}
        </div>
        {exercise && <div className="ledger-grid">
          <section className="ledger exercise-panel" aria-label="Exercise choices">
            <h2>Choose an exercise</h2>
            <div className="modes" role="group" aria-label="Exercises">
              {modes.map(key => {
                const eligible = available.byMode[key].length > 0;
                const [label, note] = exerciseLabels[key];
                return <button type="button" key={key} data-mode={key} disabled={!eligible}
                  aria-pressed={mode === key} onClick={() => chooseMode(key)}>
                  <i aria-hidden="true" /><strong>{label}</strong>
                  <span>{eligible || (key === 'known' && available.mastered) ? note : 'No eligible shinobi'}</span>
                </button>;
              })}
            </div>
            {mode === 'known' && <label className="technique-choice">Choose jutsu
              <select value={selected?.choice.technique ?? ''} onChange={event => setTechnique(event.target.value)}>
                <option value="" disabled>Select a technique</option>
                {options.map(option => <option key={option.choice.technique} value={option.choice.technique}>
                  {option.choice.technique} · {number(option.score)}%
                </option>)}
              </select>
            </label>}
          </section>
          <section className="ledger participant-panel" aria-label="Practice participant">
            <h2>Participant</h2>
            {actor && <Participant run={run} actorId={actor.id} name={actor.name} element={element} />}
            <button type="button" className="participant-button" ref={participantButton} onClick={() => {
              setQuery('');
              dialog.current.showModal();
            }}>Change participant <span aria-hidden="true">›</span></button>
          </section>
          <section className="ledger report" aria-label="Practice forecast" aria-live="polite">
            <h2>Expected development</h2>
            {preview ? <Receipt result={preview} mode={mode} /> : <p className="report-message">Choose a jutsu to preview its development and costs.</p>}
            {mode === 'learn' ? <p>
              Chakra control {FIELD_PRACTICE_BALANCE.control} required · Current {actor?.stats?.Control ?? '—'}.
              {preview?.research ? ' Research is not combat-ready.' : ' Learning continues in later exercises.'}
            </p> : preview && <p>Changes apply when {actor.name} practices.</p>}
          </section>
        </div>}
      </section>
      <ParticipantPicker run={run} dialog={dialog} element={element} members={members}
        query={query} setQuery={setQuery} onSelect={selectParticipant}
        onClose={() => participantButton.current?.focus({ preventScroll: true })} />
    </WaterlineFrame>
  );
}

export function ElementFieldOutcome({ run, outcome, onContinue, ...frameProps }) {
  const { element, actorId, name, text, learning, research, before, after } = outcome;
  const exercise = ELEMENT_EXERCISES[element];
  const mode = outcome.mode ?? (learning ? 'learn' : 'nature');
  const learned = learning && !research && after >= 100;
  const stage = practiceStage(run, frameProps.node);
  const title = !exercise ? 'Practice skipped' : !learning ? 'Practice complete'
    : learned ? 'Technique learned' : before > 0 ? 'Learning continued' : 'Learning started';
  const completed = mode === 'nature' ? `${element} nature control`
    : mode === 'learn' ? exercise?.technique : outcome.label.replace(/ proficiency$/, '');
  return (
    <WaterlineFrame {...frameProps} run={run} element={element} phase="result" title={title} description={text}
      actions={<>
        <span className="outcome-next">Return to the route to choose a stop at Stage {Math.min(ROUTE_STAGES, stage + 1)}.</span>
        <button type="button" className="primary" onClick={onContinue}>Continue mission <Icon name="arrow" /></button>
      </>}>
      {exercise && <section aria-label="Practice result">
        <div className="nature-heading"><h2>Field report</h2><span /><div className="recorded"><Icon name="check" /> Recorded</div></div>
        <div className="ledger-grid result-grid">
          <section className="ledger participant-panel result-person" aria-label="Practice participant">
            <h2>Participant</h2>
            <Participant run={run} actorId={actorId} name={name} element={element} />
          </section>
          <section className="ledger result-exercise" aria-label="Completed exercise">
            <h2>Completed exercise</h2>
            <div className="result-mode"><Icon name={element.toLowerCase()} /><strong>{completed}</strong></div>
            <p>{learning ? `D-rank · ${element} · Ninjutsu` : exercise.title}</p>
          </section>
          <section className="ledger report" aria-label="Development report">
            <h2>Development recorded</h2>
            <Receipt result={outcome} mode={mode} />
            {learning && <p>{research ? 'Research only. This technique is not combat-ready.'
              : learned ? 'Available in combat. Further practice develops proficiency.'
                : 'Learning progress saved. Further practice is needed before using this in combat.'}</p>}
          </section>
        </div>
      </section>}
    </WaterlineFrame>
  );
}
