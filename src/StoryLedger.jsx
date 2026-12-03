import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { renderPairScene } from '../public/design-reviews/squadmates-combat/cast-art.js';
import { getGeninAsset, GENIN_VISUAL_LIBRARY } from './geninAssets.js';
import { relationshipParticipants } from './relationships.js';
import '../public/design-reviews/squadmates-combat/cast-art.css';

const typeNames = { disagreement: 'Disagreement', credit: 'Field credit' };
const statusNames = {
  open: 'Open', unanswered: 'Unanswered', settled: 'Settled', corrected: 'Corrected',
  acknowledged: 'Acknowledged', 'left-as-written': 'Left as written', filed: 'Filed'
};

function sourceLabel(record) {
  return [record.mission, record.day && `Day ${record.day}`].filter(Boolean).join(' · ') || 'Squad record';
}

function StatusChip({ record }) {
  return <span className="sl-chip" data-status={record.status}>{statusNames[record.status]}</span>;
}

function findStudent(run, id) {
  return run.squad?.find(member => member.id === id);
}

function actorArt(run, id, name) {
  const profile = findStudent(run, id)?.visualProfile;
  const art = profile?.artSetId || profile?.libraryAssetId;
  return { id, name, art: id === 'player-jonin' ? 'rin' : Object.hasOwn(GENIN_VISUAL_LIBRARY, art) ? art : null };
}

function StoryPortrait({ run, id, name }) {
  const source = id === 'player-jonin' ? '/images/field-first-aid/a2/rin-neutral.webp' : getGeninAsset(findStudent(run, id));
  const [failed, setFailed] = useState(null);
  return <span className="sl-pair-person" aria-hidden="true">
    {source && failed !== source
      ? <img className="sl-pair-portrait" src={source} alt="" draggable={false} onError={() => setFailed(source)}/>
      : <span className="sl-pair-portrait sl-portrait-initial">{name?.trim().charAt(0) || '?'}</span>}
  </span>;
}

function StoryHero({ run, record }) {
  const [failed, setFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const from = actorArt(run, record.fromId, record.fromName);
  const toward = actorArt(run, record.towardId, record.towardName);
  // The commissioned ledger crop is separate from the original encounter artwork.
  const feature = !failed && record.kind === 'disagreement' && from.art === 'ren' && toward.art === 'kaori'
    ? `${import.meta.env.BASE_URL}images/relationships/ledger-ren-kaori-disagreement.webp` : '';
  const painting = failed || feature ? '' : renderPairScene(from, toward, record.kind);
  const fallback = !fallbackFailed && !feature && !painting && (record.missionId?.startsWith('cat-v18')
    ? '/images/missions/cat_market_v18.png' : record.missionId?.startsWith('herb-v28')
      ? '/images/missions/herb_clearing_v28.png' : '');

  return <header className={`sl-hero${feature || painting ? '' : ' sl-hero-fallback'}`}>
    {feature ? <img className="sl-hero-art sl-feature-art" src={feature} alt="" draggable={false} onError={() => setFailed(true)}/> :
      painting ? <div className="sl-hero-art"
      onErrorCapture={event => { if (event.target.tagName === 'IMG') setFailed(true); }}
      dangerouslySetInnerHTML={{ __html: painting }} /> :
      fallback && <img className="sl-hero-art sl-setting-art" src={fallback} alt="" draggable={false}
        onError={() => setFallbackFailed(true)}/>}
    <div className="sl-hero-copy">
      <p className="sl-hero-source">{sourceLabel(record)}</p>
      <h2 className="sl-hero-title">{record.title}</h2>
    </div>
  </header>;
}

function StoryDetail({ run, record, onViewRelationship, dossierId, dossierRef }) {
  const credit = record.kind === 'credit';
  const hasFindings = credit && record.findings?.length > 0;
  const recordedOutcome = record.outcome && record.outcome !== record.incident ? record.outcome : '';
  return <article className="sl-dossier" id={dossierId} ref={dossierRef} tabIndex={-1} aria-label={`${typeNames[record.kind]} record`}>
    <StoryHero key={record.id} run={run} record={record}/>
    <div className="sl-detail">
      <div className="sl-detail-head">
        <div className="sl-pair">
          <StoryPortrait key={record.fromId} run={run} id={record.fromId} name={record.fromName}/>
          <StoryPortrait key={record.towardId} run={run} id={record.towardId} name={record.towardName}/>
          <strong>{record.fromName} &amp; {record.towardName}</strong>
        </div>
        <StatusChip record={record}/>
      </div>
      <div className="sl-text">
        <p className="sl-copy-kicker">What was recorded</p>
        {record.incident && <p>{record.incident}</p>}
        {credit && record.byline && <p className="sl-byline">{record.byline}</p>}
        {hasFindings && <details className="sl-findings-details"><summary>Verified findings</summary>
          <ul className="sl-findings">{record.findings.map((finding, index) =>
            <li key={`${index}-${finding}`}>{finding}</li>)}</ul>
        </details>}
        {record.status === 'open' && recordedOutcome && <details className="sl-findings-details">
          <summary>Recorded outcome</summary><p>{recordedOutcome}</p>
        </details>}
      </div>
      {((record.status !== 'open' && recordedOutcome) || !!record.originalByline) && <div className="sl-text sl-outcome">
        <p className="sl-copy-kicker">{record.originalByline ? 'Original attribution' : 'Recorded outcome'}</p>
        {record.originalByline && <p>{record.originalByline}</p>}
        {recordedOutcome && <p>{recordedOutcome}</p>}
      </div>}
      <div className="sl-detail-actions">
        <p className="sl-provenance">{credit ? 'The note preserves each contributor’s finding.' :
          `Recorded from ${record.fromName}’s perspective.${record.progressed ? ' A first step was recorded. The story remains open.' : ''}`}</p>
        {record.canViewRelationship && onViewRelationship && <button className="sl-relationship-link" type="button"
          onClick={() => onViewRelationship(record.fromId, record.towardId)}>
          View relationship
          <svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor"
            strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>
        </button>}
      </div>
    </div>
  </article>;
}

export default function StoryLedger({ run, ledger, initialTarget, onViewRelationship }) {
  const [person, setPerson] = useState('all');
  const [type, setType] = useState('all');
  const [group, setGroup] = useState(initialTarget?.group || 'open');
  const [selected, setSelected] = useState(initialTarget?.id || null);
  const dossierId = useId();
  const dossierRef = useRef(null);
  const people = useMemo(() => {
    const saved = new Map(relationshipParticipants(run).map(member => [member.id, member.name]));
    [...ledger.open, ...ledger.archive].forEach(record => {
      if (!saved.has(record.fromId)) saved.set(record.fromId, record.fromName);
      if (!saved.has(record.towardId)) saved.set(record.towardId, record.towardName);
    });
    return [...saved];
  }, [run, ledger]);
  const personFilter = person === 'all' || people.some(([id]) => id === person) ? person : 'all';
  const records = ledger[group].filter(record => (type === 'all' || record.kind === type) &&
    (personFilter === 'all' || personFilter === record.fromId || personFilter === record.towardId));
  const record = records.find(row => row.id === selected) || records[0];
  useEffect(() => {
    // An explicit jump mounts a fresh ledger. Manual selection and filters
    // should never steal focus from the player.
    if (initialTarget) {
      const detail = dossierRef.current;
      detail?.focus({ preventScroll: true });
      detail?.scrollIntoView({ block: 'nearest' });
    }
  }, [initialTarget]);

  return <section className="story-ledger" aria-label="Story Ledger">
    <aside className="sl-index" aria-label="Search squad stories">
      <p className="sl-index-kicker">Squad history</p>
      <h2 className="sl-index-title">Story Ledger</h2>
      <div className="sl-filters">
        <label className="sl-filter">Person
          <select aria-label="Person" value={personFilter} onChange={event => setPerson(event.target.value)}>
            <option value="all">All shinobi</option>
            {people.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="sl-filter">Type
          <select aria-label="Type" value={type} onChange={event => setType(event.target.value)}>
            <option value="all">All types</option>
            {Object.entries(typeNames).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      </div>
      <div className="sl-status-tabs" role="group" aria-label="Story status">
        <button className="sl-status-tab" type="button" aria-pressed={group === 'open'} onClick={() => setGroup('open')}>
          Open · {ledger.open.length}
        </button>
        <button className="sl-status-tab" type="button" aria-pressed={group === 'archive'} onClick={() => setGroup('archive')}>
          Archive · {ledger.archive.length}
        </button>
      </div>
      <div className="sl-records" role="group" aria-label={group === 'open' ? 'Open stories' : 'Archived stories'}>
        {records.length ? records.map(row => <button key={row.id} type="button" className="sl-record"
          aria-pressed={record?.id === row.id} aria-controls={dossierId} onClick={() => setSelected(row.id)}>
          <span className="sl-record-top"><strong className="sl-record-kind">{typeNames[row.kind]}</strong><StatusChip record={row}/></span>
          <span className="sl-record-pair">{row.fromName} &amp; {row.towardName}</span>
          <span className="sl-record-source">{sourceLabel(row)}</span>
        </button>) : <p className="sl-empty" role="status">{ledger[group].length ? 'No records match these filters.' :
          group === 'open' ? 'No unfinished stories have been recorded.' : 'There are no archived stories yet.'}</p>}
      </div>
      {!!records.length && <p className="sl-index-help">Select a record to review what was recorded.</p>}
    </aside>
    {record ? <StoryDetail run={run} record={record} onViewRelationship={onViewRelationship} dossierId={dossierId} dossierRef={dossierRef}/> :
      <article className="sl-dossier sl-dossier-empty" id={dossierId}>
        <p className="sl-empty">Records will appear here as your squad makes its own history.</p>
      </article>}
  </section>;
}
