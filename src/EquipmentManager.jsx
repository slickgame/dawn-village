import React, { useMemo, useState } from 'react';
import {
  EQUIPMENT_SLOTS,
  describeLoadout,
  ensureEquipmentState,
  equipItem,
  equipmentById,
  equipmentOptionsFor
} from './equipment.js';
import { getGeninAsset } from './geninAssets.js';

function Portrait({ entry }) {
  if (entry.kind === 'genin') {
    const portrait = getGeninAsset(entry.student, 'portrait', 'neutral');
    if (portrait) return <img src={portrait} alt="" className="m32d-equip-portrait" />;
  }
  return <div className="m32d-equip-portrait fallback">J</div>;
}

function SlotEditor({ run, entry, slot, onEquip }) {
  const currentId = entry.loadout?.[slot] || '';
  const current = equipmentById(currentId);
  const options = equipmentOptionsFor(run, entry.id, slot);
  return (
    <label className="m32d-slot-editor">
      <span>{slot === 'weapon' ? 'Weapon' : 'Tool'}</span>
      <select value={currentId} onChange={e => onEquip(entry.id, slot, e.target.value)}>
        {options.map(option => (
          <option key={option.id || 'none'} value={option.id} disabled={option.id && option.available <= 0 && option.id !== currentId}>
            {option.label}{option.id && option.available !== Infinity ? ` · ${option.available} free` : ''}
          </option>
        ))}
      </select>
      <small>{current?.description || 'No item equipped in this slot.'}</small>
    </label>
  );
}

export default function EquipmentManager({ run: rawRun, onChange, onClose }) {
  const run = useMemo(() => ensureEquipmentState(rawRun), [rawRun]);
  const [notice, setNotice] = useState(null);
  const entries = [
    { id: 'player-jonin', name: 'Faceless Jonin', kind: 'jonin', loadout: run.jonin.equipmentLoadout },
    ...run.squad.map(student => ({ id: student.id, name: student.name, kind: 'genin', student, loadout: student.equipmentLoadout }))
  ];

  const handleEquip = (characterId, slot, itemId) => {
    const result = equipItem(run, characterId, slot, itemId || null);
    if (!result.ok) {
      setNotice(result.reason);
      return;
    }
    setNotice(null);
    onChange(result.run);
  };

  return (
    <div className="m3-backdrop m32d-backdrop">
      <main className="m32d-equipment-shell">
        <header className="m32d-equipment-header">
          <div>
            <p className="m3-eyebrow">M3.2D · Equipment</p>
            <h1>Squad Field Loadouts</h1>
            <p>Weapons and tool kits now persist on the squad and determine which basic Weapon Arts are available in combat.</p>
          </div>
          <button type="button" className="m3-close" onClick={onClose}>×</button>
        </header>

        {notice && <div className="m32d-notice">{notice}</div>}

        <section className="m32d-armory-note">
          <b>Dawn Armory prototype stock</b>
          <span>Projectile consumption is conditional: throwing kunai/shuriken/senbon spends carried supply, while retained melee use and reusable weapons do not. Exact mission counts become active in M3.2E.</span>
        </section>

        <section className="m32d-loadout-grid">
          {entries.map(entry => {
            const description = describeLoadout(entry.loadout);
            return (
              <article className="m32d-loadout-card" key={entry.id}>
                <div className="m32d-loadout-title">
                  <Portrait entry={entry}/>
                  <div><p>{entry.kind === 'jonin' ? 'Jonin' : 'Genin'}</p><h2>{entry.name}</h2></div>
                </div>
                {EQUIPMENT_SLOTS.map(slot => <SlotEditor key={slot} run={run} entry={entry} slot={slot} onEquip={handleEquip}/>) }
                <div className="m32d-capabilities">
                  <span>Combat access</span>
                  <b>{description.capabilities.length ? description.capabilities.join(' · ') : 'Unarmed only'}</b>
                  {!!description.supplyRules?.length && <small>{description.supplyRules.map(rule => rule.description).join(' ')}</small>}
                  {description.artRequired && <small>Large equipped weapon: final character art should reflect this loadout.</small>}
                </div>
              </article>
            );
          })}
        </section>

        <footer className="m32d-equipment-footer">
          <p>Changing gear enables/disables compatible Weapon Arts without deleting anything the ninja has learned.</p>
          <button type="button" className="primary big" onClick={onClose}>Done</button>
        </footer>
      </main>
    </div>
  );
}
