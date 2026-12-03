import React, { useId } from 'react';
import { getGeninAsset } from './geninAssets.js';
import { getJoninPortrait } from './joninAssets.js';
import { OVERALL_RELATIONSHIP_PATTERNS, RELATIONSHIP_LEVELS, relationshipRead } from './relationships.js';

const axes = ['respect', 'trust', 'rivalry', 'friction', 'familiarity', 'overall'];
const labels = { respect: 'Respect', trust: 'Trust', rivalry: 'Rivalry', friction: 'Friction', familiarity: 'Familiarity', overall: 'Overall' };
const statAxes = axes.slice(0, -1);
const bandTones = {
  respect: ['strained', 'neutral', 'growing', 'respected', 'high', 'exceptional'],
  trust: ['strained', 'neutral', 'growing', 'respected', 'high', 'exceptional'],
  rivalry: ['neutral', 'respected', 'high', 'competitive', 'exceptional'],
  friction: ['growing', 'neutral', 'respected', 'competitive', 'strained'],
  familiarity: ['neutral', 'growing', 'respected', 'high', 'exceptional'],
  overall: ['strained', 'competitive', 'exceptional', 'high', 'competitive', 'growing', 'respected', 'respected', 'neutral']
};
const readTiers = axis => axis === 'overall' ? OVERALL_RELATIONSHIP_PATTERNS : RELATIONSHIP_LEVELS[axis];
const tone = (axis, value) => bandTones[axis][readTiers(axis).indexOf(value)] || 'neutral';
const paths = {
  growing: 'M3 13h4v5H3zM8 9h4v9H8zM13 3h4v15h-4z',
  neutral: 'M7 10h6M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
  strained: 'm4 5 6 6 6-6m-12 5 6 6 6-6',
  respected: 'm10 3 7 7-7 7-7-7Zm-2 7 1.4 1.4 2.6-3',
  high: 'm4 13 6-6 6 6m-9 3 3-3 3 3M10 3v1',
  exceptional: 'm10 3 2 4.5 5 .5-3.6 3.6.8 4.9-4.2-2.4-4.2 2.4.8-4.9L3 8l5-.5Z',
  competitive: 'm3 15 9-9m2-2 2 2m-1.5 9L6 6M4 4l2 2m2 7-3 3m8-8 3-3',
  up: 'M10 16V4m-5 5 5-5 5 5',
  flat: 'M4 10h12',
  down: 'M10 4v12m-5-5 5 5 5-5'
};

function Icon({ kind }) {
  const filled = kind === 'growing';
  return <svg className="rm-icon" viewBox="0 0 20 20" aria-hidden="true" fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[kind] || paths.neutral} /></svg>;
}

function Portrait({ run, person, small }) {
  const student = (run.squad || []).find(member => member.id === person.id);
  const url = person.kind === 'jonin'
    ? getJoninPortrait()
    : student && (getGeninAsset(student, 'portrait', 'neutral') || getGeninAsset(student, 'portrait'));
  return <span className={`rm-portrait${small ? ' rm-portrait-small' : ''}`} aria-hidden="true">
    {url ? <img src={url} alt="" draggable="false" /> : <span>{Array.from(person.name || '?')[0]}</span>}
  </span>;
}
function Value({ axis, value, className = 'rm-tag' }) {
  const key = tone(axis, value);
  return <span className={className} data-tone={key}><Icon kind={key} /><span>{value}</span></span>;
}
function Key({ axis, observed }) {
  return <aside className="rm-key" aria-label={axis === 'overall' ? 'Overall patterns' : `${labels[axis]} key`}>
    <div className="rm-key-head">
      <strong>{axis === 'overall' ? 'Overall patterns' : `${labels[axis]} key`}</strong>
      <span>{axis === 'overall' && <><span>Combined reads, not ranks</span><span aria-hidden="true"> · </span></>}Solid = seen in this squad <span aria-hidden="true"> · </span> — = same person</span>
    </div>
    <ul className="rm-key-list" data-axis={axis} aria-label="All possible reads">
      {readTiers(axis).map(label => <li key={label} data-observed={observed.has(label)}>
        <Value axis={axis} value={label} className="rm-key-chip" />
        {!observed.has(label) && <span className="rm-sr">, not seen in this squad</span>}
      </li>)}
    </ul>
  </aside>;
}
function Memory({ memory, axis, recent = false }) {
  const delta = memory.appliedDelta;
  const recorded = delta && statAxes.some(key => Number.isFinite(delta[key]));
  return <article className="rm-memory">
    <header>
      <span className="rm-kicker">{recent ? 'Recent pair memory' : 'Pair memory'}</span>
      <small>{[memory.day == null ? 'Earlier mission' : `Day ${memory.day}`, memory.mission, `${memory.fromName} → ${memory.towardName}`].filter(Boolean).join(' · ')}</small>
    </header>
    <h3>{memory.label || memory.trigger}</h3>
    <p>{memory.note}</p>
    <div className="rm-effects">
      <span className="rm-kicker">Relationship effect</span>
      {recorded ? <div className="rm-effect-chips">
        {statAxes.filter(key => Number.isFinite(delta[key])).map(key => {
          const change = delta[key] === 0 ? 'flat' : delta[key] > 0 ? 'up' : 'down';
          const word = change === 'flat' ? 'unchanged' : change === 'up' ? 'increased' : 'decreased';
          return <span key={key} className="rm-effect-chip" data-axis={key} data-change={change} data-selected={axis === key} title={`${labels[key]} ${word}`}>
            <Icon kind={change} />{labels[key]}<span className="rm-sr"> ${word}</span>
          </span>;
        })}
      </div> : <p className="rm-missing">Not recorded for this memory.</p>}
    </div>
  </article>;
}
function Pair({ run, from, toward, forward, reverse, onPick, axis, pairId }) {
  if (!from || !toward || !forward || !reverse) return null;
  const memories = [forward, reverse].flatMap(edge => (edge.memories || []).slice().reverse().map(memory => ({
    ...memory, fromName: edge.fromName, towardName: edge.towardName
  }))).sort((a, b) => (b.day ?? -1) - (a.day ?? -1) || String(a.id).localeCompare(String(b.id)));
  const notes = (run.relationships?.fieldCreditNotes || []).filter(note =>
    (note.fromId === from.id && note.towardId === toward.id) || (note.fromId === toward.id && note.towardId === from.id)
  ).slice().reverse();

  return <aside className="rm-pair" aria-label="Selected pair record" tabIndex={-1} id={pairId}>
    <div className="rm-pair-bar"><span>Selected pair</span><button type="button" onClick={() => onPick(toward.id, from.id)}>Reverse read</button></div>
    <div className="rm-pair-scroll" key={JSON.stringify([from.id, toward.id])} role="region" aria-label="Selected pair details" tabIndex={0}>
      <div className="rm-pair-portraits"><Portrait run={run} person={from} /><Portrait run={run} person={toward} /></div>
      <h2>{from.name} &amp; {toward.name}</h2>
      <p className="rm-pair-summary">{forward.read.overall}</p>
      <div className="rm-reads">
        {[forward, reverse].map((row, index) => <div key={row.fromId} className="rm-read" data-current={index === 0}>
          <span><span className="rm-sr">{index === 0 ? 'Selected direction: ' : 'Reverse direction: '}</span>{row.fromName} → {row.towardName}</span>
          <Value axis={axis} value={row.read[axis]} />
        </div>)}
      </div>
      <dl className="rm-axis-summary" aria-label={`Current standing from ${from.name} toward ${toward.name}`}>
        {statAxes.map(key => <div key={key}><dt>{labels[key]}</dt><dd>{forward.read[key]}</dd></div>)}
      </dl>
      {memories.length ? <Memory memory={memories[0]} axis={axis} recent /> : <div className="rm-memory rm-missing">No major memory has been recorded for this pair yet.</div>}
      {memories.length > 1 && <details className="rm-pair-details">
        <summary>Earlier memories ({memories.length - 1})</summary>
        {memories.slice(1).map(memory => <Memory key={`${memory.id}-${memory.fromName}`} memory={memory} axis={axis} />)}
      </details>}
      {notes.length > 0 && <details className="rm-pair-details">
        <summary>Shared field notes ({notes.length})</summary>
        {notes.map(note => <article key={note.id} className="rm-memory">
          <header><span className="rm-kicker">{note.mission}</span><small>Day {note.day}</small></header>
          <p>{note.fromContribution} {note.towardContribution}</p><p>{note.writtenText}</p>
          {note.response === 'explain' && <small>Both contributions were acknowledged aloud.</small>}
        </article>)}
      </details>}
    </div>
  </aside>;
}

function onMatrixKeyDown(event, size) {
  const offsets = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  const cell = event.target.closest('button[data-grid-pos]');
  if (!offsets[event.key] || !cell) return;
  const [dr, dc] = offsets[event.key];
  let [row, col] = cell.dataset.gridPos.split('-').map(Number);
  do { row += dr; col += dc; } while (row === col && row >= 0 && col >= 0 && row < size && col < size);
  if (row < 0 || col < 0 || row >= size || col >= size) return;
  const next = event.currentTarget.querySelector(`[data-grid-pos="${row}-${col}"]`);
  if (next) {
    event.preventDefault();
    next.focus();
  }
}

export default function RelationshipMatrix({ run, participants, pair, onPick, axis, onAxis, pairId }) {
  const guideId = useId();
  const index = new Map(Object.entries(run.relationships?.edges || {}).map(([key, edge]) => [key, { ...edge, read: relationshipRead(edge) }]));
  const getEdge = (fromId, towardId) => index.get(`${fromId}=>${towardId}`);
  const present = new Set(participants.map(person => person.id));
  const observed = new Set(Array.from(index.values()).filter(row => present.has(row.fromId) && present.has(row.towardId)).map(row => row.read[axis]));
  const from = participants.find(person => person.id === pair?.from);
  const toward = participants.find(person => person.id === pair?.toward);
  return <div className="rm-layout">
    <div className="rm-left">
    <section className="rm-main" aria-label="Directional squad bonds">
      <div className="rm-matrix-header">
        <div><span className="rm-kicker">Squad bonds</span><h2>Relationships</h2><p id={guideId}>Read <b>from</b> a top portrait <b>toward</b> a left portrait.</p></div>
        <label className="rm-reading">Reading <select aria-label="Matrix reading" value={axis} onChange={event => onAxis(event.target.value)}>
          {axes.map(key => <option key={key} value={key}>{labels[key]}</option>)}
        </select></label>
      </div>
      {participants.length < 2 ? <p className="rm-empty">Relationships appear when you have a squadmate.</p> : <>
        <div className="rm-from" aria-hidden="true">From</div>
        <div className="rm-matrix">
          <div className="rm-toward" aria-hidden="true">Toward</div>
          <div className="rm-table-scroll">
            <table aria-describedby={guideId} aria-label={`${labels[axis]} relationship matrix`} style={{ '--rm-count': participants.length }} onKeyDown={event => onMatrixKeyDown(event, participants.length)}>
              <thead><tr><th className="rm-corner" aria-label="From and toward" />{participants.map(person =>
                <th key={person.id} scope="col" aria-label={`From ${person.name}`} title={person.name} data-axis-active={from?.id === person.id}>
                  <Portrait run={run} person={person} />
                </th>
              )}</tr></thead>
              <tbody>{participants.map((target, row) => <tr key={target.id}>
                <th scope="row" aria-label={`Toward ${target.name}`} title={target.name} data-axis-active={toward?.id === target.id}><Portrait run={run} person={target} small /></th>
                {participants.map((source, col) => {
                  const edge = getEdge(source.id, target.id);
                  if (!edge) return <td className="rm-same" key={source.id} aria-label={source.id === target.id ? 'Same person' : 'No relationship record'}>—</td>;
                  const label = edge.read[axis], active = edge.fromId === from?.id && edge.towardId === toward?.id;
                  return <td key={source.id}><button type="button" className="rm-tile" data-grid-pos={`${row}-${col}`} aria-label={`${source.name} toward ${target.name}: ${label}`} aria-pressed={active} onClick={() => onPick(source.id, target.id)}>
                    <Value axis={axis} value={label} className="rm-tile-read" />
                  </button></td>;
                })}
              </tr>)}</tbody>
            </table>
          </div>
        </div>
      </>}
    </section>
    <Key axis={axis} observed={observed} />
    </div>
    <Pair run={run} from={from} toward={toward} forward={getEdge(from?.id, toward?.id)} reverse={getEdge(toward?.id, from?.id)} onPick={onPick} axis={axis} pairId={pairId} />
  </div>;
}
