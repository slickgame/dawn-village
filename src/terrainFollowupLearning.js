import { activeElementalTerrain } from './elementalTerrain.js';
import { FOLLOWUP_RECIPES, followupKnowledgeKey, followupPairKey } from './terrainFollowups.js';

const THUNDER = 'CJ-002';
const MUDSLIDE = 'CJ-004';
const COMPONENT_LABELS = { [THUNDER]: 'Chain Arc', [MUDSLIDE]: 'Ground Shift' };
const MUDSLIDE_PRACTICE_REQUIRED = 3;
const dayChemistry = 3;
const reportChemistry = 2;
const drillGain = 5;
const cappedGain = (value, gain) => Math.max(0, Math.min(100, (Number(value) || 0) + gain));

export const TERRAIN_FOLLOWUP_DRILLS = [
  {
    id: 'thunder-current-drill',
    recipeId: THUNDER,
    label: 'Thunder Current Pair Drill',
    description: 'Practice grounded Lightning paths for a full day. Each eligible Slick Ground and Chain Arc pair gains 3 Chemistry. Discover Thunder Current in combat first, then gain 5 Drill per day.',
    teamwork: 0,
    fatigue: 5,
    consumesDay: true
  },
  {
    id: 'mudslide-shift-drill',
    recipeId: MUDSLIDE,
    label: 'Mudslide Shift Pair Drill',
    description: 'Practice moving wet terrain while keeping teammates steady. Each eligible Slick Ground and Ground Shift pair gains 3 Chemistry. Discover at 30 Chemistry after at least three qualifying drills or field reports, then gain 5 Drill per day.',
    teamwork: 0,
    fatigue: 5,
    consumesDay: true
  }
];

function terrainPairs(run, recipeId, requireRest) {
  const componentLabel = COMPONENT_LABELS[recipeId];
  if (!componentLabel) return new Map();

  const available = member => member && !member.dead && (!requireRest ||
    (!member.hospitalized && (Number(member.development?.fatigue) || 0) < 85));
  const members = [
    ...(available(run.jonin) ? [{
      id: 'player-jonin',
      name: run.jonin.name || 'Jōnin',
      techniques: run.jonin.knownTechniques || []
    }] : []),
    ...(run.squad || []).filter(available).map(student => ({
      id: student.id,
      name: student.name || student.id,
      techniques: student.visible?.techniques || []
    }))
  ];

  const pairs = new Map();
  for (const water of members.filter(member => member.techniques.includes('Slick Ground'))) {
    for (const caster of members.filter(member => member.techniques.includes(componentLabel))) {
      if (water.id === caster.id) continue;
      const key = followupKnowledgeKey(recipeId, water.id, caster.id);
      if (!pairs.has(key)) {
        pairs.set(key, {
          name: `${water.name} + ${caster.name}`,
          chemistryKey: followupPairKey(water.id, caster.id)
        });
      }
    }
  }
  return pairs;
}

export function terrainFollowupDrillReason(run, recipeId) {
  if (terrainPairs(run, recipeId, true).size) return null;
  return `Requires a rested pair who already know Slick Ground and ${COMPONENT_LABELS[recipeId]}.`;
}

function progressState(run) {
  return {
    ...run,
    comboKnowledge: { ...run.comboKnowledge },
    pairChemistry: { ...run.pairChemistry },
    terrainFollowupPractice: { ...run.terrainFollowupPractice }
  };
}

export function trainTerrainFollowupDay(run, recipeId, day) {
  const token = String(day);
  if (run.terrainFollowupDrillReceipts?.[token]) return run;

  const pairs = terrainPairs(run, recipeId, true);
  if (!pairs.size) return run;

  const next = progressState(run);
  const label = FOLLOWUP_RECIPES[recipeId].label;
  const notes = [];
  for (const [key, pair] of pairs) {
    const chemistry = cappedGain(next.pairChemistry[pair.chemistryKey], dayChemistry);
    next.pairChemistry[pair.chemistryKey] = chemistry;
    const knowledge = next.comboKnowledge[key];

    if (knowledge?.learned) {
      const drill = cappedGain(knowledge.drill, drillGain);
      next.comboKnowledge[key] = { ...knowledge, drill };
      notes.push(`${pair.name} · ${label} Drill ${drill}, Chemistry ${chemistry}.`);
      continue;
    }

    if (recipeId === MUDSLIDE) {
      const practice = cappedGain(next.terrainFollowupPractice[key], 1);
      next.terrainFollowupPractice[key] = practice;
      if (practice >= MUDSLIDE_PRACTICE_REQUIRED && chemistry >= FOLLOWUP_RECIPES[recipeId].chemistry) {
        next.comboKnowledge[key] = { learned: true, drill: 0, learnedDay: day, route: 'terrain-training-discovery' };
        notes.push(`${pair.name} discovered ${label}. Dedicated drills now build mastery.`);
      } else {
        notes.push(`${pair.name} · Terrain practice ${Math.min(practice, MUDSLIDE_PRACTICE_REQUIRED)}/${MUDSLIDE_PRACTICE_REQUIRED}, Chemistry ${chemistry}/30.`);
      }
    } else {
      notes.push(`${pair.name} · Chemistry ${chemistry}. Land Chain Arc through a teammate’s Slick Ground in combat to discover ${label}.`);
    }
  }

  next.terrainFollowupDrillReceipts = { ...run.terrainFollowupDrillReceipts, [token]: recipeId };
  next.terrainFollowupDrillNote = notes.join(' ');
  return next;
}

// Ordinary component hits/terrain contact supply evidence. Record on the cloned combatant
// so interrupted casts, previews and replayed save checkpoints cannot grant practice.
export function recordTerrainFollowupPractice(state, actor, component, contactBand) {
  const recipeId = component === 'chain-arc' ? THUNDER : component === 'ground-shift' ? MUDSLIDE : null;
  if (!recipeId || actor.side !== 'ally' || !actor.actions?.some(move => move.id === component)) return;

  for (const field of activeElementalTerrain(state)) {
    if (field.expiresAt <= state.terrainObservationClock) continue;
    if (field.kind !== 'slick' || field.band !== contactBand || field.ownerSide !== actor.side || field.ownerId === actor.id) continue;
    const owner = state.combatants.find(member => member.id === field.ownerId && member.side === actor.side);
    if (!owner?.actions?.some(move => move.id === 'slick-ground')) continue;

    const key = followupKnowledgeKey(recipeId, actor.id, owner.id);
    if (actor.terrainFollowupEvidence?.some(event => event.key === key)) continue;
    actor.terrainFollowupEvidence = [
      ...(actor.terrainFollowupEvidence || []),
      { key, recipeId, casterId: actor.id, waterId: owner.id }
    ];
  }
}

export function terrainFollowupLearningEvidence(battle) {
  return (battle.combatants || [])
    .filter(actor => actor.side === 'ally')
    .flatMap(actor => actor.terrainFollowupEvidence || []);
}

export function applyTerrainFollowupBattleLearning(run, report, awardDrill) {
  const observations = report?.terrainFollowupLearning;
  if (!report?.completed || !report.id || !observations?.length || run.terrainFollowupLearningReceipts?.[report.id]) {
    return { run, discoveries: [] };
  }

  const pairs = new Map([
    ...terrainPairs(run, THUNDER, false),
    ...terrainPairs(run, MUDSLIDE, false)
  ]);
  const next = progressState(run);
  const discoveries = [];
  const seen = new Set();
  for (const {recipeId, casterId, waterId} of observations) {
    const key = followupKnowledgeKey(recipeId, casterId, waterId);
    const pair = pairs.get(key);
    if (!pair || seen.has(key)) continue;
    seen.add(key);

    const chemistry = cappedGain(next.pairChemistry[pair.chemistryKey], reportChemistry);
    next.pairChemistry[pair.chemistryKey] = chemistry;
    if (next.comboKnowledge[key]?.learned) {
      awardDrill?.(next, recipeId, waterId, casterId);
      continue;
    }

    const practice = cappedGain(next.terrainFollowupPractice[key], 1);
    next.terrainFollowupPractice[key] = practice;
    if (recipeId === THUNDER || (practice >= MUDSLIDE_PRACTICE_REQUIRED && chemistry >= FOLLOWUP_RECIPES[recipeId].chemistry)) {
      next.comboKnowledge[key] = { learned: true, drill: 0, learnedDay: report.day ?? run.day, route: 'battlefield-breakthrough' };
      discoveries.push({ actorId: key, actorName: pair.name, to: FOLLOWUP_RECIPES[recipeId].label, progress: 100, learned: true });
    }
  }

  if (!seen.size) return { run, discoveries };
  next.terrainFollowupLearningReceipts = { ...run.terrainFollowupLearningReceipts, [report.id]: true };
  return { run: next, discoveries };
}
