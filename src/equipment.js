export const COMMAND_GEAR_SLOTS = ['weapon', 'head', 'body', 'hands', 'feet', 'accessory'];
export const EQUIPMENT_SLOTS = [...COMMAND_GEAR_SLOTS, 'tool'];

export const TOOL_KITS = [
  { id: 'standard-kunai-pouch', label: 'Kunai Kit', resource: 'Kunai', perKit: 6, art: 'kunai.webp' },
  { id: 'senbon-kit', label: 'Senbon Kit', resource: 'Senbon', perKit: 10, art: 'senbon.webp' },
  { id: 'shuriken-pouch', label: 'Shuriken Kit', resource: 'Shuriken', perKit: 8, art: 'shuriken.webp' }
];

const kitById = id => TOOL_KITS.find(kit => kit.id === id);

const WEARABLE_GEAR = [
  ['dawn-protector', 'Dawn Protector', 'head', 'tile-head.webp', 'Resolve', { Resolve: 2, Vitality: 1 }, 'A forehead plate that bears the Dawn emblem.'],
  ['scout-hood', 'Scout Hood', 'head', 'tile-hood.webp', 'Perception', { Perception: 2, Agility: 1 }, 'Light cloth that keeps the rain off.'],
  ['shinobi-vest', 'Shinobi Vest', 'body', 'tile-body.webp', 'Vitality', { Vitality: 3, Resolve: 1, Agility: -1 }, 'Padded fieldwear that leaves the arms free.'],
  ['scout-cloak', 'Scout Cloak', 'body', 'tile-cloak.webp', 'Agility', { Agility: 2, Perception: 1 }, 'A loose outer layer cut for movement.'],
  ['hand-wraps', 'Hand Wraps', 'hands', 'tile-hands.webp', 'Control', { Control: 2, Strength: 1 }, 'Close-fitting cloth wraps for field work.'],
  ['leather-gloves', 'Leather Gloves', 'hands', 'tile-gloves.webp', 'Strength', { Strength: 2, Resolve: 1 }, 'Protective gloves that leave the fingertips free.'],
  ['field-sandals', 'Field Sandals', 'feet', 'tile-feet.webp', 'Agility', { Agility: 2, Control: 1 }, 'Light shinobi footwear with wrapped ankles.'],
  ['trail-boots', 'Trail Boots', 'feet', 'tile-boots.webp', 'Vitality', { Vitality: 2, Resolve: 1 }, 'Enclosed boots for rough trails.'],
  ['travel-charm', 'Travel Charm', 'accessory', 'tile-accessory.webp', 'Chakra', { Chakra: 2, Control: 1 }, 'A small cloth charm tied to the belt.'],
  ['dawn-cord', 'Dawn Cord', 'accessory', 'tile-cord.webp', 'Resolve', { Resolve: 2, Perception: 1 }, 'A braided cord in village colors.']
];

// Recovered field gear is registered with the other wearables without being
// added to a new campaign's starting armory stock.
const CACHE_FIELD_GEAR = [
  ['weatherproof-cloak', 'Weatherproof Cloak', 'body', 'tile-weatherproof-cloak.webp', 'Agility', { Agility: 1, Perception: 1 }, {
    kind: 'recovery', resource: 'fatigue', amount: 1,
    description: 'Removes 1 extra fatigue from the wearer at the first Recovery stop where it can help. Once per mission across the squad.'
  }],
  ['trail-canteen', 'Trail Canteen', 'accessory', 'tile-trail-canteen.webp', 'Vitality', { Vitality: 1 }, {
    kind: 'recovery', resource: 'hp', amount: 3,
    description: 'Restores up to 3 extra HP to the wearer at the first Recovery stop where it can help. Once per mission across the squad. Cannot revive.'
  }],
  ['calico-scout-hood', 'Calico Scout Hood', 'head', 'tile-calico-scout-hood.webp', 'Perception', { Perception: 1, Agility: 1 }, {
    kind: 'check', skills: ['Tracking', 'Investigation'], amount: 4,
    description: 'Adds up to 4 percentage points to the wearer’s first Tracking or Investigation check. Once per mission across the squad.'
  }],
  ['silverleaf-hand-wraps', 'Silverleaf Hand Wraps', 'hands', 'tile-silverleaf-hand-wraps.webp', 'Control', { Control: 1, Strength: 1 }, {
    kind: 'check', skills: ['Field Medicine'], amount: 4,
    description: 'Adds up to 4 percentage points to the wearer’s first Field Medicine check. Once per mission across the squad.'
  }]
];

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
    art: 'tile-weapon.webp',
    statProfile: {
      primary: { label: 'Base power', value: 10, note: 'Basic Slash', isBasePower: true },
      attributeModifiers: { Perception: 2 },
      note: 'Enables compatible Sword techniques.'
    },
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
    art: 'tile-staff.webp',
    statProfile: {
      primary: { label: 'Base power', value: 9, note: 'Staff Strike', isBasePower: true },
      attributeModifiers: { Agility: 1, Resolve: 1 },
      note: 'Enables compatible Staff techniques.'
    },
    artRequired: true
  }
};

// Ordinary creator weapons; advanced weapon jutsu remain separately learned.
for (const [id,label,key,cap] of [
 ['chain-sickle','Chain & Sickle','Chain & Sickle','Chain & Sickle'],
 ['war-fan','War Fan','War Fan','War Fan'],
 ['chakra-blades','Chakra Blades','Chakra Blades','Chakra Blades']
]) EQUIPMENT_LIBRARY[id] = {
  id, label, slot: 'weapon', capabilities: [cap], familiarityKey: key,
  basicTechnique: label + ' Strike', supplyRule: null, art: `tile-${id}.webp`,
  description: 'Ordinary weapon handling. Advanced chakra techniques require separate training.',
  artRequired: false
};

for (const [id, label, slot, art, main, attributeModifiers, description] of WEARABLE_GEAR) {
  EQUIPMENT_LIBRARY[id] = {
    id, label, slot, art, description,
    capabilities: [],
    statProfile: {
      primary: { label: main, value: attributeModifiers[main], note: 'While equipped', isBasePower: false },
      attributeModifiers
    }
  };
}

for (const [id, label, slot, art, main, attributeModifiers, fieldPassive] of CACHE_FIELD_GEAR) {
  EQUIPMENT_LIBRARY[id] = {
    id, label, slot, art, description: fieldPassive.description,
    capabilities: [],
    fieldPassive,
    statProfile: {
      primary: { label: main, value: attributeModifiers[main], note: 'While equipped', isBasePower: false },
      attributeModifiers
    }
  };
}

export const DEFAULT_ARMORY_STOCK = {
  'standard-kunai-pouch': 4,
  'shuriken-pouch': 1,
  'senbon-kit': 1,
  'field-sword': 1,
  'field-staff': 1,
  ...Object.fromEntries(WEARABLE_GEAR.map(([id]) => [id, 1]))
};

export function defaultEquipmentLoadout() {
  return {
    ...Object.fromEntries(COMMAND_GEAR_SLOTS.map(slot => [slot, null])),
    tool: 'standard-kunai-pouch',
    toolCount: 1
  };
}

export function equipmentById(id) {
  return id && Object.hasOwn(EQUIPMENT_LIBRARY, id) ? EQUIPMENT_LIBRARY[id] : null;
}

export function equippedItems(loadout = {}) {
  return COMMAND_GEAR_SLOTS
    .map(slot => equipmentById(loadout?.[slot]))
    .concat(equipmentById(toolKitStack(loadout).id))
    .filter(Boolean);
}

export function toolKitStack(loadout) {
  const id = loadout?.tool;
  const count = loadout?.toolCount ?? 1;
  return kitById(id) && Number.isSafeInteger(count) && count > 0
    ? { id, count }
    : { id: null, count: 0 };
}

export function readyToolSupplies(loadout) {
  const { id, count } = toolKitStack(loadout);
  const kit = kitById(id);
  return kit ? { [kit.resource]: kit.perKit * count } : {};
}

export function loadoutAttributeModifiers(loadout) {
  const modifiers = {};
  for (const item of equippedItems(loadout)) {
    for (const [name, value] of Object.entries(item.statProfile?.attributeModifiers || {})) {
      modifiers[name] = (modifiers[name] || 0) + value;
    }
  }
  return modifiers;
}

export function gearStatChanges(beforeItem, afterItem) {
  const before = beforeItem?.statProfile;
  const after = afterItem?.statProfile;
  const changes = [];
  if (before?.primary?.isBasePower && after?.primary?.isBasePower) {
    changes.push(['Basic attack power', after.primary.value - before.primary.value]);
  }
  const beforeAttributes = before?.attributeModifiers || {};
  const afterAttributes = after?.attributeModifiers || {};
  for (const name of new Set([...Object.keys(afterAttributes), ...Object.keys(beforeAttributes)])) {
    changes.push([name, (afterAttributes[name] || 0) - (beforeAttributes[name] || 0)]);
  }
  return changes.filter(([, value]) => value !== 0);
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
  for (const slot of COMMAND_GEAR_SLOTS) {
    const item = equipmentById(next[slot]);
    if (!item || item.slot !== slot) next[slot] = null;
  }
  const stack = toolKitStack(next);
  return { ...next, tool: stack.id, toolCount: stack.count };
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

  // Earlier campaigns could receive creator or squad gear before a stock entry
  // was recorded. Count the items that already existed before stack quantities.
  const previousMembers = [run.jonin, ...(run.squad || [])];
  if (previousMembers.some(member => member?.equipmentLoadout?.toolCount === undefined)) {
    const occupied = Object.fromEntries((jonin.startingReserveEquipment || [])
      .filter(id => equipmentById(id))
      .map(id => [id, 1]));
    for (const member of [jonin, ...squad]) {
      const loadout = member.equipmentLoadout;
      for (const item of equippedItems(loadout)) {
        const copies = item.slot === 'tool' ? toolKitStack(loadout).count : 1;
        occupied[item.id] = (occupied[item.id] || 0) + copies;
      }
    }
    for (const [id, count] of Object.entries(occupied)) {
      armoryStock[id] = Math.max(armoryStock[id] || 0, count);
    }
  }
  return { ...run, armoryStock, jonin, squad };
}

export function allCharacterLoadouts(run) {
  if (!run) return [];
  return [
    { id: 'player-jonin', name: run.jonin?.name || 'Faceless Jonin', loadout: run.jonin?.equipmentLoadout || defaultEquipmentLoadout() },
    ...(run.squad || []).map(student => ({ id: student.id, name: student.name, loadout: student.equipmentLoadout || defaultEquipmentLoadout() }))
  ];
}

export function equippedCount(run, itemId) {
  const kit = kitById(itemId);
  return allCharacterLoadouts(run).reduce((count, entry) => {
    if (kit) {
      const stack = toolKitStack(entry.loadout);
      return count + (stack.id === itemId ? stack.count : 0);
    }
    return count + COMMAND_GEAR_SLOTS.filter(slot => entry.loadout?.[slot] === itemId).length;
  }, 0);
}

function characterLoadout(run, characterId) {
  return characterId === 'player-jonin'
    ? run?.jonin?.equipmentLoadout
    : run?.squad?.find(student => student.id === characterId)?.equipmentLoadout;
}

export function availableCount(run, itemId, characterId = null, slot = null) {
  const stock = run?.armoryStock?.[itemId] ?? 0;
  let used = equippedCount(run, itemId);
  if (characterId && slot) {
    const current = characterLoadout(run, characterId);
    if (slot === 'tool') {
      const stack = toolKitStack(current);
      if (stack.id === itemId) used -= stack.count;
    } else if (current?.[slot] === itemId) used -= 1;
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
  if (slot === 'tool') {
    return setToolKitStack(runInput, characterId, itemId, itemId ? 1 : 0);
  }
  const run = ensureEquipmentState(runInput);
  if (!COMMAND_GEAR_SLOTS.includes(slot)) return { run, ok: false, reason: 'Unknown equipment slot.' };
  const currentLoadout = characterLoadout(run, characterId);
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

export function setToolKitStack(runInput, characterId, itemId, count) {
  const run = ensureEquipmentState(runInput);
  const loadout = characterLoadout(run, characterId);
  if (!loadout) return { run, ok: false, reason: 'Character not found.' };
  if (!Number.isSafeInteger(count) || count < 0 || (count > 0 && !kitById(itemId))) {
    return { run, ok: false, reason: 'Choose a valid tool kit and quantity.' };
  }
  if (count > 0 && count > availableCount(run, itemId, characterId, 'tool')) {
    return { run, ok: false, reason: 'There are not enough free kits in the armory.' };
  }
  return {
    run: setCharacterLoadout(run, characterId, { ...loadout, tool: count ? itemId : null, toolCount: count }),
    ok: true,
    reason: null
  };
}

export function describeLoadout(loadout = {}) {
  const weapon = equipmentById(loadout.weapon);
  const { id, count } = toolKitStack(loadout);
  const tool = equipmentById(id);
  return {
    weapon: weapon?.label || 'None',
    tool: tool?.label || 'None',
    toolCount: count,
    readySupplies: readyToolSupplies(loadout),
    capabilities: equipmentCapabilities(loadout),
    supplyRules: equipmentSupplyRules(loadout),
    artRequired: equippedItems(loadout).some(item => item.artRequired)
  };
}
