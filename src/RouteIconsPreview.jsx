import React, { useMemo, useState } from 'react';
import GuidedRowsRoute from './GuidedRowsRoute.jsx';
import { isRoutePoolPreviewHost } from './RoutePoolPreview.jsx';
import { reedRouteArt } from './reedRoutePresentation.js';
import { ROUTE_ICON_STUDY, routeIconStudyArt } from './routeIconStudy.js';
import { isSourceMatchedRouteArt, ROUTE_ART_QUERY, SOURCE_MATCHED_ROUTE_ART } from './routeWaypointIcons.js';
import './route-icons-preview.css';

export { isRoutePoolPreviewHost };

const treatments = [
  { id: 'source', mark: 'A2+', label: 'Source-matched', note: 'Six props cut from the approved sheet, with 17 props painted to match. Preview only.' },
  { id: 'a2', mark: 'A2', label: 'Cel-shaded Field Props', note: 'The applied A2 set, with strong ink and hard-edged cel shadows.' },
  { id: 'current', mark: '↺', label: 'Previous icons', note: 'The original Reed route icons, for comparison.' },
  { id: 'props', mark: 'A', label: 'Field Props', note: 'Drawn equipment and supplies with bold outlines and flat painted shadows.' },
  { id: 'ink', mark: 'B', label: 'Ink Seals', note: 'Brush-stamped forms with fewer details and strong silhouettes at legend size.' },
  { id: 'action', mark: 'C', label: 'Action Cels', note: 'Sharper shadows and motion accents, like a single frame from training or combat.' },
];
const approvedSheetIcons = new Set(['hands', 'spar', 'field-event', 'rest', 'skirmish', 'supplies']);

// The 32 waypoint/link pairs from the existing Reed Skirmish playtest seed.
// This comparison never starts a campaign or writes to a save.
const reedRows = [
  [['skirmish', [0, 1]], ['field-event', [1]], ['hands', [1, 2]]],
  [['teach', [0, 1]], ['field-event', [1]], ['throwing', [2]]],
  [['element', [0, 1]], ['field-event', [1]], ['supplies', [1, 2]]],
  [['spar', [0]], ['rest', [0, 1]], ['hands', [1, 2]]],
  [['rest', [0]], ['element', [0]], ['field-event', [0]]],
  [['checkpoint', [0, 1, 2]]],
  [['relationship', [0, 1]], ['field-event', [1]], ['spar', [2]]],
  [['spar', [0, 1]], ['supplies', [1]], ['rest', [1, 2]]],
  [['element', [0, 1]], ['rest', [2]], ['spar', [2]]],
  [['spar', [0, 1]], ['field-event', [1]], ['rest', [1, 2]]],
  [['teach', [0]], ['field-event', [0]], ['spar', [0]]],
  [['finale', []]],
];
const studyById = new Map(ROUTE_ICON_STUDY.map(entry => [entry.id, entry]));
const legendKinds = [
  ['hands', 'Training'], ['spar', 'Challenge'], ['relationship', 'Relationships'],
  ['supplies', 'Supplies'], ['rest', 'Recovery'], ['field-event', 'Field Event'], ['skirmish', 'Skirmish'],
];
const routeSamples = [
  { id: 'fork', label: 'First fork', stage: 1, taken: [] },
  { id: 'progress', label: 'After a stop', stage: 2, taken: ['1:1'] },
  { id: 'marker', label: 'At the bridge', stage: 6, taken: ['1:1', '2:1', '3:1', '4:1', '5:0'] },
];
const checkpointNames = { checkpoint: 'Reed Footbridge', finale: 'Dawn Map Room' };
const kindDescriptions = {
  skirmish: 'Optional D-rank combat. Injuries and spent chakra carry forward, but this is not the bridge fight.',
  'field-event': 'A non-combat surprise along the trail. Its outcome is unknown before visiting.',
  hands: 'Practice a hand-sign exercise with an eligible shinobi.',
  checkpoint: 'The required footbridge encounter. This icon is different from an optional skirmish.',
  finale: 'Return to Dawn to file the survey.',
};

function studyArt(id, style) {
  // Current art references itself in the data, and stays a stable baseline.
  return routeIconStudyArt(id, style) || studyById.get(id)?.current;
}

function routeStages(sample, style) {
  const previousId = sample.taken.at(-1)?.split(':').map(Number);
  const allowedLanes = previousId && reedRows[previousId[0] - 1]?.[previousId[1]]?.[1];
  return reedRows.map((row, index) => {
    const stage = index + 1;
    return {
      stage, id: stage, label: 'Stage ' + stage,
      nodes: row.map(([kind, next], lane) => {
        const id = `${stage}:${lane}`;
        const taken = sample.taken.includes(id);
        const state = taken ? 'reached' : stage < sample.stage ? 'blocked'
          : stage > sample.stage ? 'ahead' : row.length === 1 ? 'current'
            : !allowedLanes || allowedLanes.includes(lane) ? 'available' : 'blocked';
        const statusLabel = taken ? 'Taken' : stage < sample.stage ? 'Not taken'
          : state === 'blocked' ? 'Unavailable' : undefined;
        return {
          id, kind, state, statusLabel, stage, lane: row.length === 1 ? 1 : lane,
          art: studyArt(kind, style),
          label: checkpointNames[kind] || studyById.get(kind)?.label || kind,
          selectable: true, next: next.map(followingLane => `${stage + 1}:${followingLane}`),
        };
      }),
    };
  });
}

function StyleGallery({ style }) {
  const groups = [...new Set(ROUTE_ICON_STUDY.map(entry => entry.group))];
  return <section className="rip-gallery" aria-label="All waypoint icons">
    <header className="rip-gallery-intro">
      <p className="rip-eyebrow">Complete reference</p>
      <h2>Every waypoint</h2>
      <p>Compare enlarged art and the route medallion with color and greyed-out 18 px legend marks.</p>
      {style === 'source' && <p>Marked props come directly from the approved sheet. The other 17 are painted to match.</p>}
    </header>
    {groups.map(group => <section className="rip-gallery-group" aria-label={group} key={group}>
      <h3>{group}</h3>
      <ul className="rip-gallery-grid">{ROUTE_ICON_STUDY.filter(entry => entry.group === group).map(entry => {
        const art = studyArt(entry.id, style);
        return <li className="rip-swatch" key={entry.id} data-icon-study-key={entry.id}
          data-icon-study-origin={style === 'source' ? (approvedSheetIcons.has(entry.id) ? 'approved-sheet' : 'style-match') : undefined}>
          <div className="rip-swatch-label">
            <strong>{entry.label}</strong>
            {style === 'source' && approvedSheetIcons.has(entry.id) && <small>Approved sheet</small>}
          </div>
          <ArtSwatch art={art} />
        </li>;
      })}</ul>
    </section>)}
    <section className="rip-gallery-group rip-reserved" aria-label="Reserved encounter art">
      <h3>Reserved encounter art</h3>
      <div className="rip-reserved-detail">
        <ArtSwatch art={studyArt('elite','a2')} reserved />
        <div><strong>Elite Encounter</strong><p>The armored mask is reserved for future Elite encounters. It does not roll as a route stop.</p></div>
      </div>
    </section>
  </section>;
}

function ArtSwatch({ art, reserved = false }) {
  return <div className="rip-swatch-sizes" data-icon-reserved={reserved ? 'elite' : undefined}>
    <span className="rip-art-large">{art && <img src={art} alt="" draggable="false" />}</span>
    <span className="rip-art-map">{art && <img src={art} alt="" draggable="false" />}</span>
    <span className="rip-legend-pair">
      <span className="rip-art-legend" data-icon-study-tone="color">
        {art && <img src={art} width="18" height="18" alt="" draggable="false" />}<small>Color</small>
      </span>
      <span className="rip-art-legend" data-icon-study-tone="muted">
        {art && <img src={art} width="18" height="18" alt="" draggable="false" />}<small>Greyed</small>
      </span>
    </span>
  </div>;
}

function StudyCrest() {
  return <svg className="rip-crest" viewBox="0 0 38 38" aria-hidden="true" fill="none"
    stroke="currentColor" strokeLinecap="round" strokeWidth="2">
      <path d="M7 27h24M12 20l-4-6m11 4V9m7 11 4-6"/>
    </svg>;
}

export default function RouteIconsPreview() {
  const [style, setStyle] = useState(() => isSourceMatchedRouteArt() ? 'source' : 'a2');
  const [pane, setPane] = useState(() => new URLSearchParams(window.location.search).get('icon-pane') === 'gallery' ? 'gallery' : 'route');
  const [sampleId, setSampleId] = useState('fork');
  const [selectedId, setSelectedId] = useState('1:0');
  const sample = routeSamples.find(entry => entry.id === sampleId);
  const activeTreatment = treatments.find(entry => entry.id === style);
  const stages = useMemo(() => routeStages(sample, style), [sample, style]);
  const inspected = stages.flatMap(row => row.nodes).find(node => node.id === selectedId);
  const legend = useMemo(() => legendKinds.map(([kind, label]) => ({ label, icon: studyArt(kind, style) })), [style]);
  const showSample = id => {
    setSampleId(id);
    setSelectedId(id === 'fork' ? '1:0' : id === 'progress' ? '2:1' : '6:0');
  };
  const gameQuery = new URLSearchParams(window.location.search);
  gameQuery.delete('preview');
  gameQuery.delete(ROUTE_ART_QUERY);
  gameQuery.delete('icon-pane');
  const gameHref = window.location.pathname + (gameQuery.size ? '?' + gameQuery : '') + window.location.hash;
  const sourcePlayQuery = new URLSearchParams(gameQuery);
  sourcePlayQuery.set('preview', 'reed-skirmish');
  sourcePlayQuery.set(ROUTE_ART_QUERY, SOURCE_MATCHED_ROUTE_ART);
  const sourcePlayHref = window.location.pathname + '?' + sourcePlayQuery.toString();

  return <main className="route-icons-preview" data-icon-study-style={style} data-icon-study-pane={pane}>
    <header className="rip-header">
      <StudyCrest />
      <div className="rip-heading">
        <p className="rip-eyebrow">Dawn Village <span aria-hidden="true">/</span> Field atlas</p>
        <h1>Route icon study</h1>
      </div>
      <div className="rip-header-links">
        <span>Art preview · No save changes</span>
        {style === 'source' && <a className="rip-play-source" href={sourcePlayHref}>Play Reed Crossing</a>}
        <a className="rip-return-title" href={gameHref}>Return to title</a>
      </div>
    </header>
    <div className="rip-controls">
      <div className="rip-treatments" role="group" aria-label="Icon treatment">
        {treatments.map(treatment => <button key={treatment.id} type="button" aria-pressed={style === treatment.id}
          onClick={() => setStyle(treatment.id)}><span aria-hidden="true">{treatment.mark}</span>{treatment.label}</button>)}
      </div>
      <div className="rip-views" role="group" aria-label="Preview view">
        <button type="button" aria-pressed={pane === 'route'} onClick={() => setPane('route')}>On the route</button>
        <button type="button" aria-pressed={pane === 'gallery'} onClick={() => setPane('gallery')}>All icons</button>
      </div>
      <p className="rip-note" role="status">{activeTreatment.note}</p>
    </div>
    {pane === 'gallery' ? <StyleGallery style={style} /> : <div className="rip-route">
      <GuidedRowsRoute key={sampleId} stages={stages} currentStage={sample.stage}
        initialStage={sampleId === 'progress' ? 1 : undefined}
        missionTitle="Reed Crossing Survey" rank="D" main={false}
        background={reedRouteArt('travel')} scene={reedRouteArt('handoff')}
        label="Reed Crossing route study" sectionTitle="Route map"
        selectedId={selectedId} onInspect={setSelectedId}
        heading={inspected?.label || 'Inspect a waypoint'}
        description={kindDescriptions[inspected?.kind] || 'Compare this waypoint in the original route medallion. Select a path to preview its onward stops.'}
        status={inspected ? `Stage ${inspected.stage} / 12` : undefined}
        legendItems={legend}
        menu={<div className="rip-states" role="group" aria-label="Route state">
          {routeSamples.map(entry => <button key={entry.id} type="button" aria-pressed={sampleId === entry.id}
            onClick={() => showSample(entry.id)}>{entry.label}</button>)}
        </div>}
      />
    </div>}
  </main>;
}
