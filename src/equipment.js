export const EQUIPMENT_SLOTS = ['weapon', 'tool'];

export const EQUIPMENT_LIBRARY = {
  'standard-kunai-pouch': {
    id: 'standard-kunai-pouch',
    label: 'Standard Kunai Pouch',
    slot: 'tool',
    capabilities: ['Kunai'],
    familiarityKey: 'Kunai',
    basicTechnique: 'Kunai Throw',
    supplyRule: {
      resource: 'Kunai',
      mode: 'conditional',
      description: 'Thrown kunai consume one carried kunai. Retained melee/stabbing use does not consume the weapon.'
    },
    description: 'A standard field pouch with ordinary kunai. Kunai are persistent while retained in hand, but thrown techniques consume carried supply.',
    artRequired: false
  },
  'shuriken-pouch': {
    id: 'shuriken-pouch',
    label: 'Shuriken Pouch',
    slot: 'tool',
    capabilities: ['Shuriken'],
    familiarityKey: 'Shuriken',
    basicTechnique: 'Shuriken Toss',
    supplyRule: {
      resource: 'Shuriken',
      mode: 'projectile',
      description: 'Throwing shuriken consumes carried supply.'
    },
    description: 'A compact pouch of standard shuriken for ranged Weapon Arts. Throws consume carried shuriken.',
    artRequired: false
  },
  'senbon-kit': {
    id: 'senbon-kit',
    label: 'Senbon Kit',
    slot: 'tool',
    capabilities: ['Senbon'],
    familiarityKey: 'Senbon',
    basicTechnique: 'Senbon Throw',
    supplyRule: {
      resource: 'Senbon',
      mode: 'projectile',
      description: 'Thrown senbon consume carried supply.'
    },
    description: 'A protected needle case for precise senbon attacks. Thrown senbon consume carried supply.',
    artRequired: false
  },
  'field-sword': {
    id: 'field-sword',
    label: 'Field Sword',
    slot: 'weapon',
    capabilities: ['Sword'],
    familiarityKey: 'Blade',
    basicTechnique: 'Basic Slash',
    supplyRule: null,
    description: 'A practical one-handed field sword. Enables basic Kenjutsu and compatible learned sword techniques without being consumed by ordinary attacks.',
    artRequired: true
  },
  'field-staff': {
    id: 'field-staff',
    label: 'Field Staff',
    slot: 'weapon',
    capabilities: ['Staff'],
    familiarityKey: 'Staff',
    basicTechnique: 'Staff Strike',
    supplyRule: null,
    description: 'A durable combat staff. Enables basic staff Weapon Arts and compatible learned techniques without being consumed by ordinary attacks.',
    artRequired: true
  }
};

// Ordinary creator weapons; advanced weapon jutsu remain separately learned.
for (const [id,label,key,cap] of [
 ['chain-sickle','Chain & Sickle','Chain & Sickle','Chain & Sickle'],
 ['war-fan','War Fan','War Fan','War Fan'],
 ['chakra-blades','Chakra Blades','Chakra Blades','Chakra Blades']
]) EQUIPMENT_LIBRARY[id]={id,label,slot:'weapon',capabilities:[cap],familiarityKey:key,basicTechnique:label+' Strike',supplyRule:null,description:'Ordinary weapon handling. Advanced chakra techniques require separate training.',artRequired:false};

export const DEFAULT_ARMORY_STOCK = {
  'standard-kunai-pouch': 4,
  'shuriken-pouch': 1,
  'senbon-kit': 1,
  'field-sword': 1,
  'field-staff': 1
};

export function defaultEquipmentLoadout() {
  return { weapon: null, tool: 'standard-kunai-pouch' };
}

export function equipmentById(id) {
  return id ? EQUIPMENT_LIBRARY[id] || null : null;
}

export function equippedItems(loadout = {}) {
  return EQUIPMENT_SLOTS
    .map(slot => equipmentById(loadout?.[slot]))
    .filter(Boolean);
}

export function equipmentCapabilities(loadout = {}) {
  return [...new Set(equippedItems(loadout).flatMap(item => item.capabilities || []))];
}

export function equipmentLabels(loadout = {}) {
  return equippedItems(loadout).map(item => item.label);
}

export function equipmentSupplyRules(loadout = {}) {
  return equippedItems(loadout)
    .filter(item => item.supplyRule)
    .map(item => ({ itemId: item.id, itemLabel: item.label, ...item.supplyRule }));
}

export function basicEquipmentTechniqueLabels(loadout = {}) {
  return equippedItems(loadout).map(item => item.basicTechnique).filter(Boolean);
}

export function equipmentFamiliarityKeys(loadout = {}) {
  return equippedItems(loadout).map(item => item.familiarityKey).filter(Boolean);
}

function normalizeLoadout(loadout) {
  const next = { ...defaultEquipmentLoadout(), ...(loadout || {}) };
  for (const slot of EQUIPMENT_SLOTS) {
    const item = equipmentById(next[slot]);
    if (!item || item.slot !== slot) next[slot] = slot === 'tool' ? 'standard-kunai-pouch' : null;
  }
  return next;
}

export function ensureEquipmentState(run) {
  if (!run) return run;
  const armoryStock = { ...DEFAULT_ARMORY_STOCK, ...(run.armoryStock || {}) };
  const jonin = {
    ...run.jonin,
    equipmentLoadout: normalizeLoadout(run.jonin?.equipmentLoadout)
  };
  const squad = (run.squad || []).map(student => ({
    ...student,
    equipmentLoadout: normalizeLoadout(student.equipmentLoadout)
  }));
  return { ...run, armoryStock, jonin, squad };
}

export function allCharacterLoadouts(run) {
  if (!run) return [];
  return [
    { id: 'player-jonin', name: 'Faceless Jonin', loadout: run.jonin?.equipmentLoadout || defaultEquipmentLoadout() },
    ...(run.squad || []).map(student => ({ id: student.id, name: student.name, loadout: student.equipmentLoadout || defaultEquipmentLoadout() }))
  ];
}

export function equippedCount(run, itemId) {
  return allCharacterLoadouts(run).reduce((count, entry) => {
    return count + EQUIPMENT_SLOTS.filter(slot => entry.loadout?.[slot] === itemId).length;
  }, 0);
}

export function availableCount(run, itemId, characterId = null, slot = null) {
  const stock = run?.armoryStock?.[itemId] ?? 0;
  let used = equippedCount(run, itemId);
  if (characterId && slot) {
    const current = characterId === 'player-jonin'
      ? run?.jonin?.equipmentLoadout?.[slot]
      : run?.squad?.find(student => student.id === characterId)?.equipmentLoadout?.[slot];
    if (current === itemId) used -= 1;
  }
  return Math.max(0, stock - used);
}

export function equipmentOptionsFor(run, characterId, slot) {
  const options = Object.values(EQUIPMENT_LIBRARY)
    .filter(item => item.slot === slot)
    .map(item => ({ ...item, available: availableCount(run, item.id, characterId, slot) }));
  return [{ id: '', label: 'None', slot, available: Infinity, description: 'Leave this slot empty.' }, ...options];
}

function setCharacterLoadout(run, characterId, loadout) {
  if (characterId === 'player-jonin') {
    return { ...run, jonin: { ...run.jonin, equipmentLoadout: loadout } };
  }
  return {
    ...run,
    squad: run.squad.map(student => student.id === characterId ? { ...student, equipmentLoadout: loadout } : student)
  };
}

export function equipItem(runInput, characterId, slot, itemId) {
  const run = ensureEquipmentState(runInput);
  if (!EQUIPMENT_SLOTS.includes(slot)) return { run, ok: false, reason: 'Unknown equipment slot.' };
  const currentLoadout = characterId === 'player-jonin'
    ? run.jonin?.equipmentLoadout
    : run.squad.find(student => student.id === characterId)?.equipmentLoadout;
  if (!currentLoadout) return { run, ok: false, reason: 'Character not found.' };

  if (!itemId) {
    return { run: setCharacterLoadout(run, characterId, { ...currentLoadout, [slot]: null }), ok: true, reason: null };
  }

  const item = equipmentById(itemId);
  if (!item || item.slot !== slot) return { run, ok: false, reason: 'That item does not fit this slot.' };
  if (availableCount(run, itemId, characterId, slot) <= 0 && currentLoadout[slot] !== itemId) {
    return { run, ok: false, reason: `${item.label} is already assigned to another squad member.` };
  }

  return { run: setCharacterLoadout(run, characterId, { ...currentLoadout, [slot]: itemId }), ok: true, reason: null };
}

export function describeLoadout(loadout = {}) {
  const weapon = equipmentById(loadout.weapon);
  const tool = equipmentById(loadout.tool);
  return {
    weapon: weapon?.label || 'None',
    tool: tool?.label || 'None',
    capabilities: equipmentCapabilities(loadout),
    supplyRules: equipmentSupplyRules(loadout),
    artRequired: equippedItems(loadout).some(item => item.artRequired)
  };
}
