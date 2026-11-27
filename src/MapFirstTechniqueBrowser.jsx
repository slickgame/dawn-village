import React, { useState } from 'react';
import { MapGlyph } from './ChartedBattlefield.jsx';
import { shortTechniqueReason, techniqueRepertoirePage, techniqueTargetReadout } from './techniqueRepertoire.js';

const glyphs = { Taijutsu: 'fist', Ninjutsu: 'wind', Special: 'special', 'Weapon Arts': 'techniques' };

export function FolioRange({ action }) {
  const range = techniqueTargetReadout(action);
  return range && <div className="folio-range">
    <small>{range.label}</small>
    <strong>{range.kind === 'adjacent' && <span className="folio-range-cross" aria-hidden="true"><i/><i/><i/><i/><i/></span>}
      {range.value}</strong>
  </div>;
}

function TechniqueCard({ technique, selected, pinned, onSelect, onToggle }) {
  const range = techniqueTargetReadout(technique);
  const cost = (technique.cost ?? 0) + ' chakra';
  const rank = ['E','D','C','B','A','S'].includes(technique.rank) ? technique.rank : '';
  const reason = technique.disabled && shortTechniqueReason(technique.disabledReason);
  return <li className="repertoire-card" data-technique-id={technique.id} data-selected={selected || undefined}
    data-unavailable={technique.disabled || undefined}>
    <button type="button" className="repertoire-pick" onClick={() => onSelect(technique)}
      aria-pressed={selected} disabled={!!technique.disabled}
      aria-label={[technique.label, rank && 'Rank ' + rank, cost, technique.supplyCost, range?.value, technique.disabled && (technique.disabledReason || reason)].filter(Boolean).join(', ')}
      title={technique.disabledReason || technique.label}>
      <MapGlyph kind={glyphs[technique.tab] || 'techniques'}/>
      <span className="repertoire-card-copy">
        <strong>{technique.label}</strong>
        <span className="repertoire-card-facts">
          <span>{technique.supplyCost && !technique.cost ? technique.supplyCost : cost}</span>{range && <span>{range.value}</span>}
        </span>
        {reason && <small className="repertoire-unavailable" title={technique.disabledReason}>{reason}</small>}
        {rank && <span className="repertoire-rank" title={'Rank ' + rank}>{rank}</span>}
      </span>
    </button>
    <button type="button" className="repertoire-star" aria-pressed={pinned} aria-label={'Favorite ' + technique.label}
      title={pinned ? 'Remove from Favorites' : 'Add to Favorites'} onClick={() => onToggle(technique.id)}>{pinned ? '★' : '☆'}</button>
  </li>;
}

export default function MapFirstTechniqueBrowser({ actions, disciplines, favoriteIds, selectedId, onSelect, onToggleFavorite }) {
  const [view, setView] = useState('favorites');
  const [discipline, setDiscipline] = useState(null);
  const [page, setPage] = useState(0);
  const activeDiscipline = disciplines.includes(discipline) ? discipline : null;
  const list = techniqueRepertoirePage(actions, { view, discipline: activeDiscipline, favoriteIds, page });
  const switchView = next => { if (view !== next) { setView(next); setPage(0); } };
  const canFindSelected = selectedId && list.rows.some(row => row.id === selectedId);
  const selected = selectedId ? actions.find(row => row.id === selectedId) : null;
  return <section className="repertoire" aria-label="Technique repertoire">
    <nav className="repertoire-modes" aria-label="Technique views">
      <button type="button" aria-pressed={view === 'favorites'} onClick={() => switchView('favorites')}>★ Favorites</button>
      <button type="button" aria-pressed={view === 'full'} onClick={() => switchView('full')}>Browse All</button>
      <span className="repertoire-count">{list.total} {view === 'favorites' ? 'pinned' : 'techniques'}</span>
    </nav>
    {view === 'full' && <nav className="repertoire-disciplines" aria-label="Technique disciplines">
      {[null, ...disciplines].map(tab => <button type="button" key={tab || 'all'} aria-pressed={activeDiscipline === tab}
        onClick={() => { if (activeDiscipline !== tab) { setDiscipline(tab); setPage(0); } }}>{tab || 'All'}</button>)}
    </nav>}
    <ol className="repertoire-cards" aria-label="Technique choices">
      {list.rows.map(technique => <TechniqueCard key={technique.id} technique={technique}
        selected={selectedId === technique.id} pinned={favoriteIds.includes(technique.id)}
        onSelect={onSelect} onToggle={onToggleFavorite}/>)}
      {!list.rows.length && <li className="repertoire-empty">{view === 'favorites'
        ? 'No favorites pinned. Browse All and star a technique to keep it here.'
        : 'No techniques in this category.'}</li>}
    </ol>
    <footer className="repertoire-footer">
      <span className="repertoire-selection-note">{selected && !canFindSelected ? 'Selected: ' + selected.label : view === 'favorites' ? 'Star techniques to pin them here.' : ''}</span>
      {list.pageCount > 1 && <nav className="repertoire-pages" aria-label="Technique pages">
        <button type="button" aria-label="Previous technique page" disabled={!list.pageIndex}
          onClick={() => setPage(list.pageIndex - 1)}>‹</button>
        <span aria-live="polite">Page {list.pageIndex + 1} of {list.pageCount}</span>
        <button type="button" aria-label="Next technique page" disabled={list.pageIndex >= list.pageCount - 1}
          onClick={() => setPage(list.pageIndex + 1)}>›</button>
      </nav>}
    </footer>
  </section>;
}
