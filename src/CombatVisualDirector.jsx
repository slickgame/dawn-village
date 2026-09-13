import { useEffect } from 'react';

const TERRAIN_THEME_CLASSES = {
  Woodland: 'm4-terrain-woodland',
  Riverland: 'm4-terrain-riverland',
  'Rocky Hills': 'm4-terrain-rocky-hills',
  'Deep Forest': 'm4-terrain-deep-forest',
  Wetlands: 'm4-terrain-wetlands',
  'Open Road': 'm4-terrain-open-road'
};

const ALL_TERRAIN_CLASSES = Object.values(TERRAIN_THEME_CLASSES);

function terrainPresentation(run) {
  const mission = run?.missions?.activeMission;
  const terrain = mission?.terrain || 'Open Road';
  return {
    terrain,
    className: TERRAIN_THEME_CLASSES[terrain] || TERRAIN_THEME_CLASSES['Open Road'],
    label: terrain.toUpperCase()
  };
}

export default function CombatVisualDirector({ run }) {
  useEffect(() => {
    const presentation = terrainPresentation(run);
    let disposed = false;
    let retry = null;

    const applyTerrain = () => {
      const battlefield = document.querySelector('.m3-backdrop .m3-battlefield');
      if (!battlefield) return false;
      battlefield.classList.remove(...ALL_TERRAIN_CLASSES);
      battlefield.classList.add(presentation.className);
      battlefield.dataset.terrain = presentation.terrain;
      const divider = battlefield.querySelector('.m3-field-divider span');
      if (divider) divider.textContent = presentation.label;
      return true;
    };

    if (!applyTerrain()) {
      retry = window.setInterval(() => {
        if (disposed || applyTerrain()) {
          window.clearInterval(retry);
          retry = null;
        }
      }, 80);
    }

    return () => {
      disposed = true;
      if (retry) window.clearInterval(retry);
      const battlefield = document.querySelector('.m3-backdrop .m3-battlefield');
      if (battlefield) {
        battlefield.classList.remove(...ALL_TERRAIN_CLASSES);
        delete battlefield.dataset.terrain;
      }
    };
  }, [run?.missions?.activeMission?.id, run?.missions?.activeMission?.terrain]);

  return null;
}
