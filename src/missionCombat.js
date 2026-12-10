import { prepareChartedObjects } from './chartedObjects.js';
import {initializeGauge,meterSpeed,orderGauge} from './combatConditions.js';
import {applyInstantDelay} from './instantDelay.js';
import {herbMoves} from './herbThreat.js';
import { applyCatPreparation } from './catFieldChoices.js';
import { MUTANT_CAT_ID, CAT_MOVES } from './mutantCat.js';
import { advanceEnemies, applyPlaytestCombatFixes, createCombat } from './combatFixes.js';
import { buildEnemyCombatProfile } from './techniques.js';
import { defaultProjectileSupplies } from './fieldInventory.js';
import { applyMissionResourcesToBattle } from './missionPersistence.js';
import { medicalStartByActor } from './campaignInjuries.js';
import {
  createChartedBattlefield, HOSHINO_BATTLEFIELD_ID, REED_ISLET_BATTLEFIELD_ID,
  REED_ISLET_CAMPAIGN_RULES, withReedBridgeMantlets
} from './chartedBattlefield.js';
import { initializeLanternEscort } from './lanternEscort.js';

function initiative(actor) {
  return (actor.stats?.Agility || 0) + (actor.stats?.Perception || 0) * 0.35;
}

function rebuildOrder(combatants) {
  return [...combatants]
    .filter(actor => actor.hp > 0)
    .sort((a, b) => initiative(b) - initiative(a) || a.id.localeCompare(b.id))
    .map(actor => actor.id);
}

function scaleJonin(actor) {
  const stats = Object.fromEntries(Object.entries(actor.stats || {}).map(([key, value]) => [key, Math.min(110, Math.round(Number(value || 0) * 1.08 + 5))]));
  const disciplines = Object.fromEntries(Object.entries(actor.disciplines || {}).map(([key, value]) => [key, Math.min(110, Math.round(Number(value || 0) * 1.06 + 4))]));
  const maxHp = Math.round(actor.maxHp * 1.18);
  const maxChakra = Math.round(actor.maxChakra * 1.22);
  return {
    ...actor,
    stats,
    disciplines,
    tool: Math.min(105, Math.round(Number(actor.tool || 70) * 1.08)),
    maxHp,
    hp: Math.round(maxHp * (actor.hp / actor.maxHp)),
    maxChakra,
    chakra: maxChakra,
    missionLead: true
  };
}

function applyPreparation(actor, preparation) {
  if (actor.side !== 'ally') return actor;
  if (preparation === 'defensive-formation' || preparation === 'prepared-ambush') return { ...actor, guarding: true };
  if (preparation === 'failed-withdrawal') return actor.kind === 'genin' ? { ...actor, weakened: Math.max(1, actor.weakened || 0), weakenedLabel: 'Exposed' } : actor;
  if ((preparation === 'jonin-lead' || preparation === 'jonin-overwatch') && actor.kind === 'jonin') return { ...actor, guarding: true };
  return actor;
}

function enemyFromTemplate(actor, template, index) {
  if (!template) return actor;
  const role = template.role || actor.role;
  const affinity = template.aiType === MUTANT_CAT_ID ? null : template.affinity || actor.affinity;
  const stats = { ...(template.stats || actor.stats) };
  const disciplines = { ...(template.disciplines || actor.disciplines) };
  const hpBase = Math.round(62 + Number(stats.Vitality || 50) * 1.55);
  const chakraBase = Math.round(20 + Number(stats.Chakra || 50) * 0.95);
  const maxHp = Math.round(hpBase * Number(template.hpMultiplier || 1));
  const maxChakra = Math.round(chakraBase * Number(template.chakraMultiplier || 1));
  // Until the dedicated Leader kenjutsu AI lands, the Bandit Leader uses the
  // existing Scout combat package (kunai + elemental technique) while keeping
  // the distinct Leader role for stats, UI, and visual asset selection.
  const combatRole = role === 'Leader' ? 'Scout' : role;
  const combatProfile = template.aiType === 'herb-claimant' ? {equipment:[],actions:herbMoves(template.threatRank)} : template.aiType === MUTANT_CAT_ID ? {equipment:[],actions:CAT_MOVES.map(a=>({...a}))} : buildEnemyCombatProfile(combatRole, affinity);
  return {
    ...actor,
    id: template.id || `mission-enemy-${index}`,
    name: template.name || actor.name,
    role,
    stats,
    disciplines,
    tool: Number(template.tool || actor.tool || 50),
    affinity,
    affinityKnown: false,
    equipment: combatProfile.equipment,
    actions: template.aiType?.startsWith('supply-') ? combatProfile.actions.filter(a=>['Straight Punch','Driving Strike','Kunai Throw','Guard'].includes(a.label)) : combatProfile.actions,
    supplies: defaultProjectileSupplies(combatProfile.equipment),
    maxHp,
    hp: maxHp,
    maxChakra,
    chakra: maxChakra,
    elite: !!template.elite,
    missionEnemy: true,
    aiType: template.aiType || null,
    openingDelay: !!template.openingDelay,
    supplyCycle: 0,
    herbCycle:0,
    catAI: template.aiType === MUTANT_CAT_ID ? {phase:"stalk",cycle:0} : undefined
  };
}

export function createMissionCombat(run, encounterSpec) {
  const base = createCombat(run);
  if (!encounterSpec) return base;
  const allies = base.combatants.filter(actor => actor.side === 'ally').map(actor => {
    const scaled = encounterSpec.powerGap === 'jonin-lead' && actor.kind === 'jonin' ? scaleJonin(actor) : actor;
    return applyPreparation(scaled, encounterSpec.preparation);
  });
  const baseEnemies = base.combatants.filter(actor => actor.side === 'enemy');
  const templates = encounterSpec.enemies || [];
  const count = Math.max(1, Math.min(baseEnemies.length, Number(encounterSpec.enemyCount || templates.length || baseEnemies.length)));
  const enemies = baseEnemies.slice(0, count).map((actor, index) => {
    const enemy = enemyFromTemplate(actor, templates[index], index);
    return (encounterSpec.chartedMapId === HOSHINO_BATTLEFIELD_ID || encounterSpec.lanternEscort) && enemy.role === 'Scout'
      ? { ...enemy, hidden: true, concealmentRevision: 1 }
      : enemy;
  });
  const prepared = applyMissionResourcesToBattle(run, {
    ...base,
    environment:fireEnvironment(encounterSpec.environment||run.environment),
    combatants: [...allies, ...enemies],
    turnIndex: 0,
    round: 1,
    winner: null,
    missionEncounter: {
      id: encounterSpec.id,
      missionId: encounterSpec.missionId,
      kind: encounterSpec.kind || (encounterSpec.dangerous ? 'dangerous' : 'routine'),
      dangerous: !!encounterSpec.dangerous,
      trueThreatRank: encounterSpec.trueThreatRank,
      title: encounterSpec.title || 'Mission Combat',
      subtitle: encounterSpec.subtitle || null,
      ...(encounterSpec.lanternEscort ? { lanternEscort: true } : {})
    },
    log: [...(encounterSpec.initialLog || ['A mission encounter begins.'])]
  });
  const ready = applyCatPreparation(run, applyPlaytestCombatFixes({
    ...prepared,
    order: rebuildOrder(prepared.combatants),
    turnIndex: 0,
    round: 1,
    winner: null
  }));
  const chartedBattlefield = encounterSpec.chartedMapId
    ? createChartedBattlefield(ready.combatants, encounterSpec.chartedMapId, {
      moveRange: encounterSpec.chartedMoveRange, tiles: encounterSpec.chartedTerrain,
      objects: prepareChartedObjects(encounterSpec.chartedObjects), openingKeys: run.fieldInventory?.keys,
      rearMist: encounterSpec.kind !== 'tournament' && encounterSpec.chartedRearMist,
      lanternLayout: encounterSpec.lanternEscort?.layout
    })
    : null;
  const charted = {
    ...ready,
    ...(chartedBattlefield ? { chartedBattlefield } : {}),
    medicalStartByActor: medicalStartByActor(ready.combatants),
    gauge: null
  };
  // Only the rules recorded in the encounter spec apply. Existing legacy
  // specs and resumed battles keep the map and terrain they already saved.
  const reedIslet = encounterSpec.kind === 'routine' && chartedBattlefield?.id === REED_ISLET_BATTLEFIELD_ID
    && encounterSpec.reedIsletRules === REED_ISLET_CAMPAIGN_RULES;
  const withTerrain = reedIslet
    ? withReedBridgeMantlets({ ...charted, chartedBattlefield: { ...chartedBattlefield, shallowsControlPrototype: true } })
    : charted;
  const initialized = initializeGauge(encounterSpec.lanternEscort ? initializeLanternEscort(withTerrain, encounterSpec.lanternEscort) : withTerrain);
  if (!encounterSpec.openingDelays?.length) return initialized;
  const log = [...initialized.log];
  for (const opening of encounterSpec.openingDelays) {
    const recipient = initialized.combatants.find(actor=>actor.id===opening.actorId && actor.hp>0);
    if (recipient && applyInstantDelay(initialized.gauge,recipient,opening.points,meterSpeed(recipient))) log.push(opening.text);
  }
  return orderGauge({...initialized,log});
}

export function restartMissionCombat(run, encounterSpec) {
  return advanceEnemies(createMissionCombat(run, encounterSpec));
}


import {fireEnvironment} from './fireEnvironment.js';
