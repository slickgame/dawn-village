import { getAvailableActions } from './combat.js';
import { conditionRows } from './combatConditions.js';
import { equippedItems, equipmentById } from './equipment.js';
import { ATTRIBUTES, DISCIPLINES } from './gameData.js';
import { itemById } from './fieldInventory.js';
import { readyChartedPack } from './chartedObjects.js';
import { techniqueTargetReadout } from './techniqueRepertoire.js';
import { techniqueByLabel } from './techniques.js';
import { archiveRangeChoice } from './archiveReachActions.js';

const row = (label, value) => ({label, value:String(value)});
const publicGrade = value => typeof value === 'string' && /^[A-Za-z][A-Za-z -]*$/.test(value) ? value : 'Unknown';

function equipped(unit) {
  const base = unit.weaponState?.loadout || unit.jonin?.equipmentLoadout || unit.sourceStudent?.equipmentLoadout;
  const active = equipmentById(unit.weaponState?.activeId);
  return equippedItems(active?.slot === 'weapon' ? {...base, weapon:active.id} : base);
}

function equipmentRows(battle, unit, items) {
  const slots = {weapon:'Weapon', head:'Head', body:'Body', hands:'Hands', feet:'Feet', accessory:'Accessory', tool:'Tool kit'};
  const rows = items.map(item => row(slots[item.slot] || 'Equipment', item.label));
  const capabilities = new Set(items.flatMap(item => item.capabilities));
  const supplies = unit.supplies || {};
  const other = (unit.equipment || []).filter(label => !capabilities.has(label) && !Object.hasOwn(supplies, label));
  if (other.length) rows.push(row('Equipped', other.join(' · ')));
  for (const [label, count] of Object.entries(supplies)) {
    if (Number.isSafeInteger(count) && count >= 0) rows.push(row(label, count));
  }
  if (battle?.carriedPacks?.[unit.id]) {
    for (const [id, count] of Object.entries(readyChartedPack(battle, unit.id) || {})) {
      const item = itemById(id);
      if (item && count > 0) rows.push(row(item.label, count));
    }
  }
  return rows;
}

function techniqueRows(battle, unit, items) {
  const student = unit.kind === 'genin';
  const learned = (student ? unit.sourceStudent?.visible?.techniques
    : unit.kind === 'jonin' ? unit.jonin?.knownTechniques || unit.knownTechniques : []) || [];
  const publicNames = new Set(learned);
  if (student) {
    publicNames.add('Straight Punch');
    for (const item of items) if (item.basicTechnique) publicNames.add(item.basicTechnique);
  }
  const entries = new Map();
  const owned = unit.actions || [];
  const available = owned.length && battle?.combatants ? getAvailableActions(unit, battle) : [];
  const menu = new Map(available.map(action => [action.id, action]));
  for (const raw of owned) {
    if (!raw?.label || raw.menu === 'Tactics' || student && !publicNames.has(raw.label)) continue;
    const action = menu.get(raw.id);
    entries.set(raw.label, {action:action || raw, live:Boolean(action)});
  }
  for (const name of learned) {
    if (typeof name === 'string' && name && !entries.has(name)) entries.set(name, {action:techniqueByLabel(name), live:false});
  }
  return Array.from(entries, ([name, {action, live}]) => {
    const rangeChoice = live && archiveRangeChoice(battle, action, 'Ally', name);
    return {
      id:action?.id || name, name, type:action?.type || action?.category || null, rank:action?.rank || null,
      cost:live && Number.isFinite(action.cost) ? action.cost : null,
      range:live && (action.targetType || action.chartedArea) ? techniqueTargetReadout(action).value : null,
      description:action?.description || null,
      ...(rangeChoice ? {rangeChoice} : {})
    };
  });
}

/** Personal combat record. Student assessments come exclusively from their revealed roster. */
export function fieldAllyArchive(battle, unit) {
  if (unit?.side !== 'ally') return null;
  const leader = unit.kind === 'jonin', student = unit.kind === 'genin';
  const visible = unit.sourceStudent?.visible;
  const rank = leader ? 'Jōnin' : student ? unit.sourceStudent?.rank || 'Genin' : unit.summonRank || null;
  const nature = leader ? unit.jonin?.affinity || (unit.affinityKnown && unit.affinity) : student ? visible?.affinity : null;
  const affinity = nature && nature !== 'Unknown' && nature !== 'Untested' ? nature : null;
  const specialty = leader ? unit.jonin?.specialty || null : null;
  const overview = [];
  for (const [keys, scores, grades] of [[DISCIPLINES, unit.disciplines, visible?.disciplines], [ATTRIBUTES, unit.stats, visible?.attributes]]) {
    for (const key of keys) {
      if (leader && Number.isFinite(scores?.[key])) overview.push(row(key, scores[key]));
      else if (student) overview.push(row(key, publicGrade(grades?.[key])));
    }
  }
  if (unit.role) overview.push(row('Role', unit.role));
  if (unit.summonSize) overview.push(row('Size', unit.summonSize));
  overview.push(row('Visible effects', conditionRows(unit).map(effect => effect.label).join(' · ') || 'None'));
  const chakra = Number.isFinite(unit.chakra) && Number.isFinite(unit.maxChakra) && unit.maxChakra > 0
    ? {label:'Chakra', value:Math.round(unit.chakra) + ' / ' + Math.round(unit.maxChakra),
      percentage:Math.max(0, Math.min(100, unit.chakra * 100 / unit.maxChakra))} : null;
  const items = equipped(unit);
  return {rank, affinity, specialty, chakra, overview,
    techniques:techniqueRows(battle, unit, items), equipment:equipmentRows(battle, unit, items)};
}
