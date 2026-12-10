import { techniqueByLabel } from './techniques.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import {
  ensureJoninTechniqueLearning,
  ensureStudentTechniqueLearning,
  recordJoninTechniqueUse,
  recordStudentTechniqueUse
} from './techniqueLearning.js';
import {
  proficiencyScoreForActor,
  proficiencyTier
} from './jutsuProficiency.js';

const MAX_HISTORY = 20;
const MAX_APPLIED_IDS = 40;

function shallowCopy(value) {
  return value && typeof value === 'object' ? { ...value } : {};
}

function sumObjectValues(obj) {
  return Object.values(obj || {}).reduce((sum, value) => sum + (Number(value) || 0), 0);
}

function addCount(map, key, amount = 1) {
  if (!key || amount <= 0) return { ...(map || {}) };
  return { ...(map || {}), [key]: ((map || {})[key] || 0) + amount };
}

function combatReportId() {
  return `m33a-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function actorSnapshot(actor) {
  return {
    actorId: actor?.id || null,
    actorKind: actor?.kind || null,
    actorName: actor?.name || 'Unknown',
    supplies: shallowCopy(actor?.supplies)
  };
}

function longestRetainedLogPrefix(beforeLog = [], afterLog = []) {
  const max = Math.min(beforeLog.length, afterLog.length);
  for (let retained = max; retained >= 0; retained -= 1) {
    const oldTail = beforeLog.slice(beforeLog.length - retained);
    const newHead = afterLog.slice(0, retained);
    if (oldTail.length === newHead.length && oldTail.every((line, index) => line === newHead[index])) {
      return retained;
    }
  }
  return 0;
}

export function appendedCombatLogs(beforeState, afterState) {
  const beforeLog = beforeState?.log || [];
  const afterLog = afterState?.log || [];
  const retained = longestRetainedLogPrefix(beforeLog, afterLog);
  return afterLog.slice(retained);
}

function parseUsedTechnique(actorName, logs, fallbackLabel) {
  if (!actorName) return fallbackLabel || null;
  const prefix = `${actorName} uses `;
  const useLine = logs.find(line => line.startsWith(prefix));
  if (!useLine) {
    const substitution = logs.find(line => line.startsWith(`${actorName} prepares a Substitution response`));
    if (substitution) return 'Substitution';
    return fallbackLabel || null;
  }

  const remainder = useLine.slice(prefix.length);
  const stops = [' on ', ' and ', ',', '.'];
  let end = remainder.length;
  for (const stop of stops) {
    const index = remainder.indexOf(stop);
    if (index >= 0) end = Math.min(end, index);
  }
  return remainder.slice(0, end).trim() || fallbackLabel || null;
}

function commandTargetName(afterState, targetId) {
  return afterState?.combatants?.find(actor => actor.id === targetId)?.name || null;
}

export function createCombatTelemetry(run, battle) {
  const allies = (battle?.combatants || []).filter(actor => actor.side === 'ally');
  return {
    id: combatReportId(),
    day: run?.day ?? null,
    squadNumber: run?.squadNumber ?? null,
    startingInventory: shallowCopy(battle?.inventory),
    startingAllies: Object.fromEntries(allies.map(actor => [actor.id, actorSnapshot(actor)])),
    commands: []
  };
}

export function recordCombatResolution(telemetryInput, details = {}) {
  const telemetry = telemetryInput || { id: combatReportId(), commands: [] };
  const actor = details.actor;
  const command = details.command;
  if (!actor || !command) return telemetry;

  const logs = appendedCombatLogs(details.beforeState, details.afterState);
  const impulse = logs.some(line => line === `${actor.name} acts on instinct instead of following the original command.`);
  const actualLabel = details.kind === 'item'
    ? command.label
    : parseUsedTechnique(actor.name, logs, command.label);
  const actualTechnique = techniqueByLabel(actualLabel);
  const requestedTechnique = techniqueByLabel(command.label);
  const targetName = commandTargetName(details.afterState, details.targetId);
  const knockedOut = targetName
    ? logs.some(line => line === `${targetName} is knocked out.`)
    : false;

  const countsForTechniqueGrowth = actualTechnique?.menu === 'Fight';

  return {
    ...telemetry,
    commands: [
      ...(telemetry.commands || []),
      {
        sequence: (telemetry.commands || []).length + 1,
        kind: details.kind || 'fight',
        actorId: actor.id,
        actorKind: actor.kind,
        actorName: actor.name,
        requestedId: command.id || null,
        requestedLabel: command.label || null,
        actualLabel: actualLabel || command.label || null,
        requestedCategory: requestedTechnique?.category || command.category || null,
        actualCategory: actualTechnique?.category || null,
        countsForTechniqueGrowth: !!countsForTechniqueGrowth,
        impulseOverride: !!impulse,
        targetId: details.targetId || null,
        targetName,
        knockedOut,
        logs
      }
    ]
  };
}

function spentBetween(starting, ending) {
  const result = {};
  for (const [key, amount] of Object.entries(starting || {})) {
    const spent = Math.max(0, (Number(amount) || 0) - (Number(ending?.[key]) || 0));
    if (spent > 0) result[key] = spent;
  }
  return result;
}

function aggregateByActor(commands, predicate = () => true) {
  const result = {};
  for (const command of commands.filter(predicate)) {
    result[command.actorId] = (result[command.actorId] || 0) + 1;
  }
  return result;
}

export function finalizeCombatTelemetry(telemetry, battle) {
  if (!telemetry || !battle?.winner) return null;
  const allies = (battle.combatants || []).filter(actor => actor.side === 'ally');
  const commands = telemetry.commands || [];
  const projectileSpent = {};

  for (const actor of allies) {
    const start = telemetry.startingAllies?.[actor.id]?.supplies || {};
    const spent = spentBetween(start, actor.supplies || {});
    if (Object.keys(spent).length) projectileSpent[actor.id] = spent;
  }

  const itemSpent = spentBetween(telemetry.startingInventory || {}, battle.inventory || {});
  const techniqueCommands = commands.filter(command => command.countsForTechniqueGrowth && command.actualLabel);
  const itemCommands = commands.filter(command => command.kind === 'item');
  const tacticCommands = commands.filter(command => command.kind === 'tactic');
  const koCommands = commands.filter(command => command.knockedOut);

  return {
    ...telemetry,
    winner: battle.winner,
    round: battle.round,
    completed: true,
    techniqueUses: techniqueCommands,
    itemUses: itemCommands,
    tacticUses: tacticCommands,
    actionsByActor: aggregateByActor(commands),
    techniqueUsesByActor: aggregateByActor(techniqueCommands),
    kosByActor: aggregateByActor(koCommands),
    knockedOutAllies: allies.filter(actor => actor.hp <= 0).map(actor => actor.id),
    projectileSpent,
    itemSpent
  };
}

function ensureCombatRecord(record) {
  return {
    battles: record?.battles || 0,
    victories: record?.victories || 0,
    defeats: record?.defeats || 0,
    actionsTaken: record?.actionsTaken || 0,
    techniqueUses: record?.techniqueUses || 0,
    kos: record?.kos || 0,
    timesKnockedOut: record?.timesKnockedOut || 0
  };
}

export function ensureCombatGrowthState(run) {
  if (!run) return run;
  return {
    ...run,
    jonin: {
      ...ensureJoninTechniqueLearning(run.jonin),
      combatRecord: ensureCombatRecord(run.jonin?.combatRecord)
    },
    squad: (run.squad || []).map(student => {
      const next = ensureStudentTechniqueLearning(student);
      return {
        ...next,
        development: {
          ...next.development,
          combatRecord: ensureCombatRecord(next.development?.combatRecord)
        }
      };
    }),
    combatGrowth: {
      battlesCompleted: run.combatGrowth?.battlesCompleted || 0,
      victories: run.combatGrowth?.victories || 0,
      defeats: run.combatGrowth?.defeats || 0,
      techniqueUses: run.combatGrowth?.techniqueUses || 0,
      itemUses: run.combatGrowth?.itemUses || 0,
      tacticUses: run.combatGrowth?.tacticUses || 0,
      projectileSpent: shallowCopy(run.combatGrowth?.projectileSpent),
      appliedReportIds: [...(run.combatGrowth?.appliedReportIds || [])],
      history: [...(run.combatGrowth?.history || [])],
      lastResult: run.combatGrowth?.lastResult || null
    }
  };
}

function updateParticipantRecord(recordInput, report, actorId) {
  const record = ensureCombatRecord(recordInput);
  const victory = report.winner === 'ally';
  return {
    ...record,
    battles: record.battles + 1,
    victories: record.victories + (victory ? 1 : 0),
    defeats: record.defeats + (victory ? 0 : 1),
    actionsTaken: record.actionsTaken + (report.actionsByActor?.[actorId] || 0),
    techniqueUses: record.techniqueUses + (report.techniqueUsesByActor?.[actorId] || 0),
    kos: record.kos + (report.kosByActor?.[actorId] || 0),
    timesKnockedOut: record.timesKnockedOut + (report.knockedOutAllies?.includes(actorId) ? 1 : 0)
  };
}

function projectileTotals(report) {
  const totals = {};
  for (const spent of Object.values(report.projectileSpent || {})) {
    for (const [kind, amount] of Object.entries(spent || {})) {
      totals[kind] = (totals[kind] || 0) + amount;
    }
  }
  return totals;
}

function joninProficiencyActor(jonin) {
  return {
    id: 'player-jonin',
    kind: 'jonin',
    side: 'ally',
    jonin,
    affinity: jonin?.affinity || null
  };
}

function studentProficiencyActor(student) {
  return {
    id: student?.id,
    kind: 'genin',
    side: 'ally',
    sourceStudent: student,
    affinity: student?.hidden?.affinity || null
  };
}

function scoreRead(actor, technique) {
  const score = technique ? proficiencyScoreForActor(actor, technique) : null;
  if (score == null) return { score: null, tier: null };
  return { score, tier: proficiencyTier(score).label };
}

function aggregateTechniqueProgress(events = []) {
  const map = new Map();
  for (const event of events) {
    const key = `${event.actorId}|${event.techniqueLabel}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { ...event, usesGained: 1 });
      continue;
    }
    map.set(key, {
      ...existing,
      usesAfter: event.usesAfter,
      proficiencyAfter: event.proficiencyAfter,
      tierAfter: event.tierAfter,
      usesGained: existing.usesGained + 1
    });
  }
  return [...map.values()].map(row => ({
    ...row,
    proficiencyDelta: row.proficiencyBefore == null || row.proficiencyAfter == null
      ? null
      : row.proficiencyAfter - row.proficiencyBefore
  }));
}

function compactHistoryEntry(report, discoveries, techniqueProgress) {
  return {
    id: report.id,
    day: report.day ?? null,
    winner: report.winner,
    round: report.round,
    techniqueUses: report.techniqueUses?.length || 0,
    itemUses: report.itemUses?.length || 0,
    tacticUses: report.tacticUses?.length || 0,
    projectileSpent: projectileTotals(report),
    techniqueProgress: techniqueProgress.map(row => ({
      actorId: row.actorId,
      actorName: row.actorName,
      techniqueLabel: row.techniqueLabel,
      usesBefore: row.usesBefore,
      usesAfter: row.usesAfter,
      proficiencyBefore: row.proficiencyBefore,
      proficiencyAfter: row.proficiencyAfter,
      tierAfter: row.tierAfter
    })),
    discoveries: discoveries.map(item => ({ actorName: item.actorName, to: item.to, progress: item.progress, learned: item.learned }))
  };
}

export function applyCombatGrowth(runInput, report, context = {}) {
  let run = ensureCombatGrowthState(runInput);
  if (!run || !report?.completed) return { run, applied: false, discoveries: [], summary: null };
  if (run.combatGrowth.appliedReportIds.includes(report.id)) {
    return { run, applied: false, duplicate: true, discoveries: [], summary: run.combatGrowth.lastResult };
  }

  const discoveries = [];
  const progressEvents = [];
  for (const use of report.techniqueUses || []) {
    if (!use.actualLabel) continue;
    const technique = techniqueByLabel(use.actualLabel);

    if (use.actorKind === 'jonin' || use.actorId === 'player-jonin') {
      const beforeUses = Number(run.jonin?.techniqueUsage?.[use.actualLabel] || 0);
      const before = scoreRead(joninProficiencyActor(run.jonin), technique);
      const result = recordJoninTechniqueUse(run.jonin, use.actualLabel, { day: context.day ?? report.day ?? run.day });
      run = { ...run, jonin: result.jonin };
      const after = scoreRead(joninProficiencyActor(run.jonin), technique);
      progressEvents.push({
        actorId: use.actorId,
        actorName: use.actorName,
        actorKind: 'jonin',
        techniqueLabel: use.actualLabel,
        category: technique?.category || use.actualCategory || 'Technique',
        usesBefore: beforeUses,
        usesAfter: Number(result.usage || beforeUses + 1),
        proficiencyBefore: before.score,
        proficiencyAfter: after.score,
        tierBefore: before.tier,
        tierAfter: after.tier
      });
      for (const discovery of result.discoveries || []) discoveries.push({ actorId: use.actorId, actorName: use.actorName, ...discovery });
      continue;
    }

    const index = run.squad.findIndex(student => student.id === use.actorId);
    if (index < 0) continue;
    const beforeStudent = run.squad[index];
    const beforeUses = Number(beforeStudent.development?.techniqueUsage?.[use.actualLabel] || 0);
    const before = scoreRead(studentProficiencyActor(beforeStudent), technique);
    const result = recordStudentTechniqueUse(beforeStudent, use.actualLabel, { day: context.day ?? report.day ?? run.day });
    const squad = [...run.squad];
    squad[index] = result.student;
    run = { ...run, squad };
    const after = scoreRead(studentProficiencyActor(result.student), technique);
    progressEvents.push({
      actorId: use.actorId,
      actorName: use.actorName,
      actorKind: 'genin',
      techniqueLabel: use.actualLabel,
      category: technique?.category || use.actualCategory || 'Technique',
      usesBefore: beforeUses,
      usesAfter: Number(result.usage || beforeUses + 1),
      proficiencyBefore: before.score,
      proficiencyAfter: after.score,
      tierBefore: before.tier,
      tierAfter: after.tier
    });
    for (const discovery of result.discoveries || []) discoveries.push({ actorId: use.actorId, actorName: use.actorName, ...discovery });
  }

  const endingAllies = report.endingState?.allies || [];
  const joninEnding = endingAllies.find(actor => actor.id === 'player-jonin');
  const wasAbsent = (member, actorId) => campaignFighterUnavailable(member)
    && !endingAllies.some(actor => actor.id === actorId);
  run = {
    ...run,
    jonin: wasAbsent(run.jonin, 'player-jonin') ? run.jonin : {
      ...run.jonin,
      ...(joninEnding?.puppetState ? { puppetEquipment: { ...joninEnding.puppetState } } : {}),
      combatRecord: updateParticipantRecord(run.jonin?.combatRecord, report, 'player-jonin')
    },
    squad: run.squad.map(student => wasAbsent(student, student.id) ? student : ({
      ...student,
      development: {
        ...student.development,
        combatRecord: updateParticipantRecord(student.development?.combatRecord, report, student.id)
      }
    }))
  };

  const projectiles = projectileTotals(report);
  const previousGrowth = run.combatGrowth;
  const techniqueProgress = aggregateTechniqueProgress(progressEvents);
  const summary = {
    result: report.winner === 'ally' ? 'Victory' : 'Defeat',
    techniqueUses: report.techniqueUses?.length || 0,
    itemUses: report.itemUses?.length || 0,
    tacticUses: report.tacticUses?.length || 0,
    projectileSpent: projectiles,
    projectileSpentTotal: sumObjectValues(projectiles),
    techniqueProgress,
    discoveries
  };

  run = {
    ...run,
    combatGrowth: {
      ...previousGrowth,
      battlesCompleted: previousGrowth.battlesCompleted + 1,
      victories: previousGrowth.victories + (report.winner === 'ally' ? 1 : 0),
      defeats: previousGrowth.defeats + (report.winner === 'ally' ? 0 : 1),
      techniqueUses: previousGrowth.techniqueUses + summary.techniqueUses,
      itemUses: previousGrowth.itemUses + summary.itemUses,
      tacticUses: previousGrowth.tacticUses + summary.tacticUses,
      projectileSpent: Object.entries(projectiles).reduce((totals, [kind, amount]) => addCount(totals, kind, amount), previousGrowth.projectileSpent),
      appliedReportIds: [...previousGrowth.appliedReportIds, report.id].slice(-MAX_APPLIED_IDS),
      history: [...previousGrowth.history, compactHistoryEntry(report, discoveries, techniqueProgress)].slice(-MAX_HISTORY),
      lastResult: summary
    }
  };

  return { run, applied: true, discoveries, summary };
}
