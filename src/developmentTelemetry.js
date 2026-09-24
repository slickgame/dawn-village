import { techniqueByLabel } from './techniques.js';

function blankFieldRecord(record = {}) {
  return {
    itemUses: Number(record.itemUses || 0),
    tacticUses: Number(record.tacticUses || 0),
    analyzes: Number(record.analyzes || 0),
    weaponArtsUses: Number(record.weaponArtsUses || 0),
    weaponFamilies: { ...(record.weaponFamilies || {}) }
  };
}

export function ensureDevelopmentTelemetryState(run) {
  if (!run) return run;
  return {
    ...run,
    jonin: {
      ...run.jonin,
      fieldRecord: blankFieldRecord(run.jonin?.fieldRecord)
    },
    squad: (run.squad || []).map(student => ({
      ...student,
      development: {
        ...student.development,
        fieldRecord: blankFieldRecord(student.development?.fieldRecord)
      }
    }))
  };
}

function applyCommands(recordInput, commands) {
  const record = blankFieldRecord(recordInput);
  const weaponFamilies = { ...record.weaponFamilies };
  let itemUses = record.itemUses;
  let tacticUses = record.tacticUses;
  let analyzes = record.analyzes;
  let weaponArtsUses = record.weaponArtsUses;

  for (const command of commands || []) {
    if (command.kind === 'item') itemUses += 1;
    if (command.kind === 'tactic') {
      tacticUses += 1;
      if (command.requestedId === 'analyze') analyzes += 1;
    }
    const technique = techniqueByLabel(command.actualLabel);
    if (technique?.category === 'Weapon Arts') {
      weaponArtsUses += 1;
      if (technique.weaponSkill) weaponFamilies[technique.weaponSkill] = Number(weaponFamilies[technique.weaponSkill] || 0) + 1;
    }
  }

  return { itemUses, tacticUses, analyzes, weaponArtsUses, weaponFamilies };
}

export function applyDevelopmentTelemetry(runInput, report) {
  const run = ensureDevelopmentTelemetryState(runInput);
  if (!run || !report?.completed) return run;
  const commands = report.commands || [];
  const joninCommands = commands.filter(command => command.actorId === 'player-jonin' || command.actorKind === 'jonin');

  return {
    ...run,
    jonin: {
      ...run.jonin,
      fieldRecord: applyCommands(run.jonin?.fieldRecord, joninCommands)
    },
    squad: run.squad.map(student => ({
      ...student,
      development: {
        ...student.development,
        fieldRecord: applyCommands(student.development?.fieldRecord, commands.filter(command => command.actorId === student.id))
      }
    }))
  };
}
