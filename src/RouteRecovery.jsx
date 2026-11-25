import React from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import { previewRouteRecovery } from './routeRecovery.js';
import './route-recovery.css';
import './recovery-watch-banner.css';

const resourceLabels = { hp: 'HP', chakra: 'Chakra', fatigue: 'Fatigue' };
const number = value => Number.isInteger(value) ? String(value) : String(Number(value.toFixed(1)));
const signed = value => value > 0 ? '+' + number(value) : '−' + number(-value);

function RecoveryMetric({ metric }) {
  const { resource, before, after, delta } = metric;
  return (
    <div className="recovery-metric" data-resource={resource} data-before={before} data-after={after} data-delta={delta}>
      <span className="recovery-resource">{resourceLabels[resource]}</span>
      <span className="recovery-values">
        <span>{number(before)}</span>
        {delta !== 0 && <><span className="recovery-arrow" aria-hidden="true">→</span><span>{number(after)}</span></>}
      </span>
      {delta !== 0 && <strong className="recovery-change">{signed(delta)}</strong>}
    </div>
  );
}

export default function RouteRecovery({
  run, isHerb, adapted, stage, outcome, onRest, onSkip, onContinue, onPause, onWithdraw, onBingo, error,
}) {
  const art = isHerb ? '/images/route-recovery/clearing.webp' : '/images/route-recovery/dawn-clearing.webp';
  const fallbackArt = isHerb ? '/images/route-silverleaf/stream.webp' : '/images/route-guided/dawn-overlook.webp';
  const location = isHerb ? 'Silverleaf Stream' : 'Dawn Village';
  const recovery = outcome?.recovery || previewRouteRecovery(run, !outcome);
  const phase = outcome ? 'result' : 'preview';
  const settled = outcome && !outcome.skipped;
  const reportTitle = outcome?.skipped ? 'Continued without resting' : settled ? 'Recovery complete' : 'Recovery preview';
  return (
    <section className="dv33 dv33-recovery" data-recovery-phase={phase}>
      <div className="recovery-main">
        <div className="recovery-hero">
          <img className="recovery-scene" src={art} alt=""
            onError={event => {
              if (!event.currentTarget.src.endsWith(fallbackArt)) event.currentTarget.src = fallbackArt;
            }}
          />
          <details className="recovery-menu">
            <summary aria-label="Mission menu">⋯</summary>
            <div>
              <button type="button" onClick={onPause}>Pause</button>
              <button type="button" onClick={onWithdraw}>Withdraw</button>
              {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
            </div>
          </details>
          <div className="recovery-hero-copy">
            <p className="recovery-kicker">{location} · Stage {stage} of 12</p>
            <h1>A Sheltered Clearing</h1>
            <p>{outcome ? 'The squad is ready to move on.'
              : adapted ? 'No eligible practice is available for the deployed squad. This stop offers a rest instead.'
                : 'A shaded bank offers the squad a place to catch its breath.'}</p>
          </div>
        </div>
        <section className="recovery-report" aria-label="Squad recovery">
          <div className="recovery-report-heading">
            <h2 aria-live="polite">{reportTitle}</h2>
            <p>{outcome?.skipped ? 'The squad continued with its current condition.'
              : settled ? 'Here’s what changed after resting.'
                : 'Check how resting will affect each squad member.'}</p>
          </div>
          <div className="recovery-roster">
            {recovery.map(member => {
              const benefited = member.metrics.some(metric => metric.delta !== 0);
              const status = !member.available ? 'unavailable' : benefited ? 'benefit' : 'rested';
              const note = !member.available ? 'Incapacitated'
                : outcome?.skipped ? 'No change'
                  : 'Already rested';
              return (
                <article className="recovery-member" key={member.id} data-actor-id={member.id} data-recovery-status={status}>
                  <div className="recovery-profile">
                    <FieldPortrait run={run} actorId={member.id} name={member.name} />
                    <strong>{member.name}</strong>
                  </div>
                  {benefited
                    ? <div className="recovery-metrics">
                        {member.metrics.map(metric => <RecoveryMetric key={metric.resource} metric={metric} />)}
                      </div>
                    : <p className="recovery-status">{note}</p>}
                </article>
              );
            })}
          </div>
        </section>
      </div>
      {error && <p role="alert" className="recovery-error">{error}</p>}
      <footer className="recovery-footer">
        <p className="recovery-footer-note">{outcome
          ? `Return to the route to choose a stop at Stage ${Math.min(12, stage + 1)}.`
          : 'Rest restores a small amount of HP and chakra and eases up to 5 fatigue.'}</p>
        <div className="recovery-actions">
          {!outcome && <button type="button" className="recovery-secondary" onClick={onSkip}>Continue without changes</button>}
          <button type="button" className="recovery-primary" onClick={outcome ? onContinue : onRest}>
            {outcome ? 'Continue mission' : 'Rest together'}
          </button>
        </div>
      </footer>
    </section>
  );
}
