import { CONDITIONS } from './combatConditions.js';

const row = (label, value) => ({label, value:String(value)});

/** Returns only observations recorded on this fighter by the player's squad. */
export function fieldAnalyzeRows(battle, unit) {
  const profile = unit.analyzedBy?.some(id => battle.combatants.some(actor => actor.side === 'ally' && actor.id === id)) && unit.bingoEntry;
  const profileRows = [];
  if (profile) {
    profileRows.push(row('Combat profile', [profile.role, profile.affinity].filter(Boolean).join(' · ') || 'Unclassified'));
    if (profile.strongestAttributes?.length) profileRows.push(row('Observed strengths', profile.strongestAttributes.join(', ')));
    if (profile.strongestDisciplines?.length) profileRows.push(row('Disciplines', profile.strongestDisciplines.join(', ')));
    if (profile.techniques?.length) profileRows.push(row('Recorded techniques', profile.techniques.join(', ')));
    if (profile.equipment?.length) profileRows.push(row('Recorded equipment', profile.equipment.join(', ')));
  }
  const scanRows = [];
  const scan = unit.analysisIntel?.ally;
  if (scan) {
    scanRows.push(row('Chakra at scan', scan.chakraBand));
    const conditions = (scan.conditions || []).map(id => CONDITIONS[id]?.label || id.replaceAll('-', ' '));
    scanRows.push(row('Effects at scan', conditions.join(', ') || 'None'));
    const estimates = Object.entries(scan.hitChances || {}).map(([name, chance]) => name + ' ' + chance + '%');
    if (estimates.length) scanRows.push(row('Hit chances at scan', estimates.join(', ')));
  }
  return {profileRows, scanRows, techniqueNames:profile?.techniques || []};
}

export function fieldAnalyzeValues(battle, unit) {
  const {profileRows, scanRows} = fieldAnalyzeRows(battle, unit);
  return Object.fromEntries([...profileRows, ...scanRows].map(({label, value}) => [label, value]));
}
