import { loadoutAttributeModifiers } from './equipment.js';

export function combatGearStats(baseStats, loadout) {
  const stats = { ...baseStats };
  for (const [key, modifier] of Object.entries(loadoutAttributeModifiers(loadout))) {
    // Older roster saves can omit a hidden aptitude. Use the normal baseline
    // rather than making an equipped bonus that member's entire attribute.
    const value = Number.isFinite(stats[key]) ? stats[key] : 48;
    stats[key] = Math.max(0, value + modifier);
  }
  return stats;
}
