import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  COMMAND_GEAR_SLOTS,
  TOOL_KITS,
  ensureEquipmentState,
  equipItem,
  equipmentById,
  equipmentOptionsFor,
  setToolKitStack,
  toolKitStack,
} from './equipment.js';
import {
  GearIcon, GearStatCard, LayerDialog, SLOT_LABELS, ToolKits, gearIllustration, gearPrimaryLabel,
} from './CommandEquipmentParts.jsx';
import { getGeninAsset } from './geninAssets.js';
import { getJoninPortrait, getJoninReference } from './joninAssets.js';
import { missionDeploymentRoster } from './missionDeployment.js';
import { storageProfile } from './sealing.js';
import { getJoninKnownTechniqueLabels } from './techniqueLearning.js';
import WeaponArmoryChest from './WeaponArmoryChest.jsx';
import './CommandEquipment.css';

const JONIN_ID = 'player-jonin';

function characterArt(entry, fullBody = false) {
  if (entry.id === JONIN_ID) return fullBody ? getJoninReference() : getJoninPortrait();
  const art = getGeninAsset(entry.member, fullBody ? 'fullBody' : 'portrait');
  return art ? import.meta.env.BASE_URL + art.replace(/^\/+/, '') : null;
}

function positionTooltip(tooltip, trigger) {
  const rect = trigger.getBoundingClientRect();
  const margin = 12;
  const gap = 10;
  const center = rect.left + rect.width / 2;
  const { offsetWidth: width, offsetHeight: height } = tooltip;
  let left = center < window.innerWidth / 2 ? rect.right + gap : rect.left - width - gap;
  let top = (rect.top + rect.bottom - height) / 2;
  if (left + width > window.innerWidth - margin || left < margin) {
    left = center - width / 2;
    top = rect.bottom + height + gap < window.innerHeight - margin ? rect.bottom + gap : rect.top - height - gap;
  }
  tooltip.style.left = `${Math.max(margin, Math.min(left, window.innerWidth - width - margin))}px`;
  tooltip.style.top = `${Math.max(margin, Math.min(top, window.innerHeight - height - margin))}px`;
}

export default function EquipmentManager({ run: rawRun, onChange, onClose, initialCharacterId, fieldLeaderId, readOnly = false }) {
  const run = useMemo(() => ensureEquipmentState(rawRun), [rawRun]);
  const roster = useMemo(() => missionDeploymentRoster(run), [run]);
  const [characterId, setCharacterId] = useState(initialCharacterId);
  const [armory, setArmory] = useState(null);
  const [switchKit, setSwitchKit] = useState(null);
  const [notice, setNotice] = useState(null);
  const [inspection, setInspection] = useState(null);
  const closeButtonRef = useRef(null);
  const tooltipRef = useRef(null);
  const tooltipTimer = useRef(null);
  const returnFocus = useRef(null);
  const titleId = useId();
  const armoryId = useId();
  const armoryTitleId = useId();
  const tooltipId = useId();
  const swapTitleId = useId();

  const entry = roster.find(member => member.id === characterId) ?? roster[0];
  const loadout = entry?.member.equipmentLoadout;
  const current = armory && equipmentById(loadout?.[armory.slot]);
  const options = armory && entry ? armoryOptions(armory.slot) : [];
  const selected = options.find(item => item.id === armory?.selectedId);
  const currentKit = loadout && toolKitStack(loadout);
  const oldKit = TOOL_KITS.find(kit => kit.id === currentKit?.id);
  const isJonin = entry?.id === JONIN_ID;
  const editingLocked = readOnly || run?.missions?.activeMission?.status === 'deployed';
  const leaderId = fieldLeaderId ?? run?.missions?.activeMission?.deployment?.leaderId ?? JONIN_ID;
  const sealingLabel = entry && storageProfile({
    knownTechniques: isJonin ? getJoninKnownTechniqueLabels(entry.member) : entry.member.visible?.techniques,
  }, 10).sealingLabel;

  useEffect(() => {
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(tooltipTimer.current);
    };
  }, []);

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!tooltip || !inspection) return;
    const update = () => positionTooltip(tooltip, inspection.trigger);
    const dismiss = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      clearTimeout(tooltipTimer.current);
      setInspection(null);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { capture: true, passive: true });
    document.addEventListener('keydown', dismiss, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      document.removeEventListener('keydown', dismiss, true);
    };
  }, [inspection]);

  function armoryOptions(slot) {
    return equipmentOptionsFor(run, entry.id, slot)
      .filter(item => item.id && (item.id === loadout[slot] || run.armoryStock[item.id] > 0));
  }

  function clearInspection() {
    clearTimeout(tooltipTimer.current);
    setInspection(null);
  }

  function showInspection(event, item) {
    if (!item || event.pointerType === 'touch') return;
    clearTimeout(tooltipTimer.current);
    setInspection({ item, trigger: event.currentTarget });
  }

  function delayInspectionClear() {
    clearTimeout(tooltipTimer.current);
    tooltipTimer.current = setTimeout(() => setInspection(null), 230);
  }

  function restoreFocus() {
    const trigger = returnFocus.current;
    returnFocus.current = null;
    requestAnimationFrame(() => {
      if (trigger?.isConnected && !trigger.disabled) trigger.focus({ preventScroll: true });
      else closeButtonRef.current?.focus({ preventScroll: true });
    });
  }

  function dismissArmory() {
    setArmory(null);
    setNotice(null);
    restoreFocus();
  }

  function dismissSwitch() {
    setSwitchKit(null);
    setNotice(null);
    restoreFocus();
  }

  function openArmory(slot, trigger) {
    const owned = armoryOptions(slot);
    const selectedId = loadout[slot] ?? owned.find(item => item.available > 0)?.id ?? owned[0]?.id;
    clearInspection();
    setNotice(null);
    returnFocus.current = trigger;
    setArmory({ slot, selectedId });
  }

  function changeGear() {
    if (editingLocked) return;
    const equipped = selected.id === current?.id;
    const result = equipItem(run, entry.id, armory.slot, equipped ? null : selected.id);
    if (!result.ok) {
      setNotice({ error: true, text: result.reason });
      return;
    }
    const text = equipped ? `${selected.label} returned to the armory.` : `${selected.label} equipped.`;
    onChange(result.run);
    dismissArmory();
    setNotice({ text });
  }

  function selectArmoryItem(id) {
    setNotice(null);
    setArmory(currentArmory => ({ ...currentArmory, selectedId: id }));
  }

  function changeKits(id, count) {
    if (editingLocked) return;
    const result = setToolKitStack(run, entry.id, id, count);
    if (!result.ok) {
      setNotice({ error: true, text: result.reason });
      return;
    }
    onChange(result.run);
    if (switchKit) dismissSwitch();
    setNotice({ text: `Ready kits updated for ${entry.name}.` });
  }

  function selectKit(kit, trigger) {
    if (kit.id === currentKit.id) return;
    clearInspection();
    if (currentKit.count) {
      setNotice(null);
      returnFocus.current = trigger;
      setSwitchKit(kit);
    } else {
      changeKits(kit.id, 1);
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (inspection) clearInspection();
      else onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll('button:not(:disabled), select:not(:disabled)');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  if (!entry) return null;
  const portrait = characterArt(entry);
  const fullBody = characterArt(entry, true);
  const equippedSelected = !!selected && selected.id === current?.id;

  return (
    <div className="command-equipment-screen" data-style="a">
      <div className="prep-scene" aria-hidden="true" />
      <main className="equip-dialog" data-concept="b" role="dialog" aria-modal="true"
        aria-labelledby={titleId} onKeyDown={handleKeyDown}>
        <header className="equip-header">
          <div className="equip-person">
            {portrait && <img src={portrait} alt="" />}
            <div>
              <small className="eyebrow">Review Equipment</small>
              <h1 id={titleId}>{entry.name}’s Loadout</h1>
              <p>{entry.rank}{entry.id === leaderId ? entry.senior ? ' · Field leader' : ' · Acting leader' : ''}</p>
            </div>
          </div>
          {roster.length > 1 && <label className="equip-character-select">
            <span>Shinobi</span>
            <select value={entry.id} onChange={event => {
              clearInspection();
              setCharacterId(event.target.value);
              setNotice(null);
            }}>
              {roster.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}
            </select>
          </label>}
          <button ref={closeButtonRef} type="button" className="close" aria-label="Close equipment" onClick={onClose}>×</button>
        </header>

        <div className="equip-workspace">
          <section className="equip-slots" aria-labelledby="slots-heading">
            <h2 id="slots-heading">Equipment</h2>
            <p className="subtext">Hover to inspect. Select a slot to change gear.</p>
            <figure className="paper-doll">{(fullBody || portrait) && <img src={fullBody || portrait} alt={entry.name} />}</figure>
            <div className="slot-grid">
              {COMMAND_GEAR_SLOTS.map(slot => {
                const item = equipmentById(loadout[slot]);
                const inspecting = !!inspection && inspection.item === item;
                const primary = gearPrimaryLabel(item);
                return <button type="button" className="gear-slot" key={slot} data-slot={slot}
                  data-gear={item?.id} style={gearIllustration(item?.art)} aria-haspopup="dialog"
                  aria-controls={armory?.slot === slot ? armoryId : undefined} aria-expanded={armory?.slot === slot}
                  aria-describedby={inspecting ? tooltipId : undefined}
                  onPointerEnter={event => showInspection(event, item)}
                  onPointerLeave={event => { if (!event.currentTarget.matches(':focus-visible')) delayInspectionClear(); }}
                  onFocus={event => { if (event.currentTarget.matches(':focus-visible')) showInspection(event, item); }}
                  onBlur={clearInspection} onClick={event => openArmory(slot, event.currentTarget)}>
                  <span className="slot-illustration" aria-hidden="true" />
                  <GearIcon art={item?.art} />
                  <span className="slot-copy">
                    <span className="slot-kind">{SLOT_LABELS[slot]}</span>
                    <strong className="slot-name">{item?.label ?? 'Empty'}</strong>
                    {primary && <span className="slot-stat">{primary}</span>}
                  </span>
                  <span className="slot-chevron" aria-hidden="true">›</span>
                </button>;
              })}
            </div>
          </section>
          <ToolKits run={run} characterId={entry.id} loadout={loadout} sealingLabel={sealingLabel} locked={editingLocked}
            onSelect={selectKit} onCount={changeKits} />
        </div>

        <footer className="equip-footer">
          <p className="status-copy" role={notice?.error && !armory && !switchKit ? 'alert' : 'status'}>
            {notice?.text ?? (editingLocked ? 'Equipment is locked while a mission or battle is active.' : `Changes apply to ${entry.name}’s loadout.`)}
          </p>
          <button className="done" type="button" onClick={onClose}>Done</button>
        </footer>
      </main>

      {inspection && <div className="gear-tooltip" id={tooltipId} role="tooltip" ref={tooltipRef}
        onPointerEnter={() => clearTimeout(tooltipTimer.current)} onPointerLeave={delayInspectionClear}>
        <GearStatCard item={inspection.item} />
      </div>}

      {armory && <LayerDialog className="armory-dialog" id={armoryId} labelledBy={armoryTitleId}
        motif={armory.slot === 'weapon' ? 'chest' : undefined} onDismiss={dismissArmory}>
        <header className="armory-header">
          <div>
            <small className="eyebrow">{entry.name}’s Loadout</small>
            <h2 id={armoryTitleId}>{SLOT_LABELS[armory.slot]} Armory</h2>
            <p>Compare gear for this slot.</p>
          </div>
          <button type="button" className="close" aria-label="Close armory" onClick={dismissArmory}>×</button>
        </header>
        <div className="armory-body">
          {armory.slot === 'weapon' ? (
            <WeaponArmoryChest weapons={options} selectedId={armory.selectedId}
              equippedId={current?.id} onSelect={selectArmoryItem} />
          ) : <div className="armory-list" aria-label="Owned gear">
            {options.map(item => <button key={item.id} type="button" className="owned-item" data-gear={item.id}
              style={gearIllustration(item.art)} aria-pressed={item.id === armory.selectedId}
              onClick={() => selectArmoryItem(item.id)}>
              <span className="slot-illustration" aria-hidden="true" />
              <GearIcon art={item.art} />
              <span className="owned-copy"><strong>{item.label}</strong><small>{gearPrimaryLabel(item) ?? (item.available > 0 ? `${item.available} spare` : '')}</small></span>
              <span className="item-tag">{item.id === current?.id ? 'Equipped' : item.available > 0 ? 'Available' : 'No spare'}</span>
            </button>)}
            {options.length === 0 && <p>No gear for this slot is in the armory.</p>}
          </div>}
          <div className="item-detail">{selected && <GearStatCard item={selected} current={current} />}</div>
        </div>
        <footer className="armory-footer">
          {notice?.error && <p role="alert" className="armory-error">{notice.text}</p>}
          <button type="button" className="armory-cancel" onClick={dismissArmory}>Cancel</button>
          {selected && <button type="button" className="equip-action" onClick={changeGear}
            disabled={editingLocked || (!equippedSelected && selected.available <= 0)}>
            {equippedSelected ? 'Unequip' : `Equip to ${entry.name}`}
          </button>}
        </footer>
      </LayerDialog>}

      {switchKit && <LayerDialog className="swap-dialog" labelledBy={swapTitleId} onDismiss={dismissSwitch}>
        <h2 id={swapTitleId}>Switch to {switchKit.label}?</h2>
        <p>Return {currentKit.count} {oldKit?.resource} {currentKit.count === 1 ? 'kit' : 'kits'} to the armory and equip one {switchKit.resource} kit.</p>
        {notice?.error && <p role="alert">{notice.text}</p>}
        <div className="swap-actions">
          <button type="button" className="secondary" onClick={dismissSwitch}>Cancel</button>
          <button type="button" className="done" onClick={() => changeKits(switchKit.id, 1)}>Switch kits</button>
        </div>
      </LayerDialog>}
    </div>
  );
}
