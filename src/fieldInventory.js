export const PROJECTILE_SUPPLY_DEFAULTS = {
  Kunai: 6,
  Shuriken: 8,
  Senbon: 10
};

export const PROJECTILE_ACTION_COSTS = {
  'ricochet-shuriken':{Shuriken:1},
  'projectile-multiplication':{Shuriken:1},
  'shuriken-volley': {Shuriken:5},
  'crossfire-pattern': {Shuriken:4},
  'shuriken-storm': {Shuriken:8},
  'kunai-throw': { Kunai: 1 },
  'kunai-feint': { Kunai: 1 },
  'shuriken-toss': { Shuriken: 1 },
  'shuriken-fan': { Shuriken: 3 },
  'senbon-throw': { Senbon: 1 },
  'senbon-pin': { Senbon: 1 },
  'double-needle': { Senbon: 2 },
  'poisoned-senbon': { Senbon: 1 }
};

export const FIELD_ITEM_LIBRARY = {
 'arsenal-packet':{id:'arsenal-packet',label:'Arsenal Packet (4 stored projectiles)',category:'Material',targetType:'self',effect:'material',description:'Four paid mundane small projectiles prepared for Weapon Scroll release. Pack ready with a Weapon Scroll before departure. One supply slot per packet; attacks consume whole packets. No regular-ammo refill or standalone use.'},
 'weapon-scroll':{id:'weapon-scroll',label:'Weapon Scroll',category:'Material',targetType:'self',effect:'material',description:'Reusable standard weapon-storage scroll. Pack it ready, then assign one owned reserve weapon in Supplies. Drawing does not create or refill ammunition. One supply slot.'},
 'wire-charge':{id:'wire-charge',label:'Trap Wire Charge',category:'Material',targetType:'self',effect:'material',description:'One paid charge for Wire Snare, Layered Trapline or Kill Zone; one supply slot.'},
 'anchor-tool':{id:'anchor-tool',label:'Trap Anchor',category:'Material',targetType:'self',effect:'material',description:'One paid trap anchor; each trap preparation consumes two. One supply slot.'},
 'caltrop-pouch':{id:'caltrop-pouch',label:'Caltrop Pouch',category:'Material',targetType:'self',effect:'material',description:'One personally packed pouch for Caltrop Scatter. One slot; consumed on placement.'},
  'flash-bomb':{id:'flash-bomb',label:'Flash Bomb',category:'Material',targetType:'self',effect:'material',description:'Flash Bomb Burst consumes one personally packed, ready bomb. One slot; no free refill or standalone use.'},
  'reserve-seal':{id:'reserve-seal',label:'Reserve Seal',category:'Material',targetType:'self',effect:'material',preparationOnly:true,description:'Consumed in Supplies when preparing Chakra Reserve. Not a recovery item; stores only your own Chakra.'},
  'packed-senbon':{id:'packed-senbon',label:'Senbon (puppet chamber)',category:'Material',targetType:'self',effect:'material',description:'One paid packed needle. Needle Chamber consumes three. One slot per needle; no free ammunition.'},
  'puppet-repair-kit':{id:'puppet-repair-kit',label:'Puppet Repair Kit',category:'Material',targetType:'self',effect:'material',description:'Field Rigging restores20 intact Integrity; village servicing restores50 including broken chassis. One kit per use.'},
  'basic-toxin-dose':{id:'basic-toxin-dose',label:'Basic Toxin Dose',category:'Material',targetType:'self',effect:'material',description:'Medical coating material. One packed dose per preparation; no free refills.'},
  'refined-toxin-dose':{id:'refined-toxin-dose',label:'Refined Toxin Dose',category:'Material',targetType:'self',effect:'material',description:'Advanced Medical coating material. One packed dose per preparation.'},
  'antidote':{id:'antidote',label:'Antidote',category:'Material',targetType:'self',effect:'material',description:'Broad Antitoxin Treatment consumes one packed antidote per selected ally.'},

  'marking-sachet':{id:'marking-sachet',label:'Marking Sachet',category:'Material',targetType:'self',effect:'material',description:'Dry marking powder for Dust Marker. One carried sachet and one pack slot per use.'},
  'paper-prop':{id:'paper-prop',label:'Paper Prop',category:'Material',targetType:'self',effect:'material',description:'A prepared paper strip for Paper Skitter. One carried prop and one pack slot per use.'},
  'bitterleaf-packet':{id:'bitterleaf-packet',label:'Bitterleaf Packet',category:'Material',targetType:'self',effect:'material',description:'Prepared field herb for Bitterleaf Flick. One pack slot per packet. Separate from quest silverleaf and ordinary Poison Doses.'},
  'herbal-pouch':{id:'herbal-pouch',label:'Herbal Pouch',category:'Material',targetType:'self',effect:'material',description:'Prepared nonlethal irritant blend for Herbal Irritant. Pack one slot per pouch; the technique spends one. Separate from medicinal silverleaf.'},
  'poison-dose':{id:'poison-dose',label:'Poison Dose',category:'Material',targetType:'self',effect:'material',description:'One ordinary weapon-coating dose. Poisoned Senbon consumes this and a senbon; not usable by itself.'},
  'field-medicine': {id:'field-medicine',label:'Field Medicine',category:'Recovery',targetType:'ally',effect:'heal',amount:70,description:'Restore 70 HP to a conscious ally.'},
  'concentrated-ration': {id:'concentrated-ration',label:'Concentrated Ration',category:'Recovery',targetType:'ally',effect:'chakra',amount:50,description:'Restore 50 Chakra to a conscious ally.'},
  'phoenix-medicine': {id:'phoenix-medicine',label:'Phoenix Medicine',category:'Recovery',targetType:'ally',effect:'heal',amount:150,description:'Restore 150 HP to a conscious ally. Does not revive fallen ninja.'},
  'sage-ration': {id:'sage-ration',label:'Sage Ration',category:'Recovery',targetType:'ally',effect:'chakra',amount:110,description:'Restore 110 Chakra to a conscious ally.'},
  'first-aid-kit': {
    id: 'first-aid-kit',
    label: 'First Aid Kit',
    category: 'Recovery',
    targetType: 'ally',
    effect: 'heal',
    amount: 38,
    description: 'Bandages and field medicine that restore a moderate amount of HP to one conscious ally.'
  },
  'chakra-ration': {
    id: 'chakra-ration',
    label: 'Chakra Ration',
    category: 'Recovery',
    targetType: 'ally',
    effect: 'chakra',
    amount: 28,
    description: 'A compact field ration that restores a moderate amount of Chakra to one conscious ally.'
  },
  'stabilizing-salve': {
    id: 'stabilizing-salve',
    label: 'Stabilizing Salve',
    category: 'Recovery',
    targetType: 'ally',
    effect: 'cleanse',
    description: 'A fast field treatment that clears the current Off-Balance or Disrupted condition.'
  },
  'smoke-bomb': {
    id: 'smoke-bomb',
    label: 'Smoke Bomb',
    category: 'Tactical',
    targetType: 'ally',
    effect: 'veil',
    description: 'Blanket an ally in smoke, causing their next incoming clean hit to be partially absorbed.'
  },
  'explosive-tag': {
    id: 'explosive-tag',
    label: 'Explosive Tag',
    category: 'Offense',
    targetType: 'enemy',
    effect: 'damage',
    amount: 24,
    accuracy: 92,
    description: 'Commit a prepared explosive tag against one enemy. The tag is consumed when the action is committed, even if it misses.'
  }
};

export const DEFAULT_FIELD_ITEM_COUNTS = {
  'first-aid-kit': 2,
  'chakra-ration': 2,
  'stabilizing-salve': 1,
  'smoke-bomb': 2,
  'explosive-tag': 2
};

export function itemById(id) {
  return id ? FIELD_ITEM_LIBRARY[id] || null : null;
}

export function createCombatItemInventory(run) {
  return {
    ...DEFAULT_FIELD_ITEM_COUNTS,
    ...(run?.fieldInventory?.items || {})
  };
}

export function projectileCostForAction(actionId) {
  return { ...(typeof actionId==='object'?(actionId.projectileCost||PROJECTILE_ACTION_COSTS[actionId.id]||{}):(PROJECTILE_ACTION_COSTS[actionId]||{})) };
}

export function defaultProjectileSupplies(equipmentCapabilities = []) {
  const capabilities = new Set(equipmentCapabilities || []);
  return Object.fromEntries(
    Object.entries(PROJECTILE_SUPPLY_DEFAULTS)
      .filter(([kind]) => capabilities.has(kind))
      .map(([kind, amount]) => [kind, amount])
  );
}

export function projectileShortage(supplies = {}, actionId) {
  const cost = projectileCostForAction(actionId);
  return Object.entries(cost)
    .filter(([kind, amount]) => (supplies?.[kind] || 0) < amount)
    .map(([kind, amount]) => ({ kind, needed: amount, available: supplies?.[kind] || 0 }));
}

export function spendProjectileSupply(supplies = {}, actionId) {
  const cost = projectileCostForAction(actionId);
  const next = { ...(supplies || {}) };
  for (const [kind, amount] of Object.entries(cost)) {
    next[kind] = Math.max(0, (next[kind] || 0) - amount);
  }
  return next;
}

export function projectileCostLabel(actionId) {
  const entries = Object.entries(projectileCostForAction(actionId));
  if (!entries.length) return null;
  return entries.map(([kind, amount]) => `${amount} ${kind}`).join(' + ');
}

export function itemRows(inventory = {}) {
  return Object.values(FIELD_ITEM_LIBRARY).map(item => ({
    ...item,
    quantity: Math.max(0, inventory?.[item.id] || 0)
  }));
}



