import React, { useEffect, useId, useRef, useState } from 'react';
import { gearIllustration, gearPrimaryLabel } from './CommandEquipmentParts.jsx';
import './WeaponArmoryChest.css';

const STOCK_OPTIONS = [
  ['all', 'All stock'],
  ['equipped', 'Equipped'],
  ['available', 'Available'],
  ['assigned', 'No spare'],
];
const SORT_OPTIONS = [
  ['armory', 'Armory order'],
  ['name', 'Name A–Z'],
  ['power', 'Highest base power'],
];
const CLEAR_FILTERS = { stock: 'all', type: 'all' };

const byName = (first, second) => first.label.localeCompare(second.label);

function stockStatus(weapon, equippedId) {
  if (weapon.id === equippedId) return 'equipped';
  return weapon.available > 0 ? 'available' : 'assigned';
}

function basePower(weapon) {
  const primary = weapon.statProfile?.primary;
  return primary?.isBasePower ? primary.value : null;
}

function comparePower(first, second) {
  const left = basePower(first);
  const right = basePower(second);
  if (left === right) return byName(first, second);
  if (left === null) return 1;
  if (right === null) return -1;
  return right - left;
}

function visibleWeapons(weapons, filters, sort, equippedId) {
  const matches = weapons.filter(weapon =>
    (filters.stock === 'all' || stockStatus(weapon, equippedId) === filters.stock)
    && (filters.type === 'all' || weapon.capabilities?.includes(filters.type)));
  if (sort === 'name') matches.sort(byName);
  if (sort === 'power') matches.sort(comparePower);
  return matches;
}

function CatalogueControl({ label, active, expanded, onToggle, triggerRef, children }) {
  const panelId = useId();
  return (
    <div className="armory-control">
      <button className="armory-control-trigger" ref={triggerRef} type="button"
        aria-expanded={expanded} aria-controls={expanded ? panelId : undefined} onClick={onToggle}>
        {label}{active > 0 && <span className="armory-control-count" aria-hidden="true">{active}</span>}
      </button>
      {expanded && <div id={panelId} className="armory-control-panel" role="group" aria-label={label}>
        {children}
      </div>}
    </div>
  );
}

function CatalogueChoices({ options, value, onChange }) {
  return options.map(([id, label]) => (
    <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
      {label}
    </button>
  ));
}

export default function WeaponArmoryChest({ weapons, selectedId, equippedId, onSelect }) {
  const [sort, setSort] = useState('armory');
  const [filters, setFilters] = useState(CLEAR_FILTERS);
  const [openControl, setOpenControl] = useState(null);
  const toolbar = useRef(null);
  const tray = useRef(null);
  const sortButton = useRef(null);
  const filterButton = useRef(null);
  const filtered = visibleWeapons(weapons, filters, sort, equippedId);
  const types = [...new Set(weapons.flatMap(weapon => weapon.capabilities ?? []))].sort();
  const filterCount = Number(filters.stock !== 'all') + Number(filters.type !== 'all');

  useEffect(() => {
    if (!openControl) return undefined;
    const restoreRef = openControl === 'sort' ? sortButton : filterButton;

    function onEscape(event) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setOpenControl(null);
      restoreRef.current?.focus();
    }

    function onOutsidePress(event) {
      if (!toolbar.current?.contains(event.target)) setOpenControl(null);
    }

    document.addEventListener('keydown', onEscape, true);
    document.addEventListener('pointerdown', onOutsidePress, true);
    return () => {
      document.removeEventListener('keydown', onEscape, true);
      document.removeEventListener('pointerdown', onOutsidePress, true);
    };
  }, [openControl]);

  function changeSort(value) {
    setSort(value);
    setOpenControl(null);
    sortButton.current?.focus();
    if (tray.current) tray.current.scrollTop = 0;
  }

  function changeFilters(nextFilters) {
    setFilters(nextFilters);
    const matches = visibleWeapons(weapons, nextFilters, sort, equippedId);
    if (!matches.some(weapon => weapon.id === selectedId)) onSelect(matches[0]?.id ?? null);
    if (tray.current) tray.current.scrollTop = 0;
  }

  function clearFromEmpty() {
    filterButton.current?.focus();
    changeFilters(CLEAR_FILTERS);
  }

  return (
    <section className="armory-furniture" aria-label="Weapon chest">
      <div className="armory-catalogue-tools" ref={toolbar}>
        <CatalogueControl label="Sort" triggerRef={sortButton}
          expanded={openControl === 'sort'} onToggle={() => setOpenControl(openControl === 'sort' ? null : 'sort')}>
          <CatalogueChoices options={SORT_OPTIONS} value={sort} onChange={changeSort} />
        </CatalogueControl>
        <CatalogueControl label="Filter" active={filterCount} triggerRef={filterButton}
          expanded={openControl === 'filter'} onToggle={() => setOpenControl(openControl === 'filter' ? null : 'filter')}>
          <div role="group" className="armory-filter-group" aria-label="Availability">
            <p>Availability</p>
            <CatalogueChoices options={STOCK_OPTIONS} value={filters.stock}
              onChange={stock => changeFilters({ ...filters, stock })} />
          </div>
          <div role="group" className="armory-filter-group" aria-label="Weapon type">
            <p>Weapon type</p>
            <CatalogueChoices options={[[CLEAR_FILTERS.type, 'All types'], ...types.map(type => [type, type])]}
              value={filters.type} onChange={type => changeFilters({ ...filters, type })} />
          </div>
          {filterCount > 0 && <button type="button" onClick={() => {
            filterButton.current?.focus();
            changeFilters(CLEAR_FILTERS);
            setOpenControl(null);
          }}>Clear filters</button>}
        </CatalogueControl>
        <span className="armory-result-count" role="status">
          {filtered.length} {filtered.length === 1 ? 'weapon' : 'weapons'}
        </span>
      </div>
      <div className="armory-list armory-chest-list" aria-label="Owned weapons"
        data-overflow={filtered.length > 2 ? '' : undefined} ref={tray}>
        {filtered.map(weapon => {
          const label = STOCK_OPTIONS.find(([id]) => id === stockStatus(weapon, equippedId))[1];
          const primaryLabel = gearPrimaryLabel(weapon);
          return (
            <button key={weapon.id} type="button" className="owned-item" data-gear={weapon.id}
              style={gearIllustration(weapon.art)} aria-pressed={weapon.id === selectedId}
              onClick={() => onSelect(weapon.id)}>
              <span className="armory-piece" aria-hidden="true" />
              <span className="owned-copy"><strong>{weapon.label}</strong>
                {primaryLabel && <small>{primaryLabel}</small>}</span>
              <span className="item-tag">{label}</span>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="armory-no-results">
            <p>{filterCount > 0 ? 'No weapons match these filters.' : 'No weapons in the armory.'}</p>
            {filterCount > 0 && <button type="button" onClick={clearFromEmpty}>Clear filters</button>}
          </div>
        )}
      </div>
    </section>
  );
}
