import { fieldInspectionSubjects, publicFieldOccupants } from './fieldInspectionInfo.js';

/** Acknowledges only intel the opened subject can show to the squad right now. */
export function acknowledgeInspection(ledger, battle, point, subjectId) {
  const unchanged = {ledger, findings:{}};
  if (typeof subjectId !== 'string' || !subjectId.startsWith('unit:')) return unchanged;
  const subjects = fieldInspectionSubjects(battle, point).filter(subject => subject.kind === 'unit');
  const index = subjects.findIndex(subject => subject.id === subjectId);
  const subject = subjects[index];
  if (!subject || subject.seal.contact) return unchanged;
  const target = publicFieldOccupants(battle, point)[index];
  if (target?.side !== 'enemy') return unchanged;

  const previous = Object.hasOwn(ledger || {}, target.id) ? ledger[target.id] : {};
  const observed = {};
  const findings = {};
  for (const group of subject.seal.groups) {
    if (group.source === 'Analyze' && target.inspectionAnalyzeBaseline != null) {
      for (const {label, value} of group.rows) {
        if (label === 'Sensory report') continue; // Guidance for a still-locked tactical report.
        observed[label] = value;
        const lastRead = previous[label] ?? target.inspectionAnalyzeBaseline[label];
        if (lastRead !== value) findings[label] = 'Analyze';
      }
    }
    if (group.source === 'Cast Read' &&
        (target.castSequence || target.advancedSensory?.['cast-read']?.ally?.inspectionEnabled)) {
      for (const {label, value} of group.rows) {
        // A cast's timing is learned once. Advancing the same cast is routine.
        const stamp = JSON.stringify([target.castSequence || 0, label === 'Completion' ? 'timing' : value]);
        observed[label] = stamp;
        if (previous[label] !== stamp) findings[label] = 'Cast Read';
      }
    }
  }
  if (!Object.keys(observed).some(label => observed[label] !== previous[label])) return unchanged;
  return {ledger:{...ledger, [target.id]:{...previous, ...observed}}, findings};
}
