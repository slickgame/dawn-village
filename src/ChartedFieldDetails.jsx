import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FieldInfoButton, FieldInfoDialog } from './FieldInfoDialog.jsx';
import { fieldInspectionSubjects } from './fieldInspectionInfo.js';
import './field-info.css';
import { CHARTED_TERRAIN, chartedTileLabel } from './chartedBattlefield.js';

import { fieldObjectImage } from './fieldInspectionArt.js';
export { fieldObjectImage };

const terrainNotes = {
  open: 'Open ground.',
  water: 'Passable shallow water.',
  mist: 'An allied ninja here can use Hide in rear mist.'
};

export function FieldInspection({
  battle, point, terrain, cover, object, known, visible, impact, wallLabel,
  initialSubjectKind, initialFullProfile, onFrameInspection, onReadInspection, previewingRange, onPreviewRange
}) {
  const subjects = useMemo(() => point ? fieldInspectionSubjects(battle, point) : [], [battle, point]);
  const [selection, setSelection] = useState(() => {
    const initial = subjects.find(subject => subject.kind === initialSubjectKind);
    return initial ? {id: initial.id, fullProfile: !!initialFullProfile} : null;
  });
  const openedId = selection?.id;
  const launcher = useRef(null);
  const panel = useRef(null);
  const opened = subjects.find(subject => subject.id === openedId);
  useLayoutEffect(() => {
    if (opened) return onFrameInspection?.(point);
  }, [opened?.id, onFrameInspection, point]);
  const open = (id, button) => { launcher.current = button; setSelection({id, fullProfile:false}); };
  const previewRange = (key, resume) => {
    if (!onPreviewRange?.(point, opened.id, key)) return false;
    setSelection({...selection, fullProfile:true, resume});
    return true;
  };
  useLayoutEffect(() => {
    if (opened) {
      if (!launcher.current) launcher.current = Array.from(panel.current?.querySelectorAll('[data-info-id]') || [])
        .find(button => button.dataset.infoId === opened.id);
      return;
    }
    if (!launcher.current) return;
    const button = launcher.current;
    launcher.current = null;
    if (button.isConnected) button.focus({ preventScroll: true });
    else panel.current?.closest('[data-charted-map]')?.querySelector('[data-inspected]')?.focus({ preventScroll: true });
    if (openedId !== undefined) setSelection(null);
  }, [opened, openedId]);
  const info = subject => <FieldInfoButton subject={subject} onOpen={open}/>;
  const terrainSubject = subjects.find(subject => subject.kind === 'terrain');
  const objectSubject = subjects.find(subject => subject.kind === 'object');
  const units = subjects.filter(subject => subject.kind === 'unit');
  if (!point) return <section className="charted-field-inspection" data-inspect-panel="" aria-label="Tile inspection" aria-live="polite">
    <strong>Inspect the map</strong><p>Select a tile to read its terrain and occupants.</p>
  </section>;
  const terrainName = terrain === 'wall' ? wallLabel : CHARTED_TERRAIN[terrain]?.label;
  const primary = objectSubject || terrainSubject;
  const name = primary?.title || object?.label || cover?.name || terrainName || 'Unsurveyed';
  const terrainArt = terrain === 'fire' ? '/images/map-objects/fire.webp' : CHARTED_TERRAIN[terrain]?.sprite
    ? '/images/battlefields/terrain/' + CHARTED_TERRAIN[terrain].sprite + '.webp' : null;
  const art = object ? fieldObjectImage(object) : terrainArt;
  const feature = CHARTED_TERRAIN[terrain];
  const terrainNote = cover
    ? (feature?.opaque ? 'Blocks movement and sight. Intercepts non-piercing direct attacks.'
      : 'Blocks movement and intercepts non-piercing direct attacks. Allows sight across the tile.')
    : feature?.stops && feature.damage ? 'Stops movement on entry and deals ' + feature.damage + ' damage.' : terrainNotes[terrain];
  return <><section ref={panel} className="charted-field-inspection" data-inspect-panel="" aria-label="Tile inspection"
    inert={previewingRange || undefined}>
    <span className="folio-accessible" role="status">Tile {chartedTileLabel(point)} · {subjects.map(subject => subject.title).join(', ')}</span>
    {art && <img src={art} alt=""/>}
    <div className="charted-field-identity">
      <small>Tile {chartedTileLabel(point)} · {visible ? 'In sight' : known ? 'Surveyed' : 'Unsurveyed'}</small>
      <div className="field-info-subject"><strong>{name}</strong>{info(primary)}</div>
      {cover && <span className="charted-cover-health">{cover.hp}/{cover.maxHp} HP</span>}
    </div>
    <div className="charted-field-facts">
      {object && <p>{object.description}{object.blocks && ' Blocks movement.'}</p>}
      {objectSubject && terrainSubject && <div className="field-info-subject"><p><b>{terrainSubject.title}</b></p>{info(terrainSubject)}</div>}
      {terrainNote && (!object || terrain !== 'open') && <p>{terrainNote}</p>}
      {impact && <p className="charted-inspection-impact">{impact}</p>}
      {units.map(subject => <div className="field-info-subject" key={subject.id}>
        <p><b>{subject.title}</b> · {subject.rows.find(row => row.label === 'Health')?.value || 'Identity unconfirmed.'}</p>
        {info(subject)}
      </div>)}
      {!known && <p>Terrain and objects are unknown.</p>}
    </div>
  </section>{opened && !previewingRange && <FieldInfoDialog key={opened.id} subject={opened}
    initialFullProfile={selection.fullProfile} resume={selection.resume}
    onRead={() => onReadInspection?.(point, opened)} onDismiss={() => setSelection(null)}
    onPreviewRange={previewRange}/>}</>;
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
