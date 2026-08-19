export const COMBAT_ACTIONS = [
  { id: 'strike', label: 'Strike', pose: 'taijutsu', cost: 0, description: 'Reliable close-range taijutsu attack.' },
  { id: 'technique', label: 'Chakra Technique', pose: 'ninjutsu', cost: 12, description: 'Spend chakra for a stronger ninjutsu attack.' },
  { id: 'genjutsu', label: 'Disrupt', pose: 'ninjutsu', cost: 10, description: 'Pressure the target with genjutsu and weaken its next attack.' },
  { id: 'tool', label: 'Ninja Tool', pose: 'ranged', cost: 0, description: 'Attack at range using the fighter’s tool familiarity.' },
  { id: 'guard', label: 'Guard', pose: 'idle', cost: 0, description: 'Halve the next incoming hit and recover chakra.' }
];

const PRIORITY_VALUE = { Weak: 64, Standard: 72, Strong: 82, Exceptional: 92 };
const DISCIPLINE_KEYS = ['Ninjutsu', 'Taijutsu', 'Genjutsu'];

const ENEMY_TEMPLATES = [
  { id: 'road-scout', name: 'Roadside Scout', role: 'Scout', stats: { Vitality: 44, Strength: 43, Agility: 58, Chakra: 39, Control: 43, Perception: 55, Resolve: 45 }, disciplines: { Ninjutsu: 42, Taijutsu: 52, Genjutsu: 38 }, tool: 61 },
  { id: 'road-bruiser', name: 'Roadside Bruiser', role: 'Bruiser', stats: { Vitality: 58, Strength: 61, Agility: 40, Chakra: 35, Control: 38, Perception: 42, Resolve: 54 }, disciplines: { Ninjutsu: 35, Taijutsu: 65, Genjutsu: 30 }, tool: 38 },
  { id: 'road-trickster', name: 'Roadside Trickster', role: 'Trickster', stats: { Vitality: 46, Strength: 39, Agility: 51, Chakra: 54, Control: 58, Perception: 52, Resolve: 48 }, disciplines: { Ninjutsu: 58, Taijutsu: 40, Genjutsu: 61 }, tool: 46 }
];

function clamp(value, min = 0, max = 9999) {
  return Math.max(min, Math.min(max, value));
}

function priorityStat(jonin, key) {
  return PRIORITY_VALUE[jonin?.priorities?.[key]] || 72;
}

function maxTool(student) {
  return Math.max(35, ...Object.values(student?.hidden?.toolFamiliarity || {}));
}

function makeAllyFromStudent(student) {
  const stats = { ...(student.hidden?.attributes || {}) };
  const disciplines = { ...(student.hidden?.disciplineAptitudes || {}) };
  const maxHp = Math.round(70 + (stats.Vitality || 48) * 1.7);
  const maxChakra = Math.round(25 + (stats.Chakra || 48) * 1.1);
  return {
    id: student.id,
    side: 'ally',
    kind: 'genin',
    name: student.name,
    role: 'Genin',
    sourceStudent: student,
    stats,
    disciplines,
    tool: maxTool(student),
    coreTrait: student.hidden?.coreTrait || 'Unknown',
    hp: maxHp,
    maxHp,
    chakra: maxChakra,
    maxChakra,
    guarding: false,
    weakened: 0,
    pose: 'idle'
  };
}

function makeJonin(jonin) {
  const stats = Object.fromEntries([
    'Vitality', 'Strength', 'Agility', 'Chakra', 'Control', 'Perception', 'Resolve'
  ].map(key => [key, priorityStat(jonin, key)]));
  const disciplines = Object.fromEntries(DISCIPLINE_KEYS.map(key => [key, 68]));
  if (jonin?.secondary) disciplines[jonin.secondary] = 80;
  if (jonin?.primary) disciplines[jonin.primary] = 92;
  const maxHp = Math.round(80 + stats.Vitality * 1.8);
  const maxChakra = Math.round(35 + stats.Chakra * 1.2);
  return {
    id: 'player-jonin', side: 'ally', kind: 'jonin', name: 'Faceless Jonin', role: `${jonin?.primary || 'Ninja'} Sensei`,
    jonin, stats, disciplines, tool: jonin?.specialty === 'Ninja Tools' ? 92 : 72,
    coreTrait: null, hp: maxHp, maxHp, chakra: maxChakra, maxChakra,
    guarding: false, weakened: 0, pose: 'idle'
  };
}

function makeEnemy(template, index) {
  const stats = { ...template.stats };
  const maxHp = Math.round(62 + stats.Vitality * 1.55);
  const maxChakra = Math.round(20 + stats.Chakra * 0.95);
  return {
    id: `${template.id}-${index}`,
    side: 'enemy', kind: 'enemy', name: template.name, role: template.role,
    stats, disciplines: { ...template.disciplines }, tool: template.tool,
    hp: maxHp, maxHp, chakra: maxChakra, maxChakra,
    guarding: false, weakened: 0, pose: 'idle'
  };
}

function initiative(actor) {
  return (actor.stats.Agility || 0) + (actor.stats.Perception || 0) * 0.35 + Math.random() * 8;
}

function living(combatants, side) {
  return combatants.filter(c => c.side === side && c.hp > 0);
}

function winnerFor(combatants) {
  if (!living(combatants, 'enemy').length) return 'ally';
  if (!living(combatants, 'ally').length) return 'enemy';
  return null;
}

function rebuildOrder(combatants) {
  return combatants.filter(c => c.hp > 0).sort((a, b) => initiative(b) - initiative(a)).map(c => c.id);
}

export function createCombat(run) {
  const combatants = [makeJonin(run.jonin), ...run.squad.map(makeAllyFromStudent), ...ENEMY_TEMPLATES.map(makeEnemy)];
  const order = rebuildOrder(combatants);
  return normalizeTurn({
    combatants,
    order,
    turnIndex: 0,
    round: 1,
    winner: null,
    log: ['A small group of road thieves blocks the patrol route. This M3 encounter is a non-persistent combat test.'],
    lastImpulse: null
  });
}

export function getCurrentActor(state) {
  if (!state || state.winner) return null;
  const id = state.order[state.turnIndex];
  return state.combatants.find(c => c.id === id && c.hp > 0) || null;
}

function normalizeTurn(state) {
  let next = { ...state };
  const winner = winnerFor(next.combatants);
  if (winner) return { ...next, winner };

  let safety = 0;
  while (safety++ < 30) {
    if (next.turnIndex >= next.order.length) {
      next = {
        ...next,
        round: next.round + 1,
        order: rebuildOrder(next.combatants),
        turnIndex: 0
      };
    }
    const id = next.order[next.turnIndex];
    const actor = next.combatants.find(c => c.id === id);
    if (actor?.hp > 0) return next;
    next = { ...next, turnIndex: next.turnIndex + 1 };
  }
  return next;
}

function actionById(id) {
  return COMBAT_ACTIONS.find(a => a.id === id) || COMBAT_ACTIONS[0];
}

function attackValue(actor, actionId) {
  const s = actor.stats;
  const d = actor.disciplines;
  if (actionId === 'strike') return 8 + s.Strength * 0.22 + (d.Taijutsu || 45) * 0.12;
  if (actionId === 'technique') return 12 + s.Chakra * 0.22 + s.Control * 0.16 + (d.Ninjutsu || 45) * 0.12;
  if (actionId === 'tool') return 7 + s.Agility * 0.14 + actor.tool * 0.16;
  if (actionId === 'genjutsu') return 4 + s.Control * 0.08 + (d.Genjutsu || 45) * 0.08;
  return 0;
}

function chooseTarget(state, side, preferredId = null) {
  const candidates = living(state.combatants, side);
  if (!candidates.length) return null;
  const preferred = candidates.find(c => c.id === preferredId);
  return preferred || candidates[Math.floor(Math.random() * candidates.length)];
}

function canUse(actor, actionId) {
  const action = actionById(actionId);
  return actor.chakra >= action.cost;
}

export function getAvailableActions(actor) {
  return COMBAT_ACTIONS.map(action => ({ ...action, disabled: !actor || !canUse(actor, action.id) }));
}

function impulseOverride(actor, chosenAction, state) {
  if (actor.kind !== 'genin' || Math.random() >= 0.14) return null;
  const lowAlly = living(state.combatants, 'ally').some(a => a.hp / a.maxHp < 0.35);
  let override = null;
  switch (actor.coreTrait) {
    case 'Protective': if (lowAlly) override = 'guard'; break;
    case 'Reckless': override = 'strike'; break;
    case 'Cautious': override = 'guard'; break;
    case 'Competitive':
    case 'Ambitious':
    case 'Proud': override = actor.chakra >= 12 ? 'technique' : 'strike'; break;
    case 'Independent': override = 'tool'; break;
    case 'Curious': override = actor.chakra >= 10 ? 'genjutsu' : 'tool'; break;
    default: break;
  }
  if (!override || override === chosenAction || !canUse(actor, override)) return null;
  return override;
}

function resolveAction(state, actorId, requestedActionId, preferredTargetId, impulse = false) {
  const actor = state.combatants.find(c => c.id === actorId);
  if (!actor || actor.hp <= 0) return state;
  const action = actionById(canUse(actor, requestedActionId) ? requestedActionId : 'strike');
  const targetSide = actor.side === 'ally' ? 'enemy' : 'ally';
  const target = action.id === 'guard' ? null : chooseTarget(state, targetSide, preferredTargetId);
  if (action.id !== 'guard' && !target) return state;

  const nextCombatants = state.combatants.map(c => ({ ...c }));
  const nextActor = nextCombatants.find(c => c.id === actor.id);
  const nextTarget = target ? nextCombatants.find(c => c.id === target.id) : null;
  const logs = [];

  if (action.cost) nextActor.chakra = clamp(nextActor.chakra - action.cost, 0, nextActor.maxChakra);
  nextActor.pose = action.pose;

  if (action.id === 'guard') {
    nextActor.guarding = true;
    nextActor.chakra = clamp(nextActor.chakra + 8, 0, nextActor.maxChakra);
    logs.push(`${nextActor.name} guards and steadies their chakra.`);
  } else {
    let damage = attackValue(nextActor, action.id) * (0.88 + Math.random() * 0.24);
    if (nextActor.weakened > 0) {
      damage *= 0.7;
      nextActor.weakened = 0;
    }
    if (nextTarget.guarding) {
      damage *= 0.5;
      nextTarget.guarding = false;
      logs.push(`${nextTarget.name}'s guard absorbs part of the attack.`);
    }
    damage = Math.max(1, Math.round(damage));
    nextTarget.hp = clamp(nextTarget.hp - damage, 0, nextTarget.maxHp);
    nextTarget.pose = nextTarget.hp <= 0 ? 'ko' : 'hitLight';

    if (action.id === 'genjutsu' && nextTarget.hp > 0) {
      const pressure = nextActor.stats.Control + (nextActor.disciplines.Genjutsu || 0) * 0.55 + Math.random() * 30;
      const resistance = nextTarget.stats.Resolve + nextTarget.stats.Perception * 0.35 + Math.random() * 30;
      if (pressure >= resistance) {
        nextTarget.weakened = 1;
        logs.push(`${nextActor.name}'s disruption lands; ${nextTarget.name} is off-balance.`);
      }
    }

    const label = action.id === 'technique' && nextActor.kind === 'jonin'
      ? `${nextActor.jonin?.affinity || ''} chakra technique`.trim()
      : action.label.toLowerCase();
    logs.unshift(`${nextActor.name} uses ${label} on ${nextTarget.name} for ${damage} damage.`);
    if (nextTarget.hp <= 0) logs.push(`${nextTarget.name} is knocked out.`);
  }

  return {
    ...state,
    combatants: nextCombatants,
    log: [...state.log, ...(impulse ? [`${actor.name} acts on instinct instead of following the original command.`] : []), ...logs].slice(-18),
    lastImpulse: impulse ? actor.name : null,
    turnIndex: state.turnIndex + 1
  };
}

function enemyAction(state, actor) {
  const allies = living(state.combatants, 'ally');
  const weakest = [...allies].sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
  let action = 'strike';
  if (actor.role === 'Trickster' && actor.chakra >= 10 && Math.random() < 0.5) action = 'genjutsu';
  else if (actor.chakra >= 12 && Math.random() < 0.34) action = 'technique';
  else if (actor.role === 'Scout' && Math.random() < 0.45) action = 'tool';
  else if (actor.hp / actor.maxHp < 0.3 && Math.random() < 0.28) action = 'guard';
  return resolveAction(state, actor.id, action, Math.random() < 0.5 ? weakest?.id : null, false);
}

export function advanceEnemies(inputState) {
  let state = normalizeTurn(inputState);
  let safety = 0;
  while (!state.winner && safety++ < 20) {
    const actor = getCurrentActor(state);
    if (!actor || actor.side === 'ally') break;
    state = normalizeTurn(enemyAction(state, actor));
  }
  return state;
}

export function playerAct(inputState, actionId, targetId) {
  let state = normalizeTurn(inputState);
  const actor = getCurrentActor(state);
  if (!actor || actor.side !== 'ally') return state;
  let actualAction = actionId;
  const override = impulseOverride(actor, actionId, state);
  if (override) actualAction = override;
  state = resolveAction(state, actor.id, actualAction, targetId, !!override);
  return advanceEnemies(normalizeTurn(state));
}

export function restartCombat(run) {
  return advanceEnemies(createCombat(run));
}
