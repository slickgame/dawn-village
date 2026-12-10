import { equippedItems } from './equipment.js';
import { DISCIPLINES } from './gameData.js';

function combatLoad(unit, loadout) {
  const items = equippedItems(loadout);
  const labels = items.map(item => item.label);
  // A weapon swap may change the live equipment after the roster was saved.
  const capabilities = new Set(items.flatMap(item => item.capabilities));
  for (const capability of unit.equipment || []) {
    if (!capabilities.has(capability) && !Object.hasOwn(unit.supplies || {}, capability)) labels.push(capability);
  }
  for (const [tool, count] of Object.entries(unit.supplies || {})) {
    if (Number.isSafeInteger(count) && count >= 0) labels.push(tool + ' ×' + count);
  }
  return labels.join(' · ');
}

/** Rows safe to display in the acting squad's field record. */
export function fieldAllyOverview(unit) {
  if (unit?.side !== 'ally') return [];
  const leader = unit.kind === 'jonin';
  if (!leader && unit.kind !== 'genin') {
    return unit.equipment?.length ? [{ label: 'Equipment', value: unit.equipment.join(', ') }] : [];
  }
  const student = unit.sourceStudent;
  const visible = student?.visible;
  const rank = leader ? 'Jōnin' : student?.rank || 'Genin';
  const affinity = leader ? unit.jonin?.affinity : visible?.affinity;
  const profile = [rank, leader && unit.jonin?.specialty,
    affinity && affinity !== 'Untested' && affinity !== 'Unknown' ? affinity + ' affinity' : 'Affinity unconfirmed'];
  const rows = [{ label: 'Profile', value: profile.filter(Boolean).join(' · ') }];
  const disciplines = DISCIPLINES.flatMap(name => {
    if (leader) return Number.isFinite(unit.disciplines?.[name]) ? [name + ' ' + unit.disciplines[name]] : [];
    const grade = visible?.disciplines?.[name];
    return [name + ' ' + (typeof grade === 'string' && grade.trim() ? grade : 'Unknown')];
  });
  if (disciplines.length) rows.push({ label: 'Disciplines', value: disciplines.join(' · ') });
  const load = combatLoad(unit, unit.weaponState?.loadout || unit.jonin?.equipmentLoadout || student?.equipmentLoadout);
  if (load) rows.push({ label: 'Equipment', value: load });
  return rows;
}
