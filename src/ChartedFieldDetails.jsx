import React from 'react';
import { CHARTED_TERRAIN, chartedTileLabel } from './chartedBattlefield.js';

export function fieldObjectImage(object) {
  const artwork = { gold: 'gold-purse', 'mission-item': 'mission-scroll', chest: object.opened ? 'chest-open' : object.tier ? 'chest-closed' : 'chest-unlocked' };
  return '/images/map-objects/' + (artwork[object.kind] || object.kind) + '.webp';
}

const terrainNotes = {
  open: 'Open ground.',
  water: 'Passable shallow water.',
  mist: 'An allied ninja here can use Hide in rear mist.'
};

export function FieldInspection({ point, terrain, cover, object, actor, detected, known, visible, impact, wallLabel }) {
  if (!point) return <section className="charted-field-inspection" data-inspect-panel="" aria-label="Tile inspection" aria-live="polite">
    <strong>Inspect the map</strong><p>Select a tile to read its terrain and occupants.</p>
  </section>;
  const terrainName = terrain === 'wall' ? wallLabel : CHARTED_TERRAIN[terrain]?.label;
  const name = object?.label || cover?.name || terrainName || 'Unsurveyed';
  const terrainArt = terrain === 'fire' ? '/images/map-objects/fire.webp' : CHARTED_TERRAIN[terrain]?.sprite
    ? '/images/battlefields/terrain/' + CHARTED_TERRAIN[terrain].sprite + '.webp' : null;
  const art = object ? fieldObjectImage(object) : terrainArt;
  const feature = CHARTED_TERRAIN[terrain];
  const terrainNote = cover
    ? (feature?.opaque ? 'Blocks movement and sight. Intercepts non-piercing direct attacks.'
      : 'Blocks movement and intercepts non-piercing direct attacks. Allows sight across the tile.')
    : feature?.stops && feature.damage ? 'Stops movement on entry and deals ' + feature.damage + ' damage.' : terrainNotes[terrain];
  return <section className="charted-field-inspection" data-inspect-panel="" aria-label="Tile inspection" aria-live="polite" aria-atomic="true">
    {art && <img src={art} alt=""/>}
    <div className="charted-field-identity">
      <small>Tile {chartedTileLabel(point)} · {visible ? 'In sight' : known ? 'Surveyed' : 'Unsurveyed'}</small>
      <strong>{name}</strong>
      {cover && <span className="charted-cover-health">{cover.hp}/{cover.maxHp} HP</span>}
    </div>
    <div className="charted-field-facts">
      {object && <p>{object.description}{object.blocks && ' Blocks movement.'}</p>}
      {terrainNote && (!object || terrain !== 'open') && <p>{object && <b>{terrainName}. </b>}{terrainNote}</p>}
      {impact && <p className="charted-inspection-impact">{impact}</p>}
      {actor && <p>{detected ? 'Detected contact. Identity unconfirmed.' :
        <><b>{actor.name}</b> · {actor.side === 'ally' ? 'Ally' : 'Enemy'} · {Math.round(actor.hp)}/{Math.round(actor.maxHp)} HP</>}</p>}
      {!known && <p>Terrain and objects are unknown.</p>}
    </div>
  </section>;
}

export function FieldActions({ entries, canInteract, onInteract, moveDraft, notice, loot }) {
  const keys = Object.entries(loot.keys).filter(([, count]) => count > 0);
  if (!entries.length && !notice && !loot.ryo && !keys.length) return null;
  return <div className="charted-field-actions" aria-label="Battlefield interactions">
    {entries.map(({ point, object, plan }) => <button type="button" key={object.id}
      data-interact-id={object.id} data-interact-tile={chartedTileLabel(point)}
      disabled={!canInteract || !plan.ok || (moveDraft && !moveDraft.confirmed)}
      onClick={() => onInteract(point, object.id)}>
      <img src={fieldObjectImage(object)} alt=""/>
      <span><b>{object.actionLabel}</b> · {chartedTileLabel(point)}
        {!plan.ok ? <small>{plan.reason}</small> : (moveDraft && !moveDraft.confirmed) && <small>Confirm move first.</small>}
      </span>
    </button>)}
    {(loot.ryo > 0 || !!keys.length) && <span className="charted-field-wallet" data-field-wallet="">
      {[loot.ryo + ' ryō', ...keys.map(([tier, count]) => tier + ' key ×' + count)].join(' · ')}
    </span>}
    {notice && <span className="charted-field-notice" data-field-notice="" role="status">{notice}</span>}
  </div>;
}
