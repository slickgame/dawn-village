import React, {useEffect, useId, useRef, useState} from 'react';
import {herbChoices} from './herbMission.js';
import {HERB_WARNINGS} from './herbThreat.js';
import {herbRouteTechniqueChoices} from './herbRouteTechniques.js';
import {ROUTE_STAGES} from './missionRoute.js';
import {FieldFinds} from './MissionRewards.jsx';
import './silverleaf-harvest.css';

const harvestArt = '/images/silverleaf-harvest';
const surveyArt = '/images/silverleaf-survey';
const surveyIcons = new Set(['leaf', 'soil', 'tracks']);

export function HarvestIcon({icon, className}) {
  return <img className={className} src={`${surveyIcons.has(icon) ? surveyArt : harvestArt}/${icon}.webp`} alt="" draggable={false}/>;
}

export function HarvestPanel({type, title, children}) {
  const heading = useId();
  return <section className={`panel ${type}`} aria-labelledby={heading}>
    <h2 id={heading}>{title}</h2>
    {children}
  </section>;
}

export function HarvestEvidenceRow({icon, title, detail, status}) {
  return <div className="evidence-entry" data-status={status}>
    <HarvestIcon icon={icon} className="evidence-icon"/>
    <span className="evidence-copy"><strong>{title}</strong><small>{detail}</small></span>
  </div>;
}

export function HarvestShell({run, phase, title, kicker, lead, scene = 'silverleaf-bend', claimant = false,
  onClose, onOpenBingoBook, children, footer, disclosures, error}) {
  const heading = useRef(null);
  const menu = useRef(null);
  const destination = run.missions?.activeMission?.destination || 'Silverleaf Stream';

  useEffect(() => {
    heading.current?.closest('.dv14-content')?.scrollTo({top: 0});
    heading.current?.focus({preventScroll: true});
  }, [phase, title]);

  function useControl(action) {
    if (menu.current) menu.current.open = false;
    action();
  }

  return <section className={`silverleaf-harvest screen concept-a phase-${phase}`} data-phase={phase}>
    <header className="topbar">
      <div className="event-title"><b aria-hidden="true">◇</b> Silverleaf Harvest</div>
      <div className="route">{destination} <b aria-hidden="true">◆</b> Stage {ROUTE_STAGES} of {ROUTE_STAGES}</div>
      {(onClose || onOpenBingoBook) && <details className="mission-menu" ref={menu}>
        <summary aria-label="Mission controls" title="Mission controls">⟲</summary>
        <div className="mission-menu-actions">
          {onClose && <button type="button" onClick={() => useControl(onClose)}>Back to Hub</button>}
          {onOpenBingoBook && <button type="button" onClick={() => useControl(onOpenBingoBook)}>Bingo Book</button>}
        </div>
      </details>}
    </header>
    <div className="layout">
      <section className="hero" style={{'--scene': `url('${harvestArt}/${scene}.webp')`}}>
        <span className="hero-frame" aria-hidden="true"/>
        {claimant && <img className="nao" src={`${harvestArt}/nao.webp`} alt="Nao, a wandering medic at the riverbank" draggable={false}/>}
        <div className="hero-copy">
          <span className="hero-tag"><b aria-hidden="true">✧</b> {kicker}</span>
          <h1 ref={heading} tabIndex={-1}>{title}</h1>
          <p>{lead}</p>
        </div>
      </section>
      {children}
    </div>
    <footer className="actions">
      {error && <p className="harvest-error" role="alert">{error}</p>}
      {disclosures && <div className="harvest-disclosures">{disclosures}</div>}
      {footer}
    </footer>
  </section>;
}

const choicePresentation = {
  chart: {kind: 'chart', icon: 'chart', action: 'Verify silverleaf'},
  pluck: {kind: 'cut', icon: 'bundle', title: 'Cut mature leaves', action: 'Cut four leaves'},
  uproot: {kind: 'uproot', icon: 'roots', action: 'Uproot plant'},
  abort: {kind: 'leave', icon: 'withdraw', action: 'Return without herb'},
  listen: {kind: 'listen', icon: 'chart', action: 'Talk to Nao'},
  share: {kind: 'share', icon: 'bundle', title: 'Share the harvest', action: 'Confirm split'},
  give: {kind: 'give', icon: 'leaf', action: 'Give all four'},
  fight: {kind: 'review', icon: 'threat', title: 'Insist on the full harvest', action: 'Review threat'},
  withdraw: {kind: 'withdraw', icon: 'withdraw', title: 'Withdraw and report the threat', action: 'Withdraw safely'},
  engage: {kind: 'engage', icon: 'threat', action: 'Confirm encounter'},
  reconsider: {kind: 'reconsider', icon: 'chart', action: 'Return to discussion'},
  resume: {kind: 'resume', icon: 'threat', action: 'Resume encounter'},
};

const stagePresentation = {
  claimant: {title: 'Someone Reached the Patch First', lead: '“Please stop there. I need those leaves.”', choices: 'Meet the claimant', preferred: 'listen'},
  dilemma: {title: 'One Patch, Two Needs', lead: '“My brother was poisoned. He needs another full dose.”', choices: 'Decide who gets the leaves', preferred: 'share'},
  commit: {title: 'Before You Commit', lead: 'Nao closes her satchel. The squad can still return to the discussion or leave safely.', choices: 'Confirm the next move', preferred: 'reconsider'},
  combat: {title: 'The Contested Silverleaf', lead: 'The squad has committed to the encounter at the bend.', choices: 'Return to the encounter', preferred: 'resume'},
};

function choiceDetail(choice, state) {
  if (choice.id === 'chart') return 'Reliably verify the plant before harvesting.';
  if (choice.id === 'pluck') return state.identified
    ? 'Gather four verified leaves and keep the roots intact.'
    : 'Keeps the roots intact. The clinic rejects unverified leaves.';
  if (choice.id === 'uproot') return 'Destroys the patch. Leaves count only if verified.';
  if (choice.id === 'abort') return 'Keep any field finds. No completion pay.';
  if (choice.id === 'share') return 'Dawn 2 · Nao 2. Both can start care. Neither has a full dose.';
  if (choice.id === 'give') return 'Dawn 0 · Nao 4. Dawn needs a replacement harvest.';
  return choice.detail;
}

function FieldEvidence({state}) {
  const covered = Boolean(state.cover);
  const cover = <HarvestEvidenceRow icon="tracks" title={covered ? 'Covered approach found' : 'No covered approach'}
    detail={covered ? 'Available if combat begins.' : 'No cover was recorded at Stage 6.'} status={covered ? 'good' : 'open'}/>;
  const threat = <HarvestEvidenceRow icon="threat" title={`${state.rank}-rank threat`}
    detail={state.stage === 'dilemma' ? 'Fighting requires a separate confirmation.' : HERB_WARNINGS[state.rank]} status="warning"/>;
  if (state.stage === 'claimant') return <HarvestPanel type="field" title="At the bend"><div className="evidence">
    <HarvestEvidenceRow icon="chart" title="Nao, wandering medic" detail="She asks to speak before anyone takes the leaves." status="open"/>
    <HarvestEvidenceRow icon="leaf" title="Four leaves available" detail="The amount Dawn needs for a full course." status="good"/>
    {threat}
  </div></HarvestPanel>;
  if (state.stage === 'dilemma') return <HarvestPanel type="field" title="The two treatments"><div className="evidence">
    <HarvestEvidenceRow icon="chart" title="Dawn needs 4 leaves" detail="A complete course for the fever ward." status="open"/>
    <HarvestEvidenceRow icon="bundle" title="Nao needs 4 leaves" detail="Her brother needs another full dose." status="open"/>
    {threat}
  </div></HarvestPanel>;
  if (state.stage === 'commit' || state.stage === 'combat') return <HarvestPanel type="field" title="Encounter preparation"><div className="evidence">
    {threat}
    {cover}
  </div></HarvestPanel>;
  return <HarvestPanel type="field" title="Field evidence"><div className="evidence">
    <HarvestEvidenceRow icon={state.identified ? 'leaf' : 'chart'} title={state.identified ? 'Silverleaf verified' : 'Plant unverified'}
      detail={state.identified ? 'The four mature leaves are usable.' : 'The clinic chart can verify it here.'} status={state.identified ? 'good' : 'warning'}/>
    <HarvestEvidenceRow icon="soil" title={state.nodeKnown ? 'Reusable patch mapped' : 'Patch still unmapped'}
      detail={state.nodeKnown ? 'Keep the roots intact to register the site.' : 'The roots can still be preserved.'} status={state.nodeKnown ? 'good' : 'open'}/>
    {cover}
  </div></HarvestPanel>;
}

export default function SilverleafHarvest({run, onAction, onResumeCombat, onClose, onOpenBingoBook, fieldTechniques, error}) {
  const state = run.missions.activeMission.herb;
  const phase = state.stage;
  const [selection, setSelection] = useState(null);
  const presentation = stagePresentation[phase] || {
    title: 'The Last Four Leaves',
    lead: state.identified ? 'Four mature leaves are ready to cut. The clinic needs all four.' : 'Check the clinic chart before collecting the leaves.',
    choices: 'Decide how to gather', preferred: state.identified ? 'pluck' : 'chart',
  };
  const choices = phase === 'combat'
    ? [{id: 'resume', title: 'Resume encounter', detail: 'Continue from your saved encounter.'}]
    : herbChoices(run).sort((a, b) => Number(b.id === presentation.preferred) - Number(a.id === presentation.preferred));
  const selected = (selection?.phase === phase && choices.find(choice => choice.id === selection.id))
    || choices[0];
  const journal = state.log || [];
  const visibleFinds = (state.loot || []).some(find => find.rarity !== 'None');
  const showTechniques = phase === 'commit' && fieldTechniques
    && (state.fieldTechniques?.commit || herbRouteTechniqueChoices(run).length > 0);
  const notes = {
    harvest: state.identified
      ? state.nodeKnown ? 'Preserving the roots keeps the mapped patch viable for another assignment.' : 'Cutting mature leaves preserves the roots.'
      : 'The chart verifies the sample without a skill check.',
    claimant: 'The squad can talk to Nao or leave safely.',
    dilemma: 'Each course needs four leaves. There are four leaves at the patch.',
    commit: 'Combat starts only after confirmation.',
    combat: 'The encounter is in progress.',
  };

  function confirm() {
    if (selected?.id === 'resume') onResumeCombat?.();
    else if (selected) onAction(selected.id);
  }

  return <HarvestShell run={run} phase={phase} title={presentation.title} lead={presentation.lead}
    kicker={phase === 'harvest' ? 'Dawn Clinic · Final encounter' : 'Stage 12 · Contested patch'} claimant={phase !== 'harvest'}
    onClose={onClose} onOpenBingoBook={onOpenBingoBook} error={error}
    disclosures={(showTechniques || visibleFinds || journal.length > 0) && <>
      {showTechniques && <details><summary>Field techniques</summary><div className="harvest-disclosure-content">{fieldTechniques}</div></details>}
      {(visibleFinds || journal.length > 0) && <details><summary>Mission journal</summary><div className="harvest-disclosure-content">
        <FieldFinds state={state}/>
        {journal.map((entry, index) => <p key={index}>{entry}</p>)}
      </div></details>}
    </>}
    footer={<>
      <p role="status">{notes[phase]}</p>
      {selected && <button className="action primary" type="button" onClick={confirm}
        disabled={selected.id === 'resume' && !onResumeCombat}>
        {choicePresentation[selected.id].action} <span aria-hidden="true">→</span>
      </button>}
    </>}>
    <HarvestPanel type="choices" title={presentation.choices}>
      <div className="choice-list">
        {choices.map(choice => {
          const meta = choicePresentation[choice.id];
          const active = selected?.id === choice.id;
          return <button type="button" className="choice" key={choice.id} data-kind={meta.kind}
            aria-pressed={active} onClick={() => setSelection({phase, id: choice.id})}>
            <HarvestIcon icon={meta.icon} className="choice-icon"/>
            <span className="choice-copy"><strong>{meta.title || choice.title}</strong><small>{choiceDetail(choice, state)}</small></span>
            <span className="choice-mark" aria-hidden="true">{active ? '◆' : '◇'}</span>
          </button>;
        })}
      </div>
    </HarvestPanel>
    <FieldEvidence state={state}/>
  </HarvestShell>;
}
