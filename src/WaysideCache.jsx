import React, {useContext, useEffect, useRef} from 'react';
import {GoldCacheStudyContext} from './GoldCacheStudyContext.js';
import {currentCampaignDay} from './campaignCalendar.js';
import {FieldConditionPortrait, fieldPortraitRoster} from './FieldPortrait.jsx';
import {KEY_TIERS, keyCount} from './fieldTreasure.js';
import {ROUTE_EVENTS, ROUTE_STAGES} from './missionRoute.js';
import {routeFieldState} from './routeFieldState.js';
import {treasureArtSrc} from './TreasureArt.jsx';
import ShrineSealDecision,{shrineChestSrc} from './ShrineSealDecision.jsx';
import './wayside-cache.css';

export {fieldPortraitRoster as waysideActors};
const openChestArt = tier => `/images/wayside-cache/${tier.toLowerCase()}-open.webp`;

export function WaysideRoster({run, selected, role, onSelect, subtitle, actors = fieldPortraitRoster(run)}) {
  return <div className="tc-people" role="group" aria-label={`Choose ${role === 'opener' ? 'an' : 'a'} ${role}`}>
    {actors.map(actor => {
      const unavailable = !(actor.hp > 0);
      const label = unavailable ? 'Knocked out' : subtitle ? subtitle(actor) : actor.rank;
      return <button key={actor.id} type="button" className="tc-person" data-actor={actor.id}
        aria-pressed={actor.id === selected} disabled={unavailable}
        aria-label={`Choose ${actor.name} as ${role}, ${label}`} onClick={() => onSelect(actor.id)}>
        <FieldConditionPortrait run={run} person={actor}/><strong>{actor.name}</strong><small>{label}</small>
      </button>;
    })}
  </div>;
}

export function WaysideAssignment({title, children}) {
  return <div className="wayside-assignment"><h3>{title}</h3>{children}</div>;
}

export function KeyRing({run, tier}) {
  return <div className="tc-ring" role="list" aria-label="Shared key ring">
    {KEY_TIERS.map(metal => {
      const count = keyCount(run, metal);
      return <div key={metal} className="tc-key" role="listitem" data-tier={metal.toLowerCase()} data-count={count}
        data-active={metal === tier} aria-label={`${metal} keys, ${count} on the ring`}>
        <img src={treasureArtSrc(metal, 'key')} alt="" draggable={false}/><strong>{metal}</strong><b>×{count}</b>
      </div>;
    })}
  </div>;
}

function WaysideScene({kind, tier, phase, stage, opened, collected}) {
  const chest = kind === 'chest';
  const objectSrc = opened ? openChestArt(tier) : treasureArtSrc(tier, kind);
  const inscription = chest ? '“For passing shinobi.”' : collected ? 'The key travels with the squad.' : 'A loose key among abandoned training supplies.';
  return <figure className="wayside-scene" data-find={kind} data-phase={phase} data-opened={opened}>
    <span className="wayside-location"><i aria-hidden="true">◇</i> Training grounds</span>
    {!collected && <img className="wayside-object" src={objectSrc} alt={`${opened ? 'Open ' : ''}${tier} ${kind}`} draggable={false}/>}
    <figcaption>
      <p className="wayside-eyebrow">Field route <span aria-hidden="true">◆</span> Stage {stage} of {ROUTE_STAGES}</p>
      <h1>{ROUTE_EVENTS[kind].title}</h1>
      <p className="wayside-inscription">{inscription}</p>
    </figcaption>
  </figure>;
}

export function WaysideShell({run, node, kind, tier, phase = 'setup', opened = phase === 'packing',
  collected = false, detail, actions, children, onPause, onBingo, onWithdraw, error}) {
  const route = routeFieldState(run)?.routeMap;
  const mission = run.missions.activeMission;
  const stage = node?.stage ?? Math.min(ROUTE_STAGES, Math.max(1, (route?.visited?.length || 0) + (phase === 'setup' ? 1 : 0)));
  const chest = kind === 'chest';
  const study = useContext(GoldCacheStudyContext);
  const showStudy = chest && tier === 'Gold' && !!study?.summary && node?.id === study.nodeId;
  const packing = chest && phase === 'packing';
  const setup = chest && phase === 'setup';
  const heading = phase === 'result' ? 'Field record' : phase === 'packing' ? `Inside the ${tier} Chest` : `${tier} ${chest ? 'Chest' : 'Key'}`;
  const topic = phase === 'result' ? 'Stop completed' : packing ? `${tier} chest opened` : chest ? 'Locked chest' : 'Loose key';

  const headingRef = useRef(null);
  useEffect(() => {
    if (phase !== 'setup') headingRef.current?.focus({preventScroll:true});
  }, [phase]);
  useEffect(() => {
    // Warm the second frame before the key is spent without holding the transition.
    if (setup) new Image().src = shrineChestSrc(tier,true);
  }, [setup,tier]);

  function handleActionClick(event) {
    // Successive phases share a footer position. The second click of a double-click
    // would otherwise collect the find or dismiss its receipt immediately.
    if (event.detail > 1) event.stopPropagation();
  }

  if (setup) {
    const routeText=`${mission?.title || 'Field mission'} · Day ${currentCampaignDay(run)} · Stage ${stage} / ${ROUTE_STAGES}`;
    return <ShrineSealDecision {...{tier,heading,detail,routeText,onPause,onBingo,onWithdraw,error,actions}}
      keys={keyCount(run,tier)} title={ROUTE_EVENTS.chest.title} inscription="“For passing shinobi.”"
      studySummary={showStudy?study.summary:null} onActionClick={handleActionClick}
      ring={<KeyRing run={run} tier={tier}/>}>{children}</ShrineSealDecision>;
  }

  return <section className="wayside-shell" data-phase={phase} data-kind={kind} data-tier={tier.toLowerCase()} aria-label="Wayside Chest">
    <header className="wayside-mast">
      <div className="wayside-brand"><span aria-hidden="true">☀</span><div><small>Village in the Dawn</small><b>Mission route</b></div></div>
      {(onPause || onBingo || onWithdraw) && <nav className="wayside-menu" aria-label="Mission controls">
        {onPause && <button type="button" onClick={onPause}>Pause mission</button>}
        {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
        {onWithdraw && <button type="button" onClick={onWithdraw}>Withdraw squad</button>}
      </nav>}
    </header>
    <div className="wayside-route"><span>{chest ? 'Treasure chest' : 'Loose key'}</span>
      <small>{mission?.title || 'Field mission'} · Day {currentCampaignDay(run)} · Stage {stage} / {ROUTE_STAGES}</small></div>
    <article className="wayside">
      <WaysideScene {...{kind, tier, stage, phase, opened, collected}}/>
      <section className="wayside-ledger" aria-label="Field decision">
        <header className="wayside-heading">
          <p className="wayside-eyebrow">{topic}</p><h2 ref={headingRef} tabIndex={-1}>{heading}</h2>
          <p className="tc-status">{detail}</p>
          {showStudy && <p className="tc-status"><strong>Gold loot study · campaign saves untouched</strong><br />
            {study.summary}. Gear replaces one supply slot.</p>}
        </header>
        {packing
          ? <details className="wayside-ring wayside-ring-fold"><summary>Shared key ring</summary><KeyRing run={run} tier={tier}/></details>
          : <div className="wayside-ring"><h3>Shared key ring</h3><KeyRing run={run} tier={tier}/></div>}
        {children}
        <footer className="wayside-actions">
          {error && <p role="alert" className="tc-status">{error}</p>}
          <div className="tc-actions" onClickCapture={handleActionClick}>{actions}</div>
        </footer>
      </section>
    </article>
  </section>;
}
