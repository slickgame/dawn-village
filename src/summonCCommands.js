// v83: user-approved physical controls; existing costs and fallback retained.
import { C_RANK_CONTROL_RULES, previewSummonControl } from './summonControl.js';
import { formationBandOf, formationPlanForAction } from './formation.js';
export const C_CONTROL_GATES = Object.freeze({});
const command = row => Object.freeze({ handSigns: 0, ...row });
function control(id) {
  const r = C_RANK_CONTROL_RULES[id];
  const description = r.effect === 'pull' ? 'Pull one enemy band toward Front; Delay 10 when movement is blocked. Base application 75; recipient resistance and size apply. Shares Rescue cooldown.'
    : r.effect === 'bind' ? `Bind for one target turn: movement only. Base application ${r.baseApplication}${r.poisonedBonus ? ' (+10 against Poisoned recipient)' : ''}; independent physical Bind strength. Normal delivery defenses apply.`
    : r.effect === 'rescue' ? 'Move one willing conscious other ally one band toward Back. No formation recovery. Shares Tongue Pull cooldown.'
    : 'Advance at most one band toward Front for no formation recovery. If Front is reached, strike the first legal frontmost enemy at Power 6 / Accuracy 84 as part of this action. Pays 2 Chakra once.';
  return command({ id, label: r.name, category: 'Tactics', type: 'Tactics', cost: r.cost,
    cooldown: r.cooldown, cooldownKey: r.cooldownKey, targetType: r.target,
    formula: 'support', pose: r.effect === 'advance' || r.target === 'enemy' ? 'attack' : 'idle',
    effect: 'summon-control', basePower: 0,
    tags: ['Summon', 'Formation', ...(r.range === 'Contact' ? ['Contact'] : ['Ranged'])],
    ...(r.baseApplication == null ? {} : { baseApplication: r.baseApplication }), description });
}
export const C_RANK_SUMMON_ACTIONS = Object.freeze({
  'SUM-002': Object.freeze([
    control('gamae-rescue-tongue'),
    command({ id: 'gamae-tongue-lash', label: 'Tongue Lash', category: 'Taijutsu', type: 'Taijutsu', cost: 0, cooldown: 0,
      targetType: 'enemy', formula: 'taijutsu', pose: 'attack', basePower: 7, accuracyBase: 82,
      tags: ['Taijutsu', 'Ranged', 'Summon'], description: 'A ranged tongue strike: Power 7 / Accuracy 82. No status rider.' }),
    control('gamae-tongue-pull'), control('gamae-tongue-snare')
  ]),
  'SUM-008': Object.freeze([
    command({ id: 'seki-venom-fang', label: 'Venom Fang', category: 'Taijutsu', type: 'Taijutsu', cost: 0, cooldown: 1,
      targetType: 'enemy', formula: 'taijutsu', pose: 'attack', basePower: 8, accuracyBase: 86,
      tags: ['Taijutsu', 'Contact', 'Summon'], debuff: { label: 'Poison', baseChance: 55, options: { turns: 3, tier: 1, tickDamage: 3 } },
      description: 'A Contact bite: Power 8 / Accuracy 86; 55% base chance of Poison I for three target turns. Normal screening and defenses apply.' }),
    control('seki-coiling-advance'), control('seki-constricting-coil')
  ])
});
export const C_ADVANCE_STRIKE = command({ id: 'seki-coiling-advance-hit', label: 'Coiling Advance',
  category: 'Taijutsu', type: 'Taijutsu', cost: 0, cooldown: 0, targetType: 'enemy', formula: 'taijutsu',
  pose: 'attack', basePower: 6, accuracyBase: 84, tags: ['Taijutsu', 'Contact', 'Summon'],
  description: 'Internal continuation of the already-paid Coiling Advance. Not a separate command.' });
export const isCCommand = (actor, id) => !!C_RANK_SUMMON_ACTIONS[actor?.summonId]?.some(a => a.id === id);
export const cCommand = (actor, id) => C_RANK_SUMMON_ACTIONS[actor?.summonId]?.find(a => a.id === id) || null;
export const cTargetable = actor => !!actor && actor.hp > 0 && actor.targetable !== false && actor.hidden !== true && !Number(actor.conditions?.hidden?.remaining || 0);

// Upgrade only a placeholder/complete saved kit, never a forced single-action
// list or a pending cast. Preserve all resources, cooldowns and paid state.
export function upgradeCActor(actor) {
  const kit = C_RANK_SUMMON_ACTIONS[actor?.summonId];
  if (actor?.kind !== 'summon' || !kit || !actor.actions?.some(a => a.id === 'summon-hold') || actor.summonKitVersion === 'v83-physical-control') return actor;
  const hold = actor.actions.find(a => a.id === 'summon-hold');
  const extras = actor.actions.filter(a => a.id !== 'summon-hold' && !kit.some(row => row.id === a.id));
  return { ...actor, summonKitVersion: 'v83-physical-control', actions: [...kit.map(a => structuredClone(a)), ...extras, { ...hold }],
    summonPassives: [...new Set([...(actor.summonPassives || []), actor.summonId === 'SUM-002' ? 'amphibious-leap' : 'low-profile'])] };
}
export function upgradeCState(state) {
  if (!state?.combatants) return state;
  let changed = false;
  const combatants = state.combatants.map(a => { const b = upgradeCActor(a); changed ||= b !== a; return b; });
  return changed ? { ...state, combatants } : state;
}
export function advanceTarget(state, actor, destination = formationBandOf(actor)) {
  if (destination !== 'Front') return null;
  const moved = { ...actor, formationBand: destination };
  return state.combatants.find(t => ['ally', 'enemy'].includes(t.side) && t.side !== actor.side && cTargetable(t)
    && formationPlanForAction(state, moved, C_ADVANCE_STRIKE, t).legal) || null;
}
export function controlPreview(state, actor, id, targetId) {
  const p = previewSummonControl(state, actor.id, id, targetId);
  return p.legal ? p : null;
}
