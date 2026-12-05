import React, {useId} from 'react';
import {chestItemArt} from './chestItemArt.js';
import {chestPreviewStyles} from './chestPreviewStyle.js';
import './chest-loot-preview.css';
import './chest-loot-concepts.css';
import './chest-loot-dispatch.css';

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

function LootStyleLinks({active}) {
  return <nav className="chest-preview-styles" aria-label="Chest preview concepts">
    {Object.entries(chestPreviewStyles).map(([id,{letter,name}])=>{
      const params = new URLSearchParams(window.location.search);
      params.set('chest-style',id);
      return <a key={id} href={'?'+params.toString()} aria-current={id===active?'page':undefined}>
        <span aria-hidden="true">{letter}</span> {name}
      </a>;
    })}
  </nav>;
}

export default function ChestLootPreview({dialogRef, tier, rows, onClose, silverStudyMode, lootStyle}) {
  const titleId = useId();
  const noteId = useId();
  const style = lootStyle || 'dispatch';
  const dispatch = style === 'dispatch';
  const studyLabel = silverStudyMode === 'proposed' ? 'New route odds' : 'Legacy odds';
  const close = () => dialogRef.current?.close();
  return <dialog ref={dialogRef} className="cache-loot-preview" data-tier={tier.toLowerCase()} data-style={style}
    aria-labelledby={titleId} aria-describedby={noteId} onClose={onClose}>
    <header className="cache-loot-preview-head">
      <p className="cache-loot-preview-tier">{tier} Chest
        {!dispatch && <> · No key spent{silverStudyMode && ' · '+studyLabel}</>}</p>
      <h2 id={titleId}>{dispatch ? 'Potential Contents' : 'Potential contents'}</h2>
      <button type="button" className="cache-loot-preview-close" aria-label="Close preview" onClick={close}>
        <span aria-hidden="true">×</span>
      </button>
      <p id={noteId}>Chances per opened chest. Several items can appear together.</p>
      {!dispatch && <LootStyleLinks active={style}/>}
    </header>
    {lootStyle === 'ledger' && <aside className="chest-ledger-seal" aria-label="Chest state">
      <img src={'/images/treasure/'+tier.toLowerCase()+'-key.webp'} alt="" draggable={false}/>
      <strong>{tier} Chest</strong><span>Locked · No key spent</span>
    </aside>}
    <div className="cache-loot-preview-body" tabIndex={dispatch ? 0 : undefined}
      role={dispatch ? 'region' : undefined} aria-label={dispatch ? 'Item odds' : undefined}>
      {rows.length ? <>
        <div className="cache-loot-preview-columns" aria-hidden="true"><span>Possible item</span><span>Chance to appear</span></div>
        <ul className="cache-loot-preview-list" aria-label="Possible items">
          {rows.map(({itemId,label,percent,art},index) => {
            const known = itemId !== null;
            const src = known ? chestItemArt(itemId,art) : null;
            return <li key={index} className="cache-loot-preview-row" data-known={known}
              data-equipment={known && itemId.startsWith('gear:') ? true : undefined}>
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
    <footer className="cache-loot-preview-note"><span aria-hidden="true">◇</span>
      <span>Collect an item from a chest to record its name and artwork.</span>
      {!dispatch && <b>Preview only</b>}
      {dispatch && silverStudyMode === 'current' && <b>Legacy odds</b>}
    </footer>
  </dialog>;
}
