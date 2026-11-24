import React, { useEffect, useId, useRef, useState } from 'react';
import './PreparationTechniqueTools.css';

const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S'];
export const emptyFilters = { rank: '', discipline: '' };
const sortOptions = [
  ['learned', 'Learned order'],
  ['name', 'Name (A–Z)'],
  ['rank', 'Rank (high to low)'],
  ['chakra', 'Chakra cost (low to high)'],
  ['cooldown', 'Cooldown (short to long)'],
];

const alphabet = new Intl.Collator(undefined, { sensitivity: 'base' });
const rankIndex = rank => rankOrder.indexOf(rank);
const sortableNumber = n => Number.isFinite(n) && n >= 0 ? n : Number.MAX_SAFE_INTEGER;
const sortBy = {
  name: (a, b) => alphabet.compare(a.name, b.name),
  rank: (a, b) => rankIndex(b.definition?.rank) - rankIndex(a.definition?.rank),
  chakra: (a, b) => sortableNumber(a.definition?.cost) - sortableNumber(b.definition?.cost),
  cooldown: (a, b) => sortableNumber(a.definition?.oncePerEncounter ? null : a.definition?.cooldown)
    - sortableNumber(b.definition?.oncePerEncounter ? null : b.definition?.cooldown),
};

export function visibleRepertoire(entries, filters, sort) {
  const matches = entries.filter(entry =>
    (!filters.rank || entry.definition?.rank === filters.rank) &&
    (!filters.discipline || entry.category === filters.discipline));
  return sortBy[sort] ? matches.sort(sortBy[sort]) : matches;
}

function Control({ kind, label, id, active, opened, onClick, triggerRef, badge, children }) {
  return (
    <div className="technique-tools__item">
      <button type="button" className="technique-tools__trigger" ref={triggerRef}
        data-active={active || undefined} aria-label={label} aria-expanded={opened}
        aria-controls={id} onClick={onClick}>
        <span className="technique-tools__glyph" aria-hidden="true">
          {kind === 'filter' ? <svg viewBox="0 0 18 18"><path d="M2 4h14l-5.3 6.1v3.4l-3.4 1.7v-5.1Z" /></svg>
            : <svg viewBox="0 0 18 18"><path d="M4 3v11m-2-2 2 2 2-2M8 4h8M8 8h6m-6 4h4" /></svg>}
        </span>
        <span className="technique-tools__text">{label}</span>
        {badge > 0 && <strong className="technique-tools__badge" aria-hidden="true">{badge}</strong>}
        <span className="technique-tools__chevron" aria-hidden="true" />
      </button>
      <section id={id} className="technique-tools__popover" data-control={kind} hidden={!opened}>
        {opened && children}
      </section>
    </div>
  );
}

export default function PreparationTechniqueTools({ entries, filters, sort, onFilter, onSort }) {
  const [popup, setPopup] = useState(null);
  const id = useId();
  const area = useRef(null);
  const filterTrigger = useRef(null);
  const sortTrigger = useRef(null);
  const applied = Number(Boolean(filters.rank)) + Number(Boolean(filters.discipline));
  const ranks = rankOrder.filter(rank => entries.some(entry => entry.definition?.rank === rank));
  const disciplines = [...new Set(entries.map(entry => entry.category).filter(Boolean))].sort(alphabet.compare);

  useEffect(() => {
    if (!popup) return;
    const dismiss = event => {
      if (!area.current?.contains(event.target)) setPopup(null);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [popup]);

  function dismissFromKeyboard(event) {
    if (event.key !== 'Escape' || !popup) return;
    event.preventDefault();
    event.stopPropagation();
    if (popup === 'filter') filterTrigger.current?.focus();
    else sortTrigger.current?.focus();
    setPopup(null);
  }

  return (
    <div className="technique-tools" ref={area} onKeyDown={dismissFromKeyboard}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setPopup(null); }}>
      <Control kind="filter" label="Filter" id={`${id}-filter`} triggerRef={filterTrigger}
        active={applied > 0} badge={applied} opened={popup === 'filter'}
        onClick={() => setPopup(popup === 'filter' ? null : 'filter')}>
        <div role="group" aria-label="Filter techniques">
          <label className="technique-tools__filter">
            <span>Rank</span>
            <select value={filters.rank} onChange={event => onFilter({ ...filters, rank: event.target.value })}>
              <option value="">All ranks</option>
              {ranks.map(rank => <option key={rank} value={rank}>{rank}</option>)}
            </select>
          </label>
          <label className="technique-tools__filter">
            <span>Discipline</span>
            <select value={filters.discipline} onChange={event => onFilter({ ...filters, discipline: event.target.value })}>
              <option value="">All disciplines</option>
              {disciplines.map(discipline => <option key={discipline}>{discipline}</option>)}
            </select>
          </label>
          <button type="button" className="technique-tools__clear" onClick={() => onFilter(emptyFilters)}>Clear filters</button>
        </div>
      </Control>
      <Control kind="sort" label="Sort by" id={`${id}-sort`} triggerRef={sortTrigger}
        active={sort !== 'learned'} opened={popup === 'sort'}
        onClick={() => setPopup(popup === 'sort' ? null : 'sort')}>
        <fieldset className="technique-tools__sort-options" aria-label="Sort techniques">
          {sortOptions.map(([value, label]) => (
            <label key={value}>
              <input type="radio" name={`${id}-sort`} value={value} checked={sort === value}
                onChange={() => {
                  onSort(value);
                  sortTrigger.current?.focus();
                  setPopup(null);
                }} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </Control>
    </div>
  );
}
