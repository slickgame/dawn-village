const severityRank = { moderate: 1, severe: 2, critical: 3 };
const injuryReasons = {
  'knocked-out': 'Knocked out during the encounter',
  'serious-bleed': 'Serious bleeding documented in combat',
  'low-hp': 'Ended an encounter with a significant HP deficit',
};
const diagnosisTiers = new Set(['Confirmed', 'Probable', 'Unknown']);
const significantHpLoss = .1;

function strongerInjury(first, second) {
  if (!second || severityRank[first?.severity] >= severityRank[second.severity]) return first;
  return second;
}

export function campaignInjuries(member) {
  return (Array.isArray(member?.injuries) ? member.injuries : []).filter(record =>
    record?.kind === 'battle-wound' && typeof record.id === 'string' && Object.hasOwn(severityRank, record.severity)
  );
}

function eligibleActor(actor) {
  return actor?.side === 'ally' && ['genin', 'jonin'].includes(actor.kind);
}

function vitalityRatio(actor) {
  return Math.max(0, Number(actor.hp || 0)) / Math.max(1, Number(actor.maxHp || 1));
}

export function medicalStartByActor(combatants) {
  return Object.fromEntries(combatants.filter(eligibleActor).map(actor => [actor.id, vitalityRatio(actor)]));
}

export function observeCombatInjuries(telemetry, battle, clinicalBleed) {
  if (!telemetry?.missionId || !battle) return telemetry;
  const observed = { ...telemetry.observedWounds };
  let changed = false;
  for (const actor of battle.combatants.filter(eligibleActor)) {
    const start = telemetry.medicalStartByActor?.[actor.id];
    const bleed = clinicalBleed(actor);
    const injury = actor.hp <= 0 && start > 0
      ? { severity: 'critical', reason: 'knocked-out' }
      : bleed?.loss > 0 && bleed.severity === 'severe'
        ? { severity: 'severe', reason: 'serious-bleed' }
        : null;
    const strongest = strongerInjury(observed[actor.id], injury);
    if (strongest === observed[actor.id]) continue;
    observed[actor.id] = strongest;
    changed = true;
  }
  return changed ? { ...telemetry, observedWounds: observed } : telemetry;
}

function copyAlliedDiagnosis(diagnosis) {
  if (!Array.isArray(diagnosis?.rows)) return null;
  const rows = diagnosis.rows.filter(row => diagnosisTiers.has(row?.tier) &&
    typeof row.label === 'string' && typeof row.text === 'string').map(row => ({
      label: row.label, tier: row.tier, text: row.text,
      ...(row.tier === 'Confirmed' && Array.isArray(row.options)
        ? { options: row.options.filter(option => typeof option === 'string') } : {}),
    }));
  if (!rows.length) return null;
  return { examiner: typeof diagnosis.examiner === 'string' ? diagnosis.examiner : null, rows };
}

export function endingMedicalEvidence(actor, telemetry) {
  if (!eligibleActor(actor) || !telemetry?.missionId) return null;
  const ratio = vitalityRatio(actor);
  const start = telemetry.medicalStartByActor?.[actor.id];
  const deficit = ratio < .55 && Number.isFinite(start) && start - ratio + Number.EPSILON >= significantHpLoss
    ? { severity: ratio < .25 ? 'severe' : 'moderate', reason: 'low-hp' } : null;
  const injury = strongerInjury(telemetry.observedWounds?.[actor.id], deficit);
  const diagnosis = copyAlliedDiagnosis(actor.medicalDiagnosis?.ally);
  return injury || diagnosis ? { ...(injury ? { injury } : {}), ...(diagnosis ? { diagnosis } : {}) } : null;
}

export function combineMedicalEvidence(previous, current) {
  if (!previous) return current;
  if (!current) return previous;
  return {
    injury: strongerInjury(previous.injury, current.injury),
    diagnosis: current.diagnosis || previous.diagnosis,
  };
}

export function campaignMedicalReportRows(report) {
  if (!report?.missionId) return [];
  const members = Array.isArray(report.actors) ? report.actors : Array.isArray(report.resources) ? report.resources : [];
  return members.flatMap(member => {
    const evidence = member.medicalEvidence;
    if (!evidence || typeof member.id !== 'string') return [];
    const { injury } = evidence;
    const diagnosis = copyAlliedDiagnosis(evidence.diagnosis);
    const details = { missionId: report.missionId, missionTitle: report.title, recordedDay: report.completedDay };
    const record = Object.hasOwn(severityRank, injury?.severity) && Object.hasOwn(injuryReasons, injury?.reason) ? {
      id: `battle-wound:${report.missionId}:${member.id}`, kind: 'battle-wound',
      severity: injury.severity, reason: injuryReasons[injury.reason], ...details,
    } : null;
    return record || diagnosis ? [{
      actorId: member.id, actorName: member.name || member.id,
      injury: record, diagnosis: diagnosis ? { ...diagnosis, ...details } : null,
    }] : [];
  });
}

export function settleCampaignMedicalReport(run, report) {
  const rows = campaignMedicalReportRows(report);
  if (!rows.length) return { run, report };
  const byId = new Map(rows.map(row => [row.actorId, row]));
  function record(member, id) {
    const row = byId.get(id);
    if (!member || !row) return member;
    const injuries = campaignInjuries(member);
    return {
      ...member,
      ...(row.injury && !injuries.some(item => item.id === row.injury.id) ? { injuries: [...injuries, row.injury] } : {}),
      ...(row.diagnosis ? { lastMedicalDiagnosis: row.diagnosis } : {}),
    };
  }
  return {
    run: { ...run, jonin: record(run.jonin, 'player-jonin'), squad: (run.squad || []).map(member => record(member, member.id)) },
    report: { ...report, medicalRecords: rows },
  };
}
