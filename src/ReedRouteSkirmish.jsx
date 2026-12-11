import React, { useId, useRef, useState } from 'react';
import { FieldConditionPortrait, fieldPortraitRoster } from './FieldPortrait.jsx';
import MissionRankStamp from './MissionRankStamp.jsx';
import { Crest } from './missionPresentation.jsx';
import { missionResourceRows } from './missionPersistence.js';
import { acknowledgeReedRouteSkirmish, beginReedRouteSkirmish, REED_ROUTE_SKIRMISH_TITLE } from './reedRouteSkirmish.js';
import './reed-route-skirmish.css';

const scene = '/images/squad-instruction/silverleaf-practice-clearing.webp';

function RouteCondition({run, result}) {
  const rows = missionResourceRows(run).map(actor => actor.id === 'player-jonin'
    ? {...actor, name: run.jonin?.name || actor.name}
    : actor);
  const order = new Map(rows.map((actor, index) => [actor.id, index]));
  const roster = fieldPortraitRoster(run, rows).sort((a,b) => order.get(a.id) - order.get(b.id));
  return <div className="rrs-roster" aria-label={result ? 'Current squad condition' : 'Squad condition before combat'}>
    <p className="rrs-kicker">{result ? 'Condition after combat' : 'Squad condition'}</p>
    <ul>{roster.map(person => <li key={person.id} data-condition={person.state}>
      <span className="rrs-portrait"><FieldConditionPortrait run={run} person={person}/></span>
      <div className="rrs-member">
        <strong>{person.name}</strong>
        <div className="rrs-member-values">
          <span className="rrs-hp">HP <b>{person.hp}</b><span> / {person.maxHp}</span></span>
          <span className="rrs-chakra">Chakra <b>{person.chakra}</b><span> / {person.maxChakra}</span></span>
        </div>
        <div className="rrs-meter" aria-hidden="true">
          <span style={{ width:`${Math.max(0, Math.min(100, person.hpPercent))}%` }}/>
        </div>
      </div>
      {person.state === 'ko' && <span className="rrs-ko">KO</span>}
    </li>)}</ul>
  </div>;
}

export default function ReedRouteSkirmish({run, onChange, onOpenCombat, onClose}) {
  const mission = run?.missions?.activeMission;
  const skirmish = mission?.travelItinerary?.reedSkirmish;
  const heading = useId();
  const busy = useRef(false);
  const [error, setError] = useState('');
  if (!skirmish || !['briefing','combat','victory'].includes(skirmish.status)) return null;

  const phase = skirmish.status;
  const victory = phase === 'victory';
  const inCombat = phase === 'combat';
  const act = () => {
    if (busy.current) return;
    setError('');
    if (inCombat) {
      onOpenCombat?.(run);
      return;
    }
    const next = victory ? acknowledgeReedRouteSkirmish(run) : beginReedRouteSkirmish(run);
    if (!next?.ok) { setError(next?.reason || 'The route could not advance.'); return; }
    if (victory) onChange?.(next.run);
    else if (onOpenCombat) { busy.current = true; onOpenCombat(next.run); }
    else onChange?.(next.run);
  };
  return <section className="reed-route-skirmish" data-skirmish-phase={phase} data-skirmish-stage={skirmish.stage}
    aria-labelledby={heading}>
    <div className="rrs-masthead">
      <div className="rrs-brand"><Crest/><span>Dawn Village</span><small>Field route</small></div>
      <div className="rrs-mast-end">
        <span className="rrs-stage">{skirmish.stage ? `Stage ${skirmish.stage} / 12` : 'Reed Crossing Survey'}</span>
        {onClose && <button type="button" className="rrs-pause" onClick={onClose}>Pause</button>}
      </div>
    </div>
    <div className="rrs-layout">
      <figure className="rrs-scene">
        <img src={scene} alt="A dry woodland clearing beside the river at Reed Crossing." />
        <figcaption>
          <p className="rrs-kicker">Reed Crossing <span aria-hidden="true">·</span> High bank</p>
          <h3>The survey marker</h3>
          <p>{victory ? 'The high bank is clear. The route to the footbridge is still ahead.'
            : 'Two poachers are searching the marker on a dry stretch of the high bank.'}</p>
        </figcaption>
      </figure>
      <div className="rrs-sheet">
        <div className="rrs-case">
          <MissionRankStamp rank={mission.rank}/>
          <div>
            <p className="rrs-kicker">{victory ? 'Skirmish complete' : inCombat ? 'Skirmish in progress' : 'Optional skirmish'}</p>
            <h2 id={heading}>{victory ? 'Survey marker secured' : REED_ROUTE_SKIRMISH_TITLE}</h2>
          </div>
        </div>
        {victory
          ? <p className="rrs-copy">The squad drove off the poachers. Health, chakra, and supplies spent here carry forward to the footbridge.</p>
          : <p className="rrs-copy">Drive off the poachers on the high bank. This is a separate fight from the required footbridge encounter.</p>}
        <dl className="rrs-facts">
          <div><dt>{victory ? 'Result' : 'Opposition'}</dt><dd>{victory ? 'Marker secured' : 'Two poachers'}</dd></div>
          <div><dt>{victory ? 'Next' : 'Terrain'}</dt><dd>{victory ? 'Continue the route' : 'Dry riverbank'}</dd></div>
        </dl>
        <RouteCondition run={run} result={victory}/>
      </div>
    </div>
    <footer className="rrs-actions">
      <div>
        <p className="rrs-kicker">{victory ? 'Outcome recorded' : 'Combat practice'}</p>
        <p>{victory ? 'The bridge remains part of the survey.' : 'A chance to train in battle at the cost of field resources.'}</p>
        {error && <p className="rrs-error" role="alert">{error}</p>}
      </div>
      <button type="button" className="rrs-primary" onClick={act}>
        {victory ? 'Continue route' : inCombat ? 'Resume skirmish' : 'Begin skirmish'} <span aria-hidden="true">›</span>
      </button>
    </footer>
  </section>;
}
