import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getGeninPortrait } from './geninAssets.js';
import { getJoninPortrait as getPlayerJoninPortrait } from './joninAssets.js';
import {
  TRAINING_ACTIVITIES, TRAINING_METHODS, TRAINING_INTENSITIES, SQUAD_ACTIVITIES,
  getTrainingProjection, getTrainingScheduleProjection, validateTrainingDay, getDiscoveryRows
} from './trainingDiscovery.js';
import {
  TRAINING_ICONS, getTrainingActivityIcon, getTrainingMethodIcon, getSquadTrainingIcon
} from './trainingAssets.js';
import './m2Hub.css';
import './m8-training.css';

import hubBackgroundV2 from '../Concept Art/UI/Home Squad Hub/dawn_village_hub_background_m2a_master.png';
import geninCardShell from '../Concept Art/Home_Squad_Hub_UI_Assets_AUDITED_2026-08-23/Home_Squad_Hub_UI_Assets_AUDITED_2026-08-23/04_Genin/genin_character_card_shell.png';

import trainingMainShell from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_main_shell.png';
import trainingDaySelector from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_day_week_selector.png';
import trainingStudentCard from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_student_card.png';
import trainingFocusCard from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_focus_option_card.png';
import trainingMethodCard from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_method_option_card.png';
import trainingIntensityControl from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_intensity_control.png';
import trainingTechniquePanel from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_technique_learning_panel.png';
import trainingSquadDrill from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_squad_drill_selector.png';
import trainingInsights from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_insights_panel.png';
import trainingConfirm from '../Concept Art/Training_Plan_UI_Assets_AUDITED_2026-08-24/Training_Plan_UI_Assets_AUDITED_2026-08-24/01_Production/training_confirm_cta_shell.png';

function CrestMark({ size = 34 }) {
  return (
    <svg className="m2-crest" width={size} height={size} viewBox="0 0 64 48" aria-label="Dawn Village crest">
      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
        <line x1="10" y1="34" x2="54" y2="34" />
        <line x1="32" y1="22" x2="32" y2="10" />
        <line x1="21" y1="24" x2="15" y2="15" />
        <line x1="43" y1="24" x2="49" y2="15" />
      </g>
    </svg>
  );
}

function JoninPortrait(props) {
  const portrait = getPlayerJoninPortrait();
  return (
    <div className="m2-jonin-portrait" aria-label="Jonin mentor portrait" {...props}>
      {portrait ? <img src={portrait} alt="" draggable="false" /> : null}
    </div>
  );
}

function StudentPortrait({ student, expression = 'neutral' }) {
  const artSetId = student.visualProfile?.artSetId;
  const portrait = artSetId ? getGeninPortrait(artSetId, expression) : null;
  return (
    <div className="m2-student-portrait">
      {portrait
        ? <img src={portrait} alt="" draggable="false" />
        : <span>{student.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2)}</span>}
    </div>
  );
}

function TrainingIcon({ src, className = '', ...props }) {
  if (!src) return null;
  return (
    <span className={`m2-training-icon ${className}`} aria-hidden="true" {...props}>
      <img src={src} alt="" draggable="false" />
    </span>
  );
}

function TrainingFrameAsset({ src, className = '', ...props }) {
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable="false"
      className={`m2-training-frame-asset ${className}`}
      {...props}
    />
  );
}

function TrainingHoverTooltip({ icon, title, description, detail = null }) {
  if (!description && !detail) return null;
  return (
    <span className="m2-training-hover-tooltip" role="tooltip">
      {icon && <TrainingIcon src={icon} className="m2-training-tooltip-icon" />}
      <span className="m2-training-tooltip-copy">
        <strong>{title}</strong>
        {description && <span>{description}</span>}
        {detail && <small>{detail}</small>}
      </span>
    </span>
  );
}

const TRAINING_ACTIVITY_PAGES = [
  {
    id: 'development',
    label: 'Core Development',
    activityIds: ['affinity', 'vitality', 'strength', 'agility', 'chakra', 'control', 'perception', 'resolve']
  },
  {
    id: 'skills',
    label: 'Shinobi Skills',
    activityIds: ['handSigns', 'guard', 'evasion', 'ninjutsu', 'taijutsu', 'genjutsu', 'weapons', 'jutsuMastery', 'rest']
  }
];

function trainingActivityPageIndex(activityId) {
  const index = TRAINING_ACTIVITY_PAGES.findIndex(page => page.activityIds.includes(activityId));
  return index >= 0 ? index : 0;
}

const SQUAD_ACTIVITY_PAGES = [
  {
    id: 'coordination',
    label: 'Coordination',
    activityIds: ['formation', 'defensive', 'combination', 'cover']
  },
  {
    id: 'field',
    label: 'Field Readiness',
    activityIds: ['rescue', 'survival', 'sparring', 'none']
  }
];

function squadActivityPageIndex(activityId) {
  const index = SQUAD_ACTIVITY_PAGES.findIndex(page => page.activityIds.includes(activityId));
  return index >= 0 ? index : 0;
}

function countDiscoveries(run) {
  return run.squad.reduce((sum, student) => sum + getDiscoveryRows(student).length, 0);
}

function averageFatigue(run) {
  if (!run.squad.length) return 0;
  return Math.round(run.squad.reduce((sum, student) => sum + (student.development?.fatigue ?? 0), 0) / run.squad.length);
}

const HUB_MENU = [
  { id: 'training', label: 'Training', sub: 'Plan development', active: true },
  { id: 'squad', label: 'Squad Records', sub: 'Review your Genin', active: true },
  { id: 'missions', label: 'Mission Board', sub: 'Choose a field mission', active: false },
  { id: 'bingo', label: 'Bingo Book', sub: 'Enemy intelligence', active: false },
  { id: 'relationships', label: 'Relationships', sub: 'Squad bonds', active: false },
  { id: 'equipment', label: 'Equipment', sub: 'Loadouts & tools', active: false },
  { id: 'travel', label: 'Travel', sub: 'Visit known locations', active: false }
];

const HUB_LAYOUT_STORAGE_KEY = 'dawnVillage.m2HubLayout.v3';
const HUB_MASTER_WIDTH = 1672;
const HUB_EDITOR_TARGETS = [
  ['squadTitle', 'Squad title'],
  ['resources', 'Day / Teamwork / Intel'],
  ['titleButton', 'Title button'],
  ['mentor', 'Jonin Mentor group'],
  ['mentorPortrait', 'Jonin portrait'],
  ['geninRow', 'All Genin cards'],
  ['geninName0', 'Genin 1 name'],
  ['geninName1', 'Genin 2 name'],
  ['geninName2', 'Genin 3 name'],
  ['affinity0', 'Genin 1 affinity'],
  ['affinity1', 'Genin 2 affinity'],
  ['affinity2', 'Genin 3 affinity'],
  ['commandTitle', 'Command Menu heading group'],
  ['commandKicker', 'Command · Dawn Village'],
  ['commandHeading', 'Command · Command Menu'],
  ['menu-training', 'Training menu group'],
  ['menu-training-label', 'Training label'],
  ['menu-training-sub', 'Training subtext'],
  ['menu-squad', 'Squad Records menu group'],
  ['menu-squad-label', 'Squad Records label'],
  ['menu-squad-sub', 'Squad Records subtext'],
  ['menu-missions', 'Mission Board menu group'],
  ['menu-missions-label', 'Mission Board label'],
  ['menu-missions-sub', 'Mission Board subtext'],
  ['menu-bingo', 'Bingo Book menu group'],
  ['menu-bingo-label', 'Bingo Book label'],
  ['menu-bingo-sub', 'Bingo Book subtext'],
  ['menu-relationships', 'Relationships menu group'],
  ['menu-relationships-label', 'Relationships label'],
  ['menu-relationships-sub', 'Relationships subtext'],
  ['menu-equipment', 'Equipment menu group'],
  ['menu-equipment-label', 'Equipment label'],
  ['menu-equipment-sub', 'Equipment subtext'],
  ['overviewTitle', 'Squad Overview title'],
  ['overviewStats', 'Squad Overview stats group'],
  ['overviewDayLabel', 'Overview · Day label'],
  ['overviewDayValue', 'Overview · Day number'],
  ['overviewTrainingLabel', 'Overview · Training Blocks label'],
  ['overviewTrainingValue', 'Overview · Training Blocks number'],
  ['overviewTeamworkLabel', 'Overview · Teamwork label'],
  ['overviewTeamworkValue', 'Overview · Teamwork number'],
  ['overviewFatigueLabel', 'Overview · Avg. Fatigue label'],
  ['overviewFatigueValue', 'Overview · Avg. Fatigue number'],
  ['overviewDiscoveriesLabel', 'Overview · Discoveries label'],
  ['overviewDiscoveriesValue', 'Overview · Discoveries number'],
  ['directiveCopy', 'Current Directive group'],
  ['directiveKicker', 'Directive · Current Directive'],
  ['directiveTitle', 'Directive · Main title'],
  ['directiveBody', 'Directive · Description'],
  ['planTraining', 'Plan Training button'],
  ['devCombat', 'DEV Combat Test button']
];

function makeDefaultHubLayout() {
  return {
    squadTitle: { x: -2.9760818778507065, y: -16.864463974487336, scale: 1 },
    resources: { x: 17.85649126710424, y: -5.952163755701413, scale: 1 },
    titleButton: { x: 33.7, y: -2, scale: 1.06 },
    mentor: { x: -40.67311899729299, y: 60.513664849631034, scale: 1.24 },
    mentorPortrait: { x: 0, y: -33, scale: 1.22 },
    geninRow: { x: 0, y: 0, scale: 1 },
    geninName0: { x: -69, y: -230, scale: 1 },
    geninName1: { x: -69, y: -230, scale: 1 },
    geninName2: { x: -69, y: -230, scale: 1 },
    affinity0: { x: 4, y: -200, scale: 1 },
    affinity1: { x: 4, y: -200, scale: 1 },
    affinity2: { x: 4, y: -200, scale: 1 },
    commandTitle: { x: 0, y: 0, scale: 1 },
    commandKicker: { x: 28, y: 1, scale: 1.12 },
    commandHeading: { x: 14, y: 3, scale: 1 },

    'menu-training': { x: 52, y: 0, scale: 1 },
    'menu-training-label': { x: 0, y: -2, scale: 1 },
    'menu-training-sub': { x: 6, y: 5, scale: 1.18 },

    'menu-squad': { x: 52, y: -1.9840545852338043, scale: 1 },
    'menu-squad-label': { x: 0, y: -2, scale: 1 },
    'menu-squad-sub': { x: 6, y: 5, scale: 1.18 },

    'menu-missions': { x: 52, y: -4, scale: 1 },
    'menu-missions-label': { x: 0, y: -3, scale: 1 },
    'menu-missions-sub': { x: 6, y: 4, scale: 1.18 },

    'menu-bingo': { x: 52, y: -5.952163755701413, scale: 1 },
    'menu-bingo-label': { x: 0, y: -2, scale: 1 },
    'menu-bingo-sub': { x: 6, y: 5, scale: 1.18 },

    'menu-relationships': { x: 52, y: -10, scale: 1 },
    'menu-relationships-label': { x: 0, y: -2, scale: 1 },
    'menu-relationships-sub': { x: 5, y: 4, scale: 1.18 },

    'menu-equipment': { x: 52, y: -14.9, scale: 1 },
    'menu-equipment-label': { x: 0, y: -2, scale: 1 },
    'menu-equipment-sub': { x: 7, y: 6, scale: 1.18 },

    overviewTitle: { x: 9.920272926169021, y: 12.896354804019728, scale: 1.16 },
    overviewStats: { x: -13.88838209663663, y: 12.896354804019728, scale: 1.08 },

    overviewDayLabel: { x: 0, y: -6, scale: 1.64 },
    overviewDayValue: { x: 0, y: 0, scale: 1 },

    overviewTrainingLabel: { x: -4, y: -6, scale: 1.64 },
    overviewTrainingValue: { x: 0, y: 0, scale: 1 },

    overviewTeamworkLabel: { x: -4, y: -6, scale: 1.64 },
    overviewTeamworkValue: { x: 0, y: 0, scale: 1 },

    overviewFatigueLabel: { x: -4, y: -6, scale: 1.64 },
    overviewFatigueValue: { x: 0, y: 0, scale: 1 },

    overviewDiscoveriesLabel: { x: -4, y: -6, scale: 1.64 },
    overviewDiscoveriesValue: { x: 0.9920272926169021, y: 0, scale: 1 },

    directiveCopy: { x: 0, y: 6, scale: 1 },
    directiveKicker: { x: 0, y: 0, scale: 1 },
    directiveTitle: { x: 0, y: 0, scale: 1 },
    directiveBody: { x: 31, y: 0, scale: 1.1 },

    planTraining: { x: 42.657173582526795, y: 7.936218340935217, scale: 1 },
    devCombat: { x: 0, y: 0, scale: 1 }
  };
}

function loadHubLayout() {
  const defaults = makeDefaultHubLayout();
  try {
    const stored = JSON.parse(localStorage.getItem(HUB_LAYOUT_STORAGE_KEY) || '{}');
    for (const key of Object.keys(defaults)) {
      const item = stored?.[key];
      if (!item) continue;
      defaults[key] = {
        x: Number.isFinite(Number(item.x)) ? Number(item.x) : 0,
        y: Number.isFinite(Number(item.y)) ? Number(item.y) : 0,
        scale: Number.isFinite(Number(item.scale)) ? Number(item.scale) : 1
      };
    }
  } catch {}
  return defaults;
}

function HubLayoutEditor({ layout, selected, onSelect, onChange, onSave, onReset, onExport, onClose, status }) {
  const current = layout[selected] || { x: 0, y: 0, scale: 1 };
  const patch = values => onChange(selected, values);

  return (
    <aside className="m2-layout-editor" onPointerDown={event => event.stopPropagation()}>
      <div className="m2-layout-editor-head">
        <div>
          <span>DEV TOOL</span>
          <strong>Hub Layout Editor</strong>
        </div>
        <button type="button" onClick={onClose}>Done</button>
      </div>

      <label className="m2-layout-editor-select">
        <span>Selected element</span>
        <select value={selected} onChange={event => onSelect(event.target.value)}>
          {HUB_EDITOR_TARGETS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>

      <p className="m2-layout-editor-help">
        Drag outlined elements. Arrow keys nudge 1px; Shift + Arrow nudges 10px. [ and ] resize.
      </p>

      <div className="m2-layout-editor-fields">
        <label>
          <span>X</span>
          <input
            type="number"
            step="1"
            value={Math.round(current.x * 10) / 10}
            onChange={event => patch({ x: Number(event.target.value) || 0 })}
          />
        </label>
        <label>
          <span>Y</span>
          <input
            type="number"
            step="1"
            value={Math.round(current.y * 10) / 10}
            onChange={event => patch({ y: Number(event.target.value) || 0 })}
          />
        </label>
        <label>
          <span>Scale</span>
          <input
            type="number"
            min=".5"
            max="2"
            step=".02"
            value={Math.round(current.scale * 100) / 100}
            onChange={event => patch({ scale: Math.max(.5, Math.min(2, Number(event.target.value) || 1)) })}
          />
        </label>
      </div>

      <div className="m2-layout-editor-actions">
        <button type="button" onClick={onSave}>Save Layout</button>
        <button type="button" onClick={onExport}>Export JSON</button>
        <button type="button" className="danger" onClick={onReset}>Reset</button>
      </div>
      {status && <div className="m2-layout-editor-status">{status}</div>}
    </aside>
  );
}


function makeZeroLayout(targets) {
  return Object.fromEntries(targets.map(([key]) => [key, { x: 0, y: 0, scale: 1 }]));
}

function loadVisualLayout(storageKey, defaults) {
  const layout = Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, { ...value }]));
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const key of Object.keys(layout)) {
      const item = stored?.[key];
      if (!item) continue;
      layout[key] = {
        x: Number.isFinite(Number(item.x)) ? Number(item.x) : layout[key].x,
        y: Number.isFinite(Number(item.y)) ? Number(item.y) : layout[key].y,
        scale: Number.isFinite(Number(item.scale)) ? Number(item.scale) : layout[key].scale
      };
    }
  } catch {}
  return layout;
}

function VisualLayoutEditor({ title, targets, layout, selected, onSelect, onChange, onSave, onReset, onExport, onClose, status }) {
  const current = layout[selected] || { x: 0, y: 0, scale: 1 };
  const patch = values => onChange(selected, values);

  return (
    <aside
      className="m2-layout-editor m2-visual-layout-editor"
      onPointerDown={event => event.stopPropagation()}
      onMouseDown={event => event.stopPropagation()}
    >
      <div className="m2-layout-editor-head">
        <div>
          <span>DEV TOOL</span>
          <strong>{title}</strong>
        </div>
        <button type="button" onClick={onClose}>Done</button>
      </div>

      <label className="m2-layout-editor-select">
        <span>Selected element</span>
        <select value={selected} onChange={event => onSelect(event.target.value)}>
          {targets.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>

      <p className="m2-layout-editor-help">
        Drag outlined elements. Arrow keys nudge 1px; Shift + Arrow nudges 10px. [ and ] resize.
      </p>

      <div className="m2-layout-editor-fields">
        <label>
          <span>X</span>
          <input type="number" step="1" value={Math.round(current.x * 10) / 10} onChange={event => patch({ x: Number(event.target.value) || 0 })} />
        </label>
        <label>
          <span>Y</span>
          <input type="number" step="1" value={Math.round(current.y * 10) / 10} onChange={event => patch({ y: Number(event.target.value) || 0 })} />
        </label>
        <label>
          <span>Scale</span>
          <input
            type="number"
            min=".5"
            max="2"
            step=".02"
            value={Math.round(current.scale * 100) / 100}
            onChange={event => patch({ scale: Math.max(.5, Math.min(2, Number(event.target.value) || 1)) })}
          />
        </label>
      </div>

      <div className="m2-layout-editor-actions">
        <button type="button" onClick={onSave}>Save Layout</button>
        <button type="button" onClick={onExport}>Export JSON</button>
        <button type="button" className="danger" onClick={onReset}>Reset</button>
      </div>
      {status && <div className="m2-layout-editor-status">{status}</div>}
    </aside>
  );
}

function useVisualLayoutEditor({ storageKey, targets, defaultLayout, initialSelected, masterWidth }) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const editableKeys = useMemo(() => new Set(targets.map(([key]) => key)), [targets]);
  const [layout, setLayout] = useState(() => loadVisualLayout(storageKey, defaultLayout));
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState(initialSelected || targets[0]?.[0]);
  const [status, setStatus] = useState('');
  const [stageScale, setStageScale] = useState(1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const updateScale = () => {
      const width = stage.offsetWidth || stage.getBoundingClientRect().width;
      setStageScale(masterWidth && width > 0 ? width / masterWidth : 1);
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [masterWidth]);

  const updateItem = (key, patch) => {
    setLayout(current => ({
      ...current,
      [key]: {
        ...(current[key] || { x: 0, y: 0, scale: 1 }),
        ...patch
      }
    }));
  };

  const nudgeSelected = (dx, dy) => {
    setLayout(current => {
      const item = current[selected] || { x: 0, y: 0, scale: 1 };
      return {
        ...current,
        [selected]: { ...item, x: item.x + dx, y: item.y + dy }
      };
    });
  };

  const resizeSelected = delta => {
    setLayout(current => {
      const item = current[selected] || { x: 0, y: 0, scale: 1 };
      return {
        ...current,
        [selected]: { ...item, scale: Math.max(.5, Math.min(2, item.scale + delta)) }
      };
    });
  };

  useEffect(() => {
    if (!editing) return undefined;
    const onKeyDown = event => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const step = event.shiftKey ? 10 : 1;
      if (event.key === 'ArrowLeft') { event.preventDefault(); nudgeSelected(-step, 0); }
      if (event.key === 'ArrowRight') { event.preventDefault(); nudgeSelected(step, 0); }
      if (event.key === 'ArrowUp') { event.preventDefault(); nudgeSelected(0, -step); }
      if (event.key === 'ArrowDown') { event.preventDefault(); nudgeSelected(0, step); }
      if (event.key === '[') { event.preventDefault(); resizeSelected(-.02); }
      if (event.key === ']') { event.preventDefault(); resizeSelected(.02); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing, selected]);

  const styleFor = key => {
    const item = layout[key] || { x: 0, y: 0, scale: 1 };
    return {
      translate: `${item.x * stageScale}px ${item.y * stageScale}px`,
      scale: item.scale
    };
  };

  const beginDrag = event => {
    if (!editing) return;
    let target = event.target.closest('[data-layout-key]');
    while (target && stageRef.current?.contains(target) && !editableKeys.has(target.dataset.layoutKey)) {
      target = target.parentElement?.closest('[data-layout-key]') || null;
    }
    if (!target || !stageRef.current?.contains(target)) return;
    event.preventDefault();
    event.stopPropagation();
    const key = target.dataset.layoutKey;
    setSelected(key);
    const item = layout[key] || { x: 0, y: 0, scale: 1 };
    dragRef.current = {
      pointerId: event.pointerId,
      key,
      startX: event.clientX,
      startY: event.clientY,
      layoutX: item.x,
      layoutY: item.y
    };
    stageRef.current.setPointerCapture?.(event.pointerId);
  };

  const moveDrag = event => {
    const drag = dragRef.current;
    if (!editing || !drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const scale = stageScale || 1;
    updateItem(drag.key, {
      x: drag.layoutX + (event.clientX - drag.startX) / scale,
      y: drag.layoutY + (event.clientY - drag.startY) / scale
    });
  };

  const endDrag = event => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    stageRef.current?.releasePointerCapture?.(event.pointerId);
    dragRef.current = null;
  };

  const blockClick = event => {
    if (!editing) return;
    if (event.target.closest('.m2-visual-layout-editor') || event.target.closest('.m2-visual-layout-toggle')) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(layout));
    setStatus('Saved locally.');
  };

  const reset = () => {
    const next = Object.fromEntries(Object.entries(defaultLayout).map(([key, value]) => [key, { ...value }]));
    setLayout(next);
    localStorage.removeItem(storageKey);
    setStatus('Reset to checked-in layout.');
  };

  const exportJson = async () => {
    const json = JSON.stringify(layout, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setStatus('Layout JSON copied to clipboard.');
    } catch {
      window.prompt('Copy layout JSON:', json);
      setStatus('Layout JSON ready to copy.');
    }
  };

  return {
    stageRef,
    layout,
    editing,
    setEditing,
    selected,
    setSelected,
    status,
    setStatus,
    updateItem,
    styleFor,
    beginDrag,
    moveDrag,
    endDrag,
    blockClick,
    save,
    reset,
    exportJson
  };
}

function getCardInsights(student) {
  const rows = getDiscoveryRows(student).slice(0, 3);
  return Array.from({ length: 3 }, (_, index) => rows[index] || null);
}

function AffinityBadge({ affinity, ...props }) {
  const known = affinity && affinity !== 'Untested';
  return (
    <span
      className={`m2-v2-affinity ${known ? 'known' : 'unknown'}`}
      aria-label={known ? `${affinity} affinity` : 'Affinity untested'}
      {...props}
    >
      {known ? affinity.slice(0, 1).toUpperCase() : '?'}
    </span>
  );
}

export function HomeHub({ run, onTraining, onSquad, onBattlePreview, onTitle, onNavigate = {} }) {
  const discoveries = countDiscoveries(run);
  const fatigue = averageFatigue(run);
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [stageScale, setStageScale] = useState(1);
  const [layout, setLayout] = useState(loadHubLayout);
  const [layoutEditing, setLayoutEditing] = useState(false);
  const [selectedLayoutKey, setSelectedLayoutKey] = useState('squadTitle');
  const [editorStatus, setEditorStatus] = useState('');

  const currentDirective = run.trainingBlock > 0
    ? {
        kicker: 'Current Directive',
        title: 'Review the Evidence',
        body: 'Your first training observations are on record. Keep testing assumptions before field deployment.'
      }
    : {
        kicker: 'Current Directive',
        title: 'Assess Your New Squad',
        body: 'Plan the first five-day training block and begin turning Academy impressions into evidence.'
      };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const updateScale = () => {
      const width = stage.getBoundingClientRect().width;
      setStageScale(width > 0 ? width / HUB_MASTER_WIDTH : 1);
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const updateLayoutItem = (key, patch) => {
    setLayout(current => ({
      ...current,
      [key]: {
        ...(current[key] || { x: 0, y: 0, scale: 1 }),
        ...patch
      }
    }));
  };

  const layoutStyle = key => {
    const item = layout[key] || { x: 0, y: 0, scale: 1 };
    return {
      translate: `${item.x * stageScale}px ${item.y * stageScale}px`,
      scale: item.scale
    };
  };

  useEffect(() => {
    if (!layoutEditing) return undefined;
    const onKeyDown = event => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const step = event.shiftKey ? 10 : 1;
      if (event.key === 'ArrowLeft') { event.preventDefault(); updateLayoutItem(selectedLayoutKey, { x: (layout[selectedLayoutKey]?.x || 0) - step }); }
      if (event.key === 'ArrowRight') { event.preventDefault(); updateLayoutItem(selectedLayoutKey, { x: (layout[selectedLayoutKey]?.x || 0) + step }); }
      if (event.key === 'ArrowUp') { event.preventDefault(); updateLayoutItem(selectedLayoutKey, { y: (layout[selectedLayoutKey]?.y || 0) - step }); }
      if (event.key === 'ArrowDown') { event.preventDefault(); updateLayoutItem(selectedLayoutKey, { y: (layout[selectedLayoutKey]?.y || 0) + step }); }
      if (event.key === '[') {
        event.preventDefault();
        updateLayoutItem(selectedLayoutKey, { scale: Math.max(.5, (layout[selectedLayoutKey]?.scale || 1) - .02) });
      }
      if (event.key === ']') {
        event.preventDefault();
        updateLayoutItem(selectedLayoutKey, { scale: Math.min(2, (layout[selectedLayoutKey]?.scale || 1) + .02) });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [layoutEditing, selectedLayoutKey, layout]);

  const beginLayoutDrag = event => {
    if (!layoutEditing) return;
    const target = event.target.closest('[data-layout-key]');
    if (!target || !stageRef.current?.contains(target)) return;
    event.preventDefault();
    event.stopPropagation();
    const key = target.dataset.layoutKey;
    setSelectedLayoutKey(key);
    const item = layout[key] || { x: 0, y: 0, scale: 1 };
    dragRef.current = {
      pointerId: event.pointerId,
      key,
      startX: event.clientX,
      startY: event.clientY,
      layoutX: item.x,
      layoutY: item.y
    };
    stageRef.current.setPointerCapture?.(event.pointerId);
  };

  const moveLayoutDrag = event => {
    const drag = dragRef.current;
    if (!layoutEditing || !drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const scale = stageScale || 1;
    updateLayoutItem(drag.key, {
      x: drag.layoutX + (event.clientX - drag.startX) / scale,
      y: drag.layoutY + (event.clientY - drag.startY) / scale
    });
  };

  const endLayoutDrag = event => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    stageRef.current?.releasePointerCapture?.(event.pointerId);
    dragRef.current = null;
  };

  const saveLayout = () => {
    localStorage.setItem(HUB_LAYOUT_STORAGE_KEY, JSON.stringify(layout));
    setEditorStatus('Saved locally.');
  };

  const resetLayout = () => {
    const defaults = makeDefaultHubLayout();
    setLayout(defaults);
    localStorage.removeItem(HUB_LAYOUT_STORAGE_KEY);
    setEditorStatus('Reset to checked-in layout.');
  };

  const exportLayout = async () => {
    const json = JSON.stringify(layout, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setEditorStatus('Layout JSON copied to clipboard.');
    } catch {
      window.prompt('Copy Hub layout JSON:', json);
      setEditorStatus('Layout JSON ready to copy.');
    }
  };

  const handleMenu = id => {
    if (layoutEditing) return;
    if (id === 'training') onTraining();
    if (id === 'squad') onSquad();
    onNavigate[id]?.();
  };

  const blockClickWhileEditing = event => {
    if (!layoutEditing) return;
    if (event.target.closest('.m2-layout-editor') || event.target.closest('.m2-layout-edit-toggle')) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <main className="m2-home-v2">
      <section
        ref={stageRef}
        className={`m2-v2-stage ${layoutEditing ? 'm2-layout-editing' : ''}`}
        style={{ '--m2-hub-bg': `url("${hubBackgroundV2}")` }}
        onPointerDown={beginLayoutDrag}
        onPointerMove={moveLayoutDrag}
        onPointerUp={endLayoutDrag}
        onPointerCancel={endLayoutDrag}
        onClickCapture={blockClickWhileEditing}
      >
        <header
          className="m2-v2-title"
          data-layout-key="squadTitle"
          data-layout-label="Squad title"
          style={layoutStyle('squadTitle')}
        >
          <span>VILLAGE HIDDEN IN THE DAWN</span>
          <strong>Squad {run.squadNumber}</strong>
        </header>

        <section
          className="m2-v2-resources"
          aria-label="Squad resources"
          data-layout-key="resources"
          data-layout-label="Resource HUD"
          style={layoutStyle('resources')}
        >
          <div><span>DAY</span><b>{run.day}</b></div>
          <div><span>TEAMWORK</span><b>{run.teamwork}</b></div>
          <div><span>INTEL</span><b>{discoveries}</b></div>
        </section>

        <button
          type="button"
          className="m2-v2-title-button"
          onClick={onTitle}
          data-layout-key="titleButton"
          data-layout-label="Title button"
          style={layoutStyle('titleButton')}
        >
          Title
        </button>

        <aside
          className="m2-v2-mentor"
          data-layout-key="mentor"
          data-layout-label="Jonin Mentor"
          style={layoutStyle('mentor')}
        >
          <JoninPortrait
            data-layout-key="mentorPortrait"
            data-layout-label="Jonin portrait"
            style={layoutStyle('mentorPortrait')}
          />
          <span className="m2-kicker">JONIN MENTOR</span>
          <h2>{run.jonin.name?.trim() || 'Unnamed Jonin'}</h2>
          <p>{run.jonin.primary} · {run.jonin.specialty}</p>
          <p>{run.jonin.affinity} affinity{run.jonin.mentorStyle ? ` · ${run.jonin.mentorStyle} mentor` : ''}</p>
        </aside>

        <section
          className="m2-v2-genin-row"
          data-layout-key="geninRow"
          data-layout-label="All Genin cards"
          style={layoutStyle('geninRow')}
        >
          {run.squad.map((student, index) => {
            const insights = getCardInsights(student);
            return (
              <button
                key={student.id}
                className="m2-v2-genin-card m2-art-panel"
                style={{ '--panel-art': `url("${geninCardShell}")` }}
                onClick={onSquad}
                type="button"
                title={`${student.name} · ${student.visible.affinity} affinity · ${student.background} · Fatigue ${Math.round(student.development?.fatigue ?? 0)} · ${getDiscoveryRows(student).length} insights`}
                aria-label={`Open ${student.name}'s Genin record`}
              >
                <StudentPortrait student={student} expression="focused" />
                <AffinityBadge
                  affinity={student.visible.affinity}
                  data-layout-key={`affinity${index}`}
                  data-layout-label={`Genin ${index + 1} affinity`}
                  style={layoutStyle(`affinity${index}`)}
                />
                <div
                  className="m2-v2-genin-copy"
                  data-layout-key={`geninName${index}`}
                  data-layout-label={`Genin ${index + 1} name`}
                  style={layoutStyle(`geninName${index}`)}
                >
                  <h3>{student.name}</h3>
                </div>
                <div className="m2-v2-insight-list" aria-label="Key insights">
                  {insights.map((insight, insightIndex) => (
                    <div
                      key={insightIndex}
                      className={insight ? `filled ${insight.status.toLowerCase()}` : 'empty'}
                      aria-label={insight ? `${insight.status}: ${insight.label}, ${insight.read}` : 'Empty insight slot'}
                    >
                      <i aria-hidden="true">{insight ? (insight.status === 'Confirmed' ? '◆' : '◇') : ''}</i>
                      <span>{insight ? `${insight.label} · ${insight.read}` : ''}</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </section>

        <aside className="m2-v2-command">
          <div
            className="m2-v2-command-title"
            data-layout-key="commandTitle"
            data-layout-label="Command Menu heading"
            style={layoutStyle('commandTitle')}
          >
            <span
              data-layout-key="commandKicker"
              data-layout-label="Command · Dawn Village"
              style={layoutStyle('commandKicker')}
            >
              DAWN VILLAGE
            </span>
            <strong
              data-layout-key="commandHeading"
              data-layout-label="Command · Command Menu"
              style={layoutStyle('commandHeading')}
            >
              COMMAND MENU
            </strong>
          </div>
          <div className="m2-v2-menu-list">
            {HUB_MENU.map(item => (
              <button
                type="button"
                key={item.id}
                className={item.active || onNavigate[item.id] ? '' : 'locked'}
                disabled={!item.active && !onNavigate[item.id] && !layoutEditing}
                onClick={() => handleMenu(item.id)}
                data-layout-key={`menu-${item.id}`}
                data-layout-label={item.label}
                style={item.id === 'travel' ? {...layoutStyle('menu-equipment'), backgroundImage: `url(${hubBackgroundV2})`} : layoutStyle(`menu-${item.id}`)}
              >
                <strong
                  data-layout-key={`menu-${item.id}-label`}
                  data-layout-label={`${item.label} label`}
                  style={layoutStyle(`menu-${item.id}-label`)}
                >
                  {item.label}
                </strong>
                <span
                  data-layout-key={`menu-${item.id}-sub`}
                  data-layout-label={`${item.label} subtext`}
                  style={layoutStyle(`menu-${item.id}-sub`)}
                >
                  {item.sub}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section className="m2-v2-overview">
          <h2
            data-layout-key="overviewTitle"
            data-layout-label="Squad Overview title"
            style={layoutStyle('overviewTitle')}
          >
            Squad Overview
          </h2>
          <div
            data-layout-key="overviewStats"
            data-layout-label="Squad Overview stats"
            style={layoutStyle('overviewStats')}
          >
            <div className="m2-v2-overview-stat">
              <span data-layout-key="overviewDayLabel" data-layout-label="Overview · Day label" style={layoutStyle('overviewDayLabel')}>Day</span>
              <b data-layout-key="overviewDayValue" data-layout-label="Overview · Day number" style={layoutStyle('overviewDayValue')}>{run.day}</b>
            </div>
            <div className="m2-v2-overview-stat">
              <span data-layout-key="overviewTrainingLabel" data-layout-label="Overview · Training Blocks label" style={layoutStyle('overviewTrainingLabel')}>Training Blocks</span>
              <b data-layout-key="overviewTrainingValue" data-layout-label="Overview · Training Blocks number" style={layoutStyle('overviewTrainingValue')}>{run.trainingBlock}</b>
            </div>
            <div className="m2-v2-overview-stat">
              <span data-layout-key="overviewTeamworkLabel" data-layout-label="Overview · Teamwork label" style={layoutStyle('overviewTeamworkLabel')}>Teamwork</span>
              <b data-layout-key="overviewTeamworkValue" data-layout-label="Overview · Teamwork number" style={layoutStyle('overviewTeamworkValue')}>{run.teamwork}</b>
            </div>
            <div className="m2-v2-overview-stat">
              <span data-layout-key="overviewFatigueLabel" data-layout-label="Overview · Avg. Fatigue label" style={layoutStyle('overviewFatigueLabel')}>Avg. Fatigue</span>
              <b data-layout-key="overviewFatigueValue" data-layout-label="Overview · Avg. Fatigue number" style={layoutStyle('overviewFatigueValue')}>{fatigue}</b>
            </div>
            <div className="m2-v2-overview-stat">
              <span data-layout-key="overviewDiscoveriesLabel" data-layout-label="Overview · Discoveries label" style={layoutStyle('overviewDiscoveriesLabel')}>Discoveries</span>
              <b data-layout-key="overviewDiscoveriesValue" data-layout-label="Overview · Discoveries number" style={layoutStyle('overviewDiscoveriesValue')}>{discoveries}</b>
            </div>
          </div>
        </section>

        <section className="m2-v2-directive">
          <div
            data-layout-key="directiveCopy"
            data-layout-label="Current Directive copy"
            style={layoutStyle('directiveCopy')}
          >
            <span
              className="m2-kicker"
              data-layout-key="directiveKicker"
              data-layout-label="Directive · Current Directive"
              style={layoutStyle('directiveKicker')}
            >
              {currentDirective.kicker}
            </span>
            <h2
              data-layout-key="directiveTitle"
              data-layout-label="Directive · Main title"
              style={layoutStyle('directiveTitle')}
            >
              {currentDirective.title}
            </h2>
            <p
              data-layout-key="directiveBody"
              data-layout-label="Directive · Description"
              style={layoutStyle('directiveBody')}
            >
              {currentDirective.body}
            </p>
          </div>
          <button
            type="button"
            onClick={onTraining}
            data-layout-key="planTraining"
            data-layout-label="Plan Training button"
            style={layoutStyle('planTraining')}
          >
            Plan Training
          </button>
        </section>

        <button
          type="button"
          className="m2-v2-dev"
          onClick={onBattlePreview}
          data-layout-key="devCombat"
          data-layout-label="DEV Combat Test"
          style={layoutStyle('devCombat')}
        >
          DEV · Combat Test
        </button>

        <button
          type="button"
          className={`m2-layout-edit-toggle ${layoutEditing ? 'active' : ''}`}
          onClick={() => {
            setLayoutEditing(value => !value);
            setEditorStatus('');
          }}
        >
          {layoutEditing ? 'Editing Layout' : 'DEV · Edit Layout'}
        </button>
      </section>

      {layoutEditing && (
        <HubLayoutEditor
          layout={layout}
          selected={selectedLayoutKey}
          onSelect={setSelectedLayoutKey}
          onChange={updateLayoutItem}
          onSave={saveLayout}
          onReset={resetLayout}
          onExport={exportLayout}
          onClose={() => setLayoutEditing(false)}
          status={editorStatus}
        />
      )}
    </main>
  );
}

export { TrainingPlanScreen, TrainingResultsScreen } from './TrainingScreens.jsx';
