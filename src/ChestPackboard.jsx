import React, {useEffect, useRef, useState} from 'react';
import DawnVillageCrest from './DawnVillageCrest.jsx';
import {FieldConditionPortrait} from './FieldPortrait.jsx';
import {fieldPackItem} from './cacheEquipment.js';
import {chestItemArt} from './chestItemArt.js';
import {carrierLimit} from './carriedSupplies.js';
import './chest-packboard.css';
import './field-ink-banners.css';

const firstName = name => name?.split(' ')[0] || '';
const itemLabel = id => fieldPackItem(id)?.label || id;

function ItemArt({id}) {
  const item = fieldPackItem(id);
  const src = chestItemArt(id, item?.equipment ? item.art : null);
  return src ? <img src={src} alt="" draggable={false}/> : <span className="cpb-art-fallback" aria-hidden="true">◇</span>;
}

function RevealedContents({contents, armory, incoming}) {
  const loot = Object.entries(contents).filter(([,n])=>n > 0).sort(([a],[b])=>Number(!!fieldPackItem(b)?.equipment)-Number(!!fieldPackItem(a)?.equipment));
  const list = useRef(null);
  const [overflow, setOverflow] = useState({more:false, scrolled:false});
  const updateOverflow = () => {
    const node = list.current;
    if (!node) return;
    const scrolled = node.scrollTop > 1, more = node.scrollHeight - node.scrollTop - node.clientHeight > 1;
    setOverflow(prev => prev.scrolled === scrolled && prev.more === more ? prev : {scrolled,more});
  };
  useEffect(() => {
    const node = list.current;
    if (!node || typeof ResizeObserver !== 'function') return;
    const resize = new ResizeObserver(updateOverflow);
    resize.observe(node);
    for (const row of node.children) resize.observe(row);
    return () => resize.disconnect();
  }, [contents]);
  return <section className="cpb-panel cpb-reveal" aria-labelledby="cpb-contents-heading">
    <h2 id="cpb-contents-heading" className="field-ink field-ink--paper">Revealed contents</h2>
    <div className="cpb-loot-window" data-more={overflow.more} data-scrolled={overflow.scrolled}>
      <ul className="cpb-loot-list" ref={list} onScroll={updateOverflow}
        tabIndex={overflow.more || overflow.scrolled ? 0 : undefined} data-rows={Math.min(3,loot.length)}>
        {loot.map(([id, count]) => {
          const item = fieldPackItem(id);
          return <li key={id} className="cpb-loot-row" data-gear={!!item?.equipment}>
            <span className="cpb-illustration"><ItemArt id={id}/></span>
            <div className="cpb-loot-copy">
              <h3 className="field-ink field-ink--red">{itemLabel(id)}{count > 1 && <span className="cpb-quantity">×{count}</span>}</h3>
              {item?.equipment && <p>Armory copies owned: <strong>{armory[item.id] ?? 0}</strong></p>}
              {item?.fieldPassive && <p className="cpb-passive">{item.fieldPassive.description}</p>}
            </div>
          </li>;
        })}
      </ul>
    </div>
    <p className="cpb-loot-count">{loot.length} {loot.length === 1 ? 'item type' : 'item types'} · {incoming} pack {incoming === 1 ? 'slot' : 'slots'}
      {overflow.more && <span className="cpb-scroll-hint">Scroll for more ↓</span>}</p>
  </section>;
}

export default function ChestPackboard({run, tier, detail, contents, armory, actor, actors, marked, capacityByActor,
  decision, maxMarks, onToggle, onSelect, onCollect, onLeave, onPause, onBingo, transferOpen, transferBlocked, onTransfer, error}) {
  const heading = useRef(null), transferButton = useRef(null), confirmButton = useRef(null);
  const transferWasOpen = useRef(false);
  useEffect(() => { heading.current?.focus({preventScroll:true}); }, []);
  const {slots, occupied, incoming, free, discard, leaving, shortfall, after} = decision;
  const ready = !!actor && shortfall === 0;
  useEffect(() => {
    if (transferWasOpen.current && !transferOpen) {
      (transferButton.current || (ready ? confirmButton.current : heading.current))?.focus({preventScroll:true});
    }
    transferWasOpen.current = transferOpen;
  }, [transferOpen,ready]);
  const leaveText = Object.entries(discard).map(([id,n])=>itemLabel(id) + ` ×${n}`).join(', ');
  return <section className="wayside-shell chest-packboard" aria-label="Tactical Chest Packboard">
    <header className="cpb-hero">
      <div className="cpb-brand"><DawnVillageCrest width="31" height="26"/><div><strong>Dawn Village</strong><span>Wayside Chest</span></div></div>
      <div className="cpb-medallion"><img src={`/images/wayside-cache/${tier.toLowerCase()}-open.webp`} alt={`Open ${tier} chest`} /></div>
      <nav className="cpb-controls" aria-label="Mission controls">
        {onPause && <button type="button" onClick={onPause}>Pause mission</button>}
        {onBingo && <button type="button" onClick={onBingo}>Bingo Book</button>}
      </nav>
      <span className="cpb-banner">Tactical Packboard</span>
    </header>
    <div className="cpb-title">
      <h1 ref={heading} tabIndex={-1} className="field-ink field-ink--hero">Inside the {tier} Chest</h1>
      <p className="field-ink field-ink--red">{detail}<span className="cpb-divider" aria-hidden="true">◆</span><span>Playtest only</span></p>
    </div>

    <div className="cpb-board">
      <RevealedContents {...{contents,armory,incoming}} />
      <section className="cpb-panel cpb-pack" aria-labelledby="cpb-pack-heading">
        <h2 id="cpb-pack-heading" className="field-ink field-ink--paper">{actor ? `${firstName(actor.name)}’s pack` : 'Carrier pack'}</h2>
        <p className="cpb-pack-status field-ink field-ink--state" aria-live="polite" data-state={actor && shortfall ? 'short' : ready ? 'ready' : 'waiting'}>
          {!actor ? 'Choose a conscious carrier' : shortfall
            ? `Make room for ${shortfall} ${shortfall === 1 ? 'unit' : 'units'}`
            : leaving ? 'Ready to swap' : 'No swap needed'}
        </p>
        {actor && <>
          <div className="cpb-slot-grid" role="group" aria-label={`${firstName(actor.name)}’s current pack slots`} data-capacity={slots.length}>
            {slots.map(({key,id},index) => {
              const leavingSlot = marked.has(key), name = id && itemLabel(id);
              return id ? <button key={key} type="button" className="cpb-slot" data-leaving={leavingSlot} data-canmark={maxMarks > 0}
                aria-pressed={leavingSlot} aria-label={`Mark ${name} to leave, slot ${index + 1}`} title={name}
                disabled={!leavingSlot && (leaving >= maxMarks || maxMarks === 0)} onClick={() => onToggle(key)}>
                <ItemArt id={id}/>
                <span className="cpb-slot-name">{name}</span>
                {leavingSlot && <span className="cpb-leave-mark field-ink field-ink--red"><b aria-hidden="true">−</b> Leave</span>}
              </button> : <span key={key} className="cpb-slot cpb-empty" aria-label={`Slot ${index + 1} empty`}><b aria-hidden="true">+</b> Empty</span>;
            })}
          </div>
          <div className="cpb-pack-note" aria-live="polite">
            <p>{occupied}/{slots.length} occupied · {free} free</p>
            {leaving > 0 ? <p><strong>Leave behind:</strong> {leaveText}{ready && <> · <strong>After swap:</strong> {after}/{slots.length} occupied</>}</p>
              : maxMarks > 0 ? <p>Select a carried item to leave it at the chest.</p>
              : <p>This carrier has room for the whole bundle.</p>}
          </div>
          {onTransfer && <button ref={transferButton} type="button" className="cpb-transfer"
            aria-haspopup="dialog" onClick={onTransfer}><span aria-hidden="true">⇄</span> Transfer Supplies</button>}
          {transferBlocked && <p className="cpb-transfer-blocked">{transferBlocked}</p>}
        </>}
      </section>
      <section className="cpb-panel cpb-crew" aria-labelledby="cpb-carriers-heading">
        <h2 id="cpb-carriers-heading" className="field-ink field-ink--paper">Choose carrier</h2>
        <div className="cpb-carriers" role="group" aria-label="Choose a carrier">
          {actors.map(person => {
            const {free: space, occupied: used} = capacityByActor(person.id);
            const knockedOut = !(person.hp > 0);
            const limit = carrierLimit(person.id);
            return <button key={person.id} type="button" className="cpb-carrier" aria-pressed={person.id === actor?.id} disabled={knockedOut}
              aria-label={`Choose ${person.name} as carrier, ${knockedOut ? 'knocked out' : `${space} free, ${used} of ${limit} occupied`}`}
              onClick={() => onSelect(person.id)}>
              <span className="cpb-portrait"><FieldConditionPortrait run={run} person={person}/></span>
              <span className="cpb-carrier-copy"><strong className="field-ink field-ink--red">{person.name}</strong>
                <span>{knockedOut ? 'Knocked out' : space === 0 ? <><b className="field-ink field-ink--gold">Full</b> · {used}/{limit} occupied</> : `${space} free · ${used}/${limit} occupied`}</span></span>
            </button>;
          })}
        </div>
        <p className="cpb-one-carrier">One squad member carries the whole bundle.</p>
      </section>
    </div>
    <footer className="cpb-footer">
      {error && <p role="alert">{error}</p>}
      <div className="cpb-actions" onClickCapture={event => { if (event.detail > 1) event.stopPropagation(); }}>
        <button type="button" onClick={onLeave}>Leave contents</button>
        <button type="button" ref={confirmButton} className="cpb-confirm" disabled={!ready} onClick={onCollect}>{leaving ? 'Swap and collect' : 'Pack contents'}</button>
      </div>
    </footer>
  </section>;
}
