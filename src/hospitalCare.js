import { campaignInjuries } from './campaignInjuries.js';

const TREATMENT_TERMS = {
  moderate: { cost: 20, days: 1, startHp: .85 },
  severe: { cost: 40, days: 2, startHp: .65 },
  critical: { cost: 60, days: 3, startHp: .4 }
};

export const SQUAD_REST_FATIGUE_RECOVERY = 18;

const LEADER = 'player-jonin';
const campaignDay = run => Math.max(1, Number(run?.day) || 1);
const isDead = member => member && (
  member.dead || member.deceased || member.status === 'dead' || member.lifeState === 'dead'
);
const activeStay = member => {
  const stay = member?.hospitalStay;
  return stay && Array.isArray(stay.injuryIds) && Number.isFinite(stay.dischargeDay) ? stay : null;
};

export const campaignFighterUnavailable = member => !!(isDead(member) || member?.hospitalized || activeStay(member));

export function deploymentReadinessReason(run) {
  const squad = run?.squad || [];
  const leaderUnavailable = campaignFighterUnavailable(run?.jonin);
  if (!leaderUnavailable && !squad.some(campaignFighterUnavailable)) return '';
  const ready = squad.filter(member => !campaignFighterUnavailable(member));
  if (leaderUnavailable) {
    return ready.filter(member => Number(member.age) >= 18).length >= 3
      ? '' : 'A squad without its Jōnin needs three available adult Genin.';
  }
  return ready.length >= 2 ? '' : 'Deploy with the Jōnin and at least two available Genin.';
}

export function campaignStartingHp(member, maxHp) {
  const cap = campaignInjuries(member).reduce((ratio, injury) =>
    Math.min(ratio, TREATMENT_TERMS[injury.severity]?.startHp ?? 1), 1);
  return Math.max(1, Math.round(maxHp * cap));
}

export function ensureHospitalCareState(run) {
  if (!run || run.missions?.activeMission) return run;
  const day = campaignDay(run);
  const settle = member => {
    const stay = activeStay(member);
    if (!stay || day < stay.dischargeDay) return member;
    const injuries = campaignInjuries(member);
    const remaining = injuries.filter(injury => !stay.injuryIds.includes(injury.id));
    return {
      ...member,
      injuries: remaining,
      hospitalized: false,
      hospitalStay: null,
      lastHospitalDischarge: {
        day: stay.dischargeDay,
        treatedCount: injuries.length - remaining.length
      }
    };
  };
  const jonin = settle(run.jonin);
  const squad = run.squad?.map(settle);
  return jonin === run.jonin && (!squad || squad.every((member, index) => member === run.squad[index]))
    ? run : { ...run, jonin, squad };
}

export const campaignDowntimeReason = (run, { battlePending = false } = {}) =>
  run?.missions?.activeMission || battlePending ? 'Return to the village and finish the active assignment or battle first.' : '';

export function hospitalPatients(run, { battlePending = false } = {}) {
  const ready = ensureHospitalCareState(run);
  const roster = [
    ...(ready?.jonin ? [{ id: LEADER, member: ready.jonin }] : []),
    ...(ready?.squad || []).map(member => ({ id: member.id, member }))
  ];
  return roster.filter(({ member }) => !isDead(member)).map(({ id, member }) => {
    const injuries = campaignInjuries(member);
    const stay = activeStay(member);
    const terms = injuries.reduce((worst, injury) => {
      const candidate = TREATMENT_TERMS[injury.severity];
      return candidate && (!worst || candidate.days > worst.days) ? candidate : worst;
    }, null);
    const reason = stay ? 'Already receiving treatment.' : member.hospitalized ? 'An older admission is still recorded.'
      : !terms ? 'No active wound needs treatment.' : campaignDowntimeReason(ready, { battlePending }) ||
        (Number(ready.ryo || 0) < terms.cost ? 'Needs ' + terms.cost + ' ryō.' : '');
    return {
      id, name: member.name || 'Unnamed ninja', injuries, stay,
      diagnosis: member.lastMedicalDiagnosis || null,
      discharge: member.lastHospitalDischarge || null,
      terms, reason
    };
  });
}

export function admitHospitalPatient(run, patientId, options = {}) {
  const ready = ensureHospitalCareState(run);
  const patient = hospitalPatients(ready, options).find(entry => entry.id === patientId);
  if (!patient || patient.reason) return { ok: false, run, reason: patient?.reason || 'Choose an available patient.' };
  const day = campaignDay(ready);
  const admit = member => ({
    ...member,
    hospitalized: true,
    hospitalStay: {
      admittedDay: day,
      dischargeDay: day + patient.terms.days,
      cost: patient.terms.cost,
      injuryIds: patient.injuries.map(injury => injury.id)
    }
  });
  const paid = { ...ready, ryo: Number(ready.ryo || 0) - patient.terms.cost };
  const next = patientId === LEADER
    ? { ...paid, jonin: admit(paid.jonin) }
    : { ...paid, squad: paid.squad.map(member => member.id === patientId ? admit(member) : member) };
  return { ok: true, run: next, message: patient.name + ' admitted. Planned discharge on day ' + (day + patient.terms.days) + '.' };
}

function fatigueRecovery(member, fatigue) {
  const amount = Number(fatigue);
  if (isDead(member) || !Number.isFinite(amount)) return 0;
  return Math.max(0, Math.min(amount, SQUAD_REST_FATIGUE_RECOVERY));
}

export function hospitalRestReason(run, options = {}) {
  const blocked = campaignDowntimeReason(run, options);
  if (blocked) return blocked;
  const jonin = run?.jonin;
  const hasFatigue = fatigueRecovery(jonin, jonin?.fatigue) ||
    run?.squad?.some(member => fatigueRecovery(member, member.development?.fatigue));
  return hasFatigue || hospitalPatients(run).some(patient => patient.stay)
    ? '' : 'No patient is waiting for discharge and the squad is rested.';
}

export function restHospitalDay(run, options = {}) {
  const reason = hospitalRestReason(run, options);
  if (reason) return { ok: false, run, reason };

  const day = campaignDay(run) + 1;
  const joninRecovered = fatigueRecovery(run.jonin, run.jonin?.fatigue);
  let squadRecovered = false;
  const squad = run.squad?.map(member => {
    const fatigue = member.development?.fatigue;
    const recovered = fatigueRecovery(member, fatigue);
    if (!recovered) return member;
    squadRecovered = true;
    return { ...member, development: { ...member.development, fatigue: fatigue - recovered } };
  });
  const next = ensureHospitalCareState({
    ...run,
    day,
    ...(joninRecovered && { jonin: { ...run.jonin, fatigue: run.jonin.fatigue - joninRecovered } }),
    ...(squadRecovered && { squad })
  });
  const patients = hospitalPatients(next);
  const discharged = patients.filter(patient => patient.discharge?.day === day).map(patient => patient.name);
  const messages = [`Day ${day}.`];
  if (joninRecovered || squadRecovered) messages.push('Squad fatigue reduced.');
  if (discharged.length) messages.push(`Discharged ${discharged.join(', ')}.`);
  if (patients.some(patient => patient.stay)) messages.push('Treatment continues.');
  return { ok: true, run: next, message: messages.join(' ') };
}
