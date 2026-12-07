import React, { useId, useRef, useState } from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import { missionScene } from './missionPresentation.jsx';
import { lanternRunContract, lanternRoadPatrol, reedCrossingSurvey } from './missionGeneration.js';
import { catContract } from './catMission.js';
import { herbContract } from './herbMission.js';
import { splitSpecialistPay } from './missionRewards.js';
import './rewardLedgerPanorama.css';

// This preview deliberately does not load a campaign, accept a contract, or award loot.
const sample = { day: 3, seed: 'reward-ledger-review', missions: { history: [] } };
const offers = [
  lanternRunContract(sample, { preview: true }), catContract(sample), herbContract(sample),
  lanternRoadPatrol(sample), reedCrossingSurvey(sample)
].filter(Boolean);
const PAGE_SIZE = 3;
const artDirectory = import.meta.env.BASE_URL + 'illustrations/reward-ledger-panorama/';
const art = (name) => artDirectory + name;
const isLanternRun = (offer) => offer.archetype === 'lantern-run';
const scene = (offer) => isLanternRun(offer) ? art('hoshino-panorama.webp') : missionScene(offer);
const thumbnail = (offer) => {
  if (isLanternRun(offer)) return art('thumb-lantern.webp');
  if (offer.engine === 'cat-v18') return art('thumb-cat.webp');
  if (offer.engine === 'herb-v28') return art('thumb-herbs.webp');
  return missionScene(offer);
};
const pay = (offer) => ['cat-v18', 'herb-v28'].includes(offer.engine)
  ? splitSpecialistPay(offer.reward).squad : offer.reward;
const travel = (offer) => offer.distanceDays === 0 ? 'Local route'
  : offer.distanceDays + (offer.distanceDays === 1 ? ' day travel' : ' days travel');
const risk = (offer) => {
  if (offer.engine === 'herb-v28') return 'Normally quiet';
  if (offer.publicRisk?.startsWith('Low')) return 'Low risk';
  return offer.publicRisk;
};

const objectives = [
  ['All squad members survive', 'Bronze'],
  ['No consumable items used', 'Silver'],
  ['All enemies defeated', 'Silver'],
  ['Courier takes no damage', 'Gold']
];

function Rank({ rank }) {
  const gold = useId();
  const green = useId();
  return (
    <span className="rlp-rank" role="img" aria-label={rank + ' rank'}>
      <svg viewBox="0 0 60 66" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gold} x2=".75" y2="1">
            <stop stopColor="#fff0a6" /><stop offset=".52" stopColor="#d19b47" />
            <stop offset="1" stopColor="#f7d68c" />
          </linearGradient>
          <linearGradient id={green} y2="1">
            <stop stopColor="#234f25" /><stop offset="1" stopColor="#102e19" />
          </linearGradient>
        </defs>
        <path fill="#172527" d="M30 1 58 12v23c0 11-10 20-28 30C12 55 2 46 2 35V12Z" />
        <path fill={'url(#' + gold + ')'} d="M30 3 56 14v21c0 11-10 19-26 28C14 54 4 46 4 35V14Z" />
        <path fill={'url(#' + green + ')'} stroke="#182521" strokeWidth="2" d="M30 8 51 17v18c0 9-8 15-21 23C17 50 9 44 9 35V17Z" />
        <path fill="none" stroke="#b6904e" strokeWidth=".8" d="M30 10 49 18v17c0 8-8 14-19 21-11-7-19-13-19-21V18Z" />
      </svg>
      <span aria-hidden="true">{rank}</span>
    </span>
  );
}

function Icon({ name }) {
  return (
    <svg className={'rlp-icon rlp-icon-' + name} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {name === 'clock' && <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="12" r="9.3" /><path d="M12 6.7V12l3.6 2.2" />
      </g>}
      {name === 'coins' && <g stroke="#8b5919" strokeWidth="1.15">
        <path fill="#c8872e" d="M3 15.7h16v2.2c0 5.1-16 5.1-16 0Z" />
        <ellipse fill="#f8cc61" cx="11" cy="15.7" rx="8" ry="3.3" />
        <path fill="#d59a3d" d="M5 9.5h16v3c0 5.1-16 5.1-16 0Z" />
        <ellipse fill="#ffe08a" cx="13" cy="9.5" rx="8" ry="3.3" />
        <path fill="none" stroke="#e1ad51" d="M8 9.5c1.2-1.6 7.2-2 10-.7" />
      </g>}
      {name === 'pin' && <path fill="currentColor" fillRule="evenodd"
        d="M12 1.6a8.1 8.1 0 0 0-8.1 8.1c0 4.2 5.1 9.6 8.1 13.2 3-3.6 8.1-9 8.1-13.2A8.1 8.1 0 0 0 12 1.6Zm0 4.4a3.65 3.65 0 1 0 0 7.3 3.65 3.65 0 0 0 0-7.3Z" />}
      {name === 'next' && <path d="m9 4.5 7.5 7.5L9 19.5" fill="none" stroke="currentColor"
        strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
      {name === 'prev' && <path d="m15 4.5-7.5 7.5 7.5 7.5" fill="none" stroke="currentColor"
        strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function Fact({ icon, children }) {
  return <span className="rlp-fact">{icon && <Icon name={icon} />}{children}</span>;
}

export default function RewardLedgerPreview() {
  const [index, setIndex] = useState(0);
  const briefingRef = useRef(null);
  const page = Math.floor(index / PAGE_SIZE);
  const pageCount = Math.ceil(offers.length / PAGE_SIZE);
  const offer = offers[index];
  const rows = isLanternRun(offer) ? objectives : [];
  const locationRisk = risk(offer);
  const returnHref = import.meta.env.BASE_URL;

  return (
    <main className="rlp" aria-label="Dawn Village Mission Board, read-only design preview"
      style={{ '--rlp-parchment': 'radial-gradient(ellipse at 38% 22%, #fff8e550, #ad77301a), url("' + art('paper-grain.webp') + '")' }}>
      <header className="rlp-header">
        <div className="rlp-brand">
          <DawnVillageCrest className="rlp-emblem" />
          <h1 className="rlp-wordmark">
            <span className="rlp-village">Dawn Village</span>
            <span className="rlp-kicker">Mission Board</span>
          </h1>
        </div>
        <a className="rlp-return" href={returnHref}>Return to game</a>
      </header>
      <section className="rlp-contract-bar" aria-label="Posted contracts">
        <div className="rlp-contracts">
          {offers.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((entry, offset) => {
            const entryIndex = page * PAGE_SIZE + offset;
            return (
              <button className="rlp-contract" type="button" key={entry.id}
                aria-pressed={entryIndex === index} onClick={() => setIndex(entryIndex)}>
                <Rank rank={entry.rank} />
                <span className="rlp-contract-copy">
                  <span className="rlp-contract-title">{entryIndex + 1}. {entry.title}</span>
                  <span className="rlp-contract-meta">
                    <Fact icon="clock">{travel(entry)}</Fact>
                    <Fact icon="coins">{pay(entry)} ryō</Fact>
                  </span>
                </span>
                <img className="rlp-thumb" src={thumbnail(entry)} alt="" decoding="async" />
              </button>
            );
          })}
        </div>
        <nav className="rlp-pager" aria-label="Contract pages">
          <button type="button" aria-label="Previous page" disabled={page === 0}
            onClick={() => setIndex((page - 1) * PAGE_SIZE)}><Icon name="prev" /></button>
          <span className="rlp-page" aria-live="polite">{page + 1} of {pageCount}</span>
          <button type="button" aria-label="Next page" disabled={page + 1 >= pageCount}
            onClick={() => setIndex((page + 1) * PAGE_SIZE)}><Icon name="next" /></button>
        </nav>
      </section>
      <section className="rlp-hero" aria-label="Selected contract"
        data-scene={isLanternRun(offer) ? 'lantern' : 'field'}
        style={{ '--rlp-scene': 'url("' + scene(offer) + '")' }}>
        <div className="rlp-brief">
          <div className="rlp-title-row">
            <Rank rank={offer.rank} />
            <h2 className="rlp-title" aria-live="polite">{offer.title}</h2>
          </div>
          <div className="rlp-mission-meta">
            <Fact icon="clock">{travel(offer)}</Fact><span className="rlp-divider" aria-hidden="true" />
            <Fact icon="coins">{pay(offer)} ryō</Fact>
          </div>
          <h3 className="rlp-objective-heading">Primary Objective</h3>
          <p className="rlp-objective-copy">{offer.objective}</p>
          <div className="rlp-location">
            <Fact icon="pin">{offer.destination}</Fact>
            {locationRisk && <><span className="rlp-divider" aria-hidden="true" /><Fact>{locationRisk}</Fact></>}
          </div>
          <button className="rlp-view" type="button" aria-haspopup="dialog" aria-controls="rlp-briefing"
            onClick={() => briefingRef.current.showModal()}>
            View Briefing <Icon name="next" />
          </button>
        </div>
      </section>
      <aside className="rlp-ledger" aria-label="Reward Ledger">
        <div className="rlp-ledger-head">
          <h2>Reward Ledger</h2>
          <p>{rows.length ? 'No key required' : 'Read-only preview'}</p>
        </div>
        {rows.length ? (
          <div className="rlp-rewards">
            {rows.map(([condition, tier]) => (
              <div className="rlp-reward" data-tier={tier.toLowerCase()} key={condition}>
                <div className="rlp-reward-copy">
                  <span className="rlp-condition">{condition}</span>
                  <span className="rlp-tier">{tier} Chest</span>
                </div>
                <img className="rlp-chest" src={art('chest-' + tier.toLowerCase() + '.png')} alt="" />
              </div>
            ))}
          </div>
        ) : <p className="rlp-empty">Additional objectives aren’t configured for this contract.</p>}
      </aside>
      <dialog className="rlp-dialog" id="rlp-briefing" ref={briefingRef} aria-labelledby="rlp-briefing-title"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="rlp-dialog-inner">
          <div className="rlp-dialog-heading">
            <div><p className="rlp-kicker">Mission Briefing</p>
              <h2 id="rlp-briefing-title">{offer.title}</h2></div>
            <form method="dialog"><button className="rlp-dialog-close" type="submit">Close briefing</button></form>
          </div>
          <div className="rlp-dialog-facts">
            <Fact icon="pin">{offer.destination}</Fact>
            <Fact icon="clock">{travel(offer)}</Fact><Fact icon="coins">{pay(offer)} ryō squad pay</Fact>
          </div>
          <p className="rlp-dialog-summary">{offer.objective}</p>
          {(offer.briefingNotes || []).map((note) => <p key={note}>{note}</p>)}
          <p className="rlp-dialog-preview-note">Read-only design preview. No missions are accepted or rewards granted here.</p>
        </div>
      </dialog>
    </main>
  );
}
