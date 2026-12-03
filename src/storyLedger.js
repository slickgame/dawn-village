const JONIN = 'player-jonin';
const list = value => Array.isArray(value) ? value : [];
const text = value => typeof value === 'string' ? value.trim() : '';
const isDay = value => Number.isSafeInteger(value) && value > 0;
const isDisagreement = source => text(source?.id) && source.type === 'field-disagreement' && source.positive === false;

function castFor(run) {
 const cast = new Map();
 if (run?.jonin) cast.set(JONIN, text(run.jonin.name) || 'Player Jōnin');
 for (const student of list(run?.squad)) {
  if (text(student?.id)) cast.set(student.id, text(student.name) || text(student.visible?.name));
 }
 return cast;
}

function describePair(source, cast) {
 const {fromId, towardId} = source;
 if (!text(fromId) || !text(towardId) || fromId === towardId) return null;
 const fromName = text(source.fromName) || cast.get(fromId);
 const towardName = text(source.towardName) || cast.get(towardId);
 if (!fromName || !towardName) return null;
 return {fromId, towardId, fromName, towardName, canViewRelationship:cast.has(fromId) && cast.has(towardId)};
}

function creditStatus(note) {
 const credited = list(note.creditedIds);
 const sole = credited.length === 1 && credited[0] === note.towardId;
 const both = credited.length === 2 && credited.includes(note.fromId) && credited.includes(note.towardId);
 if (note.response === 'both' && both) return 'corrected';
 if (note.response === 'explain' && sole) return 'acknowledged';
 if (note.response === 'pass' && sole) return 'left-as-written';
 return !note.response && sole ? 'unanswered' : '';
}

function creditTitle(heading) {
 if (heading === 'Calico search') return 'The calico search byline';
 if (heading === 'Silverleaf survey') return 'The silverleaf survey byline';
 return text(heading) || 'A field note';
}

function creditRow(note, cast, currentDay) {
 if (!text(note?.id) || !text(note.missionId) || !isDay(note.day) || note.day > currentDay) return null;
 const pair = describePair(note, cast), status = creditStatus(note);
 const findings = list(note.findings);
 if (!pair || !status || !text(note.writtenText) || !text(note.fromContribution) || !text(note.towardContribution) ||
     !findings.every(finding => (finding?.actorId === pair.fromId || finding?.actorId === pair.towardId) && text(finding.action) && text(finding.text)) ||
     new Set(findings.map(finding => finding.actorId)).size !== 2 ||
     new Set(findings.map(finding => finding.action)).size !== findings.length) return null;
 const contributions = [note.fromContribution, note.towardContribution];
 return {id:note.id, kind:'credit', status, ...pair, title:creditTitle(note.heading),
  mission:text(note.mission) || 'Earlier patrol', missionId:note.missionId, day:note.day,
  incident:contributions.join(' '), findings:findings.map(finding => finding.text),
  byline:note.writtenText, originalByline:text(note.originalWrittenText), progressed:false};
}

function evidenceReports(run) {
 const original = new Map(), reports = new Map();
 for (const report of [...list(run?.missions?.history), run?.lastMissionReport]) {
  if (!text(report?.missionId)) continue;
  reports.set(report.missionId, report);
  const moment = report.routeMap?.moment;
  // A moment alone only proves which scene was offered. Its text can restore
  // a source already proven by the open ledger or a mediation receipt, never create one.
  if (moment?.kind !== 'disagreement' || !text(moment.id) || !text(moment.text)) continue;
  original.set(moment.id + ':resolved', {moment, report});
 }
 return {original, reports};
}

function disagreementTitle(incident, source) {
 // The stored field prose identifies these already-authored incidents. Older
 // or unrecognized prose gets a neutral title rather than a guessed story.
 if (source?.trigger === 'credit') return 'A missing name in the field note';
 if (incident.includes('a faded route mark')) return 'A faded route mark';
 if (incident.includes('the supply count')) return 'A disputed supply count';
 if (incident.includes('the handoff') || incident.includes('the trail mark')) return 'A missed handoff';
 return 'A field disagreement';
}

function disagreementRow({id, source, pair, receipt, reports, currentDay}) {
 const previous = reports.original.get(id);
 const matchingMoment = previous?.moment.fromId === pair.fromId && previous.moment.towardId === pair.towardId ? previous : null;
 // Do not turn a relationship direction into a different cast because a
 // historical report or malformed memory happens to reuse the same string ID.
 const incident = text(source?.incident) || text(matchingMoment?.moment.text) || text(source?.note);
 if (!incident || (isDay(source?.day) && source.day > currentDay)) return null;
 const legacyId = /^(.+):\d+:\d+:resolved$/.exec(id)?.[1];
 const missionId = text(source?.missionId) || text(matchingMoment?.report.missionId) || legacyId || '';
 const mission = text(source?.mission) || text(reports.reports.get(missionId)?.title) || 'Earlier patrol';
 return {id, kind:'disagreement', status:receipt ? 'settled' : 'open', ...pair,
  title:disagreementTitle(incident, source), mission, missionId,
  day:isDay(source?.day) ? source.day : null, incident,
  outcome:text(receipt?.note) || (text(source?.note) !== incident ? text(source?.note) : ''),
  progressed:!receipt && list(source?.steps).some(step => step === 'space' || step === 'cooperate')};
}

// A pure projection of existing campaign records. It never reads the route
// scheduler or predicts eligibility. Nothing in the returned rows mutates a save.
export function storyLedger(run) {
 const cast = castFor(run);
 const currentDay = Number(run?.day);
 const day = isDay(currentDay) ? currentDay : 1;
 const reports = evidenceReports(run);
 const open = new Map(), archive = new Map(), notes = new Map();
 for (const edge of Object.values(run?.relationships?.edges || {})) {
  const pair = edge && describePair(edge, cast);
  if (!pair) continue;
  const originals = new Map(), mediation = new Map();
  for (const memory of list(edge.memories)) {
   if (isDisagreement(memory)) originals.set(memory.id, memory);
   // Of the existing response writers, only mediation records forward
   // professional respect with this trigger AND original disagreement ID.
   if (memory?.type === 'professional-respect' && memory.trigger === 'Reconciliation' &&
       text(memory.sourceMemoryId) && text(memory.note)) mediation.set(memory.sourceMemoryId, memory);
  }
  const sources = Array.isArray(edge.openDisagreements)
   ? edge.openDisagreements
   : [...originals.values()].filter(source => !mediation.has(source.id));
  for (const source of sources) {
   if (!isDisagreement(source) || (source.fromId && source.fromId !== pair.fromId) ||
       (source.towardId && source.towardId !== pair.towardId)) continue;
   const row = disagreementRow({id:source.id, source, pair, reports, currentDay:day});
   if (row && !open.has(row.id)) open.set(row.id, row);
  }
  for (const [id, receipt] of mediation) {
   const row = disagreementRow({id, source:originals.get(id), pair, receipt, reports, currentDay:day});
   if (row && !archive.has(id)) archive.set(id, row);
  }
 }
 // An explicit open record always wins over a conflicting archive inference.
 for (const id of open.keys()) archive.delete(id);
 for (const note of list(run?.relationships?.fieldCreditNotes)) {
  const row = creditRow(note, cast, day);
  if (!row || open.has(row.id) || archive.has(row.id)) continue;
  const previous = notes.get(row.id);
  if (!previous || previous.status === 'unanswered' || row.status !== 'unanswered') notes.set(row.id, row);
 }
 for (const [id, row] of notes) (row.status === 'unanswered' ? open : archive).set(id, row);

 const order = (a,b) => (b.day || 0) - (a.day || 0) ||
  Number(b.kind === 'disagreement') - Number(a.kind === 'disagreement') || a.id.localeCompare(b.id);
 return {open:[...open.values()].sort(order), archive:[...archive.values()].sort(order)};
}
