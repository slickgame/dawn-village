// Deterministic samples of the fieldTreasure and carriedSupplies decisions.
// The three design reviews share one disposable route and never touch a campaign save.
export const TIERS = ['Bronze', 'Silver', 'Gold'];
export const SQUAD = [
  {id:'akira', name:'Akira Ibara', rank:'Genin', appearance:'ren', hp:114, maxHp:143, capacity:6},
  {id:'sumi', name:'Sumi Aven', rank:'Genin', appearance:'nobu', hp:157, maxHp:157, capacity:6},
  {id:'yuzu', name:'Yuzu Kaji', rank:'Genin', appearance:'kiko', hp:162, maxHp:162, capacity:6},
  {id:'rin', name:'Rin', rank:'Jōnin', appearance:'rin', hp:231, maxHp:231, capacity:8}
].map(person => ({
  ...person,
  portrait:'/images/field-first-aid/a2/' + person.appearance + '-' + (person.hp < person.maxHp ? 'injured' : 'neutral') + '.webp'
}));

export const ITEMS = {
  'first-aid-kit': {label:'First Aid Kit', description:'Restores 38 HP to a conscious ally.'},
  'chakra-ration': {label:'Chakra Ration', description:'Restores 28 chakra to a conscious ally.'},
  'field-medicine': {label:'Field Medicine', description:'Restores 70 HP to a conscious ally.'},
  'concentrated-ration': {label:'Concentrated Ration', description:'Restores 50 chakra to a conscious ally.'},
  'smoke-bomb': {label:'Smoke Bomb', description:'Smoke partially absorbs the next clean hit against an ally.'}
};

// One possible drop from each live D-rank chest table.
const drops = {
  Bronze:{'first-aid-kit':1},
  Silver:{'first-aid-kit':1, 'chakra-ration':1},
  Gold:{'field-medicine':1, 'concentrated-ration':1}
};

export function art(tier, kind) {
  return '/images/treasure/' + tier.toLowerCase() + '-' + kind + '.webp';
}

const count = items => Object.values(items).reduce((sum, n) => sum + n, 0);
const person = id => SQUAD.find(member => member.id === id && member.hp > 0);
const freshStop = () => ({phase:'setup', actorId:'sumi', carrierId:'akira', discard:{}, loot:{}, receipt:null, keyBefore:null, keyAfter:null});

function atStop(state, stop, data) {
  return {...state, ...data, stop, stops:{...state.stops, [stop]:data}};
}

export function makeState({tier='Bronze', stop='chest', scenario='standard', ring} = {}) {
  if (!TIERS.includes(tier)) tier = 'Bronze';
  if (stop !== 'key') stop = 'chest';
  if (!['standard','missing','full'].includes(scenario)) scenario = 'standard';
  const initialRing = {Bronze:1, Silver:1, Gold:0, [tier]:scenario === 'missing' ? 0 : 1, ...ring};
  const packs = {
    akira:{'first-aid-kit':1, 'chakra-ration':1},
    sumi:{'chakra-ration':2, 'smoke-bomb':2, 'first-aid-kit':2},
    yuzu:{'smoke-bomb':1, 'chakra-ration':1},
    rin:{'field-medicine':1, 'chakra-ration':2}
  };
  if (scenario === 'full') {
    for (const member of SQUAD) {
      const pack = packs[member.id];
      pack['chakra-ration'] += member.capacity - count(pack);
    }
  }
  const stops = {chest:freshStop(), key:freshStop()};
  return atStop({tier, scenario, ring:initialRing, packs, stops}, stop, stops[stop]);
}

export function packInfo(state, id) {
  const capacity = person(id)?.capacity || 0;
  const used = count(state.packs[id] || {});
  const needed = count(state.loot);
  const freed = id === state.carrierId ? count(state.discard) : 0;
  const free = capacity - used;
  const shortfall = Math.max(0, needed - free - freed);
  return {used, capacity, free, needed, freed, shortfall,
    canPack:state.phase === 'packing' && capacity > 0 && needed > 0 && !shortfall};
}

function finish(state, title, text, status, items = {}, discarded = {}) {
  const current = state.stops[state.stop];
  const skipped = status === 'left-key' || status === 'left-chest';
  const receipt = {
    title, text, status, items, discard:discarded,
    actorId:skipped ? null : current.actorId,
    carrierId:status === 'packed' ? current.carrierId : null,
    keyBefore:current.keyBefore ?? state.ring[state.tier],
    keyAfter:current.keyAfter ?? state.ring[state.tier]
  };
  return atStop(state, state.stop, {...current, phase:'result', receipt});
}

export function act(state, action) {
  const {type, id} = action;
  const {stop, tier, phase} = state;
  const current = state.stops[stop];
  if (type === 'reset') return makeState({tier, scenario:state.scenario, stop});
  if (type === 'switch-stop') {
    const next = action.stop;
    return next !== stop && (next === 'chest' || next === 'key') ? atStop(state, next, state.stops[next]) : state;
  }
  if (phase === 'setup') {
    if (type === 'actor' && person(id)) return atStop(state, stop, {...current, actorId:id});
    if (type === 'skip') {
      return stop === 'chest'
        ? finish(state, 'Chest left unopened', 'The chest stays at the training ground. Your keys are unchanged.', 'left-chest')
        : finish(state, 'Key left behind', 'The loose key stays at the training ground. Your keys are unchanged.', 'left-key');
    }
    const actor = person(state.actorId);
    if (!actor) return state;
    const keyBefore = state.ring[tier];
    if (type === 'collect-key' && stop === 'key') {
      const keyAfter = keyBefore + 1;
      const next = atStop({...state, ring:{...state.ring, [tier]:keyAfter}}, stop, {...current, keyBefore, keyAfter});
      return finish(next, tier + ' Key collected', actor.name + ' adds one ' + tier + ' Key to the shared ring.', 'collected-key');
    }
    if (type === 'open' && stop === 'chest' && keyBefore > 0) {
      const keyAfter = keyBefore - 1;
      return atStop({...state, ring:{...state.ring, [tier]:keyAfter}}, stop,
        {...current, phase:'packing', loot:{...drops[tier]}, keyBefore, keyAfter});
    }
    return state;
  }
  if (phase !== 'packing') return state;
  if (type === 'carrier' && id !== current.carrierId && person(id)) return atStop(state, stop, {...current, carrierId:id, discard:{}});
  if (type === 'leave-loot') return finish(state, 'Contents left behind', 'The supplies stay in the cache. The ' + tier + ' Key was spent when the chest opened.', 'left-loot');
  const carrier = person(current.carrierId);
  if (!carrier) return state;
  const pack = state.packs[carrier.id];
  if (type === 'discard') {
    const {item, quantity} = action;
    if (!Object.hasOwn(pack, item) || !Number.isSafeInteger(quantity) || quantity < 0 || quantity > pack[item]) return state;
    const discard = {...current.discard};
    if (quantity > 0) discard[item] = quantity;
    else delete discard[item];
    return atStop(state, stop, {...current, discard});
  }
  if (type === 'pack' && packInfo(state, carrier.id).canPack) {
    const updated = {...pack};
    for (const [item, amount] of Object.entries(state.discard)) {
      updated[item] -= amount;
      if (!updated[item]) delete updated[item];
    }
    for (const [item, amount] of Object.entries(state.loot)) updated[item] = (updated[item] || 0) + amount;
    const next = {...state, packs:{...state.packs, [carrier.id]:updated}};
    const list = items => Object.entries(items).map(([item,n]) => ITEMS[item].label + ' ×' + n).join(' · ');
    const swap = count(state.discard) ? ' Left at the cache: ' + list(state.discard) + '.' : '';
    return finish(next, 'Supplies packed', carrier.name + ' packs ' + list(state.loot) + '.' + swap, 'packed', {...state.loot}, {...state.discard});
  }
  return state;
}
