import React, {useContext, useId, useLayoutEffect, useRef, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import SupplyTransferPreview from './SupplyTransferPreview.jsx';
import {SupplyTransferPreviewContext} from './SupplyTransferPreviewContext.js';
import MissionRankStamp from './MissionRankStamp.jsx';
import {currentCampaignDay} from './campaignCalendar.js';
import {routeFieldState, travelFieldDestination} from './routeFieldState.js';
import {previewRouteRecovery, ROUTE_RECOVERY_BALANCE} from './routeRecovery.js';
import {trailKnotPartners} from './trailKnotDrills.js';
import {routeIncidentDetails} from './sharedRouteIncident.js';
import './route-recovery.css';

const hearth = '/images/route-recovery/resting-hearth-v245.webp';
const ring = '/images/ui/seal-archive/jade-ring.webp';
const resourceLabels = {hp:'HP', chakra:'Chakra', fatigue:'Fatigue'};
const number = value => Number.isInteger(value) ? String(value) : String(Number(value.toFixed(1)));
const signed = value => value > 0 ? `+${number(value)}` : value < 0 ? `−${number(-value)}` : '0';
const glyphs = {
  crest:'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass:'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.5 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag:'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  book:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
  arrow:'M4 12h15m-6-6 6 6-6 6', check:'m5 12 4 4 10-10',
};
function Glyph({name}) {
  return <svg className="icon recovery-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[name]}/></svg>;
}

function RecoveryMetric({metric, name}) {
  const {resource, before, after, delta, max} = metric;
  const label = resourceLabels[resource];
  const speech = delta === 0 ? `${name} ${label} ${number(before)} of ${number(max)}, no change`
    : `${name} ${label} ${number(before)} to ${number(after)} of ${number(max)}, ${delta > 0 ? 'gain' : 'reduce by'} ${number(Math.abs(delta))}`;
  return <span className="metric-display recovery-metric" data-resource={resource} data-before={before}
    data-after={after} data-delta={delta} role="group" aria-label={speech}>
    <span className="metric-values" aria-hidden="true">
      {delta !== 0 && <><span className="before">{number(before)}</span><i className="metric-arrow">→</i></>}
      <b>{number(after)}</b><small className="metric-max"> / {number(max)}</small>
    </span>
    <small className={`metric-delta${delta === 0 ? ' is-zero' : ''}`} aria-hidden="true">{delta === 0 ? '—' : signed(delta)}</small>
  </span>;
}

function TrailKnotPractice({run, outcome, onComplete}) {
  const [selected, setSelected] = useState([]);
  if (outcome) {
    const drill = outcome.trailKnotDrill;
    return drill ? <div className="recovery-drill-note" role="status">
      <Glyph name="check"/><span><strong>Trail-knot drill completed</strong>
        <small>{drill.fromName} and {drill.towardName} each tied all three marked knots.</small></span>
    </div> : null;
  }
  const partners = trailKnotPartners(run);
  if (partners.length < 2 || !onComplete) return null;
  const ids = selected.filter(id => partners.some(partner => partner.id === id));
  const toggle = id => setSelected(ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]);
  return <details className="recovery-drill">
    <summary>Practice trail knots <small>Optional pair drill</small></summary>
    <p>Choose two Genin or the Jōnin and a Genin. The first person you pick will invite the other to another round later on this patrol.</p>
    <div className="recovery-drill-partners" role="group" aria-label="Trail-knot partners">
      {partners.map(person => <button type="button" key={person.id} aria-pressed={ids.includes(person.id)}
        disabled={ids.length === 2 && !ids.includes(person.id)} onClick={() => toggle(person.id)}>
        <FieldPortrait run={run} actorId={person.id} name={person.name}/>{person.name}
        {ids.includes(person.id) && <span className="recovery-drill-order" title={ids[0] === person.id ? 'Invites' : 'Partner'}>
          {ids.indexOf(person.id) + 1}
        </span>}
      </button>)}
    </div>
    <div className="recovery-drill-submit"><small aria-live="polite">{ids.length} of 2 selected</small>
      <button type="button" className="brush-btn" disabled={ids.length !== 2}
        onClick={() => onComplete(ids[0], ids[1])}>Complete drill and rest <Glyph name="arrow"/></button>
    </div>
  </details>;
}

function RecoveryHeader({run, stage, outcome, titleId, title, location, onPause, onWithdraw, onBingo}) {
  const menu = useRef(null);
  const mission = run.missions?.activeMission;
  const route = routeFieldState(run)?.routeMap;
  const stops = route?.nodes || [];
  const stages = Math.max(1, ...stops.map(stop => stop.stage));
  const visited = new Set(route?.visited || []);
  const visitedStages = new Set(stops.filter(stop => visited.has(stop.id)).map(stop => stop.stage));
  const completed = visited.size;
  const day = currentCampaignDay(run);
  const call = action => { if (menu.current) menu.current.open = false; action?.(); };
  const closeMenu = event => {
    if (event.key === 'Escape' && menu.current?.open) {
      menu.current.open = false;
      menu.current.querySelector('summary')?.focus();
      event.stopPropagation();
    }
  };
  return <header className="masthead recovery-masthead">
    <div className="top-row"><div className="brand"><Glyph name="crest"/> Village in the Dawn <i aria-hidden="true"/> Day {day}</div>
      <div className="top-actions"><span className="plate recovery-nameplate">Hearth Ledger</span>
        {(onPause || onWithdraw || onBingo) && <details className="recovery-menu" ref={menu} onKeyDown={closeMenu}>
          <summary className="plate" aria-label="Mission menu">Mission menu <b aria-hidden="true">···</b></summary>
          <div>{onPause && <button type="button" onClick={() => call(onPause)}>Pause</button>}
            {onBingo && <button type="button" onClick={() => call(onBingo)}>Bingo Book</button>}
            {onWithdraw && <button type="button" onClick={() => call(onWithdraw)}>Withdraw</button>}</div>
        </details>}
      </div>
    </div>
    <div className="heading-row"><MissionRankStamp rank={mission?.rank}/>
      <div className="heading-title"><p className="kicker">Recovery{mission?.title && ` · ${mission.title}`}</p><h1 id={titleId}>{title}</h1></div>
      <div className="destination"><Glyph name="flag"/><span><b>{location}</b><small>Expected return Day {day + 1}</small></span></div>
    </div>
    <div className="route-rail"><span className="route-name"><Glyph name="compass"/> Field route</span>
      <ol aria-label="Field route stages" style={{'--recovery-stages':stages}}>
        {Array.from({length:stages}, (_, index) => index + 1).map(value => <li key={value}
          aria-current={value === stage ? 'step' : undefined} className={visitedStages.has(value) ? 'visited' : undefined}>{value}</li>)}
      </ol>
      <span className={`route-phase${outcome && !outcome.skipped ? ' route-saved' : ''}`}><Glyph name={outcome ? 'check' : 'book'}/>
        {outcome?.skipped ? 'Rest skipped' : outcome ? 'Recovery complete' : 'Recovery preview'}</span>
      <span className="route-progress"><b>Stage {stage} / {stages}</b><small>{completed} {completed === 1 ? 'stop' : 'stops'} completed</small></span>
    </div>
  </header>;
}

export default function RouteRecovery({
  run, isHerb, adapted, stage, outcome, onRest, onDrill, onSkip, onContinue, onPause, onWithdraw, onBingo, error,
}) {
  const transfer = useContext(SupplyTransferPreviewContext);
  const [transferOpen,setTransferOpen] = useState(() => !!transfer?.autoOpen);
  const root = useRef(null);
  const titleId = useId();
  const ledgerId = useId();
  const travelDestination = travelFieldDestination(run);
  const location = travelDestination || (isHerb ? 'Silverleaf Stream' : 'Dawn Village');
  const art = isHerb ? '/images/route-recovery/hearth-clearing-v245.webp' : '/images/route-recovery/dawn-clearing.webp';
  const fallbackArt = isHerb ? '/images/route-silverleaf/stream.webp' : '/images/route-guided/dawn-overlook.webp';
  const recovery = outcome?.recovery || previewRouteRecovery(run, !outcome);
  const settled = Boolean(outcome && !outcome.skipped);
  const phase = outcome?.skipped ? 'skipped' : settled ? 'result' : 'preview';
  const reportTitle = outcome?.skipped ? 'Continued without resting' : settled ? 'Recovery complete' : 'Recovery forecast';
  const totals = recovery.reduce((result, member) => {
    for (const metric of member.metrics) result[metric.resource] += metric.delta;
    return result;
  }, {hp:0, chakra:0, fatigue:0});
  const {resourceFraction, fatigue} = ROUTE_RECOVERY_BALANCE;
  const rules = `Conscious shinobi regain up to ${number(resourceFraction * 100)}% of max HP and chakra, rounded up, and shed up to ${fatigue} fatigue.`;
  const incident = routeIncidentDetails(outcome?.sharedIncident?.kind);
  useLayoutEffect(() => { root.current?.closest('.dv14-content')?.scrollTo(0, 0); }, [phase]);

  return <section ref={root} className="dv33 dv33-recovery" data-recovery-phase={phase}
    data-location={isHerb ? 'silverleaf' : 'dawn'} aria-labelledby={titleId}>
    <RecoveryHeader run={run} stage={stage} outcome={outcome} titleId={titleId}
      title={outcome ? reportTitle : 'A Sheltered Clearing'} location={location}
      onPause={onPause} onWithdraw={onWithdraw} onBingo={onBingo}/>
    <div className="concept-body ledger-grid recovery-main">
      <div className="ledger-left">
        <figure className="scene-a brass recovery-hero"><img className="recovery-scene" src={art}
          alt={travelDestination ? 'A sheltered woodland clearing.' : isHerb ? 'A stone hearth in a sunlit forest clearing beside Silverleaf Stream.' : 'A sheltered clearing near Dawn Village.'}
          onError={event => { if (!event.currentTarget.src.endsWith(fallbackArt)) event.currentTarget.src = fallbackArt; }}/>
          <span className="scene-tag"><Glyph name="compass"/> Field view</span>
          <figcaption><p className="kicker">{location}</p><h2>Resting Hearth</h2><p>{adapted && !outcome
            ? 'No eligible practice is available. The squad can catch its breath here instead.'
            : 'A shaded bank offers the squad a place to catch its breath.'}</p></figcaption>
        </figure>
        <div className={'camp-note-a' + (incident ? ' recovery-incident' : '')}
          role={incident ? 'region' : undefined} aria-label={incident ? 'Shared incident' : undefined}>
          <img src={hearth} alt="" draggable={false}/>
          <div><p className="kicker">{incident ? 'Seen at the clearing' : 'Field note'}</p>
            <h2>{incident?.title ?? 'A brief stop, not a full recovery'}</h2><p>{incident?.text ?? rules}</p></div>
        </div>
        <TrailKnotPractice run={run} outcome={outcome} onComplete={onDrill}/>
      </div>
      <section className="ledger-a brass recovery-report" aria-labelledby={ledgerId}>
        <div className="a-ledger-title"><p className="kicker">Squad condition</p><h2 id={ledgerId} aria-live="polite">{reportTitle}</h2>
          <p>{outcome?.skipped ? 'The squad moves on with its current condition.' : settled ? 'The actual changes recorded for each shinobi.' : 'What a short rest would change for each shinobi.'}</p>
          <span className="ledger-stamp">{outcome ? 'Actual outcome' : 'Current → after rest'}</span></div>
        <div className="recovery-table-region" tabIndex={0} role="region" aria-label="Squad recovery ledger">
          <table className="a-table recovery-roster"><thead><tr><th scope="col">Shinobi</th><th scope="col">HP</th><th scope="col">Chakra</th><th scope="col">Fatigue</th></tr></thead>
            <tbody>{recovery.map(member => {
              const benefited = member.metrics.some(metric => metric.delta !== 0);
              const status = !member.available ? 'unavailable' : benefited ? 'benefit' : 'rested';
              const full = benefited && member.metrics.every(metric => metric.after === (metric.resource === 'fatigue' ? 0 : metric.max));
              const note = !member.available ? 'Incapacitated' : outcome?.skipped ? 'Unchanged'
                : benefited ? full ? settled ? 'Fully rested' : 'Reaches full' : settled ? 'Rested' : 'Will recover' : 'Already rested';
              const rank = member.id === 'player-jonin' ? 'Jōnin' : run.squad.find(person => person.id === member.id)?.rank || 'Genin';
              return <tr className="recovery-member" key={member.id} data-actor-id={member.id} data-recovery-status={status}
                data-status={!member.available ? 'incapacitated' : outcome?.skipped ? 'skipped' : benefited ? 'benefits' : 'full'}>
                <th scope="row"><div className="a-person recovery-profile"><span className="portrait">
                  <FieldPortrait run={run} actorId={member.id} name={member.name}/><img className="ring" src={ring} alt="" draggable={false}/>
                </span><span><b>{member.name}</b><small>{rank} · {note}</small>
                  {member.gearPassives?.filter(effect => effect.amount > 0).map(effect =>
                    <small className="recovery-gear-effect" key={effect.itemId}>
                      {effect.label} · {effect.resource === 'fatigue' ? '−' : '+'}{effect.amount} {resourceLabels[effect.resource]}
                    </small>)}
                </span></div></th>
                {member.metrics.map(metric => <td key={metric.resource} data-label={resourceLabels[metric.resource]}><RecoveryMetric metric={metric} name={member.name}/></td>)}
              </tr>;
            })}</tbody>
          </table>
        </div>
        <div className="a-clarification"><Glyph name="book"/><span><b>Rest does not revive.</b> An incapacitated shinobi stays at 0 HP.</span></div>
        {error && <p role="alert" className="recovery-error">{error}</p>}
      </section>
    </div>
    <footer className="action-strip recovery-footer"><div className="footer-summary"><span className="footer-emblem">
      {outcome ? <Glyph name={settled ? 'check' : 'compass'}/> : <img src={hearth} alt="" draggable={false}/>}</span>
      <div><p className="kicker">{outcome?.skipped ? 'Current condition preserved' : settled ? 'Actual recovery saved' : 'Squad recovery forecast'}</p>
        <div className="footer-totals">{outcome?.skipped ? <span className="footer-result">No HP, chakra, or fatigue changed.</span>
          : Object.entries(totals).map(([resource, value]) => <span className="summary-token" key={resource} data-summary={resource}><b>{signed(value)}</b> {resource === 'hp' ? 'HP' : resource}</span>)}</div></div>
    </div><div className="action-buttons recovery-actions">
      {transfer && !outcome && <button type="button" className="plate skip-btn recovery-secondary" onClick={() => setTransferOpen(true)}>Transfer Supplies<small>Compare two packs</small></button>}
      {!outcome && <button type="button" className="plate skip-btn recovery-secondary" aria-label="Continue without changes" onClick={onSkip}>Continue without changes<small>Move on with current condition</small></button>}
      <button type="button" className="brush-btn recovery-primary" onClick={outcome ? onContinue : onRest}>
        {outcome ? 'Continue mission' : 'Rest together'} <Glyph name="arrow"/></button>
    </div></footer>
    {transfer && !outcome && transferOpen && <SupplyTransferPreview run={run} onChange={transfer.onChange}
      layout={transfer.layout} onClose={() => setTransferOpen(false)}/>}
  </section>;
}
