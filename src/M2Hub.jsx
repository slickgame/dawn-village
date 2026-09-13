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
  { id: 'equipment', label: 'Equipment', sub: 'Loadouts & tools', active: false }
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
          <p>{run.jonin.affinity} affinity · {run.jonin.mentorStyle} mentor</p>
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
                style={layoutStyle(`menu-${item.id}`)}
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

function defaultAssignmentFor(student, dayIndex) {
  const needsAffinity = student.visible.affinity === 'Untested' && dayIndex === 0;
  return {
    activityId: needsAffinity ? 'affinity' : 'control',
    method: 'solo',
    intensity: 'standard',
    target: student.visible?.techniques?.[0] || null
  };
}

function makeDefaultTrainingSchedule(run) {
  return Array.from({ length: 5 }, (_, dayIndex) => ({
    squadActivityId: dayIndex === 4 ? 'formation' : 'none',
    assignments: Object.fromEntries(run.squad.map(student => [student.id, defaultAssignmentFor(student, dayIndex)]))
  }));
}

const TRAINING_LAYOUT_STORAGE_KEY = 'dawnVillage.trainingPlannerLayout.v3';
const TRAINING_ASSIGNMENT_LAYOUT_STORAGE_KEY = 'dawnVillage.trainingAssignmentLayout.v3';

const TRAINING_LAYOUT_TARGETS = [
  ['trainingHeader', 'Header group'],
  ['trainingBack', 'Header · Hub button'],
  ['trainingHeaderCopy', 'Header · Dawn Village / Training Plan'],
  ['trainingBlockLabel', 'Header · Block number'],
  ['trainingShell', 'Training shell'],
  ['trainingShellFrame', 'Training shell · decorative frame'],
  ['trainingTitleGroup', 'Intro group'],
  ['trainingKicker', 'Intro · Five-day label'],
  ['trainingTitle', 'Intro · Main heading'],
  ['trainingSubtitle', 'Intro · Description'],
  ['daySelector', 'Five-day selector'],
  ['daySelectorFrame', 'Five-day selector · decorative frame'],
  ...Array.from({ length: 5 }, (_, index) => [`dayTab${index}`, `Day ${index + 1} tab`]),
  ['dayHeading', 'Selected day heading group'],
  ['dayHeadingKicker', 'Selected day · Label'],
  ['dayHeadingTitle', 'Selected day · Title'],
  ['validationBadge', 'Plan validity badge'],
  ['trainingGrid', 'Training content grid'],
  ['trainingStudents', 'All Genin training cards'],
  ...Array.from({ length: 3 }, (_, index) => [`studentCard${index}`, `Genin ${index + 1} card`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentFrame${index}`, `Genin ${index + 1} decorative frame`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentPortrait${index}`, `Genin ${index + 1} portrait`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentIdentity${index}`, `Genin ${index + 1} identity`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentFocus${index}`, `Genin ${index + 1} focus`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentFocusIcon${index}`, `Genin ${index + 1} focus icon`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentFocusText${index}`, `Genin ${index + 1} focus text`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentMethod${index}`, `Genin ${index + 1} method`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentMethodIcon${index}`, `Genin ${index + 1} method icon`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentMethodText${index}`, `Genin ${index + 1} method text`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentIntensity${index}`, `Genin ${index + 1} intensity`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentFatigue${index}`, `Genin ${index + 1} fatigue`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentFatigueIcon${index}`, `Genin ${index + 1} fatigue icon`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentFatigueText${index}`, `Genin ${index + 1} fatigue text`]),
  ...Array.from({ length: 3 }, (_, index) => [`studentEdit${index}`, `Genin ${index + 1} Edit button`]),
  ['trainingSide', 'Right-side column'],
  ['joninPanel', 'Jonin Assignment panel'],
  ['joninFrame', 'Jonin Assignment · decorative frame'],
  ['joninKicker', 'Jonin panel · Label'],
  ['joninTitle', 'Jonin panel · Status'],
  ['joninBody', 'Jonin panel · Description'],
  ['joninMeta', 'Jonin panel · Details'],
  ['squadPanel', 'Squad Drill panel'],
  ['squadFrame', 'Squad Drill · decorative frame'],
  ['squadKicker', 'Squad Drill · Label'],
  ['squadSelectedTitle', 'Squad Drill · selected drill title'],
  ['squadSelectedBody', 'Squad Drill · selected drill description'],
  ['squadChooseButton', 'Squad Drill · Choose Drill button'],
  ['squadModalTitle', 'Squad Drill popup · title'],
  ['squadModalBody', 'Squad Drill popup · description'],
  ['squadModalPrev', 'Squad Drill popup · previous page'],
  ['squadModalPage', 'Squad Drill popup · page label'],
  ['squadModalNext', 'Squad Drill popup · next page'],
  ['squadModalDone', 'Squad Drill popup · Done button'],
  ...Array.from({ length: SQUAD_ACTIVITIES.length }, (_, index) => [`squadOptionTitle${index}`, `Squad drill option ${index + 1} title`]),
  ...Array.from({ length: SQUAD_ACTIVITIES.length }, (_, index) => [`squadOptionBody${index}`, `Squad drill option ${index + 1} description`]),
  ['projectionPanel', 'Five-day projection panel'],
  ['projectionFrame', 'Five-day projection · decorative frame'],
  ['projectionHeader', 'Projection · Header'],
  ['projectionTimeIcon', 'Projection · Time icon'],
  ['projectionTeamworkIcon', 'Projection · Teamwork icon'],
  ['projectionStudents', 'Projection · All Genin'],
  ...Array.from({ length: 3 }, (_, index) => [`projectionStudent${index}`, `Projection · Genin ${index + 1}`]),
  ['trainingActions', 'Bottom action bar'],
  ['trainingCancel', 'Cancel button'],
  ['trainingConfirm', 'Confirm Training button'],
  ['trainingConfirmFrame', 'Confirm Training · decorative frame']
];

const TRAINING_ASSIGNMENT_LAYOUT_TARGETS = [
  ['assignmentModal', 'Assignment popup'],
  ['assignmentModalFrame', 'Assignment popup · decorative frame'],
  ['assignmentHeader', 'Popup header group'],
  ['assignmentStudentGroup', 'Popup · Genin header group'],
  ['assignmentPortrait', 'Popup · Genin portrait'],
  ['assignmentHeaderCopy', 'Popup · Genin information'],
  ['assignmentKicker', 'Popup · Individual Training label'],
  ['assignmentName', 'Popup · Genin name'],
  ['assignmentMeta', 'Popup · Genin fatigue / affinity'],
  ['assignmentDone', 'Popup · Done button'],
  ['focusPanel', 'Primary Focus panel'],
  ['focusFrame', 'Primary Focus · decorative frame'],
  ['focusKicker', 'Primary Focus label'],
  ['focusSubtitle', 'Primary Focus description'],
  ['activityPageControls', 'Training focus page controls'],
  ['activityPagePrev', 'Training focus · previous page'],
  ['activityPageLabel', 'Training focus · page label'],
  ['activityPageNext', 'Training focus · next page'],
  ['activityGrid', 'Primary Focus activity grid'],
  ...Array.from({ length: TRAINING_ACTIVITIES.length }, (_, index) => [`activityTile${index}`, `Training activity ${index + 1}`]),
  ...Array.from({ length: TRAINING_ACTIVITIES.length }, (_, index) => [`activityIcon${index}`, `Training activity ${index + 1} icon`]),
  ...Array.from({ length: TRAINING_ACTIVITIES.length }, (_, index) => [`activityCopy${index}`, `Training activity ${index + 1} text`]),
  ['techniquePanel', 'Technique Mastery target'],
  ['techniqueFrame', 'Technique Mastery · decorative frame'],
  ['techniqueKicker', 'Technique Mastery · label'],
  ['techniqueSelect', 'Technique Mastery · technique selector'],
  ['methodIntensityRow', 'Method + Intensity row'],
  ['methodPanel', 'Training Method panel'],
  ['methodFrame', 'Training Method · decorative frame'],
  ['methodKicker', 'Training Method label'],
  ['methodList', 'Training Method options'],
  ...Array.from({ length: TRAINING_METHODS.length }, (_, index) => [`methodTile${index}`, `Training method ${index + 1}`]),
  ...Array.from({ length: TRAINING_METHODS.length }, (_, index) => [`methodIcon${index}`, `Training method ${index + 1} icon`]),
  ...Array.from({ length: TRAINING_METHODS.length }, (_, index) => [`methodCopy${index}`, `Training method ${index + 1} text`]),
  ['intensityPanel', 'Intensity panel'],
  ['intensityFrame', 'Intensity · decorative frame'],
  ['intensityKicker', 'Intensity label'],
  ['intensityList', 'Intensity options'],
  ...Array.from({ length: TRAINING_INTENSITIES.length }, (_, index) => [`intensityTile${index}`, `Intensity ${index + 1}`]),
  ...Array.from({ length: TRAINING_INTENSITIES.length }, (_, index) => [`intensityCopy${index}`, `Intensity ${index + 1} text`]),
  ['assignmentProjection', 'Session summary'],
  ['projectionFocus', 'Session summary · Focus'],
  ['projectionFocusIcon', 'Session summary · Focus icon'],
  ['projectionFocusText', 'Session summary · Focus text'],
  ['projectionFatigue', 'Session summary · Fatigue'],
  ['projectionFatigueIcon', 'Session summary · Fatigue icon'],
  ['projectionFatigueText', 'Session summary · Fatigue text'],
  ['projectionCondition', 'Session summary · Condition'],
  ['projectionConditionIcon', 'Session summary · Condition icon'],
  ['projectionConditionText', 'Session summary · Condition text'],
  ['projectionWarning', 'Session summary · Warning'],
  ['projectionWarningIcon', 'Session summary · Warning icon'],
  ['projectionWarningText', 'Session summary · Warning text']
];

const TRAINING_LAYOUT_GROUP_KEYS = new Set([
  'trainingHeader', 'trainingShell', 'trainingShellFrame', 'trainingTitleGroup',
  'daySelector', 'daySelectorFrame', 'dayHeading', 'trainingGrid', 'trainingStudents',
  'studentCard0', 'studentCard1', 'studentCard2',
  'studentFocus0', 'studentFocus1', 'studentFocus2',
  'studentMethod0', 'studentMethod1', 'studentMethod2',
  'studentFatigue0', 'studentFatigue1', 'studentFatigue2',
  'trainingSide', 'joninPanel', 'joninFrame', 'squadPanel', 'squadFrame',
  'projectionPanel', 'projectionFrame', 'projectionHeader', 'projectionStudents',
  'trainingActions', 'trainingConfirmFrame'
]);
const TRAINING_EDITOR_TARGETS = TRAINING_LAYOUT_TARGETS.filter(([key]) => !TRAINING_LAYOUT_GROUP_KEYS.has(key));

const TRAINING_ASSIGNMENT_GROUP_KEYS = new Set([
  'assignmentModal', 'assignmentModalFrame', 'assignmentHeader', 'assignmentStudentGroup', 'assignmentHeaderCopy',
  'focusPanel', 'focusFrame', 'activityPageControls', 'activityGrid',
  ...Array.from({ length: TRAINING_ACTIVITIES.length }, (_, index) => `activityTile${index}`),
  'techniquePanel', 'techniqueFrame', 'methodIntensityRow', 'methodPanel', 'methodFrame', 'methodList',
  ...Array.from({ length: TRAINING_METHODS.length }, (_, index) => `methodTile${index}`),
  'intensityPanel', 'intensityFrame', 'intensityList',
  ...Array.from({ length: TRAINING_INTENSITIES.length }, (_, index) => `intensityTile${index}`),
  'assignmentProjection', 'projectionFocus', 'projectionFatigue', 'projectionCondition', 'projectionWarning'
]);
const TRAINING_ASSIGNMENT_EDITOR_TARGETS = TRAINING_ASSIGNMENT_LAYOUT_TARGETS.filter(([key]) => !TRAINING_ASSIGNMENT_GROUP_KEYS.has(key));

function makeDefaultTrainingVisualLayout() {
  return makeZeroLayout(TRAINING_LAYOUT_TARGETS);
}

function makeDefaultTrainingAssignmentVisualLayout() {
  return makeZeroLayout(TRAINING_ASSIGNMENT_LAYOUT_TARGETS);
}

function TrainingAssignmentModal({ run, student, assignment, onChange, onClose }) {
  const activity = TRAINING_ACTIVITIES.find(entry => entry.id === assignment.activityId) || TRAINING_ACTIVITIES[0];
  const projection = getTrainingProjection(run, student.id, assignment);
  const knownTechniques = student.visible?.techniques || [];
  const [activityPage, setActivityPage] = useState(() => trainingActivityPageIndex(assignment.activityId));
  const pageDefinition = TRAINING_ACTIVITY_PAGES[activityPage] || TRAINING_ACTIVITY_PAGES[0];
  const pageActivities = pageDefinition.activityIds
    .map(id => TRAINING_ACTIVITIES.find(entry => entry.id === id))
    .filter(Boolean);
  const visual = useVisualLayoutEditor({
    storageKey: TRAINING_ASSIGNMENT_LAYOUT_STORAGE_KEY,
    targets: TRAINING_ASSIGNMENT_EDITOR_TARGETS,
    defaultLayout: makeDefaultTrainingAssignmentVisualLayout(),
    initialSelected: 'assignmentPortrait',
    masterWidth: 1180
  });

  useEffect(() => {
    setActivityPage(trainingActivityPageIndex(assignment.activityId));
  }, [student.id]);

  const patch = values => onChange({ ...assignment, ...values });

  return (
    <div
      className="m2-training-modal-backdrop"
      onMouseDown={() => {
        if (!visual.editing) onClose();
      }}
    >
      <section
        ref={visual.stageRef}
        className={`m2-training-modal ${visual.editing ? 'm2-visual-layout-editing' : ''}`}
        data-layout-key="assignmentModal"
        data-layout-label="Assignment popup"
        style={visual.styleFor('assignmentModal')}
        onMouseDown={event => event.stopPropagation()}
        onPointerDown={visual.beginDrag}
        onPointerMove={visual.moveDrag}
        onPointerUp={visual.endDrag}
        onPointerCancel={visual.endDrag}
        onClickCapture={visual.blockClick}
      >
        <TrainingFrameAsset
          src={trainingMainShell}
          className="m2-training-frame-modal"
          data-layout-key="assignmentModalFrame"
          data-layout-label="Assignment popup decorative frame"
          style={visual.styleFor('assignmentModalFrame')}
        />
        <header
          data-layout-key="assignmentHeader"
          data-layout-label="Assignment popup header"
          style={visual.styleFor('assignmentHeader')}
        >
          <div
            className="m2-training-modal-student"
            data-layout-key="assignmentStudentGroup"
            data-layout-label="Genin header group"
            style={visual.styleFor('assignmentStudentGroup')}
          >
            <div
              data-layout-key="assignmentPortrait"
              data-layout-label="Genin portrait"
              style={visual.styleFor('assignmentPortrait')}
            >
              <StudentPortrait student={student} expression="focused" />
            </div>
            <div
              data-layout-key="assignmentHeaderCopy"
              data-layout-label="Genin information"
              style={visual.styleFor('assignmentHeaderCopy')}
            >
              <span
                className="m2-kicker"
                data-layout-key="assignmentKicker"
                data-layout-label="Individual Training label"
                style={visual.styleFor('assignmentKicker')}
              >
                INDIVIDUAL TRAINING
              </span>
              <h2
                data-layout-key="assignmentName"
                data-layout-label="Genin name"
                style={visual.styleFor('assignmentName')}
              >
                {student.name}
              </h2>
              <p
                data-layout-key="assignmentMeta"
                data-layout-label="Genin fatigue and affinity"
                style={visual.styleFor('assignmentMeta')}
              >
                Fatigue {Math.round(student.development?.fatigue ?? 0)}/100 · {student.visible.affinity} affinity
              </p>
            </div>
          </div>
          <button
            type="button"
            className="ghost"
            onClick={onClose}
            data-layout-key="assignmentDone"
            data-layout-label="Done button"
            style={visual.styleFor('assignmentDone')}
          >
            Done
          </button>
        </header>

        <section
          className="m2-training-modal-section"
          data-layout-key="focusPanel"
          data-layout-label="Primary Focus panel"
          style={visual.styleFor('focusPanel')}
        >
          <TrainingFrameAsset
            src={trainingFocusCard}
            className="m2-training-frame-section m2-training-frame-focus"
            data-layout-key="focusFrame"
            data-layout-label="Primary Focus decorative frame"
            style={visual.styleFor('focusFrame')}
          />
          <div className="m2-training-focus-heading">
            <span
              className="m2-kicker"
              data-layout-key="focusKicker"
              data-layout-label="Primary Focus label"
              style={visual.styleFor('focusKicker')}
            >
              SELECT TRAINING FOCUS
            </span>
            <span
              className="m2-training-focus-subtitle"
              data-layout-key="focusSubtitle"
              data-layout-label="Primary Focus description"
              style={visual.styleFor('focusSubtitle')}
            >
              Choose a training area to focus on this session.
            </span>
          </div>
          <div
            className="m2-training-page-controls"
            data-layout-key="activityPageControls"
            data-layout-label="Training focus page controls"
            style={visual.styleFor('activityPageControls')}
          >
            <button
              type="button"
              className="m2-training-page-arrow"
              disabled={activityPage === 0}
              onClick={() => setActivityPage(page => Math.max(0, page - 1))}
              data-layout-key="activityPagePrev"
              data-layout-label="Previous training focus page"
              style={visual.styleFor('activityPagePrev')}
              aria-label="Previous training focus page"
            >
              ‹
            </button>
            <div
              data-layout-key="activityPageLabel"
              data-layout-label="Training focus page label"
              style={visual.styleFor('activityPageLabel')}
            >
              <b>Page {activityPage + 1} of {TRAINING_ACTIVITY_PAGES.length}</b>
              <span>{pageDefinition.label}</span>
            </div>
            <button
              type="button"
              className="m2-training-page-arrow"
              disabled={activityPage === TRAINING_ACTIVITY_PAGES.length - 1}
              onClick={() => setActivityPage(page => Math.min(TRAINING_ACTIVITY_PAGES.length - 1, page + 1))}
              data-layout-key="activityPageNext"
              data-layout-label="Next training focus page"
              style={visual.styleFor('activityPageNext')}
              aria-label="Next training focus page"
            >
              ›
            </button>
          </div>
          <div
            className="m2-training-activity-grid"
            data-layout-key="activityGrid"
            data-layout-label="Primary Focus activity grid"
            style={visual.styleFor('activityGrid')}
          >
            {pageActivities.map(option => {
              const index = TRAINING_ACTIVITIES.findIndex(entry => entry.id === option.id);
              return (
              <button
                type="button"
                key={option.id}
                className={assignment.activityId === option.id ? 'selected' : ''}
                onClick={() => patch({
                  activityId: option.id,
                  target: option.requiresTarget ? (assignment.target || knownTechniques[0] || null) : assignment.target
                })}
                data-layout-key={`activityTile${index}`}
                data-layout-label={option.label}
                style={visual.styleFor(`activityTile${index}`)}
              >
                <TrainingIcon
                  src={getTrainingActivityIcon(option.id)}
                  className="m2-training-option-icon"
                  data-layout-key={`activityIcon${index}`}
                  data-layout-label={`${option.label} icon`}
                  style={visual.styleFor(`activityIcon${index}`)}
                />
                <span
                  className="m2-training-option-copy"
                  data-layout-key={`activityCopy${index}`}
                  data-layout-label={`${option.label} text`}
                  style={visual.styleFor(`activityCopy${index}`)}
                >
                  <strong>{option.label}</strong>
                </span>
                <TrainingHoverTooltip
                  icon={getTrainingActivityIcon(option.id)}
                  title={option.label}
                  description={option.description}
                />
              </button>
              );
            })}
          </div>
        </section>

        {activity.requiresTarget && (
          <section
            className="m2-training-technique"
            data-layout-key="techniquePanel"
            data-layout-label="Technique Mastery target"
            style={visual.styleFor('techniquePanel')}
          >
            <TrainingFrameAsset
              src={trainingTechniquePanel}
              className="m2-training-frame-section m2-training-frame-technique"
              data-layout-key="techniqueFrame"
              data-layout-label="Technique Mastery decorative frame"
              style={visual.styleFor('techniqueFrame')}
            />
            <span
              className="m2-kicker"
              data-layout-key="techniqueKicker"
              data-layout-label="Technique Mastery label"
              style={visual.styleFor('techniqueKicker')}
            >
              TECHNIQUE MASTERY TARGET
            </span>
            <select
              value={assignment.target || ''}
              onChange={event => patch({ target: event.target.value })}
              data-layout-key="techniqueSelect"
              data-layout-label="Technique selector"
              style={visual.styleFor('techniqueSelect')}
            >
              <option value="" disabled>Select a known technique</option>
              {knownTechniques.map(technique => <option key={technique} value={technique}>{technique}</option>)}
            </select>
          </section>
        )}

        <div
          className="m2-training-modal-two-col"
          data-layout-key="methodIntensityRow"
          data-layout-label="Method and Intensity row"
          style={visual.styleFor('methodIntensityRow')}
        >
          <section
            className="m2-training-method"
            data-layout-key="methodPanel"
            data-layout-label="Training Method panel"
            style={visual.styleFor('methodPanel')}
          >
            <TrainingFrameAsset
              src={trainingMethodCard}
              className="m2-training-frame-section m2-training-frame-method"
              data-layout-key="methodFrame"
              data-layout-label="Training Method decorative frame"
              style={visual.styleFor('methodFrame')}
            />
            <span
              className="m2-kicker"
              data-layout-key="methodKicker"
              data-layout-label="Training Method label"
              style={visual.styleFor('methodKicker')}
            >
              TRAINING METHOD
            </span>
            <div
              data-layout-key="methodList"
              data-layout-label="Training Method options"
              style={visual.styleFor('methodList')}
            >
              {TRAINING_METHODS.map((method, index) => {
                const disabled = method.id === 'trainer' && !(run.trainers || []).length;
                return (
                  <button
                    type="button"
                    key={method.id}
                    disabled={disabled}
                    className={assignment.method === method.id ? 'selected' : ''}
                    onClick={() => patch({ method: method.id })}
                    data-layout-key={`methodTile${index}`}
                    data-layout-label={method.label}
                    style={visual.styleFor(`methodTile${index}`)}
                  >
                    <TrainingIcon
                      src={getTrainingMethodIcon(method.id)}
                      className="m2-training-method-icon"
                      data-layout-key={`methodIcon${index}`}
                      data-layout-label={`${method.label} icon`}
                      style={visual.styleFor(`methodIcon${index}`)}
                    />
                    <span
                      className="m2-training-option-copy"
                      data-layout-key={`methodCopy${index}`}
                      data-layout-label={`${method.label} text`}
                      style={visual.styleFor(`methodCopy${index}`)}
                    >
                      <strong>{method.label}</strong>
                    </span>
                    <TrainingHoverTooltip
                      icon={getTrainingMethodIcon(method.id)}
                      title={method.label}
                      description={disabled ? 'No trainer available yet.' : method.description}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          <section
            className="m2-training-intensity"
            data-layout-key="intensityPanel"
            data-layout-label="Intensity panel"
            style={visual.styleFor('intensityPanel')}
          >
            <TrainingFrameAsset
              src={trainingIntensityControl}
              className="m2-training-frame-section m2-training-frame-intensity"
              data-layout-key="intensityFrame"
              data-layout-label="Intensity decorative frame"
              style={visual.styleFor('intensityFrame')}
            />
            <span
              className="m2-kicker"
              data-layout-key="intensityKicker"
              data-layout-label="Intensity label"
              style={visual.styleFor('intensityKicker')}
            >
              INTENSITY
            </span>
            <div
              data-layout-key="intensityList"
              data-layout-label="Intensity options"
              style={visual.styleFor('intensityList')}
            >
              {TRAINING_INTENSITIES.map((intensity, index) => (
                <button
                  type="button"
                  key={intensity.id}
                  className={assignment.intensity === intensity.id ? 'selected' : ''}
                  onClick={() => patch({ intensity: intensity.id })}
                  data-layout-key={`intensityTile${index}`}
                  data-layout-label={intensity.label}
                  style={visual.styleFor(`intensityTile${index}`)}
                >
                  <span
                    className="m2-training-intensity-copy"
                    data-layout-key={`intensityCopy${index}`}
                    data-layout-label={`${intensity.label} text`}
                    style={visual.styleFor(`intensityCopy${index}`)}
                  >
                    <strong>{intensity.label}</strong>
                  </span>
                  <TrainingHoverTooltip
                    icon={TRAINING_ICONS.fatigue}
                    title={intensity.label}
                    description={intensity.description}
                  />
                </button>
              ))}
            </div>
          </section>
        </div>

        {projection && (
          <section
            className="m2-training-modal-projection"
            data-layout-key="assignmentProjection"
            data-layout-label="Session summary"
            style={visual.styleFor('assignmentProjection')}
          >
            <div data-layout-key="projectionFocus" data-layout-label="Session focus" style={visual.styleFor('projectionFocus')}>
              <TrainingIcon
                src={getTrainingActivityIcon(activity.id)}
                className="m2-training-summary-icon"
                data-layout-key="projectionFocusIcon"
                data-layout-label="Session focus icon"
                style={visual.styleFor('projectionFocusIcon')}
              />
              <span
                className="m2-training-summary-copy"
                data-layout-key="projectionFocusText"
                data-layout-label="Session focus text"
                style={visual.styleFor('projectionFocusText')}
              >
                <span>Focus</span><b>{projection.focus.length ? projection.focus.join(' · ') : activity.label}</b>
              </span>
            </div>
            <div data-layout-key="projectionFatigue" data-layout-label="Projected fatigue" style={visual.styleFor('projectionFatigue')}>
              <TrainingIcon
                src={TRAINING_ICONS.fatigue}
                className="m2-training-summary-icon"
                data-layout-key="projectionFatigueIcon"
                data-layout-label="Projected fatigue icon"
                style={visual.styleFor('projectionFatigueIcon')}
              />
              <span
                className="m2-training-summary-copy"
                data-layout-key="projectionFatigueText"
                data-layout-label="Projected fatigue text"
                style={visual.styleFor('projectionFatigueText')}
              >
                <span>Projected fatigue</span><b>{projection.currentFatigue} → {projection.projectedFatigue}</b>
              </span>
            </div>
            <div data-layout-key="projectionCondition" data-layout-label="Projected condition" style={visual.styleFor('projectionCondition')}>
              <TrainingIcon
                src={TRAINING_ICONS.fatigue}
                className="m2-training-summary-icon"
                data-layout-key="projectionConditionIcon"
                data-layout-label="Projected condition icon"
                style={visual.styleFor('projectionConditionIcon')}
              />
              <span
                className="m2-training-summary-copy"
                data-layout-key="projectionConditionText"
                data-layout-label="Projected condition text"
                style={visual.styleFor('projectionConditionText')}
              >
                <span>Condition</span><b>{projection.projectedFatigueState}</b>
              </span>
            </div>
            {projection.warning && (
              <p data-layout-key="projectionWarning" data-layout-label="Projection warning" style={visual.styleFor('projectionWarning')}>
                <TrainingIcon
                  src={TRAINING_ICONS.injury}
                  className="m2-training-warning-icon"
                  data-layout-key="projectionWarningIcon"
                  data-layout-label="Projection warning icon"
                  style={visual.styleFor('projectionWarningIcon')}
                />
                <span
                  data-layout-key="projectionWarningText"
                  data-layout-label="Projection warning text"
                  style={visual.styleFor('projectionWarningText')}
                >
                  {projection.warning}
                </span>
              </p>
            )}
          </section>
        )}

      </section>

      <button
        type="button"
        className={`m2-visual-layout-toggle m2-training-modal-layout-toggle ${visual.editing ? 'active' : ''}`}
        onMouseDown={event => event.stopPropagation()}
        onClick={() => {
          visual.setEditing(value => !value);
          visual.setStatus('');
        }}
      >
        {visual.editing ? 'Editing Assignment Layout' : 'DEV · Edit Assignment Layout'}
      </button>

      {visual.editing && (
        <VisualLayoutEditor
          title="Training Assignment Layout"
          targets={TRAINING_ASSIGNMENT_EDITOR_TARGETS}
          layout={visual.layout}
          selected={visual.selected}
          onSelect={visual.setSelected}
          onChange={visual.updateItem}
          onSave={visual.save}
          onReset={visual.reset}
          onExport={visual.exportJson}
          onClose={() => visual.setEditing(false)}
          status={visual.status}
        />
      )}
    </div>
  );
}

function TrainingDayStudentCard({ student, assignment, dayEntry, onEdit, squadActivity, index, visual }) {
  const activity = TRAINING_ACTIVITIES.find(entry => entry.id === assignment?.activityId);
  const squadMode = squadActivity && squadActivity.id !== 'none';
  const method = TRAINING_METHODS.find(entry => entry.id === assignment?.method) || TRAINING_METHODS[0];
  const methodLabel = squadMode ? 'Squad Drill' : method.label;
  const intensity = TRAINING_INTENSITIES.find(entry => entry.id === assignment?.intensity) || TRAINING_INTENSITIES[1];
  const intensityLabel = squadMode ? 'Team' : intensity.label;

  return (
    <article
      className="m2-training-student"
      data-layout-key={`studentCard${index}`}
      data-layout-label={`Genin ${index + 1} card`}
      style={visual.styleFor(`studentCard${index}`)}
    >
      <TrainingFrameAsset
        src={trainingStudentCard}
        className="m2-training-frame-student"
        data-layout-key={`studentFrame${index}`}
        data-layout-label={`Genin ${index + 1} decorative frame`}
        style={visual.styleFor(`studentFrame${index}`)}
      />
      <div className="m2-training-student-top">
        <div
          data-layout-key={`studentPortrait${index}`}
          data-layout-label={`Genin ${index + 1} portrait`}
          style={visual.styleFor(`studentPortrait${index}`)}
        >
          <StudentPortrait student={student} expression="focused" />
        </div>
        <div
          data-layout-key={`studentIdentity${index}`}
          data-layout-label={`Genin ${index + 1} identity`}
          style={visual.styleFor(`studentIdentity${index}`)}
        >
          <span className="m2-kicker">GENIN TRAINING PLAN</span>
          <h2>{student.name}</h2>
          <p>Fatigue {Math.round(student.development?.fatigue ?? 0)}/100 · Affinity {student.visible.affinity}</p>
        </div>
      </div>

      <div
        className="m2-training-card-cell"
        data-layout-key={`studentFocus${index}`}
        data-layout-label={`Genin ${index + 1} focus`}
        style={visual.styleFor(`studentFocus${index}`)}
      >
        <span>PRIMARY FOCUS</span>
        <div className="m2-training-card-icon-copy">
          <TrainingIcon
            src={squadMode ? getSquadTrainingIcon() : getTrainingActivityIcon(activity?.id)}
            className="m2-training-card-icon"
            data-layout-key={`studentFocusIcon${index}`}
            data-layout-label={`Genin ${index + 1} focus icon`}
            style={visual.styleFor(`studentFocusIcon${index}`)}
          />
          <span
            data-layout-key={`studentFocusText${index}`}
            data-layout-label={`Genin ${index + 1} focus text`}
            style={visual.styleFor(`studentFocusText${index}`)}
          >
            <strong>{squadMode ? squadActivity.label : activity?.label || 'Unassigned'}</strong>
          </span>
          <TrainingHoverTooltip
            icon={squadMode ? getSquadTrainingIcon() : getTrainingActivityIcon(activity?.id)}
            title={squadMode ? squadActivity.label : activity?.label || 'Unassigned'}
            description={squadMode ? squadActivity.description : activity?.description}
          />
        </div>
      </div>

      <div
        className="m2-training-card-cell"
        data-layout-key={`studentMethod${index}`}
        data-layout-label={`Genin ${index + 1} method`}
        style={visual.styleFor(`studentMethod${index}`)}
      >
        <span>TRAINING METHOD</span>
        <div className="m2-training-card-icon-copy">
          <TrainingIcon
            src={squadMode ? getSquadTrainingIcon() : getTrainingMethodIcon(assignment?.method)}
            className="m2-training-card-icon"
            data-layout-key={`studentMethodIcon${index}`}
            data-layout-label={`Genin ${index + 1} method icon`}
            style={visual.styleFor(`studentMethodIcon${index}`)}
          />
          <span
            data-layout-key={`studentMethodText${index}`}
            data-layout-label={`Genin ${index + 1} method text`}
            style={visual.styleFor(`studentMethodText${index}`)}
          >
            <strong>{methodLabel}</strong>
          </span>
          <TrainingHoverTooltip
            icon={squadMode ? getSquadTrainingIcon() : getTrainingMethodIcon(assignment?.method)}
            title={methodLabel}
            description={squadMode ? 'Full-squad development block.' : method.description}
          />
        </div>
      </div>

      <div
        className="m2-training-card-cell"
        data-layout-key={`studentIntensity${index}`}
        data-layout-label={`Genin ${index + 1} intensity`}
        style={visual.styleFor(`studentIntensity${index}`)}
      >
        <span>INTENSITY</span>
        <strong>{intensityLabel}</strong>
      </div>

      {dayEntry && (
        <div
          className={`m2-training-card-cell m2-training-fatigue-preview ${dayEntry.after >= 70 ? 'danger' : dayEntry.after >= 50 ? 'warn' : ''}`}
          data-layout-key={`studentFatigue${index}`}
          data-layout-label={`Genin ${index + 1} fatigue`}
          style={visual.styleFor(`studentFatigue${index}`)}
        >
          <span>PROJECTED FATIGUE</span>
          <div className="m2-training-card-icon-copy">
            <TrainingIcon
              src={TRAINING_ICONS.fatigue}
              className="m2-training-card-icon"
              data-layout-key={`studentFatigueIcon${index}`}
              data-layout-label={`Genin ${index + 1} fatigue icon`}
              style={visual.styleFor(`studentFatigueIcon${index}`)}
            />
            <span
              data-layout-key={`studentFatigueText${index}`}
              data-layout-label={`Genin ${index + 1} fatigue text`}
              style={visual.styleFor(`studentFatigueText${index}`)}
            >
              <strong>{dayEntry.before} → {dayEntry.after}</strong>
              <small>{dayEntry.state}</small>
            </span>
          </div>
        </div>
      )}

      {!squadMode && (
        <button
          type="button"
          className="m2-training-edit-assignment"
          onClick={onEdit}
          data-layout-key={`studentEdit${index}`}
          data-layout-label={`Genin ${index + 1} Edit button`}
          style={visual.styleFor(`studentEdit${index}`)}
        >
          Edit Assignment
        </button>
      )}
    </article>
  );
}

export function TrainingPlanScreen({ run, onBack, onComplete }) {
  const [schedule, setSchedule] = useState(() => makeDefaultTrainingSchedule(run));
  const [selectedDay, setSelectedDay] = useState(0);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [squadModalOpen, setSquadModalOpen] = useState(false);
  const [squadPage, setSquadPage] = useState(0);
  const visual = useVisualLayoutEditor({
    storageKey: TRAINING_LAYOUT_STORAGE_KEY,
    targets: TRAINING_EDITOR_TARGETS,
    defaultLayout: makeDefaultTrainingVisualLayout(),
    initialSelected: 'trainingTitle',
    masterWidth: 1728
  });

  const projection = useMemo(() => getTrainingScheduleProjection(run, schedule), [run, schedule]);
  const day = schedule[selectedDay];
  const squadActivity = SQUAD_ACTIVITIES.find(entry => entry.id === day.squadActivityId) || SQUAD_ACTIVITIES.find(entry => entry.id === 'none');
  const validation = validateTrainingDay(run, day.assignments, day.squadActivityId);
  const allDaysValid = schedule.every(entry => validateTrainingDay(run, entry.assignments, entry.squadActivityId).valid);
  const editingStudent = run.squad.find(student => student.id === editingStudentId) || null;
  const squadPageDefinition = SQUAD_ACTIVITY_PAGES[squadPage] || SQUAD_ACTIVITY_PAGES[0];
  const squadPageActivities = squadPageDefinition.activityIds
    .map(id => SQUAD_ACTIVITIES.find(entry => entry.id === id))
    .filter(Boolean);

  const updateDay = patch => {
    setSchedule(current => current.map((entry, index) => index === selectedDay ? { ...entry, ...patch } : entry));
  };

  const updateAssignment = (studentId, nextAssignment) => {
    setSchedule(current => current.map((entry, index) => index === selectedDay
      ? { ...entry, assignments: { ...entry.assignments, [studentId]: nextAssignment } }
      : entry
    ));
  };

  const selectedDayProjection = projection.daily[selectedDay];
  const supervisedStudent = day.squadActivityId === 'none'
    ? run.squad.find(student => day.assignments?.[student.id]?.method === 'jonin')
    : null;

  return (
    <>
      <main
        ref={visual.stageRef}
        className={`m2-training-page m2-training-planner-v2 ${visual.editing ? 'm2-visual-layout-editing' : ''}`}
        onPointerDown={visual.beginDrag}
        onPointerMove={visual.moveDrag}
        onPointerUp={visual.endDrag}
        onPointerCancel={visual.endDrag}
        onClickCapture={visual.blockClick}
      >
        <header
          className="m2-training-header"
          data-layout-key="trainingHeader"
          data-layout-label="Training header"
          style={visual.styleFor('trainingHeader')}
        >
          <button
            type="button"
            className="m2-back-button"
            onClick={onBack}
            data-layout-key="trainingBack"
            data-layout-label="Hub button"
            style={visual.styleFor('trainingBack')}
          >
            ← Hub
          </button>
          <div
            data-layout-key="trainingHeaderCopy"
            data-layout-label="Training Plan header copy"
            style={visual.styleFor('trainingHeaderCopy')}
          >
            <span>DAWN VILLAGE</span><b>TRAINING PLAN</b>
          </div>
          <span
            data-layout-key="trainingBlockLabel"
            data-layout-label="Block number"
            style={visual.styleFor('trainingBlockLabel')}
          >
            Block {run.trainingBlock + 1}
          </span>
        </header>

        <section
          className="m2-training-shell"
          data-layout-key="trainingShell"
          data-layout-label="Training shell"
          style={visual.styleFor('trainingShell')}
        >
          <TrainingFrameAsset
            src={trainingMainShell}
            className="m2-training-frame-main"
            data-layout-key="trainingShellFrame"
            data-layout-label="Training shell decorative frame"
            style={visual.styleFor('trainingShellFrame')}
          />
          <div
            className="m2-training-title"
            data-layout-key="trainingTitleGroup"
            data-layout-label="Training intro group"
            style={visual.styleFor('trainingTitleGroup')}
          >
            <span
              className="m2-kicker"
              data-layout-key="trainingKicker"
              data-layout-label="Five-day development label"
              style={visual.styleFor('trainingKicker')}
            >
              FIVE-DAY DEVELOPMENT BLOCK
            </span>
            <h1
              data-layout-key="trainingTitle"
              data-layout-label="Training main heading"
              style={visual.styleFor('trainingTitle')}
            >
              Build the training block
            </h1>
            <p
              data-layout-key="trainingSubtitle"
              data-layout-label="Training description"
              style={visual.styleFor('trainingSubtitle')}
            >
              Assign each day of the five-day block with focused training, recovery, or squad drills.
            </p>
          </div>

          <div
            className="m2-day-selector"
            data-layout-key="daySelector"
            data-layout-label="Five-day selector"
            style={visual.styleFor('daySelector')}
          >
            <TrainingFrameAsset
              src={trainingDaySelector}
              className="m2-training-frame-day-selector"
              data-layout-key="daySelectorFrame"
              data-layout-label="Five-day selector decorative frame"
              style={visual.styleFor('daySelectorFrame')}
            />
            {schedule.map((entry, index) => {
              const dayNumber = run.day + index;
              const squad = SQUAD_ACTIVITIES.find(option => option.id === entry.squadActivityId);
              return (
                <button
                  type="button"
                  key={index}
                  className={selectedDay === index ? 'active' : ''}
                  onClick={() => setSelectedDay(index)}
                  data-layout-key={`dayTab${index}`}
                  data-layout-label={`Day ${index + 1} tab`}
                  style={visual.styleFor(`dayTab${index}`)}
                >
                  <span>DAY {index + 1}</span>
                  <b>{dayNumber}</b>
                  <small>{squad?.consumesDay ? 'Squad Drill' : 'Individual'}</small>
                </button>
              );
            })}
          </div>

          <div
            className="m2-training-day-heading"
            data-layout-key="dayHeading"
            data-layout-label="Selected day heading"
            style={visual.styleFor('dayHeading')}
          >
            <div>
              <span
                className="m2-kicker"
                data-layout-key="dayHeadingKicker"
                data-layout-label="Selected day label"
                style={visual.styleFor('dayHeadingKicker')}
              >
                DAY {selectedDay + 1} · CALENDAR DAY {run.day + selectedDay}
              </span>
              <h2
                data-layout-key="dayHeadingTitle"
                data-layout-label="Selected day title"
                style={visual.styleFor('dayHeadingTitle')}
              >
                {squadActivity?.consumesDay ? squadActivity.label : 'Individual Development'}
              </h2>
            </div>
            <div
              className={validation.valid ? 'valid' : 'invalid'}
              data-layout-key="validationBadge"
              data-layout-label="Plan validity badge"
              style={visual.styleFor('validationBadge')}
            >
              {validation.valid ? 'Plan valid' : validation.errors[0]}
            </div>
          </div>

          <div
            className="m2-training-grid"
            data-layout-key="trainingGrid"
            data-layout-label="Training content grid"
            style={visual.styleFor('trainingGrid')}
          >
            <div
              className="m2-training-students"
              data-layout-key="trainingStudents"
              data-layout-label="All Genin training cards"
              style={visual.styleFor('trainingStudents')}
            >
              {run.squad.map((student, index) => (
                <TrainingDayStudentCard
                  key={student.id}
                  student={student}
                  assignment={day.assignments?.[student.id]}
                  squadActivity={squadActivity}
                  dayEntry={selectedDayProjection?.entries.find(entry => entry.studentId === student.id)}
                  onEdit={() => setEditingStudentId(student.id)}
                  index={index}
                  visual={visual}
                />
              ))}
            </div>

            <aside
              className="m2-training-side"
              data-layout-key="trainingSide"
              data-layout-label="Right-side column"
              style={visual.styleFor('trainingSide')}
            >
              <section
                className="m2-training-insights"
                data-layout-key="joninPanel"
                data-layout-label="Jonin Assignment panel"
                style={visual.styleFor('joninPanel')}
              >
                <TrainingFrameAsset
                  src={trainingInsights}
                  className="m2-training-frame-side m2-training-frame-jonin"
                  data-layout-key="joninFrame"
                  data-layout-label="Jonin Assignment decorative frame"
                  style={visual.styleFor('joninFrame')}
                />
                <span
                  className="m2-kicker"
                  data-layout-key="joninKicker"
                  data-layout-label="Jonin Assignment label"
                  style={visual.styleFor('joninKicker')}
                >
                  JONIN ASSIGNMENT
                </span>
                <h3
                  data-layout-key="joninTitle"
                  data-layout-label="Jonin Assignment status"
                  style={visual.styleFor('joninTitle')}
                >
                  {day.squadActivityId !== 'none' ? 'Leading Squad Drill' : supervisedStudent ? `Supervising ${supervisedStudent.name}` : 'Available'}
                </h3>
                <p
                  data-layout-key="joninBody"
                  data-layout-label="Jonin Assignment description"
                  style={visual.styleFor('joninBody')}
                >
                  {day.squadActivityId !== 'none'
                    ? 'Your Jonin leads the whole squad for this development block.'
                    : supervisedStudent
                      ? 'Direct instruction improves growth and evidence, but only one Genin can receive it today.'
                      : 'No individual session is using the Jonin today.'}
                </p>
                <div
                  className="m2-jonin-training-meta"
                  data-layout-key="joninMeta"
                  data-layout-label="Jonin Assignment details"
                  style={visual.styleFor('joninMeta')}
                >
                  <div><span>Mentor style</span><b>{run.jonin.mentorStyle}</b></div>
                  <div><span>Five-day supervision</span><b>{projection.joninDays}/5 days</b></div>
                </div>
              </section>

              <section
                className="m2-squad-drill"
                data-layout-key="squadPanel"
                data-layout-label="Squad Drill panel"
                style={visual.styleFor('squadPanel')}
              >
                <TrainingFrameAsset
                  src={trainingSquadDrill}
                  className="m2-training-frame-side m2-training-frame-squad"
                  data-layout-key="squadFrame"
                  data-layout-label="Squad Drill decorative frame"
                  style={visual.styleFor('squadFrame')}
                />
                <span
                  className="m2-kicker"
                  data-layout-key="squadKicker"
                  data-layout-label="Squad Drill label"
                  style={visual.styleFor('squadKicker')}
                >
                  DAY TYPE / SQUAD DRILL
                </span>
                <div className="m2-squad-current">
                  <TrainingIcon src={getSquadTrainingIcon()} className="m2-squad-current-icon" />
                  <div>
                    <b
                      data-layout-key="squadSelectedTitle"
                      data-layout-label="Selected squad drill title"
                      style={visual.styleFor('squadSelectedTitle')}
                    >
                      {squadActivity.label}
                    </b>
                    <span
                      data-layout-key="squadSelectedBody"
                      data-layout-label="Selected squad drill description"
                      style={visual.styleFor('squadSelectedBody')}
                    >
                      {squadActivity.description}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="m2-squad-choose-button"
                  onClick={() => {
                    setSquadPage(squadActivityPageIndex(day.squadActivityId));
                    setSquadModalOpen(true);
                  }}
                  data-layout-key="squadChooseButton"
                  data-layout-label="Choose Squad Drill button"
                  style={visual.styleFor('squadChooseButton')}
                >
                  Choose Squad Drill
                </button>
              </section>
            </aside>
          </div>

          <section
            className="m2-training-block-projection"
            data-layout-key="projectionPanel"
            data-layout-label="Five-day projection panel"
            style={visual.styleFor('projectionPanel')}
          >
            <TrainingFrameAsset
              src={trainingInsights}
              className="m2-training-frame-projection"
              data-layout-key="projectionFrame"
              data-layout-label="Five-day projection decorative frame"
              style={visual.styleFor('projectionFrame')}
            />
            <div
              className="m2-training-block-projection-head"
              data-layout-key="projectionHeader"
              data-layout-label="Projection header"
              style={visual.styleFor('projectionHeader')}
            >
              <div>
                <span className="m2-kicker">5-DAY PROJECTION</span>
                <h2>Before you commit</h2>
              </div>
              <div className="m2-training-projection-metric">
                <TrainingIcon
                  src={TRAINING_ICONS.timeDay}
                  className="m2-training-projection-icon"
                  data-layout-key="projectionTimeIcon"
                  data-layout-label="Projection time icon"
                  style={visual.styleFor('projectionTimeIcon')}
                />
                <span>Time</span><b>Day {projection.startDay} → {projection.endDay}</b>
              </div>
              <div className="m2-training-projection-metric">
                <TrainingIcon
                  src={TRAINING_ICONS.teamwork}
                  className="m2-training-projection-icon"
                  data-layout-key="projectionTeamworkIcon"
                  data-layout-label="Projection teamwork icon"
                  style={visual.styleFor('projectionTeamworkIcon')}
                />
                <span>Teamwork</span><b>+{projection.teamworkGain}</b>
              </div>
            </div>

            <div
              className="m2-training-projection-students"
              data-layout-key="projectionStudents"
              data-layout-label="Projection all Genin"
              style={visual.styleFor('projectionStudents')}
            >
              {run.squad.map((student, index) => {
                const finalFatigue = projection.fatigueByStudent[student.id];
                const state = projection.fatigueStateByStudent[student.id];
                return (
                  <div
                    key={student.id}
                    className={finalFatigue >= 70 ? 'danger' : finalFatigue >= 50 ? 'warn' : ''}
                    data-layout-key={`projectionStudent${index}`}
                    data-layout-label={`Projection ${student.name}`}
                    style={visual.styleFor(`projectionStudent${index}`)}
                  >
                    <strong>{student.name}</strong>
                    <span>Fatigue {Math.round(student.development?.fatigue ?? 0)} → {finalFatigue}</span>
                    <b>{state}</b>
                  </div>
                );
              })}
            </div>
          </section>

          <div
            className="m2-training-actions"
            data-layout-key="trainingActions"
            data-layout-label="Training action bar"
            style={visual.styleFor('trainingActions')}
          >
            <button
              type="button"
              className="m2-secondary-action"
              onClick={onBack}
              data-layout-key="trainingCancel"
              data-layout-label="Cancel button"
              style={visual.styleFor('trainingCancel')}
            >
              Cancel
            </button>
            <button
              type="button"
              className="m2-confirm-training"
              disabled={!allDaysValid}
              onClick={() => onComplete(schedule)}
              data-layout-key="trainingConfirm"
              data-layout-label="Confirm Training button"
              style={visual.styleFor('trainingConfirm')}
            >
              <TrainingFrameAsset
                src={trainingConfirm}
                className="m2-training-frame-confirm"
                data-layout-key="trainingConfirmFrame"
                data-layout-label="Confirm Training decorative frame"
                style={visual.styleFor('trainingConfirmFrame')}
              />
              <span>Confirm Plan · Advance 5 Days</span>
            </button>
          </div>
        </section>

        {squadModalOpen && (
          <div
            className="m2-squad-modal-backdrop"
            onMouseDown={() => {
              if (!visual.editing) setSquadModalOpen(false);
            }}
          >
            <section
              className="m2-squad-modal"
              onMouseDown={event => event.stopPropagation()}
            >
              <header>
                <div>
                  <span className="m2-kicker">SQUAD TRAINING</span>
                  <h2
                    data-layout-key="squadModalTitle"
                    data-layout-label="Squad Drill popup title"
                    style={visual.styleFor('squadModalTitle')}
                  >
                    Choose the day’s squad drill
                  </h2>
                  <p
                    data-layout-key="squadModalBody"
                    data-layout-label="Squad Drill popup description"
                    style={visual.styleFor('squadModalBody')}
                  >
                    Squad drills consume the day and improve teamwork, coordination, and battlefield habits.
                  </p>
                </div>
                <div className="m2-squad-modal-header-actions">
                  <button
                    type="button"
                    className={`m2-visual-layout-toggle m2-squad-modal-layout-toggle ${visual.editing ? 'active' : ''}`}
                    onClick={() => {
                      visual.setEditing(value => !value);
                      visual.setStatus('');
                    }}
                  >
                    {visual.editing ? 'Editing Squad Layout' : 'DEV · Edit Squad Layout'}
                  </button>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => setSquadModalOpen(false)}
                    data-layout-key="squadModalDone"
                    data-layout-label="Squad Drill popup Done button"
                    style={visual.styleFor('squadModalDone')}
                  >
                    Done
                  </button>
                </div>
              </header>

              <div className="m2-squad-modal-pages">
                <button
                  type="button"
                  disabled={squadPage === 0}
                  onClick={() => setSquadPage(page => Math.max(0, page - 1))}
                  data-layout-key="squadModalPrev"
                  data-layout-label="Previous squad drill page"
                  style={visual.styleFor('squadModalPrev')}
                >
                  ‹
                </button>
                <div
                  data-layout-key="squadModalPage"
                  data-layout-label="Squad Drill popup page label"
                  style={visual.styleFor('squadModalPage')}
                >
                  <b>Page {squadPage + 1} of {SQUAD_ACTIVITY_PAGES.length}</b>
                  <span>{squadPageDefinition.label}</span>
                </div>
                <button
                  type="button"
                  disabled={squadPage === SQUAD_ACTIVITY_PAGES.length - 1}
                  onClick={() => setSquadPage(page => Math.min(SQUAD_ACTIVITY_PAGES.length - 1, page + 1))}
                  data-layout-key="squadModalNext"
                  data-layout-label="Next squad drill page"
                  style={visual.styleFor('squadModalNext')}
                >
                  ›
                </button>
              </div>

              <div className="m2-squad-modal-grid">
                {squadPageActivities.map(activity => {
                  const index = SQUAD_ACTIVITIES.findIndex(entry => entry.id === activity.id);
                  return (
                    <button
                      type="button"
                      key={activity.id}
                      className={day.squadActivityId === activity.id ? 'selected' : ''}
                      onClick={() => {
                        updateDay({ squadActivityId: activity.id });
                        setSquadModalOpen(false);
                      }}
                    >
                      <TrainingIcon src={getSquadTrainingIcon()} className="m2-squad-modal-icon" />
                      <span>
                        <b
                          data-layout-key={`squadOptionTitle${index}`}
                          data-layout-label={`${activity.label} title`}
                          style={visual.styleFor(`squadOptionTitle${index}`)}
                        >
                          {activity.label}
                        </b>
                        <span
                          data-layout-key={`squadOptionBody${index}`}
                          data-layout-label={`${activity.label} description`}
                          style={visual.styleFor(`squadOptionBody${index}`)}
                        >
                          {activity.description}
                        </span>
                        <small>{activity.consumesDay ? `Teamwork +${activity.teamwork} · Fatigue +${activity.fatigue}` : 'Individual training day'}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        <button
          type="button"
          className={`m2-visual-layout-toggle m2-training-layout-toggle ${visual.editing ? 'active' : ''}`}
          onClick={() => {
            visual.setEditing(value => !value);
            visual.setStatus('');
          }}
        >
          {visual.editing ? 'Editing Training Layout' : 'DEV · Edit Training Layout'}
        </button>
      </main>

      {visual.editing && (
        <VisualLayoutEditor
          title="Training Planner Layout"
          targets={TRAINING_EDITOR_TARGETS}
          layout={visual.layout}
          selected={visual.selected}
          onSelect={visual.setSelected}
          onChange={visual.updateItem}
          onSave={visual.save}
          onReset={visual.reset}
          onExport={visual.exportJson}
          onClose={() => visual.setEditing(false)}
          status={visual.status}
        />
      )}

      {editingStudent && (
        <TrainingAssignmentModal
          run={run}
          student={editingStudent}
          assignment={day.assignments[editingStudent.id]}
          onChange={next => updateAssignment(editingStudent.id, next)}
          onClose={() => setEditingStudentId(null)}
        />
      )}
    </>
  );
}

export function TrainingResultsScreen({ run, report, onContinue }) {
  const dayReports = report.dayReports?.length
    ? report.dayReports
    : [{ day: report.completedDay, squadActivity: report.squadActivity, squadNote: report.squadNote, results: report.results || [] }];

  return (
    <main className="m2-results-page">
      <header className="m2-results-header">
        <CrestMark size={46} />
        <div><span>TRAINING REPORT</span><h1>Five Days Later</h1></div>
      </header>

      <section className="m2-results-summary">
        <span>Completed Day {report.completedDay}</span>
        <b>{report.squadActivity || 'Five-Day Development Plan'}</b>
        <p>{report.squadNote || 'The squad completed the planned development block.'}</p>
      </section>

      <div className="m2-results-days">
        {dayReports.map((dayReport, dayIndex) => (
          <section key={dayIndex} className="m2-results-day">
            <header>
              <div>
                <span className="m2-kicker">DAY {dayIndex + 1}</span>
                <h2>{dayReport.squadActivity || 'Individual Training'}</h2>
              </div>
              <b>Calendar Day {dayReport.day ?? (report.completedDay - 5 + dayIndex)}</b>
            </header>

            {dayReport.results?.length ? (
              <div className="m2-results-grid">
                {dayReport.results.map((result, resultIndex) => {
                  const student = run.squad.find(entry => entry.id === result.studentId);
                  if (!student) return null;
                  const growthLabels = (result.focusGains || []).map(gain => gain.key);
                  return (
                    <article key={`${result.studentId}-${dayIndex}-${resultIndex}`} className="m2-result-card">
                      <StudentPortrait student={student} expression={result.discoveries.length ? 'confident' : 'focused'} />
                      <div>
                        <span className="m2-kicker">{result.activity}</span>
                        <h2>{student.name}</h2>
                        <p>{result.narrative}</p>
                        <div className="m2-result-meta">
                          <span>{result.method || 'Solo'} · {result.intensity || 'Standard'}</span>
                          <b>Fatigue {result.fatigue}/100 · {result.fatigueState || ''}</b>
                        </div>
                        {growthLabels.length > 0 && (
                          <div className="m2-result-growth">
                            <span>Development</span>
                            <strong>{growthLabels.join(' · ')} ↑</strong>
                          </div>
                        )}
                        {result.injury && <div className="m2-result-injury">⚠ {result.injury}</div>}
                        {result.discoveries.length > 0 && (
                          <div className="m2-result-discoveries">
                            {result.discoveries.map((discovery, index) => (
                              <div key={`${discovery.key}-${index}`}>
                                <span>{discovery.label}</span>
                                <strong>{discovery.status}: {discovery.read}</strong>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="m2-result-squad-note">
                <strong>{dayReport.squadActivity}</strong>
                <span>{dayReport.squadNote || 'The squad trained together for the full development block.'}</span>
              </div>
            )}
          </section>
        ))}
      </div>

      <button type="button" className="m2-primary-action m2-results-continue" onClick={onContinue}>
        Return to Squad Hub
      </button>
    </main>
  );
}
