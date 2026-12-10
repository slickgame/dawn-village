import { equippedItems, equipmentById } from './equipment.js';
import { checkPreview, resolveCheck } from './fieldChecks.js';

export function snapshotFieldGear(actor) {
  const loadout = actor.jonin?.equipmentLoadout ?? actor.sourceStudent?.equipmentLoadout;
  return { fieldGearIds: equippedItems(loadout).filter(item => item.fieldPassive).map(item => item.id) };
}

function availablePassive(field, actor, eligible, planned = null) {
  if (!(actor?.hp > 0)) return null;
  // Use what the actor wore at deployment, never loot acquired on the road.
  const ids = actor.fieldGearIds ?? snapshotFieldGear(actor).fieldGearIds;
  return ids.map(equipmentById).find(item => item?.fieldPassive && eligible(item.fieldPassive)
    && !field?.fieldGearPassivesUsed?.[item.id] && !planned?.has(item.id)) ?? null;
}

function receipt(item, actor, details) {
  return { itemId: item.id, label: item.label, actorId: actor.id, kind: item.fieldPassive.kind, ...details };
}

export function recoveryGearPassive(field, actor, resource, remaining, planned) {
  if (!(remaining > 0)) return null;
  const item = availablePassive(field, actor,
    passive => passive.kind === 'recovery' && passive.resource === resource, planned);
  return item ? receipt(item, actor, { resource, amount: Math.min(remaining, item.fieldPassive.amount) }) : null;
}

export function recordFieldGearPassive(field, used) {
  if (!used || field.fieldGearPassivesUsed?.[used.itemId]) return;
  field.fieldGearPassivesUsed = { ...field.fieldGearPassivesUsed, [used.itemId]: used };
}

function checkPlan(field, actor, skill, options) {
  const base = checkPreview(actor, skill, options);
  const item = availablePassive(field, actor,
    passive => passive.kind === 'check' && passive.skills.includes(skill));
  if (!item) return { preview: base, options };
  const modified = { ...options, chanceBonus: (options.chanceBonus || 0) + item.fieldPassive.amount };
  const preview = checkPreview(actor, skill, modified);
  const amount = Math.min(item.fieldPassive.amount, Math.max(0, Number((preview.chance - base.chance).toFixed(3))));
  return { preview, options: modified, passive: receipt(item, actor, { skill, amount }) };
}

export function previewFieldGearCheck(field, actor, skill, options = {}) {
  const { preview, passive } = checkPlan(field, actor, skill, options);
  return passive ? { ...preview, gearPassive: passive } : preview;
}

export function resolveFieldGearCheck(field, seed, key, actor, skill, options = {}) {
  const plan = checkPlan(field, actor, skill, options);
  const result = resolveCheck(seed, key, actor, skill, plan.options);
  if (!plan.passive) return result;
  recordFieldGearPassive(field, plan.passive);
  return { ...result, gearPassive: plan.passive };
}
