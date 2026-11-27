import { advanceEnemies, getAvailableActions, getCastProjection, getCurrentActor, getTimelineEntries, playerAct } from './combat.js';
import { HOSHINO_BATTLEFIELD_ID, refreshChartedSurvey } from './chartedBattlefield.js';
import { createChartedMoveDraft, previewChartedMoveDraft } from './chartedMoveDraft.js';
import { applyCondition, meterSpeed, orderGauge } from './combatConditions.js';
import { resolveTacticAction } from './tacticsCombat.js';
import { generateSquad } from './generator.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { createMissionCombat } from './missionCombat.js';
import { techniqueById } from './techniques.js';
import { hoshinoField } from './hoshinoField.js';

const seed = 'map-first-menu-practice-1';

function prepareFindingsPractice(battle, run, leader, castArea) {
  const targetId = 'practice-trickster';
  // Stage two Ren turns before the opponent's opening turn. All three
  // actions then advance the normal gauge, cooldowns, intel, and casting.
  const recovery = 100 / meterSpeed(leader);
  const readyAt = Object.fromEntries(Object.entries(battle.gauge.readyAt).map(([id, time]) =>
    [id, id === leader.id ? time : time + recovery]));
  readyAt[targetId] = readyAt[leader.id] + recovery + .05;
  const opening = orderGauge({
    ...battle,
    gauge: { ...battle.gauge, readyAt },
    practiceOpening: castArea
      ? {actorId:targetId, actionId:'vacuum-pull', center:{row:8,col:2}}
      : {actorId:targetId, actionId:'wind-cutter', targetId:leader.id}
  });
  const observed = playerAct(opening, 'cast-read', targetId);
  const { practiceOpening, ...playable } = resolveTacticAction(observed, run, 'analyze', targetId).state;
  return playable;
}

function prepareInterruptOrderPractice(battle, leader) {
  const acting = getCurrentActor(battle);
  if (!acting || !battle.gauge) return battle;
  const actorSlots = (state, id) => getTimelineEntries(state, null, null, 24)
    .filter(entry => entry.type === 'actor' && entry.actor.id === id);
  const nextAt = to => {
    const draft = createChartedMoveDraft(battle, to);
    return draft && actorSlots(previewChartedMoveDraft(battle, draft), acting.id)[1]?.clock;
  };
  const short = nextAt({row:9, col:1});
  const long = nextAt({row:10, col:1});
  const [first, second] = actorSlots(battle, leader.id);
  if (!Number.isFinite(short) || !Number.isFinite(long) || short >= long || !second) return battle;
  // Place Ren's second turn between the routes while keeping his first in the same opening order.
  // This changes only the practice gauge; campaign encounters and recovery values stay untouched.
  const leaderFirst = (short + long) / 2 - (second.clock - first.clock);
  if (!Number.isFinite(leaderFirst) || leaderFirst <= battle.gauge.readyAt[acting.id]) return battle;
  return orderGauge({...battle, gauge:{...battle.gauge,
    readyAt:{...battle.gauge.readyAt, [leader.id]:leaderFirst}}});
}

export function makeCombatMenuPractice({
  area = false, defenses = false, reach = false, field = false, findings = false,
  castArea = false, interrupt = false, blockedInterrupt = false, hazardInterrupt = false, coverOrder = false
} = {}) {
  const sensoryPractice = field || findings || castArea || interrupt;
  const chosen = [
    'wind-blade', 'gust-step', 'gale-front', 'vacuum-pull', 'cutting-gale',
    'clearing-gust', 'chakra-padding', 'anchored-step', 'quiet-footfall',
    'covering-retreat', 'low-feint', 'guard-break', 'healing-palm'
  ];
  if (sensoryPractice) chosen.push('drowsy-whisper', 'distracting-image', 'cast-read');
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Ren', affinity: 'Wind', primary: 'Ninjutsu', secondary: 'Taijutsu' });
  if (sensoryPractice) jonin.knownTechniques = [...new Set([...jonin.knownTechniques, 'Analyze', 'Cast Read'])];
  const squad = generateSquad(seed).slice(0, 3);
  const run = ensurePrototypeVisuals({ seed, squadNumber: 1, day: 1, jonin, squad });
  const spec = {
    id: 'combat-menu-practice', missionId: 'combat-menu-practice', title: 'Combat Menu Practice',
    kind: 'practice', enemyCount: 2, chartedMapId: HOSHINO_BATTLEFIELD_ID,
    chartedTerrain: { '6,0': 'tree', '7,1': 'open', '7,0': 'rock', '7,2': 'water' }, chartedRearMist: true,
    ...(sensoryPractice ? hoshinoField : {}),
    ...(blockedInterrupt ? {
      chartedTerrain: {...hoshinoField.chartedTerrain, '7,2':'rock', ...(hazardInterrupt ? {'9,1':'snare'} : {})},
      chartedObjects: Object.fromEntries(Object.entries(hoshinoField.chartedObjects)
        .filter(([key]) => key !== '7,2' && (!hazardInterrupt || key !== '9,1')))
    } : {}),
    enemies: [
      { id: 'practice-trickster', name: 'Roadside Trickster', role: 'Trickster', affinity: 'Wind' },
      { id: 'practice-bruiser', name: 'Roadside Bruiser', role: 'Bruiser', affinity: 'Earth' }
    ],
    initialLog: ['Practice setup only. Nothing here changes a campaign.']
  };
  const initial = createMissionCombat(run, spec);
  const leader = initial.combatants.find(member => member.kind === 'jonin' && member.side === 'ally');
  const partner = initial.combatants.find(member => member.kind === 'genin');
  const clock = initial.gauge.clock;
  const positions = {
    ...initial.chartedBattlefield.positions,
    'practice-trickster': { row: 5, col: 1 },
    'practice-bruiser': { row: 4, col: area || defenses ? 1 : 2 },
  };
  const battle = advanceEnemies(refreshChartedSurvey({
    ...initial, turnIndex: 0, order: [leader.id, ...initial.order.filter(id => id !== leader.id)],
    gauge: {
      ...initial.gauge, readyAt: Object.fromEntries(
        initial.order.map((id, index) => [id, clock + (id === leader.id ? 0 : id === partner?.id ? .14 : .26 + index * .11)])
      )
    },
    combatants: initial.combatants.map(actor => {
      if (castArea && actor.id === 'practice-trickster') {
        return {...actor, actions:[...actor.actions, techniqueById('vacuum-pull')]};
      }
      if (interrupt && actor.id === partner?.id) {
        const techniques = ['wind-blade', 'vacuum-pull'].map(techniqueById);
        const student = actor.sourceStudent;
        return {...actor, actions:[...actor.actions, ...techniques], sourceStudent:{...student,
          visible:{...student.visible, techniques:[...new Set([...(student.visible?.techniques || []), ...techniques.map(move => move.label)])]}}};
      }
      if ((area || defenses) && actor.id === 'practice-bruiser') return { ...actor, guarding: true };
      if (defenses && actor.id === 'practice-trickster') {
        return applyCondition(actor, 'barrier', 'chakra', { turns: 2, integrity: 20, damageOnly: true });
      }
      if (actor.id !== leader.id) return actor;
      const actions = new Map(actor.actions.map(action => [action.id, action]));
      for (const id of chosen) {
        const technique = techniqueById(id);
        if (technique) actions.set(id, technique);
      }
      return { ...actor, actions: [...actions.values()] };
    }),
    chartedBattlefield: { ...initial.chartedBattlefield, positions }
  }));
  if (findings || castArea || interrupt) {
    const prepared = prepareFindingsPractice(battle, run, leader, castArea);
    return {run, battle:coverOrder ? prepareInterruptOrderPractice(prepared, leader) : prepared, openingAim:null};
  }
  const openingAim = defenses || reach || field ? {
    actorId: leader.id, turn: battle.gauge?.turns?.[leader.id] ?? getCurrentActor(battle).conditionTurn ?? 0,
    ...(reach ? { actionId: 'straight-punch', targetId: 'practice-trickster', moveTo: { row: 6, col: 1 } }
      : { actionId: 'wind-blade', targetId: 'practice-bruiser' })
  } : null;
  return { run, battle, openingAim };
}

// Uses the same action rules as the actual inspector. The practice hint always
// names a usable technique which has a real timeline preview for this build.
export function combatPracticeCast(battle) {
  const actor = getCurrentActor(battle);
  const action = getAvailableActions(actor, battle).find(action => action.id === 'vacuum-pull' && !action.disabled);
  return action && getCastProjection(battle, actor.id, action.id)?.delaySteps > 0 ? action : null;
}
