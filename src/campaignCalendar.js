import { hospitalPatients } from './hospitalCare.js';

export const CALENDAR_PERIOD_DAYS = 28;

export function currentCampaignDay(run) {
  const day = Number(run?.day);
  return Number.isSafeInteger(day) && day > 0 ? day : 1;
}

export function periodStartForDay(day) {
  return day - (day - 1) % CALENDAR_PERIOD_DAYS;
}

export function campaignCalendarEvents(run) {
  const scheduled = Array.isArray(run?.calendar?.events) ? run.calendar.events : [];
  const events = scheduled.flatMap((event, index) => {
    if (!Number.isSafeInteger(event?.day) || event.day < 1 || typeof event.title !== 'string' || !event.title.trim()) return [];
    return [{
      id: `scheduled-${index}-${event.id ?? ''}`,
      day: event.day,
      title: event.title.trim(),
      details: typeof event.details === 'string' ? event.details : '',
      style: event.style,
    }];
  });

  for (const patient of hospitalPatients(run)) {
    if (patient.discharge) {
      events.push({
        id: `discharged-${patient.id}`,
        day: patient.discharge.day,
        title: `${patient.name} discharged`,
        details: `${patient.name} was discharged from the hospital on Day ${patient.discharge.day}.`,
      });
    }
    if (patient.stay) {
      events.push({
        id: `discharge-${patient.id}`,
        day: patient.stay.dischargeDay,
        title: `${patient.name} discharge`,
        details: `${patient.name} is scheduled for discharge from the hospital on Day ${patient.stay.dischargeDay}.`,
      });
    }
  }

  const byDay = new Map();
  for (const event of events.sort((a, b) => a.day - b.day)) {
    if (!Number.isSafeInteger(event.day) || event.day < 1) continue;
    if (!byDay.has(event.day)) byDay.set(event.day, []);
    byDay.get(event.day).push(event);
  }
  return byDay;
}
