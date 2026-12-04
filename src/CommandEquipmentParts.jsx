import React, { useLayoutEffect, useRef } from 'react';
import { availableCount, gearStatChanges, TOOL_KITS, toolKitStack } from './equipment.js';

const artRoot = `${import.meta.env.BASE_URL}images/equipment/`;

export const SLOT_LABELS = {
  weapon: 'Weapon',
  head: 'Head',
  body: 'Body',
  hands: 'Hands',
  feet: 'Feet',
  accessory: 'Accessory',
};

const signed = value => value < 0 ? `−${Math.abs(value)}` : `+${value}`;
const statTone = value => value < 0 ? 'negative' : 'positive';

export function gearIllustration(art) {
  return art ? { '--item-painting': `url("${artRoot}${art}")` } : undefined;
}

export function GearIcon({ art }) {
  return <span className="slot-icon" aria-hidden="true">
    {art ? <img src={artRoot + art} alt="" /> : <b>+</b>}
  </span>;
}

export function gearPrimaryLabel(item) {
  const main = item?.statProfile?.primary;
  return main ? `${main.isBasePower ? main.value : signed(main.value)} ${main.label}` : null;
}

function StatRows({ rows, className }) {
  return (
    <dl>
      {rows.map(([name, value]) => (
        <div className={className} key={name}>
          <dt>{name}</dt><dd className={statTone(value)}>{signed(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function GearStatCard({ item, current }) {
  const profile = item.statProfile;
  const main = profile?.primary;
  const secondaries = Object.entries(profile?.attributeModifiers ?? {})
    .filter(([name]) => main?.isBasePower || name !== main?.label);
  const comparing = current !== undefined && item.id !== current?.id;
  const changes = comparing ? gearStatChanges(current, item) : [];

  return (
    <div className="item-stat-card" data-gear={item.id} style={gearIllustration(item.art)}>
      <div className="item-card-heading">
        <span className="slot-illustration" aria-hidden="true" />
        {item.art && <img className="item-art" src={artRoot + item.art} alt="" />}
        <div>
          <small className="item-grade">{SLOT_LABELS[item.slot]}{item.fieldPassive ? ' · Field passive' : ''}</small>
          <h3>{item.label}</h3>
          <p className="item-copy">{main?.isBasePower ? main.note : item.description}</p>
        </div>
      </div>
      {main && <div className="item-main-stat">
        <div className="stat-value">
          <strong>{main.isBasePower ? main.value : signed(main.value)}</strong><span>{main.label}</span>
        </div>
        <span className="stat-caption">{main.isBasePower ? 'Basic weapon attack' : 'While equipped'}</span>
      </div>}
      {secondaries.length > 0 && <div className="item-substats">
        <h4>Attribute modifiers</h4><StatRows rows={secondaries} />
      </div>}
      {comparing && <div className="item-comparison">
        <h4>{current ? `Compared with ${current.label}` : 'Changes from empty slot'}</h4>
        {changes.length > 0 ? <StatRows rows={changes} className="comparison-row" /> : <p>Attribute bonuses stay the same.</p>}
      </div>}
      {profile?.note && <p className="item-rule">{profile.note}</p>}
    </div>
  );
}

export function LayerDialog({ className, id, labelledBy, motif, onDismiss, children }) {
  const dialogRef = useRef(null);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  return (
    <dialog ref={dialogRef} id={id} className={className} data-motif={motif} aria-labelledby={labelledBy}
      onCancel={event => { event.preventDefault(); onDismiss(); }}>
      {children}
    </dialog>
  );
}

export function ToolKits({ run, characterId, loadout, sealingLabel, locked, onSelect, onCount }) {
  const { id, count } = toolKitStack(loadout);
  const active = TOOL_KITS.find(kit => kit.id === id);
  const kitList = useRef(null);
  const removeButton = useRef(null);

  function updateCount(next, trigger) {
    onCount(id, next);
    requestAnimationFrame(() => {
      if (trigger.isConnected && !trigger.disabled) return;
      const nearby = removeButton.current ?? kitList.current?.querySelector(`[data-kit="${id}"]`);
      nearby?.focus({ preventScroll: true });
    });
  }

  return (
    <section className="equip-kits" aria-labelledby="kits-heading">
      <h2 id="kits-heading">Ninja Tool Kits</h2>
      <p className="subtext">Stack copies of one ready kit type.</p>
      <div className="kit-list" ref={kitList}>
        {TOOL_KITS.map(kit => {
          const spare = availableCount(run, kit.id);
          return <button className="kit-type" key={kit.id} data-kit={kit.id} type="button" aria-pressed={kit.id === id}
            disabled={locked || (!spare && kit.id !== id)} onClick={event => onSelect(kit, event.currentTarget)}>
            <span className="kit-icon" aria-hidden="true"><img src={artRoot + kit.art} alt="" /></span>
            <span className="kit-copy"><strong>{kit.label}</strong><small>{kit.perKit} per kit · {spare} spare</small></span>
            {kit.id === id && <span className="item-tag">Ready</span>}
          </button>;
        })}
      </div>
      <div className="kit-config">
        <div className="kit-readout">
          <small>Ready tools</small>
          <strong>{active ? `${count * active.perKit} ${active.resource}` : 'None'}</strong>
          <p>{active ? `${count} ${count === 1 ? 'kit' : 'kits'} × ${active.perKit}` : 'Select a tool kit.'}</p>
        </div>
        {active && <div className="stepper">
          <button ref={removeButton} type="button" className="step-button" aria-label={`Remove one ${active.resource} kit`} disabled={locked}
            onClick={event => updateCount(count - 1, event.currentTarget)}>−</button>
          <output aria-label="Ready kit quantity">{count}</output>
          <button type="button" className="step-button" aria-label={`Add one ${active.resource} kit`}
            disabled={locked || count >= availableCount(run, active.id, characterId, 'tool')}
            onClick={event => updateCount(count + 1, event.currentTarget)}>+</button>
        </div>}
      </div>
      <div className="seal-extra">
        <img className="seal-icon" src={artRoot + 'storage-seal.webp'} alt="" />
        <small>Sealed reserve</small>
        <strong>{sealingLabel ? 'Pack in Mission Supplies' : 'Requires Storage Seal'}</strong>
      </div>
    </section>
  );
}
