import React, {useId} from 'react';
import {chestItemArt} from './chestItemArt.js';
import './chest-loot-preview.css';

const chanceNumber = new Intl.NumberFormat('en-US', {maximumFractionDigits:3});

function chanceText(percent) {
  return percent > 0 && percent < 0.001 ? '<0.001%' : `${chanceNumber.format(percent)}%`;
}

function UnknownItemArt() {
  // This swatch is independent of item identity. Never blur an undiscovered item's own art.
  return <span className="cache-loot-preview-unknown" aria-hidden="true">
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" focusable="false" aria-hidden="true">
      <path fill="#2c3a4b" d="M4 2h7v2h3v8h-2v2H4v-2H2V6h2Z" />
      <path fill="#53667b" d="M5 3h6v2h2v5h-2v3H5v-2H3V7h2Z" />
      <path fill="#9baebd" d="M6 4h4v2H8v2H5V6h1Z" />
      <path fill="#6e849b" d="M8 7h4v3h-2v2H5V9h3Z" />
      <path fill="#42536a" d="M11 5h2v2h-2zM4 9h2v2H4zM8 12h3v1H8z" />
      <path fill="#8899af" d="M3 4h2v2H3zM12 10h2v2h-2z" opacity=".55" />
    </svg>
  </span>;
}

export default function ChestLootPreview({dialogRef, tier, rows, onClose, silverStudyMode}) {
  const titleId = useId();
  const noteId = useId();
  return <dialog ref={dialogRef} className="cache-loot-preview" data-tier={tier.toLowerCase()}
    aria-labelledby={titleId} aria-describedby={noteId} onClose={onClose}>
    <header className="cache-loot-preview-head">
      <p className="cache-loot-preview-tier">{tier} Chest · No key spent
        {silverStudyMode && (silverStudyMode === 'proposed' ? ' · Proposed odds' : ' · Current odds')}</p>
      <h2 id={titleId}>Potential contents</h2>
      <button type="button" className="cache-loot-preview-close" aria-label="Close preview"
        onClick={() => dialogRef.current?.close()}><span aria-hidden="true">×</span></button>
      <p id={noteId}>These are the chances for each possible item. Several can appear together. The chest stays locked while you look.</p>
      {silverStudyMode && <p>Isolated playtest · 40% basic gear · Supplies and rare gear unchanged</p>}
    </header>
    <div className="cache-loot-preview-body">
      {rows.length ? <>
        <div className="cache-loot-preview-columns" aria-hidden="true"><span>Possible item</span><span>Chance to appear</span></div>
        <ul className="cache-loot-preview-list" aria-label="Possible items">
          {rows.map(({itemId,label,percent,art},index) => {
            const known = itemId !== null;
            const src = known ? chestItemArt(itemId,art) : null;
            return <li key={index} className="cache-loot-preview-row">
              <span className="cache-loot-preview-art" aria-hidden="true">
                {src ? <img src={src} alt="" draggable={false} /> : <UnknownItemArt />}
              </span>
              {!known && <span className="cache-loot-preview-sr">Undiscovered item</span>}
              <strong className="cache-loot-preview-name" aria-hidden={known ? undefined : true}>{label}</strong>
              <span className="cache-loot-preview-chance">{chanceText(percent)}</span>
            </li>;
          })}
        </ul>
      </> : <p className="cache-loot-preview-empty">No contents are listed for this chest.</p>}
    </div>
    <footer className="cache-loot-preview-note"><span aria-hidden="true">◇</span> Collect an item from a chest to record its name and artwork.</footer>
  </dialog>;
}
