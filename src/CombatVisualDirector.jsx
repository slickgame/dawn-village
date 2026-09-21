import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import './m7-battlefields.css';
import { terrainParticles } from './terrainParticles.js';

export const TERRAIN_THEMES = {
  'Open Road': ['open-road', 'dust'],
  Woodland: ['woodland', 'leaves'],
  'Deep Forest': ['deep-forest', 'mist'],
  Riverland: ['riverland', 'water'],
  Wetlands: ['wetlands', 'mist'],
  'Rocky Hills': ['rocky-hills', 'dust']
};

export default function CombatVisualDirector({ run }) {
  const [arena, setArena] = useState(null);
  const [preview, setPreview] = useState('');
  const [motion, setMotion] = useState(true);
  const [strength, setStrength] = useState('lively');
  const missionTerrain = run?.missions?.activeMission?.terrain;
  const terrain = preview || (TERRAIN_THEMES[missionTerrain] ? missionTerrain : 'Open Road');
  const [theme, atmosphere] = TERRAIN_THEMES[terrain];
  const particles = useMemo(() => terrainParticles(terrain, atmosphere), [terrain, atmosphere]);

  useEffect(() => {
    const findArena = () => document.querySelector('.m3-backdrop .m3-battlefield');
    const found = findArena();
    if (found) { setArena(found); return; }
    const timer = window.setInterval(() => {
      const next = findArena();
      if (next) { setArena(next); window.clearInterval(timer); }
    }, 80);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => { setPreview(''); }, [run?.missions?.activeMission?.id]);

  useEffect(() => {
    if (!arena) return;
    const classes = Object.values(TERRAIN_THEMES).map(([name]) => 'm4-terrain-' + name);
    const previous = classes.filter(name => arena.classList.contains(name));
    const previousTerrain = arena.dataset.terrain;
    const divider = arena.querySelector('.m3-field-divider span');
    const previousLabel = divider?.textContent;
    arena.classList.remove(...classes);
    arena.classList.add('m4-terrain-' + theme, 'm7-battlefield');
    arena.dataset.terrain = terrain;
    if (divider) divider.textContent = terrain.toUpperCase();
    return () => {
      arena.classList.remove(...classes, 'm7-battlefield');
      arena.classList.add(...previous);
      if (previousTerrain === undefined) delete arena.dataset.terrain;
      else arena.dataset.terrain = previousTerrain;
      if (divider) divider.textContent = previousLabel;
    };
  }, [arena, terrain, theme]);

  if (!arena) return null;
  const toolbar = arena.querySelector('#dv10-terrain-slot');
  const controls = (
    <details className="m7-preview" onToggle={event => {if(event.currentTarget.open) arena.dispatchEvent(new CustomEvent('dv10-terrain-open', {bubbles:true}));}}>
      <summary>Terrain preview</summary>
      <label>Scenery<select value={preview} onChange={event => setPreview(event.target.value)}>
        <option value="">Mission terrain</option>
        {Object.keys(TERRAIN_THEMES).map(name => <option key={name}>{name}</option>)}
      </select></label>
      <label><input type="checkbox" checked={motion} onChange={event => setMotion(event.target.checked)}/> Environmental motion</label>
      <label>Intensity<select value={strength} disabled={!motion} onChange={event => setStrength(event.target.value)}><option value="subtle">Subtle</option><option value="lively">Lively</option></select></label>
      <small>Preview changes scenery only.</small>
    </details>
  );
  return <>
    {createPortal(<div className={'m7-atmosphere m7-' + atmosphere} data-strength={strength} data-motion={motion ? 'on' : 'off'} aria-hidden="true">
      {particles.map((style, index) => <i key={terrain + index} style={style}/>)}
    </div>, arena)}
    {createPortal(controls, toolbar || arena)}
  </>;
}
